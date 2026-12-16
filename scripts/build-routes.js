#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(ROOT, 'index.html');
const OUT_PATH = path.join(ROOT, 'routes.json');

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function haversineKm(a, b) {
  const R = 6371;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function roundCoord(pt) {
  return [Number(pt[0].toFixed(5)), Number(pt[1].toFixed(5))];
}

function perpendicularDist(pt, a, b) {
  const [y, x] = pt;
  const [y1, x1] = a;
  const [y2, x2] = b;
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) return Math.hypot(x - x1, y - y1);
  const t = ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy);
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return Math.hypot(x - projX, y - projY);
}

function simplifyDP(pts, tol = 0.00012) {
  if (pts.length <= 2) return pts;
  let maxDist = 0;
  let idx = 0;
  const first = pts[0];
  const last = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) {
    const d = perpendicularDist(pts[i], first, last);
    if (d > maxDist) {
      maxDist = d;
      idx = i;
    }
  }
  if (maxDist > tol) {
    const left = simplifyDP(pts.slice(0, idx + 1), tol);
    const right = simplifyDP(pts.slice(idx), tol);
    return left.slice(0, -1).concat(right);
  }
  return [first, last];
}

function extractDias() {
  const dataPath = path.join(ROOT, 'data', 'trip-data.js');
  let js = '';
  if (fs.existsSync(dataPath)) {
    js = fs.readFileSync(dataPath, 'utf8');
  } else {
    const html = fs.readFileSync(INDEX_PATH, 'utf8');
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    if (!scriptMatch) throw new Error('Main inline <script> not found in index.html');
    js = scriptMatch[1];
  }
  const start = js.indexOf('const DIAS =');
  const end = js.indexOf('\nconst HOTEIS =', start);
  if (start < 0 || end < 0) throw new Error('DIAS block not found');
  const ctx = {};
  vm.createContext(ctx);
  return vm.runInContext(js.slice(start, end) + '; DIAS;', ctx);
}

async function fetchOsrmSegment(a, b, profile) {
  const url = `https://router.project-osrm.org/route/v1/${profile}/${a[1]},${a[0]};${b[1]},${b[0]}?overview=simplified&geometries=geojson`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const route = json && json.routes && json.routes[0];
      if (!route || !route.geometry || !Array.isArray(route.geometry.coordinates)) {
        throw new Error('Malformed OSRM response');
      }
      let pts = route.geometry.coordinates.map(([lng, lat]) => roundCoord([lat, lng]));
      if (pts.length > 80) {
        pts = simplifyDP(pts, 0.00012).map(roundCoord);
      }
      return {
        coords: pts,
        distanceKm: (Number(route.distance) || 0) / 1000
      };
    } catch (_) {
      if (attempt === 0) await sleep(250);
    }
  }
  return null;
}

function appendCoords(target, nextCoords) {
  for (const pt of nextCoords) {
    const prev = target[target.length - 1];
    if (!prev || prev[0] !== pt[0] || prev[1] !== pt[1]) {
      target.push(pt);
    }
  }
}

async function main() {
  const dias = extractDias();
  const routes = {};

  for (const d of dias) {
    const rawPts = (d.cron || [])
      .map(c => c.coords)
      .filter(c => Array.isArray(c) && c.length === 2);

    const pts = [];
    for (const c of rawPts) {
      if (!pts.length || haversineKm(pts[pts.length - 1], c) >= 0.025) {
        pts.push(roundCoord(c));
      }
    }

    if (pts.length < 2) {
      const only = pts[0] || [35.6812, 139.7671];
      routes[String(d.dia)] = {
        geometry: [only, only],
        distanceKm: 0.1,
        source: 'fallback'
      };
      continue;
    }

    const geometry = [];
    let totalKm = 0;
    let osrmHits = 0;
    const totalSegs = pts.length - 1;

    for (let i = 0; i < totalSegs; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const straightKm = haversineKm(a, b);
      const profile = straightKm <= 4.5 ? 'foot' : 'driving';

      const seg = await fetchOsrmSegment(a, b, profile);
      if (seg && seg.coords.length >= 2) {
        appendCoords(geometry, seg.coords);
        totalKm += seg.distanceKm > 0 ? seg.distanceKm : straightKm * 1.25;
        osrmHits++;
      } else {
        appendCoords(geometry, [a, b]);
        totalKm += straightKm * 1.25;
      }

      if (i < totalSegs - 1) await sleep(250);
    }

    const source =
      osrmHits === totalSegs ? 'osrm' : osrmHits > 0 ? 'hybrid' : 'fallback';
    routes[String(d.dia)] = {
      geometry,
      distanceKm: Number(Math.max(0.1, totalKm).toFixed(1)),
      source
    };
    console.log(
      `D${String(d.dia).padStart(2, '0')} (${d.base}): ${geometry.length} pts, ${routes[String(d.dia)].distanceKm} km [${source}]`
    );
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(routes, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${OUT_PATH} (${Object.keys(routes).length} days).`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
