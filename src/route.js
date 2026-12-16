// Santa's simulated Christmas Eve route. This is our own estimate, not NORAD's or Google's: Santa reaches each
// place close to midnight on its own clock. Places in one time zone are visited from east to west, up to about
// 50 minutes either side of midnight, so the sleigh sweeps steadily west around the world. Every year is worked
// out from each place's IANA time zone (src/stops.js), so daylight-saving rules and new years need no edits.
import { STOPS } from "./stops.js";

export const POLE = { place: "the North Pole", lat: 90, lon: 0 };
const H = 3600e3, MIN = 60e3, SPREAD = 50 * MIN;

// UTC offset in hours of a time zone at an instant, from Intl ("GMT+05:30" → 5.5).
const offCache = new Map();
export function tzOffset(tz, t) {
  const key = `${tz}|${Math.floor(t / H)}`;
  if (offCache.has(key)) return offCache.get(key);
  let off = 0;
  try {
    const s = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" }).formatToParts(new Date(t)).find((p) => p.type === "timeZoneName")?.value || "GMT";
    const m = /GMT([+-])(\d{1,2})(?::?(\d{2}))?/.exec(s);
    if (m) off = (m[1] === "-" ? -1 : 1) * (+m[2] + (+m[3] || 0) / 60);
  } catch { /* unknown zone: treat as UTC */ }
  offCache.set(key, off);
  return off;
}

// When Santa reaches a place: local midnight starting Dec 25, shifted by how far east or west of its zone's
// middle the place is (4 minutes a degree), capped at SPREAD.
export function arrivalAt(lat, lon, tz, year) {
  const mid = Date.UTC(year, 11, 25);
  const off = tzOffset(tz, mid - 12 * H);
  const rel = ((lon - off * 15 + 540) % 360) - 180; // degrees east (+) or west (-) of the zone's meridian
  const shift = Math.max(-SPREAD, Math.min(SPREAD, (rel / 15) * H));
  return mid - off * H - shift;
}

const toRad = Math.PI / 180;
export function miles(a, b) {
  const p1 = a.lat * toRad, p2 = b.lat * toRad, dl = (b.lon - a.lon) * toRad;
  const x = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.min(1, Math.sqrt(x)));
}
export function bearing(a, b) {
  const p1 = a.lat * toRad, p2 = b.lat * toRad, dl = (b.lon - a.lon) * toRad;
  return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / toRad + 360) % 360;
}
export const compass = (deg) => ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(deg / 45) % 8];
// A point a fraction f of the way along the great circle from a to b.
function along(a, b, f) {
  const p1 = a.lat * toRad, l1 = a.lon * toRad, p2 = b.lat * toRad, l2 = b.lon * toRad;
  const d = miles(a, b) / 3958.8;
  if (d < 1e-9) return { lat: a.lat, lon: a.lon };
  const A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
  const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2);
  const y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2);
  const z = A * Math.sin(p1) + B * Math.sin(p2);
  return { lat: Math.atan2(z, Math.hypot(x, y)) / toRad, lon: Math.atan2(y, x) / toRad };
}

// The whole night for one year: liftoff, the stops in order with cumulative miles and presents, and landing.
const nights = new Map();
export function night(year) {
  if (nights.has(year)) return nights.get(year);
  const stops = STOPS.map(([place, lat, lon, tz, pop]) => ({ place, lat, lon, tz, pop, t: arrivalAt(lat, lon, tz, year) }))
    .sort((a, b) => a.t - b.t || b.lon - a.lon);
  // Places in different regions share a clock (China and Indonesia, Guam and Adelaide), so a pure time sort
  // zig-zags. Within each WINDOW of arrival times, visit the nearest unvisited place next, then hand the
  // window's times back out in order, so times still only go forward (each moves by less than WINDOW).
  const WINDOW = 25 * MIN, ordered = [];
  let prev = POLE;
  for (let i = 0; i < stops.length;) {
    let j = i; while (j < stops.length && stops[j].t < stops[i].t + WINDOW) j++;
    const group = stops.slice(i, j), times = group.map((x) => x.t);
    while (group.length) {
      let k = 0, best = Infinity;
      group.forEach((x, gi) => { const d = miles(prev, x); if (d < best) { best = d; k = gi; } });
      prev = group.splice(k, 1)[0]; ordered.push(prev);
    }
    ordered.slice(-times.length).forEach((x, gi) => { x.t = times[gi]; });
    i = j;
  }
  stops.splice(0, stops.length, ...ordered);
  prev = POLE; let mi = 0, presents = 0;
  for (const s of stops) { mi += miles(prev, s); presents += s.pop; s.miles = mi; s.presents = presents; prev = s; }
  const liftoff = stops[0].t - 30 * MIN, landing = stops.at(-1).t + 90 * MIN;
  const n = { year, stops, liftoff, landing, totalMiles: mi + miles(prev, POLE), totalPresents: presents };
  nights.set(year, n);
  return n;
}
// The Christmas Eve to talk about at instant t: this year's until mid-January, then next year's.
export function seasonYear(t) {
  const d = new Date(t), y = d.getUTCFullYear();
  return d.getUTCMonth() === 0 && d.getUTCDate() <= 15 ? y - 1 : y;
}

// Where Santa is at instant t.
export function whereAt(t, year = seasonYear(t)) {
  const n = night(year), s = n.stops;
  if (t < n.liftoff) return { phase: "before", night: n, lat: 90, lon: 0, untilLiftoff: n.liftoff - t };
  if (t >= n.landing) return { phase: "home", night: n, lat: 90, lon: 0, done: s.length };
  if (t < s[0].t) {
    const f = (t - n.liftoff) / (s[0].t - n.liftoff);
    return { phase: "flying", night: n, ...along(POLE, s[0], f), from: POLE, to: s[0], done: 0, miles: miles(POLE, s[0]) * f, presents: 0, heading: compass(bearing(POLE, s[0])) };
  }
  // Binary search: the last stop reached by t.
  let lo = 0, hi = s.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (s[m].t <= t) lo = m; else hi = m - 1; }
  const cur = s[lo], next = s[lo + 1] || null;
  const endT = next ? next.t : n.landing, to = next || POLE;
  const dwell = Math.min(2 * MIN, (endT - cur.t) * 0.4);
  if (t < cur.t + dwell) return { phase: "delivering", night: n, lat: cur.lat, lon: cur.lon, at: cur, next, done: lo + 1, miles: cur.miles, presents: cur.presents };
  const f = (t - cur.t - dwell) / (endT - cur.t - dwell);
  const leg = miles(cur, to);
  return { phase: next ? "flying" : "going-home", night: n, ...along(cur, to, f), from: cur, to, next, done: lo + 1, miles: cur.miles + leg * f, presents: cur.presents, heading: compass(bearing(cur, to)) };
}

// When Santa reaches any place, and how many stops come before it.
export function etaFor(loc, year) {
  const n = night(year), t = arrivalAt(loc.lat, loc.lon, loc.tz, year);
  let before = 0;
  for (const s of n.stops) { if (s.t <= t) before++; else break; }
  let nearest = null, best = Infinity;
  for (const s of n.stops) { const d = miles(loc, s); if (d < best) { best = d; nearest = s; } }
  return { t, before, nearest, nearestMiles: Math.round(best) };
}
