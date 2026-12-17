// Builds one report (used by the page, /brief and /api/santa) for a place and an instant.
import { whereAt, etaFor, night, seasonYear, miles } from "./route.js";
import { nowAt, forecastAt, ALERT } from "./weather.js";

const n0 = (x) => Math.round(x).toLocaleString("en-US");
export function clock(tz) {
  const f = (o) => new Intl.DateTimeFormat("en-US", { timeZone: tz, ...o });
  const time = f({ hour: "numeric", minute: "2-digit" }), day = f({ weekday: "long", month: "long", day: "numeric" }), zone = f({ timeZoneName: "short" });
  return {
    time: (t) => time.format(t).replace("AM", "a.m.").replace("PM", "p.m."),
    day: (t) => day.format(t),
    zone: (t) => (zone.formatToParts(t).find((p) => p.type === "timeZoneName")?.value || tz).replace(/^GMT\+0$/, "GMT"),
  };
}
export function span(ms) {
  const m = Math.max(0, Math.round(ms / 60e3)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  const part = (v, w) => v ? `${v} ${w}${v === 1 ? "" : "s"}` : "";
  return [part(d, "day"), part(h, "hour"), d ? "" : part(mm, "minute")].filter(Boolean).join(", ") || "less than a minute";
}

export async function report(loc, t, { weather = true } = {}) {
  const year = seasonYear(t), w = whereAt(t, year), n = night(year), c = clock(loc.tz);
  const when = (x) => `${c.time(x)}${c.day(x) === c.day(t) ? "" : ` on ${c.day(x)}`}`;
  let now;
  if (w.phase === "before") now = `Santa is at the North Pole getting ready. He leaves in ${span(w.untilLiftoff)}, at ${c.time(n.liftoff)} on ${c.day(n.liftoff)} your time.`;
  else if (w.phase === "home") now = t < Date.UTC(year, 11, 26) ? `Santa is back at the North Pole. He made ${n0(n.stops.length)} stops and flew about ${n0(n.totalMiles)} miles. Merry Christmas!` : `Santa is resting at the North Pole until next Christmas Eve.`;
  else if (w.phase === "delivering") now = `Santa is delivering presents in ${w.at.place}.`;
  else if (w.phase === "going-home") now = `Santa is flying home to the North Pole after his last stop, ${w.from.place}.`;
  else now = `Santa is flying ${w.heading} from ${w.from.place} toward ${w.to.place}.`;
  const live = w.phase !== "before" && w.phase !== "home";

  const eta = etaFor(loc, year), arrived = t >= eta.t;
  const you = { eta: new Date(eta.t).toISOString(), local: when(eta.t), before: eta.before, nearest: eta.nearest.place, nearestMiles: eta.nearestMiles, bedtime: `at ${c.time(eta.t - 3600e3)} on ${c.day(eta.t - 3600e3)}` };
  you.text = arrived && t < n.landing + 864e5
    ? `Santa reached ${loc.name} at about ${c.time(eta.t)}. Sweet dreams!`
    : `Santa should reach ${loc.name} at about ${c.time(eta.t)} on ${c.day(eta.t)}, after ${n0(eta.before)} other stops. Be asleep by then!`;
  if (!arrived && live) you.text += ` That's ${span(eta.t - t)} from now.`;

  const next = live ? n.stops.filter((s) => s.t > t).slice(0, 5).map((s) => ({ place: s.place, at: new Date(s.t).toISOString(), local: when(s.t) })) : [];
  const recent = live ? n.stops.filter((s) => s.t <= t).slice(-5).reverse().map((s) => ({ place: s.place, at: new Date(s.t).toISOString(), local: when(s.t) })) : [];

  const out = { phase: w.phase, live, year, now, lat: +w.lat.toFixed(3), lon: +w.lon.toFixed(3), place: loc,
    stats: { stops: w.phase === "home" ? n.stops.length : (w.done || 0), totalStops: n.stops.length, miles: Math.round(w.phase === "home" ? n.totalMiles : (w.miles || 0)), presents: w.phase === "home" ? n.totalPresents : (w.presents || 0) },
    liftoff: new Date(n.liftoff).toISOString(), landing: new Date(n.landing).toISOString(), liftoffLocal: `${c.time(n.liftoff)} on ${c.day(n.liftoff)}`,
    you, next, recent, zone: c.zone(t), at: new Date(t).toISOString() };
  if (weather) {
    const jobs = [
      live ? nowAt(w.lat, w.lon).then((x) => { out.santaWeather = x; }) : null,
      forecastAt(loc.lat, loc.lon, eta.t).then((x) => { out.visitWeather = x; }),
      nowAt(ALERT.lat, ALERT.lon).then((x) => { out.poleWeather = { ...x, place: ALERT.place, milesFromPole: Math.round(miles(ALERT, { lat: 90, lon: 0 })) }; }),
    ].filter(Boolean).map((p) => p.catch((e) => console.error("weather failed", e.message)));
    await Promise.all(jobs);
  }
  return out;
}

// Plain text for /brief.
export function briefText(r, site) {
  const L = [r.now];
  if (r.live) L.push(`So far: ${r.stats.stops.toLocaleString("en-US")} of ${r.stats.totalStops.toLocaleString("en-US")} stops, about ${r.stats.miles.toLocaleString("en-US")} miles flown, about ${r.stats.presents.toLocaleString("en-US")} presents delivered.`);
  if (r.santaWeather) L.push(`Weather where Santa is: ${r.santaWeather.text}. ${r.santaWeather.sleigh}`);
  if (r.next.length) L.push(`Next stops (times ${r.zone}): ${r.next.map((s) => `${s.place} at ${s.local}`).join("; ")}.`);
  L.push("", r.you.text);
  const v = r.visitWeather;
  if (v && !v.tooFar && v.text) { L.push(`Weather for his visit: ${v.text}. ${v.sleigh}`); if (v.white) L.push(`White Christmas? ${v.white}`); }
  else if (v?.tooFar) L.push("The forecast for his visit comes within about two weeks of Christmas Eve.");
  if (Date.parse(r.you.eta) > Date.parse(r.at)) L.push(`Bedtime reminder for your calendar, an hour before he's due (${r.you.bedtime}): ${site}/bedtime.ics?lat=${r.place.lat}&lon=${r.place.lon}&tz=${encodeURIComponent(r.place.tz)}&name=${encodeURIComponent(r.place.name)}`);
  if (r.poleWeather) L.push("", `At the North Pole: it's ${r.poleWeather.text} at ${r.poleWeather.place}, the closest town, ${r.poleWeather.milesFromPole} miles from the Pole. The sun stays down there all winter.`);
  L.push("", "This is our own simulated route: Santa reaches each place around midnight on its own clock. For the official trackers: NORAD Tracks Santa, https://www.noradsanta.org (phone 1-877-446-6723 on Christmas Eve), and Google's Santa Tracker, https://santatracker.google.com.",
    `Weather: Open-Meteo (CC BY 4.0). Places: GeoNames (CC BY 4.0). Page: ${site}/?q=${encodeURIComponent(r.place.name)}. Any place: ${site}/brief?q=City,%20ST. From santa.gatewayy.net.`);
  return L.join("\n").replace(/m\.\./g, "m.");
}
