// santa.gatewayy.net: a screen-reader-first Santa tracker with the weather along the way (Brett, 2026-12-16).
//   /                  the page (server-rendered; the script only refreshes it on Christmas Eve)
//   /brief             plain text, for assistants and briefings (q=City, ST or lat/lon/tz; at= to preview a time)
//   /api/santa         the same as JSON
//   /advent, /advent/rack   the advent calendars (src/advent.js); /advent/door?n=&year=&set= is one door
//   /llms.txt, /robots.txt, /sitemap.xml
import { report, briefText } from "./report.js";
import { page } from "./page.js";
import ROBOTS from "./robots.txt";
import LLMS from "./llms.txt";
import { adventPage, rackPage, door } from "./advent.js";
import ADVENT_APP from "./advent-app.js.txt";
import APP from "./app.js.txt";
import DETAIL from "./detail.json.txt";
import { LAND } from "./land.js";
import { night, seasonYear, etaFor } from "./route.js";

// /app.js: the map, practice flight and music (src/app.js.txt) with the land mask in front of it.
const APP_JS = `window.SANTA_LAND=${JSON.stringify(LAND)};\n${APP}`;
// /api/route: one year's stops for the map, times in seconds after liftoff.
function routeJson(year) {
  const n = night(year);
  return JSON.stringify({ year, liftoff: new Date(n.liftoff).toISOString(), landing: new Date(n.landing).toISOString(),
    stops: n.stops.map((s) => [Math.round((s.t - n.liftoff) / 1000), s.lat, s.lon, s.place]) });
}

const SITE = "https://santa.gatewayy.net";
const HOME = { name: "Springfield, Missouri", lat: 37.209, lon: -93.292, tz: "America/Chicago" };
const STATES = { AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",CO:"Colorado",CT:"Connecticut",DE:"Delaware",FL:"Florida",GA:"Georgia",HI:"Hawaii",ID:"Idaho",IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",KY:"Kentucky",LA:"Louisiana",ME:"Maine",MD:"Maryland",MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",MS:"Mississippi",MO:"Missouri",MT:"Montana",NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",NJ:"New Jersey",NM:"New Mexico",NY:"New York",NC:"North Carolina",ND:"North Dakota",OH:"Ohio",OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",VA:"Virginia",WA:"Washington",WV:"West Virginia",WI:"Wisconsin",WY:"Wyoming",DC:"District of Columbia",PR:"Puerto Rico" };
const validTz = (tz) => { try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch { return false; } };

// "City, ST", "City, Country", "City" or a US ZIP → { name, lat, lon, tz } via Open-Meteo geocoding.
async function geocode(q) {
  const parts = q.split(",").map((x) => x.trim()).filter(Boolean);
  const city = parts[0], rest = parts.slice(1).join(", ");
  const st = rest && STATES[rest.toUpperCase()] ? STATES[rest.toUpperCase()] : null;
  const zip = /^\d{5}$/.test(city);
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=20&language=en${st || zip ? "&countryCode=US" : ""}`;
  const r = await fetch(url, { cf: { cacheTtl: 86400, cacheEverything: true } });
  if (!r.ok) return null;
  const res = ((await r.json()).results || []).filter((x) => x.timezone);
  const low = (s) => String(s || "").toLowerCase();
  const want = low(st || rest);
  const hit = want ? res.find((x) => low(x.admin1) === want || low(x.country) === want || low(x.country_code) === want || low(x.admin1).startsWith(want) || low(x.country).startsWith(want)) : res[0];
  if (!hit) return null;
  const region = hit.country_code === "US" ? (hit.admin1 || "") : [hit.admin1 !== hit.name ? hit.admin1 : "", hit.country].filter(Boolean).join(", ");
  return { name: [hit.name, region].filter(Boolean).join(", "), lat: hit.latitude, lon: hit.longitude, tz: hit.timezone };
}
async function tzAt(lat, lon) {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=temperature_2m&timezone=auto`, { cf: { cacheTtl: 2592000, cacheEverything: true } });
  return r.ok ? (await r.json()).timezone : null;
}
async function where(req, url) {
  const q = (url.searchParams.get("q") || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const lat = parseFloat(url.searchParams.get("lat")), lon = parseFloat(url.searchParams.get("lon")), tz = url.searchParams.get("tz");
  if (isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
    let zone = tz && validTz(tz) ? tz : null;
    if (!zone) zone = await tzAt(lat, lon).catch(() => null); // other sites (accessibleweather's brief) may not know it
    return { loc: { name: (url.searchParams.get("name") || `${lat.toFixed(2)}, ${lon.toFixed(2)}`).slice(0, 80), lat, lon, tz: zone && validTz(zone) ? zone : "UTC" } };
  }
  if (q) { const g = await geocode(q).catch(() => null); if (g) return { loc: g, q }; return { loc: HOME, q, notFound: true }; }
  const cf = req.cf || {}, clat = parseFloat(cf.latitude), clon = parseFloat(cf.longitude);
  if (isFinite(clat) && isFinite(clon) && cf.timezone && validTz(cf.timezone)) {
    const name = [cf.city, cf.country === "US" ? STATES[cf.regionCode] || cf.region : cf.region, cf.country === "US" ? "" : cf.country].filter(Boolean).join(", ");
    return { loc: { name: name || "your area", lat: clat, lon: clon, tz: cf.timezone }, approx: true };
  }
  return { loc: HOME };
}
// at=2026-12-24T18:00Z previews another moment (for testing and for curious people).
function instant(url) {
  const a = url.searchParams.get("at");
  const t = a ? Date.parse(a) : NaN;
  return isFinite(t) ? { t, preview: true } : { t: Date.now(), preview: false };
}

// A calendar event an hour before Santa reaches a place, with an alert when it starts.
function bedtimeIcs(loc) {
  const year = seasonYear(Date.now()), { t } = etaFor(loc, year), start = t - 3600e3;
  const z = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const at = new Intl.DateTimeFormat("en-US", { timeZone: loc.tz, hour: "numeric", minute: "2-digit" }).format(t).replace("AM", "a.m.").replace("PM", "p.m.");
  const page = `${SITE}/?q=${encodeURIComponent(loc.name)}`;
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//santa.gatewayy.net//Bedtime//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:bedtime-${year}-${loc.lat.toFixed(2)}-${loc.lon.toFixed(2)}@santa.gatewayy.net`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(start)}`, `DTEND:${z(t)}`,
    `SUMMARY:${esc(`Bedtime! Santa is about an hour from ${loc.name}`)}`,
    `DESCRIPTION:${esc(`Santa should reach ${loc.name} at about ${at} Follow him at ${page}`)}`, `URL:${page}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc("Bedtime! Santa is about an hour away.")}`, "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"].join("\r\n") + "\r\n";
}
const text = (body, status = 200, cache = 60) => new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": `public, max-age=${cache}`, "Access-Control-Allow-Origin": "*" } });

export default {
  async fetch(req) {
    const url = new URL(req.url), p = url.pathname;
    if (p === "/robots.txt") return text(ROBOTS, 200, 86400);
    if (p === "/llms.txt") return text(LLMS, 200, 3600);
    if (p === "/sitemap.xml") return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE}/</loc></url><url><loc>${SITE}/advent</loc></url><url><loc>${SITE}/brief</loc></url><url><loc>${SITE}/llms.txt</loc></url></urlset>\n`, { headers: { "Content-Type": "application/xml" } });
    if (p === "/favicon.ico") return new Response(null, { status: 204 });
    if (p === "/app.js") return new Response(APP_JS, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    if (["/advent", "/advent/", "/advent/rack"].includes(p)) return new Response((p === "/advent/rack" ? rackPage : adventPage)(SITE), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin" } });
    if (p === "/advent.js") return new Response(ADVENT_APP, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    if (p === "/advent/door") {
      const d = door(+url.searchParams.get("n"), +url.searchParams.get("year"), instant(url).t, url.searchParams.get("set") || "workshop");
      return new Response(JSON.stringify(d.body), { status: d.status, headers: { "Content-Type": "application/json", "Cache-Control": d.status === 200 ? "public, max-age=300" : "no-store" } });
    }
    if (p === "/detail.json") return new Response(DETAIL, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=604800" } });
    if (p === "/api/radar-frames") {
      // RainViewer's latest radar frame, cached 5 minutes so every visitor doesn't ask them.
      try {
        const r = await fetch("https://api.rainviewer.com/public/weather-maps.json", { cf: { cacheTtl: 300, cacheEverything: true } });
        const d = await r.json(), last = d.radar?.past?.at(-1);
        return new Response(JSON.stringify({ host: d.host, path: last?.path || null, time: last?.time || null }), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=120" } });
      } catch (e) { console.error("radar frames failed", e.message); return new Response('{"path":null}', { status: 502, headers: { "Content-Type": "application/json" } }); }
    }
    if (p === "/bedtime.ics") {
      const w = await where(req, url);
      if (w.approx || w.notFound) return text("Give a place: q=City, ST, or lat, lon and tz.\n", 400, 0);
      return new Response(bedtimeIcs(w.loc), { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="santa-bedtime.ics"', "Cache-Control": "public, max-age=3600" } });
    }
    if (p === "/api/route") {
      const y = +url.searchParams.get("year") || seasonYear(Date.now());
      if (y < 2000 || y > 2100) return text("Use year=YYYY.\n", 400);
      return new Response(routeJson(y), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=86400", "Access-Control-Allow-Origin": "*" } });
    }
    if (!["/", "/index.html", "/brief", "/api/brief", "/api/santa"].includes(p)) return text("Not found. Try / or /brief.\n", 404, 3600);
    if (req.method !== "GET" && req.method !== "HEAD") return text("Use GET.\n", 405);
    const w = await where(req, url), { t, preview } = instant(url);
    // Located by IP: don't share the response between people.
    const cache = w.approx ? "private, max-age=60" : "public, max-age=60";
    let r;
    try { r = await report(w.loc, t, { weather: p !== "/api/santa" || url.searchParams.get("weather") !== "0" }); }
    catch (e) { console.error("report failed", e.stack || e.message); return text("The Santa tracker isn't answering right now. Try again in a minute.\n", 502, 0); }
    if (w.notFound) r.notFound = `Couldn't find "${w.q}", so this is for ${HOME.name}. Try "City, ST", "City, Country" or a ZIP code.`;
    if (preview) r.preview = true;
    if (p === "/api/santa") return new Response(JSON.stringify(r), { headers: { "Content-Type": "application/json", "Cache-Control": cache, "Access-Control-Allow-Origin": "*" } });
    if (p === "/brief" || p === "/api/brief") {
      const head = [r.notFound, preview ? `Preview of ${r.at}.` : "", w.approx ? `Place: ${w.loc.name}, from your connection. Add q=City, ST for another place.` : ""].filter(Boolean);
      return new Response((head.length ? head.join(" ") + "\n\n" : "") + briefText(r, SITE) + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": cache, "Access-Control-Allow-Origin": "*" } });
    }
    return new Response(page(r, { q: w.q || "", approx: w.approx, site: SITE }), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": cache, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin" } });
  },
};
