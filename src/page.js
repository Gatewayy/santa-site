// The page. Everything is server-rendered; on Christmas Eve a small script asks /api/santa every minute and
// rewrites the "right now" section in place (same markup as here). It only speaks new stops if asked to.
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const n0 = (x) => Math.round(x).toLocaleString("en-US");
export const UMAMI_ID = "0265ef04-8958-4b14-adc7-7bf089739dc2"; // Umami "Santa" on stats.gatewayy.net

export const CSS = `html{font-size:clamp(1rem,.94rem + .16vw,1.15rem)}
:root{color-scheme:light dark;--bg:#f7f4ee;--ink:#1d2430;--muted:#4f5868;--card:#fff;--line:#d9d3c7;--red:#a3142a;--green:#1f6b3a;--link:#9c1328;--gold:#7a5a00}
@media (prefers-color-scheme:dark){:root{--bg:#0b1426;--ink:#eef2f8;--muted:#b4bfd0;--card:#12203a;--line:#2a3b5c;--red:#ff8a99;--green:#7fd8a0;--link:#ffb3bd;--gold:#ffd36b}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
@media (prefers-color-scheme:dark){body{background:radial-gradient(1200px 500px at 70% -10%,#1b3263 0%,transparent 60%),var(--bg)}}
main,footer{max-width:44rem;margin:0 auto;padding:0 max(1rem,env(safe-area-inset-right)) 0 max(1rem,env(safe-area-inset-left))}main{padding-top:max(1.5rem,env(safe-area-inset-top))}
h1{font-size:2rem;line-height:1.2;margin:.2rem 0 .3rem;color:var(--red)}h2{font-size:1.3rem;margin:2rem 0 .5rem;color:var(--green)}h3{font-size:1.05rem;margin:1.2rem 0 .3rem}
a{color:var(--link)}a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.lead{font-size:1.1rem;margin:.2rem 0 .8rem}.small,.meta{color:var(--muted);font-size:.92rem}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:1rem 1.1rem;margin:.8rem 0}
.now{font-size:1.25rem;font-weight:600;margin:.2rem 0}.stats{display:flex;flex-wrap:wrap;gap:.4rem 1.4rem;list-style:none;padding:0;margin:.6rem 0}
.stats b{font-size:1.15rem}.note{border-left:4px solid var(--red);padding:.4rem .8rem;background:var(--card)}
form{display:flex;flex-wrap:wrap;gap:.5rem;align-items:end;margin:.6rem 0}label{display:block;font-weight:600}
input[type=text]{font:inherit;padding:.5rem .6rem;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);min-width:15rem}
button{font:inherit;padding:.5rem 1rem;border-radius:8px;border:1px solid var(--red);background:var(--red);color:#fff;cursor:pointer}
@media (prefers-color-scheme:dark){button{color:#0b1426}}
.check{display:flex;gap:.5rem;align-items:center;font-weight:400}ol.route{padding-left:2.6rem}details{margin:.6rem 0}summary{cursor:pointer;font-weight:600}
[hidden]{display:none!important}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
footer.sf{margin-top:3rem;padding-bottom:2rem;border-top:1px solid var(--line)}footer.sf h2{font-size:1rem;color:var(--ink);margin:1.2rem 0 .2rem}
.snow{letter-spacing:.3rem;color:var(--muted)}
figure.sky{margin:.6rem 0}figure.sky canvas{display:block;width:100%;aspect-ratio:2/1;border-radius:12px;border:1px solid var(--line);background:#071225}
figure.sky figcaption{margin-top:.4rem;font-weight:600}
#sky-stage:fullscreen,#sky-stage.big{background:#071225;color:#eef2f8;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:0 max(.6rem,env(safe-area-inset-right)) max(.8rem,env(safe-area-inset-bottom)) max(.6rem,env(safe-area-inset-left));overflow:hidden}
#sky-stage.big{position:fixed;inset:0;z-index:1000}
#sky-stage:fullscreen figure.sky,#sky-stage.big figure.sky{margin:0;width:100%;display:contents}
#sky-stage:fullscreen figure.sky canvas,#sky-stage.big figure.sky canvas{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;border:0;border-radius:0;z-index:0}
#sky-stage:fullscreen::before,#sky-stage.big::before{content:"";position:absolute;left:0;right:0;bottom:0;height:14rem;background:linear-gradient(to bottom,rgba(7,18,37,0),rgba(7,18,37,.88) 55%);z-index:1;pointer-events:none}
#sky-stage:fullscreen figcaption,#sky-stage.big figcaption,#sky-stage:fullscreen .turn,#sky-stage.big .turn,#sky-stage:fullscreen .sky-ctl,#sky-stage.big .sky-ctl{position:relative;z-index:2;text-align:center;justify-content:center;text-shadow:0 1px 3px #000}
#sky-stage:fullscreen button,#sky-stage.big button{background:#12203a;color:#eef2f8;border-color:#2a3b5c;text-shadow:none}
#sky-stage:fullscreen button[aria-pressed=true],#sky-stage.big button[aria-pressed=true]{background:#ffd36b;color:#071225;border-color:#ffd36b}
html.big-on,html.big-on body{overflow:hidden;background:#071225}
#sky-stage .turn{display:none;margin:.2rem 0 0;font-size:.9rem;color:#c9d3e3}
@media (orientation:portrait) and (max-width:48rem){#sky-stage:fullscreen .turn,#sky-stage.big .turn{display:block}}.sky-ctl{display:flex;flex-wrap:wrap;gap:.6rem 1rem;align-items:center;margin:.4rem 0}
.seg{display:inline-flex;gap:0}.seg button{border-radius:0}.seg button:first-child{border-radius:8px 0 0 8px}.seg button:last-child{border-radius:0 8px 8px 0}.seg button+button{border-left-width:0}button:disabled{opacity:.5;cursor:default}.vol{display:flex;gap:.5rem;align-items:center;font-weight:400}button[aria-pressed=true]{background:var(--green);border-color:var(--green)}`;

// The "right now" card. The page script builds the same markup from /api/santa (keep the two in step).
export function nowHtml(r) {
  const s = r.stats;
  let h = `<p class="now" id="santa-now">${esc(r.now)}</p>`;
  if (r.live) h += `<ul class="stats"><li><b>${n0(s.stops)}</b> of ${n0(s.totalStops)} stops</li><li><b>${n0(s.miles)}</b> miles flown</li><li><b>${n0(s.presents)}</b> presents delivered</li></ul>`;
  if (r.santaWeather) h += `<p><strong>Weather where Santa is:</strong> ${esc(r.santaWeather.text)}. ${esc(r.santaWeather.sleigh)}</p>`;
  if (r.next.length) h += `<h3>Next stops</h3><ol>${r.next.map((x) => `<li>${esc(x.place)}, ${esc(x.local)}</li>`).join("")}</ol>`;
  if (r.recent.length) h += `<h3>Just visited</h3><ul>${r.recent.map((x) => `<li>${esc(x.place)}, ${esc(x.local)}</li>`).join("")}</ul>`;
  if (r.live) h += `<p class="small">Times are ${esc(r.zone)}. Updated ${esc(new Date(r.at).toLocaleTimeString("en-US", { timeZone: r.place.tz, hour: "numeric", minute: "2-digit" }).replace("AM", "a.m.").replace("PM", "p.m."))}.</p>`;
  return h;
}

// The advent calendar's link shows December 1 to January 6 in the visitor's time zone.
function adventSeason(at, tz) {
  const [m, d] = new Intl.DateTimeFormat("en-US", { timeZone: tz, month: "numeric", day: "numeric" }).format(new Date(at)).split("/").map(Number);
  return m === 12 || (m === 1 && d <= 6);
}

export function page(r, { q, approx, site }) {
  const v = r.visitWeather, pw = r.poleWeather;
  const visit = v && !v.tooFar && v.text ? `<p><strong>Weather for his visit:</strong> ${esc(v.text)}. ${esc(v.sleigh)}</p>${v.white ? `<p><strong>White Christmas?</strong> ${esc(v.white)}</p>` : ""}`
    : v?.tooFar ? `<p>The forecast for his visit shows up within about two weeks of Christmas Eve.</p>` : "";
  const selfLink = `/?q=${encodeURIComponent(r.place.name)}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Santa Tracker"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#071225">
<title>Santa Tracker, with the weather | santa.gatewayy.net</title>
<meta name="description" content="Follow Santa's sleigh on Christmas Eve, find out when he reaches your town, and check the weather for his visit. Written to work well with a screen reader.">
<meta name="theme-color" content="#f7f4ee" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0b1426" media="(prefers-color-scheme: dark)">
<link rel="alternate" type="text/plain" href="/brief" title="Plain-text summary for assistants"><link rel="canonical" href="${site}/">
${UMAMI_ID ? `<script async defer src="https://stats.gatewayy.net/script.js" data-website-id="${UMAMI_ID}" data-domains="santa.gatewayy.net" data-performance="true" data-do-not-track="true"></script>` : ""}
<style>${CSS}</style></head><body><main>
<p class="snow" aria-hidden="true">✶ ✷ ✶ ✷ ✶</p>
<h1>Santa Tracker</h1>
<p class="lead">Follow Santa's sleigh around the world on Christmas Eve, find out when he'll reach your town, and check the weather for his visit.</p>
${r.preview ? `<p class="note" role="status">This is a preview of ${esc(new Date(r.at).toLocaleString("en-US", { timeZone: r.place.tz, dateStyle: "full", timeStyle: "short" }))}. <a href="${esc(selfLink)}">See right now</a>.</p>` : ""}
${r.notFound ? `<p class="note" role="status">${esc(r.notFound)}</p>` : ""}
${adventSeason(r.at, r.place.tz) ? `<p><a href="/advent">Open the Workshop Advent Calendar</a>: 24 little doors, one silly surprise a day.</p>` : ""}

<h2 id="now-h">Where's Santa right now?</h2>
<div class="card" id="now-card" data-live="${r.live ? 1 : 0}" data-liftoff="${esc(r.liftoff)}">${nowHtml(r)}</div>
<form id="live-form" hidden><button type="button" id="refresh">Check again</button><label class="check"><input type="checkbox" id="speak"> Read out each new stop</label></form>
<div id="announce" class="vh" aria-live="polite"></div>
<p class="note" id="bedtime-banner" role="alert" hidden></p>

<section id="sky-sec" aria-labelledby="sky-h" hidden data-tz="${esc(r.place.tz)}" data-year="${r.year}"${r.preview ? ` data-at="${esc(r.at)}"` : ""}>
<h2 id="sky-h">Santa's sky map</h2>
<div id="sky-stage"><figure class="sky"><canvas id="sky" aria-hidden="true"></canvas><figcaption id="sky-cap">Loading the map.</figcaption></figure>
<p class="turn">Turn your phone sideways to see the whole world at once.</p>
<div class="sky-ctl"><div class="seg" role="group" aria-label="Map view"><button type="button" id="cam-world" aria-pressed="true">Whole world</button><button type="button" id="cam-follow" aria-pressed="false">Follow Santa</button></div><div class="seg" role="group" aria-label="Zoom"><button type="button" id="zoom-out" aria-label="Zoom out" disabled>−</button><button type="button" id="zoom-in" aria-label="Zoom in">+</button></div><button type="button" id="full">Full screen</button></div></div>
<div class="sky-ctl"><button type="button" id="practice">Watch a practice flight</button><button type="button" id="radar-btn">Show weather radar</button></div>
<p class="small" id="radar-cap"></p>
<h3 id="radio-h">North Pole Radio</h3>
<div class="sky-ctl"><button type="button" id="radio">Turn on North Pole Radio</button><label class="vol" for="vol">Volume <input type="range" id="vol" min="0" max="100" value="40"></label></div>
<div class="sky-ctl"><div class="seg" role="group" aria-labelledby="radio-h"><button type="button" data-station="0" aria-pressed="true">88.1 Carols</button><button type="button" data-station="1" aria-pressed="false">101.2 Sleigh Ride</button><button type="button" data-station="2" aria-pressed="false">123.45 North Pole Dispatch</button></div></div>
<p id="radio-now" role="status">The radio is off.</p>
<p class="small">A picture of Santa's sleigh crossing the world, with the places he's visited lit in gold and presents tossed out at each stop. Follow Santa zooms in and keeps the sleigh in the middle, with the names of the places around him. Zoomed in close, the map shows coastlines, borders, state lines and more towns. The practice flight shows the whole night in about a minute. The weather radar shows rain and snow around the world right now. North Pole Radio has three stations: carols, the sounds of a sleigh ride, and North Pole Dispatch, which reads where Santa is every minute in your browser's voice. Everything you hear is made by this page; it only starts when you choose it, and Escape stops it.</p>
</section>

<h2 id="you-h">When will Santa reach you?</h2>
<form method="get" action="/" role="search" aria-labelledby="you-h"><div><label for="q">Your town</label><input type="text" id="q" name="q" value="${esc(q)}" placeholder="City, ST or ZIP code" autocomplete="address-level2"></div><button type="submit">Find out</button></form>
<div class="card"><p>${esc(r.you.text)}</p>${visit}
${new Date(r.you.eta).getTime() > Date.parse(r.at) ? `<h3>Bedtime reminder</h3><p><a href="/bedtime.ics?lat=${r.place.lat}&amp;lon=${r.place.lon}&amp;tz=${encodeURIComponent(r.place.tz)}&amp;name=${encodeURIComponent(r.place.name)}">Add a bedtime reminder to your calendar</a>: it goes off an hour before Santa is due, ${esc(r.you.bedtime)}.</p>
<p><button type="button" id="bedtime" data-eta="${esc(r.you.eta)}" data-place="${esc(r.place.name)}">Remind me here an hour before</button></p><p class="small" id="bedtime-note" aria-live="polite"></p>` : ""}
<p class="small">${approx ? `Place found from your connection: ${esc(r.place.name)}. Type your town if that's wrong. ` : ""}The closest stop on Santa's list is ${esc(r.you.nearest)}${r.you.nearestMiles > 1 ? `, about ${n0(r.you.nearestMiles)} miles away` : ""}. Santa visits every home, not only the places on the list.</p></div>

<h2 id="pole-h">Weather at the North Pole</h2>
<div class="card">${pw ? `<p>It's ${esc(pw.text)} at ${esc(pw.place)}, the closest town to the North Pole, ${n0(pw.milesFromPole)} miles away. The sun doesn't rise there from October to the end of February, so the elves work by lamplight.</p>` : `<p>The North Pole weather isn't available right now.</p>`}
<p>Santa leaves at ${esc(r.liftoffLocal)}, your time, and starts in the islands of Kiribati, where Christmas arrives first.</p></div>

<h2 id="others-h">The official Santa trackers</h2>
<ul><li><a href="https://www.noradsanta.org">NORAD Tracks Santa</a>, tracking him since 1955. On Christmas Eve you can call them at <a href="tel:+18774466723">1-877-HI-NORAD (1-877-446-6723)</a>.</li>
<li><a href="https://santatracker.google.com">Google Santa Tracker</a>, with games all December.</li>
<li><a href="https://northpoleradar.com">North Pole Radar</a>, a Santa tracker app with weather radar from Ryan Hall, Y'all.</li></ul>

<h2 id="how-h">How this tracker works</h2>
<p>This is our own simulation, made for fun. Santa leaves the North Pole on Christmas Eve, reaches each place close to midnight on its own clock, and works his way west around the world, ${n0(r.stats.totalStops)} stops in all, ending in American Samoa. The presents count adds up the people living in each place he's visited. The weather is real: it's the current forecast for where Santa is, for your town at the time he's due, and for Alert, Nunavut.</p>
<p>On Christmas Eve this page checks on Santa every minute. Turn on "Read out each new stop" if you'd like your screen reader to announce where he lands.</p>
</main>
<footer class="sf"><p>No ads, no accounts, no cookies. Visits and page speed are counted with my own self-hosted stats. Made by <a href="https://gatewayy.net">Brett Elliff</a>.</p>
<h2>Data and thanks</h2><p>Weather from <a href="https://open-meteo.com">Open-Meteo</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). Places from <a href="https://www.geonames.org">GeoNames</a> (CC BY 4.0). Maps from <a href="https://www.naturalearthdata.com">Natural Earth</a>. Weather radar by <a href="https://www.rainviewer.com/">RainViewer</a>.</p>
<h2>Tools</h2><p>Plain text for assistants: <a href="/brief">/brief</a> (<a href="/llms.txt">llms.txt</a> explains it). <a href="https://uptime.gatewayy.net/status/systems-status">Site status</a>.</p>
<h2>Support</h2><p><a href="https://ko-fi.com/brettelliff">Support these sites on Ko-fi</a>. They're free and ad-free.</p>
<h2>More sites by Brett</h2><p><a href="https://accessibleweather.com">accessibleweather.com</a>, the weather for screen readers; <a href="https://caniflytoday.com">caniflytoday.com</a>, flying weather; <a href="https://iss.gatewayy.net">iss.gatewayy.net</a>, when the space station passes over; <a href="https://gatewayy.net/projects/">all projects</a>.</p></footer>
<script>
(() => {
  const card = document.getElementById("now-card"), form = document.getElementById("live-form"), speak = document.getElementById("speak"), say = document.getElementById("announce");
  const liftoff = Date.parse(card.dataset.liftoff), params = new URLSearchParams(location.search);
  if (params.has("at")) return; // a preview stays still
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const n0 = (x) => Math.round(x).toLocaleString("en-US");
  try { speak.checked = localStorage.getItem("santa-speak") === "1"; } catch {}
  speak.addEventListener("change", () => { try { localStorage.setItem("santa-speak", speak.checked ? "1" : "0"); } catch {} });
  const place = ${JSON.stringify({ name: r.place.name, lat: r.place.lat, lon: r.place.lon, tz: r.place.tz })};
  let last = document.getElementById("santa-now").textContent;
  function html(r) {
    const s = r.stats;
    let h = '<p class="now" id="santa-now">' + esc(r.now) + '</p>';
    if (r.live) h += '<ul class="stats"><li><b>' + n0(s.stops) + '</b> of ' + n0(s.totalStops) + ' stops</li><li><b>' + n0(s.miles) + '</b> miles flown</li><li><b>' + n0(s.presents) + '</b> presents delivered</li></ul>';
    if (r.santaWeather) h += '<p><strong>Weather where Santa is:</strong> ' + esc(r.santaWeather.text) + '. ' + esc(r.santaWeather.sleigh) + '</p>';
    if (r.next.length) h += '<h3>Next stops</h3><ol>' + r.next.map((x) => '<li>' + esc(x.place) + ', ' + esc(x.local) + '</li>').join("") + '</ol>';
    if (r.recent.length) h += '<h3>Just visited</h3><ul>' + r.recent.map((x) => '<li>' + esc(x.place) + ', ' + esc(x.local) + '</li>').join("") + '</ul>';
    if (r.live) h += '<p class="small">Times are ' + esc(r.zone) + '. Updated ' + esc(new Date(r.at).toLocaleTimeString("en-US", { timeZone: place.tz, hour: "numeric", minute: "2-digit" }).replace("AM", "a.m.").replace("PM", "p.m.")) + '.</p>';
    return h;
  }
  async function update() {
    try {
      const u = "/api/santa?lat=" + place.lat + "&lon=" + place.lon + "&tz=" + encodeURIComponent(place.tz) + "&name=" + encodeURIComponent(place.name);
      const r = await (await fetch(u)).json();
      card.innerHTML = html(r);
      if (speak.checked && r.now !== last && r.phase === "delivering") say.textContent = r.now;
      last = r.now;
    } catch {}
  }
  const near = () => Date.now() > liftoff - 15 * 60e3 && Date.now() < liftoff + 30 * 3600e3;
  if (near() || card.dataset.live === "1") form.hidden = false;
  document.getElementById("refresh").addEventListener("click", update);
  setInterval(() => { if (near()) { form.hidden = false; update(); } }, 60e3);
})();
</script>
<script src="/app.js?v=10" defer></script>
</body></html>`;
}
