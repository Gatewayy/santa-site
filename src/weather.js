// Weather from Open-Meteo (https://open-meteo.com, CC BY 4.0, free for non-commercial use), edge-cached.
// Three uses: the weather where Santa is right now, the weather at your place when he's due, and Alert, Nunavut,
// the closest town to the North Pole.
const UA = { "User-Agent": "santa.gatewayy.net (https://santa.gatewayy.net)" };
async function om(url, ttl) {
  const r = await fetch(url, { headers: UA, cf: { cacheTtl: ttl, cacheEverything: true } });
  if (!r.ok) throw new Error(`Open-Meteo ${r.status}`);
  return r.json();
}
const UNITS = "temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch";
export const ALERT = { place: "Alert, Nunavut", lat: 82.502, lon: -62.348 };

const WORDS = { 0: "clear", 1: "mostly clear", 2: "partly cloudy", 3: "cloudy", 45: "foggy", 48: "foggy with frost", 51: "light drizzle", 53: "drizzle", 55: "heavy drizzle",
  56: "freezing drizzle", 57: "freezing drizzle", 61: "light rain", 63: "rain", 65: "heavy rain", 66: "freezing rain", 67: "heavy freezing rain", 71: "light snow", 73: "snow",
  75: "heavy snow", 77: "snow grains", 80: "rain showers", 81: "rain showers", 82: "heavy rain showers", 85: "snow showers", 86: "heavy snow showers", 95: "thunderstorms",
  96: "thunderstorms with hail", 99: "thunderstorms with hail" };
export const sky = (code) => WORDS[code] ?? "unknown";
const fc = (f) => `${Math.round(f)}°F (${Math.round((f - 32) * 5 / 9)}°C)`;

// A word about flying conditions for a sleigh, from the weather code, gusts and visibility (feet; Open-Meteo gives snow depth in feet too with these units).
export function sleighWord(code, gust, vis) {
  if ([95, 96, 99].includes(code)) return "Thunderstorms: Santa will steer the sleigh around them.";
  if ([56, 57, 66, 67].includes(code)) return "Freezing rain: slippery rooftops, so the reindeer will land carefully.";
  if (code === 45 || code === 48 || (vis != null && vis < 5280)) return "Foggy: a job for Rudolph's nose.";
  if (gust != null && gust >= 45) return "Very windy: a bumpy ride for the reindeer.";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snowing: just right for a sleigh.";
  if (gust != null && gust >= 30) return "Breezy: the reindeer will have to pull a bit harder.";
  if ([61, 63, 65, 80, 81, 82, 51, 53, 55].includes(code)) return "Wet: Santa's coat will get damp, but the sleigh flies fine.";
  return "Good flying weather.";
}

export async function nowAt(lat, lon) {
  const r = (Math.round(lat * 4) / 4).toFixed(2), o = (Math.round(lon * 4) / 4).toFixed(2); // ~15-mile grid keeps the cache useful
  const d = await om(`https://api.open-meteo.com/v1/forecast?latitude=${r}&longitude=${o}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,visibility,snow_depth&${UNITS}&timezone=auto`, 900);
  const c = d.current || {};
  return { temp: c.temperature_2m, feels: c.apparent_temperature, code: c.weather_code, sky: sky(c.weather_code), wind: c.wind_speed_10m, gust: c.wind_gusts_10m,
    vis: c.visibility, snowDepth: c.snow_depth, time: c.time, tz: d.timezone,
    text: `${fc(c.temperature_2m)} and ${sky(c.weather_code)}, wind ${Math.round(c.wind_speed_10m)} mph${c.wind_gusts_10m >= c.wind_speed_10m + 8 ? ` gusting to ${Math.round(c.wind_gusts_10m)}` : ""}`,
    sleigh: sleighWord(c.weather_code, c.wind_gusts_10m, c.visibility) };
}

// The forecast hour nearest instant t at a place, and whether Christmas morning looks white (1 inch of snow on the
// ground at 7 a.m., the usual definition). Open-Meteo forecasts 16 days ahead.
export async function forecastAt(lat, lon, t) {
  const d = await om(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,wind_speed_10m,wind_gusts_10m,visibility,snow_depth&${UNITS}&timezone=GMT&forecast_days=16`, 1800);
  const h = d.hourly; if (!h?.time?.length) return null;
  const want = Math.round(t / 3600e3) * 3600e3;
  const i = h.time.findIndex((x) => Date.parse(x + "Z") === want);
  if (i < 0) return { tooFar: Date.parse(h.time.at(-1) + "Z") < want };
  const out = { temp: h.temperature_2m[i], feels: h.apparent_temperature[i], code: h.weather_code[i], sky: sky(h.weather_code[i]), pop: h.precipitation_probability?.[i],
    wind: h.wind_speed_10m[i], gust: h.wind_gusts_10m[i], vis: h.visibility?.[i] };
  out.text = `${fc(out.temp)}, ${out.sky}${out.pop != null && out.pop >= 20 ? `, ${out.pop}% chance of rain or snow` : ""}, wind ${Math.round(out.wind)} mph${out.gust >= out.wind + 8 ? ` gusting to ${Math.round(out.gust)}` : ""}`;
  if (out.feels != null && Math.abs(out.feels - out.temp) >= 5) out.text += `, feels like ${Math.round(out.feels)}°F`;
  out.sleigh = sleighWord(out.code, out.gust, out.vis);
  // Snow on the ground about 8 hours after midnight arrival = around 7-8 a.m. Christmas morning.
  const j = h.time.findIndex((x) => Date.parse(x + "Z") === want + 7 * 3600e3);
  if (j >= 0 && h.snow_depth?.[j] != null) out.white = h.snow_depth[j] * 12 >= 1 ? `Yes: about ${Math.round(h.snow_depth[j] * 12)} inches of snow on the ground Christmas morning.` : "Probably not: less than an inch of snow on the ground Christmas morning.";
  return out;
}

export const fmtTemp = fc;
