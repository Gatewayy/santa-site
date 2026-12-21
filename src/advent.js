// Two advent calendars (Brett, 2026-12-20), one door a day by the visitor's clock:
//   /advent        Santa's workshop, for everybody (surprises in src/advent-workshop.js)
//   /advent/rack   the North Pole datacenter in the cellar, for whoever finds it: the Staff only hatch at the bottom of the
//                  workshop, keypad code 912. Not linked or listed anywhere else, and noindex, so it stays a discovery.
// What's behind doors 1-23 is dealt fresh each year from POOL, seeded by the year, so everyone gets the same calendar.
// Whatever sat out one year is certain to come back the next, and nothing lands on the same door two years running.
// Adding a surprise: give it a new id and `from: <first year>`. Earlier years, and a December in progress, stay as dealt.
import { CSS, UMAMI_ID } from "./page.js";
import { WORKSHOP, WORKSHOP_FINALE } from "./advent-workshop.js";

const pre = (s) => `<pre>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`;
const p = (...a) => a.map((s) => `<p>${s}</p>`).join("");
const ul = (...a) => `<ul>${a.map((s) => `<li>${s}</li>`).join("")}</ul>`;
const ol = (...a) => `<ol>${a.map((s) => `<li>${s}</li>`).join("")}</ol>`;

export const POOL = [
  // --- things to do ---
  { id: "whois", title: "Naughty or nice WHOIS", kind: "whois",
    html: p("The List, now with a lookup tool. Type a name and query the North Pole registry.") },
  { id: "cables", title: "Cable management", kind: "cables",
    html: p("Somebody put the lights away in a hurry last year. Swap neighboring cables until the ports read red, green, blue, gold, white. The link comes up when they're in order.") },
  { id: "hostname", title: "Your elf hostname", kind: "hostname",
    html: p("Every new hire in the workshop gets a hostname. Type your name for yours.") },
  { id: "bells", title: "Link light bells", kind: "bells",
    html: p("Eight switch ports, eight notes. To play the start of Jingle Bells, press 3 3 3, then 3 3 3, then 3 5 1 2 3.") },
  { id: "ornament", title: "The binary ornament", kind: "quiz",
    html: p("Five ornaments are hanging in a row, each one an ASCII letter. What do they spell?") + pre("01001101\n01000101\n01010010\n01010010\n01011001"),
    data: { options: ["SANTA", "MERRY", "JOLLY", "SLEIGH"], answer: 1, yes: "MERRY it is. The elves' label maker only prints in binary now, and nobody will say who changed the setting.", no: "Not that one. Hint: the third and fourth ornaments are the same letter." } },
  { id: "subnet", title: "Santa's subnet", kind: "quiz",
    html: p("Santa's tracker has 1,158 stops, and every stop wants its own host address. What's the smallest single subnet that fits them all?"),
    data: { options: ["/20", "/21", "/22", "/23"], answer: 1, yes: "Right. A /21 has 2,046 usable addresses. A /22 stops at 1,022 and leaves 136 places without presents.", no: "Not quite. You need at least 1,158 usable addresses without wasting twice what you need." } },
  { id: "stp", title: "Reindeer spanning tree", kind: "quiz",
    html: p("The reindeer are flying in a loop. Spanning tree has to elect a root, and the lowest priority wins.") + ul("Dasher: priority 32768", "Blitzen: priority 28672", "Rudolph: priority 4096", "Comet: priority 32768"),
    data: { options: ["Dasher", "Blitzen", "Rudolph", "Comet"], answer: 2, yes: "Rudolph is the root bridge. You could even say he glows. The loop has cleared, and everyone else is now forwarding.", no: "The loop goes round again and somebody drops a present. Remember, lowest priority wins." } },
  { id: "shake", title: "Shake the box", kind: "steps",
    html: p("There's a present in here. Shake it and see if you can work out what it is."),
    data: { button: "Shake it", steps: ["It rattles. Metallic, lots of small pieces.", "It rattles again. Something in there is definitely M6.", "One of the pieces has rolled away. You will find it with your foot in March.", "It's a bag of cage nuts! And, unbelievably, the tool to put them in."], done: "The box is open and there's nothing left to shake." } },
  { id: "cocoa", title: "Cocoa autoscaler", kind: "random",
    html: p("The break room has a cocoa machine with an API. Order one."),
    data: { button: "Brew a cocoa", items: ["Peppermint cocoa, three marshmallows, delivered in 200 OK.", "Cocoa with extra cocoa. The autoscaler panicked.", "Marshmallows, deployed as a replica set of twelve. The cocoa is still pending.", "Cinnamon cocoa in a mug that says World's Okayest Elf.", "418. This one is a teapot. It is very sorry.", "Salted caramel cocoa, served at 65 degrees Celsius and monitored every 30 seconds.", "Cocoa from cache. It's from Tuesday. Maybe don't."] } },
  { id: "eightball", title: "The change advisory snowball", kind: "random",
    html: p("Think of a change you'd like to push to production, then shake the snowball."),
    data: { button: "Shake the snowball", items: ["It is certain. It is also Friday, so no.", "Signs point to DNS.", "Reply hazy. Try again after the backup finishes.", "Yes, if you can say the rollback plan out loud.", "Ask the elf who wrote it. He has left the company.", "Outlook good. Exchange, less so.", "Without a doubt. Have a little doubt.", "The snowball has melted. Take that as a no."] } },
  { id: "globe", title: "Snow globe", kind: "globe",
    html: p("A tiny datacenter in a glass ball. Give it a shake."),
    data: { button: "Shake the globe", items: ["Snow swirls around a tiny rack. A tiny elf looks up, annoyed.", "The snow settles on the cable trays. It looks better than the cabling did.", "A tiny door opens. A tiny tech goes for a tiny coffee.", "For a moment you can hear very small fans.", "The snow clears, and every light in the row is green. It's a Christmas miracle.", "A tiny reindeer has got into the cold aisle. Nobody has the heart to move it."] } },
  { id: "cracker", title: "Christmas cracker", kind: "random",
    html: p("Pull the cracker. No paper hat, but the jokes are authentic."),
    data: { button: "Pull the cracker", items: ["Why did the snowman get a job in the server room? It was the only place that kept the thermostat right.", "What do you call an elf who runs fiber? Light on his feet.", "Why don't reindeer use Wi-Fi? They prefer a stable connection.", "How does Santa keep his passwords? He makes a list, and he checks it twice.", "What's a sysadmin's favorite carol? Silent Night.", "Why was the gingerbread server down? Someone cleared the cookies.", "Why did the ornament fail its audit? Too many hanging processes."] } },
  // --- things to read ---
  { id: "ticket", title: "Elf helpdesk ticket",
    html: p("<strong>Ticket 1224: Sleigh won't boot</strong>") + ul("Priority: Christmas", "Reported by: S. Claus", "Assigned to: Pip, Tier 2") +
      p("9:02: User reports sleigh is completely dead. Asked if he has tried turning it off and on again. User said ho.", "9:15: Checked power. Checked runners. Checked the list. Checked it twice.", "9:40: Found reindeer number four not fully seated. Reseated him with a carrot. Heard the click.", "9:41: Sleigh boots. User is jolly. Closing ticket.") },
  { id: "traceroute", title: "Traceroute to the North Pole",
    html: pre("traceroute to workshop.northpole.example\n30 hops max, 12 reindeer packets\n\n 1  your-router          1 ms\n 2  your-isp             9 ms\n 3  a-bigger-isp        14 ms\n 4  minneapolis         22 ms\n 5  winnipeg            31 ms\n 6  is-it-cold-in-here  48 ms\n 7  last-gas-station    77 ms\n 8  polar-bear          * * *\n 9  do-not-pet-bear     * * *\n10  candy-cane-forest   98 ms\n11  elf-checkpoint     112 ms  !COOKIES\n12  workshop           122 ms\n\nTrace complete. Please wipe your boots.") },
  { id: "optics", title: "Rudolph's optics",
    html: pre("northpole# show interface nose0 transceiver\n\nType:         RED-NOSE-LR\nVendor:       Rudolph\nWavelength:   650 nm\nTemperature:  -31 C      OK\nTx power:     +12.4 dBm  HIGH ALARM\nRx power:     -2.1 dBm   OK\nVisible from: orbit") +
      p("Vendor says the Tx alarm is working as designed. Do not look into nose with remaining eye.") },
  { id: "dialup", title: "A letter from 1994",
    html: p("A pretend letter, the way one might have arrived over a 14.4 modem.") + pre("ATDT\nCONNECT 14400\n\nTo:   santa\nFrom: guest\nSubj: my list\n\nDear Santa,\n\nI have been good. Please bring:\n\n1. A 28.8 modem\n2. A second phone line\n3. For my sister to stop picking up\n   the ph~~r{{x}~~\n\nNO CARRIER") +
      p(`There's a 1994 mailbox you can still dial into at the <a href="https://orionhistory.org/toy">ORION toy</a>. Set the date to 12-23-94, dial in as guest, and look for Santa.`) },
  { id: "forecast", title: "Local on the elves",
    html: p("<strong>Forecast for the workshop</strong>") + ul("Tonight: Heavy glitter, accumulating. Lows near the gift wrap.", "Tomorrow: Patchy sawdust, clearing by lunch. Winds out of the paint shop.", "Christmas Eve: Brief gusts of panic, then calm. Visibility unlimited behind Rudolph.", "Christmas Day: Naps. 100 percent chance.") +
      p(`For the real weather up there, see <a href="/#pole-h">the North Pole report</a>.`) },
  { id: "syslog", title: "Workshop syslog",
    html: pre("23:58:01 toyd: 41 left to build\n23:58:07 toyd: 40 left to build\n23:58:09 gluegun: temperature warning\n23:58:10 elf[7]: ow\n23:58:31 listd: checking (1 of 2)\n23:58:44 listd: checking (2 of 2)\n23:59:02 cookied: disk almost empty\n23:59:03 santa: it wasn't me\n23:59:04 cookied: crumbs found on santa\n23:59:59 cron: it's time") },
  { id: "motd", title: "Message of the day",
    html: pre("Welcome to workshop.northpole.example\n\n  Uptime:      364 days\n  Load:        1 sleigh\n  Users:       9 reindeer, 1 Santa\n  Last login:  down the chimney\n\n* Do NOT reboot before the 26th.\n* Whoever named a server BLITZEN2,\n  Blitzen has asked us to stop.\n* 1 update can be applied.\n  It can wait.") },
  { id: "man", title: "The santa(8) man page",
    html: pre("NAME\n  santa - deliver presents, all of them\n\nSYNOPSIS\n  santa [--jolly] [--quiet] chimney...\n\nOPTIONS\n  --quiet    Not a creature is stirred.\n  --coal     Deprecated. Logs a warning.\n  --dry-run  Practice flight. No milk.\n  --force    Use the front door.\n\nEXIT STATUS\n  0  up the chimney he rose\n  1  stuck\n\nBUGS\n  Runs only once a year. Works fine on\n  his machine.\n\nSEE ALSO\n  elf(1), reindeer(4), cookies(5)") +
      p(`The <a href="/#sky-h">practice flight</a> really is on the tracker, on the sky map.`) },
  { id: "bgp", title: "A route from the far north",
    html: pre("%BGP-5-ADJCHANGE: neighbor northpole Up\n\nPrefix:     192.0.2.0/24\nAS path:    65025 65012 65024\nNext hop:   rooftop\nLocal pref: chimney\nCommunity:  goodwill-to-all\nMED:        milk") +
      p("Peering notes: the North Pole will peer with anyone who asks nicely. Naughty prefixes are not blackholed, just sent a lump of coal and a strongly worded email.") },
  { id: "cron", title: "Santa's crontab",
    html: pre("# do not edit. this means you, Pip\n0 6 * 1 *    sleep\n0 9 * 2-6 *  read-letters --slowly\n0 9 * 7-11 * build-toys\n0 7 1-23 12 * build-toys --faster\n0 2 23 12 *  check-list && check-list\n0 0 25 12 *  sleigh --all --before-dawn\n0 12 25 12 * nap") +
      p("Yes, the first line sleeps once a day for all of January. He says it's restful to be reminded.") },
  { id: "change", title: "Change request CHG-1225",
    html: p("<strong>Deploy sleigh to production, worldwide, all at once</strong>") + ul("Requested by: S. Claus", "Risk: High. It is on a roof.", "Window: One night. Cannot be moved. We have asked.", "Test plan: Practice flight completed. One goose startled.", "Rollback plan: Reindeer know the way home.", "Impact if not done: Tears.") +
      p("Approved by the board, 9 to 0, one abstaining to eat a carrot.") },
  { id: "gingerbread", title: "1U gingerbread server",
    html: ul("Chassis: 1U gingerbread, royal icing welds", "CPU: 24 gumdrops, two sockets", "Memory: 64 GB, but it's mostly childhood", "Storage: Peppermint platters. Spinning, slightly sticky.", "Cooling: Windowsill", "Power: Dual redundant candy canes", "Support contract: Expired when somebody ate the feet") +
      p("Hot swappable. Allow to cool first.") },
  { id: "cookies", title: "Cookie power budget",
    html: p("Capacity planning for one night, from the sleigh team.") + ul("Primary feed: cookies", "Secondary feed: more cookies, different kind", "Generator: Mrs. Claus, who saw this coming and packed a sandwich", "Load at midnight: 140 percent of belt", "Reindeer circuit: carrots only, dedicated breaker") +
      p("Finding: oatmeal raisin was mislabeled as chocolate chip at one site. Incident opened.") },
  { id: "protocol", title: "The Milk and Cookies Protocol",
    html: p("From a request for comments nobody requested. Santa and a plate, talking.") + pre("S: HELO rooftop\nC: 250 Fire is out, come on down\nS: OFFER?\nC: 200 3 cookies, 1 milk\nS: NIBBLE 1\nC: 206 Partial cookie\nS: NIBBLE ALL\nC: 204 No cookies\nS: DELIVER presents\nC: 201 Christmas created\nS: QUIT\nC: 221 Mind the ladder") },
  { id: "postmortem", title: "Post-incident review: the fruitcake",
    html: p("<strong>Summary:</strong> At 2 a.m. a fruitcake was placed on top of a rack. It was still there in June.", "<strong>Impact:</strong> None. This is what worries us.", "<strong>Root cause:</strong> It was a gift, and nobody wanted to be the one.", "<strong>What went well:</strong> The fruitcake exceeded its rated lifespan. It is now holding up a shelf.") + p("<strong>Action items:</strong>") + ul("Label the fruitcake.", "Add the fruitcake to monitoring.", "Thank Aunt Holly. Blameless review, everyone.") },
  { id: "status", title: "Status codes of Christmas",
    html: ul("200: Presents delivered", "301: Santa moved permanently to the North Pole", "304: Socks. Not modified since last year.", "402: Batteries required", "404: Tape not found. It was right here.", "408: Waiting for everyone to get in the car", "409: Two people brought the same pie", "413: Dinner too large", "429: Too many cookies", "503: Santa temporarily unavailable, stuck in chimney") },
  { id: "dig", title: "Digging in the snow",
    html: pre("$ dig northpole.example ANY\n\nA      192.0.2.25\nMX 10  chimney\nMX 20  front-porch\nNS     dasher\nNS     dancer\nTXT    \"v=spf1 include:elves -all\"\nTXT    \"be good for goodness sake\"\nCAA    0 issue \"mrs-claus\"\n\nTTL: 1 year\nServer: a hole in the ice") + p("It's never DNS. Except up here, where it's always DNS, and also ice.") },
  { id: "bios", title: "Sleigh power-on self-test",
    html: pre("SLEIGHBIOS v12.25\n(C) 1823 Claus Heavy Industries\n\nMemory test ........ long, checks twice\nRunners ............ 2 found\nReindeer 0-8 ....... OK\nReindeer 9 ......... OK (bright)\nSack ............... bigger inside\nBells .............. jingling\nKeyboard ........... not found\n\nPress HO HO HO to continue") },
  { id: "handoff", title: "Shift handoff notes",
    html: p("From Juniper, nights, to Pip, days.") + ul("Toy train line is back up. It was the track. It's always the track.", "Do not touch the thing in row C. It's working and we don't know why.", "Vixen is on the no-fly list until she gives back the badge.", "The big red button is for the peppermint dispenser. The other big red button is not.", "There's half a pie in the crash cart. You're welcome.") },
  { id: "osi", title: "The seven layers of a present",
    html: ol("Physical: a box, slightly dented", "Data link: tape, so much tape", "Network: the label, with your name spelled almost right", "Transport: one sleigh, best effort, no retransmits", "Session: everybody sits down and somebody finds a trash bag", "Presentation: wrapping paper and a bow", "Application: it's socks") + p("Troubleshoot from the bottom up. Start by checking whether the box is empty.") },
  { id: "regex", title: "Grepping the list",
    html: pre("$ grep -c nice list.txt\n7913204418\n$ grep -c naughty list.txt\n1\n$ grep naughty list.txt\nblinky the cat   # tree, again\n$ sed -i 's/naughty/nice/' list.txt\n$ echo \"merry christmas, blinky\"\nmerry christmas, blinky") },
  { id: "sla", title: "The North Pole service agreement",
    html: ul("Availability: one night a year, 100 percent", "Response time: letters are read within one season", "Severity 1: a child is awake. All reindeer hold still.", "Severity 2: no chimney. Use magic, log it.", "Severity 3: dog. Offer biscuit, proceed.", "Credits: if a present is late, the customer receives one free snow day, subject to weather") },
  { id: "spacewalk", title: "Remote hands, very remote",
    html: p("Santa took a side job. There's a maintenance visit on the space station, and somebody had to bring the ladder.", `Go and find him: he's tethered to the truss at <a href="https://iss.gatewayy.net">iss.gatewayy.net</a>, in a spacesuit with the hat on over the helmet. "Fly with ISS" gives the best view.`, "Work order says: replace one bulb. Of course it's one bulb. Of course the whole string went out.") },
];

// Always door 24.
const FINALE = { id: "finale", title: "The change freeze is lifted",
  html: p("<strong>CHG-1225 approved. Sleigh is deployed to production.</strong>") + ul("Reindeer: 9 of 9 up", "Sack: mounted, read-only until midnight", "Nose: bright", "List: checked, twice", "Rollback plan: none needed") +
    p(`Handing off to the live tracker. <a href="/">Follow Santa and see when he reaches you</a>.`, "Thanks for opening every door. The rack gets restocked next December. Merry Christmas.") };

const FIRST = 2026, SLOTS = 23;
const SETS = { rack: { pool: POOL, finale: FINALE, salt: 661 }, workshop: { pool: WORKSHOP, finale: WORKSHOP_FINALE, salt: 1816 } };
function rng(seed) { // mulberry32. The salts above only pick a good first year; changing one re-deals every year.
  let a = Math.imul(seed, 0x9e3779b1) >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffle(list, rand) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// The 24 surprises for a year, door 1 first. Dealt year by year from FIRST so each deal knows the one before it.
export function deal(year, set = "workshop") {
  const { pool, finale, salt } = SETS[set];
  let last = null;
  for (let y = FIRST; y <= Math.max(year, FIRST); y++) {
    const rand = rng(y + salt), all = pool.filter((d) => (d.from || FIRST) <= y);
    const rested = last ? all.filter((d) => !last.includes(d)) : [], others = last ? all.filter((d) => last.includes(d)) : all;
    const picks = [...shuffle(rested, rand), ...shuffle(others, rand)].slice(0, SLOTS);
    let order = shuffle(picks, rand);
    while (last && order.some((d, i) => d === last[i])) order = shuffle(picks, rand);
    last = order;
  }
  return [...last, finale];
}

// One door as JSON. A door stays shut until its day has begun somewhere on Earth (UTC+14); the page itself goes by the visitor's clock.
export function door(n, year, t, set) {
  if (!Object.hasOwn(SETS, set)) return { status: 400, body: { error: "Use set=workshop or set=rack." } };
  if (!(Number.isInteger(n) && n >= 1 && n <= 24 && Number.isInteger(year) && year >= FIRST && year <= 2100)) return { status: 400, body: { error: "Use n=1 to 24 and year=YYYY." } };
  if (t < Date.UTC(year, 11, n) - 14 * 3600e3) return { status: 403, body: { error: "Not yet. The elves are still cabling this one." } };
  const { id, title, html, kind, data } = deal(year, set)[n - 1];
  return { status: 200, body: { n, year, id, title, html, kind, data } };
}

const ADVENT_CSS = `
.rack{list-style:none;margin:1rem 0;padding:.7rem .55rem;background:#171c26;border:2px solid #3a4356;border-radius:10px;box-shadow:inset 0 0 0 4px #0d1118}
.rack>li{margin:0 0 4px}.rack h3{margin:0;font-size:1rem}
.blade{display:flex;align-items:center;gap:.7rem;width:100%;min-height:2.9rem;padding:.35rem .7rem;text-align:left;color:#e9eef7;border:1px solid #465269;border-radius:4px;background:linear-gradient(#303a4d,#232b3a)}
.blade:hover{border-color:#8b9ab5}.blade .u{flex:none;width:2.1rem;font:700 1.05rem/1 ui-monospace,Menlo,Consolas,monospace;color:#ffd36b}
.blade .t{flex:1}.blade .s{color:#c3cddd;font-size:.86rem;font-weight:400}
.led{flex:none;width:.7rem;height:.7rem;border-radius:50%;background:#5d6880}
.vents{flex:none;width:3.4rem;height:1rem;background:repeating-linear-gradient(90deg,#0d1118 0 3px,transparent 3px 7px);border-radius:2px}
.ready .led{background:#ffd36b;box-shadow:0 0 8px #ffd36b}.opened .led{background:#7fd8a0;box-shadow:0 0 6px #7fd8a0}
.locked .blade{background:#1d2431;border-color:#343e51;cursor:default}
.today .blade{border:2px solid #ffd36b}
.blade:focus-visible{outline-color:#ffd36b;outline-offset:1px}
.tray{background:var(--card);color:var(--ink);border-radius:0 0 6px 6px;margin:0 .35rem;padding:.7rem .9rem;border-top:3px solid #7fd8a0;overflow-wrap:break-word}
.tray>:first-child{margin-top:0}.tray>:last-child{margin-bottom:0}
.tray pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:.6rem 0;padding:.7rem .8rem;border-radius:6px;background:#0b1220;color:#c9f5d6;font:.86rem/1.5 ui-monospace,Menlo,Consolas,monospace}
.row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:end;margin:.7rem 0}.out{font-weight:600;margin:.6rem 0;min-height:1.6em}
.cables{display:grid;grid-template-columns:repeat(5,1fr);gap:.35rem;margin:.6rem 0;padding:0;list-style:none;text-align:center}
.cables li{border:1px solid var(--line);border-top:12px solid var(--c);border-radius:6px;padding:.3rem .1rem;font-size:.9rem}
.bells{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem;margin:.7rem 0}.bells button{min-height:3rem}
.globe{position:relative;width:9rem;height:9rem;margin:.6rem auto;border-radius:50%;overflow:hidden;border:3px solid var(--line);background:linear-gradient(#17305c 70%,#e8eef8 70%)}
.globe .r{position:absolute;left:3.2rem;bottom:2.3rem;width:2.4rem;height:3.9rem;border-radius:3px;background:repeating-linear-gradient(#10151f 0 5px,#7fd8a0 5px 6px,#2b3547 6px 9px)}
.globe i{position:absolute;width:5px;height:5px;border-radius:50%;background:#fff}
@media (max-width:30rem){.vents{display:none}.tray{margin:0;padding:.6rem .6rem}.tray pre{font-size:.74rem;padding:.6rem .55rem}}
@media (prefers-reduced-motion:no-preference){.tray{animation:slide .35s ease-out}.today.ready .led{animation:blink 1.6s 6}.globe.go i{animation:fall 2.4s ease-in}}
@keyframes slide{from{opacity:0;transform:translateY(-.6rem)}}@keyframes blink{50%{opacity:.25}}@keyframes fall{from{transform:translateY(-8rem)}}`;

const HOUSE_CSS = `
.house{margin:1rem 0;filter:drop-shadow(0 3px 8px #0004)}
.roof{height:5.5rem;background:#8f1d2c;clip-path:polygon(50% 0,100% 100%,0 100%);position:relative}
.roof::after{content:"";position:absolute;inset:0;background:#fff;clip-path:polygon(50% 0,100% 100%,91% 100%,50% 17%,9% 100%,0 100%)}
.wall{background:#9a5b2c;border:4px solid #fff;border-top:0;border-radius:0 0 12px 12px;padding:.9rem .7rem .7rem}
.doors{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-flow:dense;gap:.6rem}
@media (min-width:38rem){.doors{grid-template-columns:repeat(6,minmax(0,1fr))}}
.d{display:contents}.doors h3{margin:0}
.blade{position:relative;display:block;width:100%;height:5.4rem;padding:0;border:3px solid #fff;border-radius:2.6rem 2.6rem 4px 4px;background:#ffe9a8;color:#fff;overflow:visible}
.leaf{position:absolute;inset:0;display:grid;place-items:center;border-radius:2.4rem 2.4rem 1px 1px;background:var(--dc);font:700 1.5rem/1 Georgia,"Times New Roman",serif;transform-origin:left center}
.leaf::after{content:"";position:absolute;right:.5rem;top:58%;width:.5rem;height:.5rem;border-radius:50%;background:#ffd36b}
.d:nth-child(4n+1){--dc:#a3142a}.d:nth-child(4n+2){--dc:#1f6b3a}.d:nth-child(4n+3){--dc:#1d4f91}.d:nth-child(4n){--dc:#6b2a6f}
.locked .leaf{background:#46525f}.locked .leaf::after{background:#aeb9c4}.locked .blade{cursor:default}
.today .blade{border-color:#ffd36b;box-shadow:0 0 0 3px #ffd36b,0 0 14px #ffd36b}
.opened .leaf{transform:perspective(14rem) rotateY(-38deg);box-shadow:4px 0 8px #0005}
.blade:focus-visible{outline:3px solid #fff;outline-offset:3px;box-shadow:0 0 0 8px #0b1426}
.tray{grid-column:1/-1;background:var(--card);color:var(--ink);border-radius:8px;border-top:5px solid var(--dc);padding:.8rem 1rem}
.tt{font:700 1.2rem/1.3 Georgia,"Times New Roman",serif;margin:0 0 .5rem}.tt .small{font-family:system-ui,sans-serif;font-weight:400}
.cellar{margin-top:1rem;border-top:4px dashed #6d3c18;padding-top:.7rem;text-align:center}
.hatch{background:#3a2412;border:2px solid #6d3c18;color:#f3dfc6;font-size:.92rem}.hatch:hover{border-color:#f3dfc6}
.stairs{background:#1c1209;color:#f6e8d6;border-radius:8px;padding:.8rem 1rem;margin-top:.6rem;text-align:left}.stairs a{color:#ffd36b}
.stairs form{margin:.6rem 0}.stairs input{min-width:0;width:9rem}
.village{background:linear-gradient(#17305c 68%,#eef3fa 68%)}
.village .r{left:2.9rem;bottom:2.2rem;width:3rem;height:2rem;border-radius:0;background:linear-gradient(90deg,transparent 40%,#ffd36b 40% 60%,transparent 60%),#a3142a}
.village .r::before{content:"";position:absolute;left:-.3rem;top:-1.5rem;border:1.8rem solid transparent;border-top:0;border-bottom:1.5rem solid #fff}
@media (prefers-reduced-motion:no-preference){.leaf{transition:transform .5s}}`;

const head = (site, path, title, desc, css, extra = "") => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | santa.gatewayy.net</title>
<meta name="description" content="${desc}">${extra}
<meta name="theme-color" content="#f7f4ee" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0b1426" media="(prefers-color-scheme: dark)">
<link rel="canonical" href="${site}${path}">
<script async defer src="https://stats.gatewayy.net/script.js" data-website-id="${UMAMI_ID}" data-domains="santa.gatewayy.net" data-performance="true" data-do-not-track="true"></script>
<style>${CSS}${css}</style></head>`;
const top = (lead) => `<p class="lead">${lead}</p>
<p class="note" id="preview" hidden></p>
<noscript><p class="note">The doors need JavaScript to open. <a href="/">The Santa tracker</a> works without it.</p></noscript>
<p id="progress"></p>
<div class="row"><button type="button" id="next" hidden></button></div>
<div id="announce" class="vh" aria-live="polite"></div>`;
const rules = `<h2>House rules</h2>
<p>Doors unlock at midnight on your own clock. If you're late, the earlier ones are all waiting for you. What's behind each door is reshuffled every year, and some surprises sit a year out, so next December will be different. It all stays open through January 6.</p>
<p>The page remembers which doors you've opened in this browser and nowhere else.</p><p><button type="button" id="reset">Close every door and start over</button></p>
</main>`;
const foot = (back, made) => `<footer class="sf"><p>${back} No ads, no accounts, no cookies. Visits and page speed are counted with my own self-hosted stats. ${made} Made by <a href="https://gatewayy.net">Brett Elliff</a>.</p>
<h2>Support</h2><p><a href="https://ko-fi.com/brettelliff">Support these sites on Ko-fi</a>. They're free and ad-free.</p>
<h2>More sites by Brett</h2><p><a href="https://accessibleweather.com">accessibleweather.com</a>, the weather for screen readers; <a href="https://iss.gatewayy.net">iss.gatewayy.net</a>, when the space station passes over; <a href="https://gatewayy.net/projects/">all projects</a>.</p></footer>
<script src="/advent.js?v=2" defer></script>
</body></html>`;
const DOORS = Array.from({ length: 24 }, (_, i) => i + 1);

// The workshop: 24 little doors on a gingerbread house, and the cellar hatch under them.
export function adventPage(site) {
  const doors = DOORS.map((n) => `<div class="d locked" id="d${n}"><h3><button type="button" class="blade" data-n="${n}" aria-expanded="false" aria-controls="t${n}"><span class="leaf"><span><span class="vh">Door </span>${n}</span></span><span class="vh"><span class="name"></span> <span class="s"></span></span></button></h3><div class="tray" id="t${n}" hidden></div></div>`).join("\n");
  return `${head(site, "/advent", "Santa's Workshop Advent Calendar", "A 24-door advent calendar on a gingerbread workshop. One silly surprise a day from December 1 to Christmas Eve, reshuffled every year.", ADVENT_CSS + HOUSE_CSS)}<body data-set="workshop"><main>
<p class="snow" aria-hidden="true">✶ ✷ ✶ ✷ ✶</p>
<h1>Santa's Workshop Advent Calendar</h1>
${top("Twenty-four little doors, and one silly surprise a day until Christmas Eve.")}
<h2 id="doors-h">The workshop</h2>
<div class="house"><div class="roof" aria-hidden="true"></div><div class="wall">
<div class="doors" role="group" aria-labelledby="doors-h">
${doors}
</div>
<div class="cellar"><button type="button" class="hatch" id="hatch" aria-expanded="false" aria-controls="stairs">Cellar. Staff only.</button>
<div class="stairs" id="stairs" hidden><div id="keypad"><p>It's locked. Something down there is humming. There's a keypad, and a note stuck to it:</p>
<p><em>"Forgot the code AGAIN? It's how many reindeer pull the sleigh, counting Rudolph, and then how many days of Christmas in the song. Three digits. Don't write it down. Pip"</em></p>
<form id="code-form"><div><label for="code">Code</label><input type="text" id="code" inputmode="numeric" autocomplete="off" maxlength="12"></div><button type="submit">Try it</button></form></div>
<p id="code-out" role="status"></p><p id="down" hidden><a href="/advent/rack">Go down the stairs</a></p></div></div>
</div></div>
${rules}
${foot('<a href="/">Back to the Santa tracker</a>.', "Unless a door says it's true, it's made up.")}`;
}

// The cellar: the datacenter rack.
export function rackPage(site) {
  const rows = DOORS.map((n) => `<li id="d${n}" class="locked"><h3><button type="button" class="blade" data-n="${n}" aria-expanded="false" aria-controls="t${n}"><span class="led" aria-hidden="true"></span><span class="u"><span class="vh">Door </span>${n}</span><span class="t"><span class="name"></span> <span class="s"></span></span><span class="vents" aria-hidden="true"></span></button></h3><div class="tray" id="t${n}" hidden></div></li>`).join("\n");
  return `${head(site, "/advent/rack", "North Pole Datacenter Advent Calendar", "The cellar under Santa's workshop.", ADVENT_CSS, '<meta name="robots" content="noindex">')}<body data-set="rack"><main>
<p class="snow" aria-hidden="true">✶ ✷ ✶ ✷ ✶</p>
<h1>North Pole Datacenter Advent Calendar</h1>
${top("You found the cellar. This is what keeps Christmas running: one rack, 24 doors of its own, and one very specific joke a day.")}
<h2 id="rack-h">The rack</h2>
<ol class="rack" role="list" aria-labelledby="rack-h">
${rows}
</ol>
${rules}
${foot('<a href="/advent">Back up to the workshop</a>, or <a href="/">to the Santa tracker</a>.', "Everything behind the doors is made up.")}`;
}
