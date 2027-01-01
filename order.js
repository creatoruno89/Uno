/* CREATOR UNO: the typed order.
   ---- SETTINGS YOU CAN CHANGE ---- */
var UNO_ORDERS = {
  /* Paste the web app link from the order tracker here (see order-tracker/SETUP.md). Empty = orders arrive by email only. */
  LINK: "https://script.google.com/macros/s/AKfycbx6oB5FKZYmGzvHmrP_8ZZK3l3ySkFiM4hlUbtGtidWccZCKA72UlPm8r9Up-DytLqC/exec",
  EMAIL: "creatoruno89@gmail.com",
  /* prices in dollars, seconds a video can last, the usual length, and the days you need to make it.
     Once the tracker is connected it decides the dates: you set the earliest one on your orders page. Before that you can set it in booked.json */
  TYPES: {
    "Reel": { one: "reel", many: "reels", from: 150, to: 1000, max: 15, start: 15, days: 5 },
    "Ad": { one: "ad", many: "ads", from: 1000, to: 5000, max: 45, start: 30, days: 7 },
    "Launch": { one: "launch video", many: "launch videos", from: 2000, to: 10000, max: 120, start: 60, days: 10 },
    "Something else": { one: "video", many: "videos", from: 150, to: 10000, max: 600, start: 30, days: 7 }
  },
  MOST_A_MONTH: 5,
  /* nobody can write a budget below "from" (times the number of videos for monthly orders). Bigger brands start here: */
  BRAND_FROM: 10000,
  /* the furthest delivery date someone can ask for, in days */
  MAX_DAYS: 120
};
(function () {
  "use strict";
  var C = UNO_ORDERS, $ = function (i) { return document.getElementById(i); }, A = {}, kept = {}, brand = false, monthly = false, app = "", now = "", month = null, until = null, closed = [], free = {}, limit = null, own = null, sending = false, sent = false, timer = 0, soon = 0;
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches, touch = matchMedia("(hover:none) and (pointer:coarse)");
  var MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function day(t) { var a = String(t).split("-"); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function plus(d, n) { var r = new Date(d); r.setDate(r.getDate() + n); return r; }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function nice(d) { return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); }

  /* ---- reading what people type. Each one gives back { ok: ... } or { no: "what to fix" } ---- */
  function kindOf(s) { var best = null, at = 1e9; [["Reel", /\breels?\b|\bshorts?\b|tiktok/], ["Ad", /\bads?\b|advert|commercial/], ["Launch", /\blaunch/]].forEach(function (k) { var i = s.search(k[1]); if (i > -1 && i < at) { at = i; best = k[0]; } }); return best; }
  function lengthOf(s) { var m = s.match(/(\d+(?:\.\d+)?)[\s-]*(seconds?|secs?|s|minutes?|mins?|min)\b/); return m ? Math.round(+m[1] * (/^m/.test(m[2]) ? 60 : 1)) : 0; }
  function countOf(s) { s = s.replace(/(\d+(?:\.\d+)?)[\s-]*(seconds?|secs?|s|minutes?|mins?|min)\b/g, " "); var m = s.match(/\b(\d+)\b/); if (m) return +m[1]; m = s.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/); return m ? WORDS[m[1]] : 0; }
  function readNeed(raw) {
    var s = raw.toLowerCase(), r = { raw: raw, monthly: /monthly|retainer|\b(a|per|each|every)\s+month\b/.test(s), kind: kindOf(s), n: 0 }, sec = lengthOf(s), f = raw.match(/\bfor\s+(?!\d)(.{2,})$/i); if (s.replace(/[^a-z]/g, "").length < 2) return { no: "Tell me what you need, like a reel or an ad." };
    if (r.monthly) { r.n = countOf(s); if (r.n > C.MOST_A_MONTH) return { no: "I make up to " + C.MOST_A_MONTH + " videos a month." }; if (!r.kind && !/[a-z]{3}/.test(s.replace(/\b(videos?|monthly|months?|retainers?|per|each|every|some|plan|need|want|please|one|two|three|four|five|the|and)\b/g, ""))) return { no: ["Which kind? For example ", { t: "3 reels a month" }, "."] }; } var T = C.TYPES[r.kind || "Something else"];
    if (sec && sec > T.max) return { no: r.kind === "Reel" ? "Reels run up to 15 seconds. For longer, write “ad” instead." : r.kind === "Ad" ? "Ads run up to 45 seconds. For longer, write “launch video” instead." : "That is too long. Write up to " + T.max + " seconds." };
    r.said = !!sec; r.sec = sec || T.start; if (f && !/^(the\s+)?(next\s+)?month/i.test(f[1])) r.idea = f[1].replace(/[.\s]+$/, "").replace(/\s+(every|each|per|a)\s+month$/i, ""); return { ok: r };
  }
  function readOften(raw) { /* "just once", "3 a month", "twice a month", "every week" */
    var s = raw.toLowerCase().replace(/\btwice\b/g, "2"), month = /month/.test(s), n; if (/\b(once|one[- ]?(time|off)|single)\b/.test(s)) { if (!month) return { ok: { n: 0 } }; s = s.replace(/\bonce\b/, "1"); } n = countOf(s); if (/\bweek/.test(s)) { n = (n || 1) * 4; month = true; }
    if (n > C.MOST_A_MONTH) return { no: "I make up to " + C.MOST_A_MONTH + " videos a month." }; if (!n) return { no: "Say how many a month, from 1 to " + C.MOST_A_MONTH + (monthly ? "." : ", or “just once”.") }; if (n === 1 && !month && !monthly) return { no: [{ t: "Just once" }, " or ", { t: "1 a month" }, "?"] }; return { ok: { n: n } };
  }
  function readMoney(raw) {
    var l = []; raw.replace(/(\d[\d.,]*)\s*(k\b|thousand)?/gi, function (_, n, k) { n = n.replace(/[.,]+$/, "").replace(/([.,]\d{3})[.,]\d{1,2}$/, "$1"); if (/^\d{1,3}([.,]\d{3})+$/.test(n)) n = n.replace(/[.,]/g, ""); else n = n.replace(/,/g, "."); l.push([parseFloat(n), !!k]); }); if (l.length > 1 && l[1][1] && l[0][0] < l[1][0]) l[0][1] = true; l = l.map(function (x) { return x[0] * (x[1] ? 1000 : 1); }).filter(function (x) { return x > 0 && x < 1e8; });
    if (!l.length) return { no: "Write an amount in dollars, like 300." }; return { ok: l.length > 1 && l[1] > l[0] ? money(l[0]) + " – " + money(l[1]) : money(l[0]), low: l[0] };
  }
  function readBudget(raw) { /* not less than the lowest price that is written under the question */
    var r = readMoney(raw), least = brand ? C.BRAND_FROM : C.TYPES[kind()].from * count(); if (r.no) return { no: "Write an amount in dollars, like " + examples("budget")[0] + "." }; if (r.low >= least) return r;
    return { no: brand ? "Campaigns start at " + money(least) + ". Write that or more, or “not sure yet”." : who() + (many() === 1 ? " starts" : " start") + " at " + money(least) + ". Write that or more." };
  }
  function findDay(raw) {
    var s = raw.toLowerCase(), t = today(), m, y, i; if (/asap|earliest|soonest|as soon|first free|whenever|any ?time/.test(s)) return earliest(); if (/tomorrow/.test(s)) return plus(t, 1); if (/\btoday\b/.test(s)) return t;
    if ((m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) { y = new Date(+m[1], +m[2] - 1, +m[3]); return y.getMonth() === +m[2] - 1 ? y : null; }
    if ((m = s.match(/\b(\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten)\s+(day|week|month)s?/))) { i = +m[1] || WORDS[m[1]]; return m[2] === "month" ? new Date(t.getFullYear(), t.getMonth() + i, Math.min(t.getDate(), new Date(t.getFullYear(), t.getMonth() + i + 1, 0).getDate())) : plus(t, i * (m[2] === "week" ? 7 : 1)); }
    if ((m = s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*(\d{1,2})\b|\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:of\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/))) { var mo = MONTHS.indexOf(m[1] || m[4]), d = +(m[2] || m[3]), yr = s.match(/\b(20\d\d)\b/); y = new Date(yr ? +yr[1] : t.getFullYear(), mo, d); if (y.getMonth() !== mo || !d) return null; if (!yr && y < t) y = new Date(t.getFullYear() + 1, mo, d); return y; }
    if (/next week/.test(s)) return plus(t, 7); if (/next month/.test(s)) return new Date(t.getFullYear(), t.getMonth() + 1, 1);
    if ((m = s.match(/\b(sun|mon|tue|wed|thu|fri|sat)/))) return plus(t, (DAYS.indexOf(m[1]) - t.getDay() + 7) % 7 || 7); return null;
  }
  function readDay(raw) { var d = findDay(raw), a = earliest(), z = latest(); if (!d) return { no: "Write a date like " + nice(plus(a, 5)) + ", or in 3 weeks." }; if (d < a) return { no: soonest("") }; if (d > z) return { no: "The latest date I can book is " + nice(z) + "." }; while (closed.indexOf(iso(d)) > -1) d = plus(d, 1); return { ok: iso(d) }; }
  function text(no) { return function (raw) { return raw.length > 1 ? { ok: raw } : { no: no }; }; }
  function readMail(raw) { return raw.length < 121 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(raw) ? { ok: raw } : { no: "That email doesn’t look right. Check it once more." }; }

  /* Telegram or Discord: "@sam on telegram", "discord sam.design", a t.me link, or "skip it" */
  function userIn(raw) { /* only the username in what someone typed */
    var l = raw.replace(/(https?:\/\/)?(www\.)?(t|telegram)\.me\//gi, "@").replace(/(https?:\/\/)?(www\.)?discord(app)?\.com\/users\//gi, " ").replace(/(telegram|discord)(?=@)/gi, "$1 ").split(/[\s,;:()\/]+/).map(function (x) { return x.replace(/[.!?]+$/, ""); }).filter(function (x) { return x && !/^(@|-|telegram|discord|tg|dc|my|on|is|it.?s|i.?m|at|in|the|an?|and|or|user|username|name|handle|nick|nickname|id|account)$/i.test(x); }), at = l.filter(function (x) { return /^@|#\d{4}$/.test(x); });
    return (at.length === 1 ? at[0] : l.join(" ")).replace(/^@/, "");
  }
  function isPhone(u) { return /^\+?\d[\d -]{6,18}$/.test(u); }
  function readChat(raw) {
    var u = userIn(raw), tg = /telegram|(^|\W)tg(\W|$)|(^|\W)t\.me\//i.test(raw), dc = /discord|(^|\W)dc(\W|$)|#\d{4}\b/i.test(raw), skip = { t: "skip it" }, app = tg ? "Telegram" : dc ? "Discord" : "";
    if (/^(no|nope|none|neither|nothing|n\/?a|-+|skip( it| this)?|(just |only )?(my )?e-?mail( only| is (fine|ok|okay|enough))?|(no,? )?i (don.?t|do not|have (no|none|neither)).*)[.! ]*$/i.test(raw)) return { ok: { app: "", user: "" } };
    if (/[^\s@]@[^\s@]+\.[a-z]{2,}/i.test(raw)) return { no: ["That’s an email. Write your username, or ", skip, "."] }; if (tg && dc) return { no: "One is enough. Write the one you use most." }; if (!app && /whats.?app|\bsignal\b|instagram|\binsta\b|\bskype\b|\bslack\b/i.test(raw)) return { no: ["Only Telegram or Discord here, or ", skip, "."] }; if (!u) return { no: app ? "Add your " + app + " username too." : ["Type your username, or ", skip, "."] };
    if (!app) { if (isPhone(u)) app = "Telegram"; else if (/^\w*\.[\w.]*$/.test(u)) app = "Discord"; else if (/^\w{2,32}$/.test(u)) return { no: ["Is that on ", { t: "Telegram", app: "Telegram" }, " or ", { t: "Discord", app: "Discord" }, "?"] }; }
    if (/\s/.test(u) && !isPhone(u)) return { no: "Write just your username, without spaces." };
    if (!(app === "Telegram" ? isPhone(u) || /^[a-z]\w{3,31}$/i.test(u) : /^(?!.*\.\.)[\w.]{2,32}$/.test(u) || /^[^@#:]{2,32}#\d{4}$/.test(u))) return { no: "That username doesn’t look right. Check it once more." }; return { ok: { app: app, user: u } };
  }
  function chatName(c) { return (c.app === "Telegram" && !isPhone(c.user) ? "@" : "") + c.user; }
  function chatFull() { /* how it arrives in your order, with a link that opens the chat when there is one */
    var c = A.chat; if (!c || !c.app) return ""; var u = c.user.replace(/[ -]/g, ""); return c.app + ": " + chatName(c) + (c.app === "Telegram" && (u.charAt(0) === "+" || !isPhone(u)) ? " (https://t.me/" + u + ")" : "");
  }

  /* ---- prices and dates ---- */
  function many() { return A.often ? A.often.n : 0; } /* videos a month, 0 for a single one */
  function count() { return many() || 1; }
  function kind() { return A.need && A.need.kind || "Something else"; }
  function upper(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function who() { var T = C.TYPES[kind()], n = many(); return n ? n + " " + (n > 1 ? T.many : T.one) + " a month" : upper(T.many); }
  function earliest() { /* what the tracker says. Without it: the date in booked.json, or the days this kind of video needs */
    var k = A.need ? kind() : "Reel", t = today(), a = free[k] && day(free[k]); if (a && a > t) return a;
    a = own && own > t ? own : plus(until && until > t ? until : t, C.TYPES[k].days); for (var i = 0; i < 400 && closed.indexOf(iso(a)) > -1; i++) a = plus(a, 1); return a;
  }
  function latest() { var z = limit || plus(own && own > today() ? own : today(), C.MAX_DAYS), a = earliest(); return z < a ? a : z; }
  function soonest(why) { return [why + "The earliest free date is ", { t: nice(earliest()) }, "."]; }
  function dates(r) { var l = (r.orders || []).map(function (o) { return o.delivery; }).filter(Boolean).sort(); free = r.first || {}; limit = r.last ? day(r.last) : null; own = r.earliest ? day(r.earliest) : null; until = l.length ? day(l[l.length - 1]) : null; closed = r.closed || []; if (now === "when" && !brand) { aside("when"); calendar(); paint(); } }
  function load() {
    var file = function () { return fetch("booked.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); };
    return (C.LINK ? fetch(C.LINK + "?a=dates&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (r) { return r.ok ? r : file(); }).catch(file) : file()).then(dates);
  }
  function what() { var n = A.need; if (!n.kind) return upper(n.raw.replace(/\bfor\s+.*$/i, "").trim().replace(/[.]+$/, "") || "A video"); return n.said ? n.sec + " second " + C.TYPES[n.kind].one : upper(C.TYPES[n.kind].one); }

  /* ---- the questions. pick: answers you can tap ---- */
  var Q = {
    name: { q: "Your name", row: "Name", read: text("Add your name."), auto: "name" },
    company: { q: "Your company", row: "Company", read: text("Add your company."), auto: "organization", hint: ["Bigger projects get their own plan and price."] },
    need: { q: "What do you need?", row: "Video", read: readNeed, pick: true, say: "Pick one, or type it" },
    often: { q: "How often?", row: "How often", read: readOften, pick: true, say: "Pick one, or type it" },
    idea: { q: "What is it for?", row: "For", read: text("Tell me a little about the idea."), hint: ["Your brand, product or idea. Need a voice-over or project files? Add it here."] },
    budget: { q: "Budget", row: "Budget", read: readBudget, pick: true },
    when: { q: "Ready by", row: "Ready by", read: readDay, pick: true, say: "Pick a day, or type it" },
    email: { q: "Your email", row: "Email", read: readMail, auto: "email", type: "email", hint: ["I’ll reply here."] },
    chat: { q: "Telegram or Discord?", row: "Chat", read: function (raw) { return readChat(app && !/telegram|discord|t\.me/i.test(raw) && !/^(no|none|skip( it)?)[.! ]*$/i.test(raw) ? app + " " + raw : raw); }, plain: true, none: ["Type your username, or ", { t: "skip it" }, "."], hint: ["Your username, so we can chat. No account? ", { t: "Skip it" }, "."] }
  };
  function steps() { return brand ? ["company", "name", "idea", "budget", "when", "email", "chat"] : ["name", "need", "often", "idea", "budget", "when", "email", "chat"]; }
  function title(k) { return monthly && !brand && k === "need" ? "What do you need every month?" : monthly && !brand && k === "often" ? "How many a month?" : k === "idea" && brand ? "What is it about?" : Q[k].q; }
  function reader(k) { return brand && k === "budget" ? function (r) { return /\d/.test(r) ? readBudget(r) : text("Write an amount, or “not sure yet”.")(r); } : brand && k === "when" ? text("Write a date, or “flexible”.") : Q[k].read; }
  function shown(k) { /* what stands in the field when you come back to a question */
    var v = A[k]; if (!v) return ""; return k === "need" ? v.raw : k === "often" ? v.n ? v.n + " a month" : "Just once" : k === "when" && !brand ? nice(day(v)) : k === "chat" ? v.app ? chatName(v) : "skip it" : v;
  }
  function told(k) { /* the same answer in the list at the end */
    return k === "need" ? what() : k === "often" ? many() ? many() + " a month" : "Just once" : k === "when" && !brand ? day(A.when).toLocaleDateString("en-US", { month: "long", day: "numeric" }) : k === "budget" ? A.budget + (many() ? " a month" : "") : k === "chat" ? A.chat.app ? chatName(A.chat) : "By email only" : k === "idea" ? A.idea.replace(/([^.])\.$/, "$1") : A[k];
  }
  function mid() { /* an amount in the middle, as an example */ var T = C.TYPES[A.need ? kind() : "Launch"]; return even(Math.sqrt(T.from * T.to) * count()); }
  function even(m) { var by = m > 10000 ? 1000 : m > 1000 ? 500 : 50; return Math.round(m / by) * by; }
  function examples(k) { return k === "budget" ? [money(brand ? 20000 : mid())] : k === "idea" ? brand ? ["Our summer campaign", "A new app"] : ["My coffee brand", "A new app", "My plant shop"] : { name: ["Sam"], company: ["Your company"], email: ["sam@example.com"], chat: [app === "Discord" ? "sam.design" : "@samdesign"] }[k] || [Q[k].say]; }

  /* ---- tappable words and answers ---- */
  function links(h, l) { /* a blue word and the comma after it always stay on the same line */
    var hold = null; h.textContent = ""; l.forEach(function (x) { if (typeof x === "string") { var m = hold && x.match(/^[.,;:!?]+/); if (m) { hold.appendChild(document.createTextNode(m[0])); x = x.slice(m[0].length); } hold = null; h.appendChild(document.createTextNode(x)); return; } hold = document.createElement("span"); hold.className = "nb"; hold.appendChild(btn(x.t, function () { if (x.app) use(x.app, true); else choose(x.t); })); h.appendChild(hold); });
  }
  function choose(t) { $("a").value = t; answer(); }
  function use(name, go) { /* Telegram or Discord */
    app = name; Array.prototype.forEach.call($("apps").children, function (b) { if (b.type === "button") b.setAttribute("aria-pressed", b.textContent === app); }); if (now !== "chat") return; var a = $("a"); if (go && userIn(a.value)) return answer(); wrong(""); sample("chat"); if (go) a.focus();
  }
  function wrong(t) { links($("err"), t ? [].concat(t) : []); $("cur").classList.toggle("bad", !!t); $("a").setAttribute("aria-invalid", !!t); if (t) UNO.pulse(false); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function btn(t, fn, href) { var b = el(href ? "a" : "button", "", t); if (href) { b.href = href; b.target = "_blank"; b.rel = "noopener"; } else { b.type = "button"; b.addEventListener("click", fn); } return b; }
  function pick(t, v, small, cls) { /* v is what gets typed for you */ var b = btn(t, function () { choose(v); }); b.dataset.v = v; if (cls) b.className = cls; if (small) b.appendChild(el("small", "", small)); return b; }
  function aside(k) { /* the short note to the right of the question */
    var n = count(), T = C.TYPES[kind()]; links($("side"), k === "budget" ? ["from " + money(brand ? C.BRAND_FROM : T.from * n) + (many() ? " a month" : "")] : k === "when" && !brand ? ["earliest ", { t: nice(earliest()) }] : []);
  }
  function picks(k) {
    var box = $("picks"), T, n; box.textContent = ""; box.className = "picks"; month = null; if (!Q[k].pick) return;
    if (k === "need") { box.classList.add("list"); [["Reel", "Reel"], ["Ad", "Ad"], ["Launch", "Launch video"]].forEach(function (x) { box.appendChild(pick(x[1], x[1], "from " + money(C.TYPES[x[0]].from))); }); box.appendChild(btn("Something else", function () { var a = $("a"); a.value = ""; box.textContent = ""; box.className = "picks"; clearTimeout(timer); a.placeholder = "A logo animation"; links($("hint"), ["Tell me what it is, in a few words."]); wrong(""); a.focus(); })); }
    if (k === "often") {
      box.classList.add("list"); if (!monthly) box.appendChild(pick("Just once", "Just once", "from " + money(C.TYPES[kind()].from))); var r = el("div", "row"), s = el("span", "nums"); r.appendChild(el("span", "", "Every month")); for (n = 1; n <= C.MOST_A_MONTH; n++) { var b = pick(String(n), n + " a month"); b.setAttribute("aria-label", n + " a month"); s.appendChild(b); } r.appendChild(s); box.appendChild(r);
    }
    if (k === "budget") { box.classList.add("chips"); T = C.TYPES[kind()]; (brand ? [1, 2, 5].map(function (x) { return x * C.BRAND_FROM; }) : [T.from * count(), mid(), even((mid() + T.to * count()) / 2), T.to * count()]).forEach(function (x, i, l) { if (kind() === "Something else" && !brand && i > 1) x = [0, 0, 1000, 3000][i] * count(); if (i && x <= l[i - 1] && brand) return; box.appendChild(pick(money(x), money(x))); }); if (brand) box.appendChild(pick("Not sure yet", "Not sure yet")); }
    if (k === "when") { if (!brand) return calendar(); box.classList.add("chips"); [1, 2].forEach(function (m) { var d = today(); d = new Date(d.getFullYear(), d.getMonth() + m, 1).toLocaleDateString("en-US", { month: "long" }); box.appendChild(pick("In " + d, "In " + d)); }); box.appendChild(pick("Flexible", "Flexible")); }
  }
  function calendar() {
    var box = $("picks"), a = earliest(), z = latest(), t = findDay($("a").value), m = month || (t && t >= a && t <= z ? t : a), y = m.getFullYear(), mo = m.getMonth(), i, n, first = new Date(y, mo, 1), head = el("p", "", ""), grid = el("div", "days"), name = function (d) { return d.toLocaleDateString("en-US", { month: "long" }); }, held = box.contains(document.activeElement) && document.activeElement.dataset.go;
    box.textContent = ""; box.className = "picks list cal"; head.appendChild(el("strong", "", name(first) + " " + y)); [-1, 1].forEach(function (s) { var d = new Date(y, mo + s, 1), b; if (s < 0 ? new Date(y, mo, 0) < a : d > z) return; b = btn(name(d), function () { month = d; calendar(); mark(); }); b.dataset.go = s; head.appendChild(b); if (String(s) === held) setTimeout(function () { b.focus(); }); }); box.appendChild(head);
    "MTWTFSS".split("").forEach(function (d) { var e = el("i", "", d); e.setAttribute("aria-hidden", "true"); grid.appendChild(e); }); for (i = 0; i < (first.getDay() + 6) % 7; i++) grid.appendChild(el("i"));
    for (i = 1, n = new Date(y, mo + 1, 0).getDate(); i <= n; i++) { var d = new Date(y, mo, i), b = pick(String(i), nice(d)); b.dataset.d = iso(d); b.setAttribute("aria-label", nice(d)); b.disabled = d < a || d > z || closed.indexOf(iso(d)) > -1; if (iso(d) === iso(a)) b.classList.add("first"); grid.appendChild(b); } box.appendChild(grid); mark();
  }
  function mark() { /* the answer in the field is also marked in the list */
    var t = $("a").value.trim(), k = now, d = k === "when" && !brand && t ? findDay(t) : null, o = k === "often" && t ? readOften(t).ok : null, m = k === "budget" && /\d/.test(t) ? readMoney(t).ok : t, q = k === "need" ? kindOf(t.toLowerCase()) : null;
    Array.prototype.forEach.call($("picks").querySelectorAll("[data-v]"), function (b) { var v = b.dataset.v; b.setAttribute("aria-pressed", k === "need" ? !!q && kindOf(v.toLowerCase()) === q : k === "often" ? !!o && readOften(v).ok.n === o.n : b.dataset.d ? !!d && b.dataset.d === iso(d) : !!t && v.toLowerCase() === String(m).toLowerCase()); });
  }

  /* ---- the big word of 0s and 1s in the background: one short word from what you type ---- */
  var SKIP = /^(my|our|the|an?|for|new|and|of|to|in|on|with|i|we|it|is|need|want|this|that|some|im|i[’']m|small|little|every|month|brand)$/i;
  function short(t) { return String(t).split(/[\s,;:()\/"“”.!?]+/).filter(function (w) { return w.length > 1 && w.length < 11 && !SKIP.test(w); })[0] || ""; }
  function big(k, t) {
    var w; if (k === "budget") { w = /\d/.test(t) && readMoney(t); return w && w.ok ? w.ok.split(" ")[0] : "$"; } if (k === "when" && !brand) return nice(t && findDay(t) || earliest()); if (k === "email") return "@"; if (k === "chat") { w = userIn(t); return w && w.length < 10 && !/^skip/i.test(w) ? "@" + w : "@"; }
    if (k === "often") { w = t && readOften(t).ok; return w && w.n ? w.n + " " + (kind() === "Reel" ? w.n > 1 ? "reels" : "reel" : kind() === "Ad" ? w.n > 1 ? "ads" : "ad" : w.n > 1 ? "videos" : "video") : big("need", A.need ? A.need.raw : ""); }
    if (k === "need") { w = kindOf(t.toLowerCase()); return w || short(t) || "Uno"; } return short(t) || (k === "idea" && A.need ? big("need", A.need.raw) : k === "idea" && A.company ? short(A.company) || "Uno" : "Uno");
  }
  function paint() { var l = steps(), w = now ? big(now, $("a").value) : ""; if (now) UNO.say(/^@/.test(w) ? w : w.toUpperCase(), l.indexOf(now) / l.length); }
  function bits(n) { for (var s = ""; s.length < n;) s += Math.random() < 0.5 ? "0" : "1"; return s; }
  function real(box, time) { /* 0s and 1s turn into words, from left to right */
    if (still) return; var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), l = [], n, k = 0, all = box.textContent.length || 1; while ((n = w.nextNode())) l.push(n);
    l = l.map(function (n) { var f = el("span"); Array.from(n.data).forEach(function (c) { var d = k++ / all * time; if (/\s/.test(c)) return f.appendChild(document.createTextNode(c)); var s = el("span", "c", c); s.dataset.b = /[a-hkm-su-zA-HJ-Z0-9@$&]/.test(c) ? bits(1) : ""; s.style.setProperty("--d", (0.08 + d).toFixed(3) + "s"); f.appendChild(s); }); n.parentNode.replaceChild(f, n); return [f, n]; });
    setTimeout(function () { l.forEach(function (p) { if (p[0].parentNode) p[0].parentNode.replaceChild(p[1], p[0]); }); }, time * 1000 + 450);
  }
  function sample(k) { /* examples type themselves in the empty field */
    var a = $("a"), l = examples(k), i = 0, n = 0, back = false; clearTimeout(timer); a.placeholder = still || Q[k].pick ? l[0] : ""; if (still || Q[k].pick) return;
    (function tick(wait) { timer = setTimeout(function () {
      if (a.value) return tick(400); var t = l[i]; if (!back) { a.placeholder = t.slice(0, ++n); if (n < t.length) return tick(45 + Math.random() * 45); if (l.length > 1) { back = true; tick(2600); } return; }
      a.placeholder = t.slice(0, --n); if (n) return tick(20); back = false; i = (i + 1) % l.length; tick(250);
    }, wait); })(450);
  }

  /* ---- one question is sharp. The one before it and the one after it wait above and below, and everything slides along ---- */
  function slide(e, dy, op, blur) { if (!still && e.animate && e.offsetParent) e.animate([{ transform: "translateY(" + Math.round(Math.max(-170, Math.min(170, dy))) + "px)", opacity: op, filter: "blur(" + blur + "px)" }, {}], { duration: 560, easing: "cubic-bezier(.2,.8,.2,1)" }); }
  function ghost(e, k, t) { e.hidden = !k; if (!k) return; e.children[0].textContent = title(k); e.children[1].textContent = t || " "; }
  function ask(k) {
    var a = $("a"), l = steps(), i = l.indexOf(k), W = $("was"), U = $("cur"), L = $("later"), seen = now && U.offsetParent, old = seen ? [W.offsetTop, U.offsetTop, L.hidden ? U.offsetTop + 150 : L.offsetTop] : null, dir = now && l.indexOf(now) > i ? -1 : 1, same = now === k;
    if (now && !same && !A[now]) kept[now] = a.value; now = k; $("v-order").classList.add("asking"); $("v-order").classList.remove("ending"); UNO.small.shut();
    $("step").textContent = i + 1 + " of " + l.length; $("q").textContent = title(k); $("q").className = k === "chat" ? "sr" : ""; $("apps").hidden = k !== "chat"; if (k === "chat") use(A.chat && A.chat.app || app); a.value = shown(k) || kept[k] || ""; wrong("");
    a.type = Q[k].type || "text"; a.autocomplete = Q[k].auto || "off"; a.name = k; a.enterKeyHint = "next"; a.inputMode = Q[k].type || "text"; a.setAttribute("autocapitalize", Q[k].plain ? "none" : "sentences"); a.setAttribute("autocorrect", Q[k].plain ? "off" : "on"); a.spellcheck = !Q[k].plain;
    links($("hint"), brand && k === "idea" ? ["Tell me about the campaign or product."] : Q[k].hint || []); aside(k); picks(k); mark(); sample(k); $("start").hidden = $("back").hidden = i > 0; $("back").hidden = !i;
    ghost(W, l[i - 1], i && A[l[i - 1]] ? shown(l[i - 1]) : ""); var n = l[i + 1], open = $("picks").classList.contains("list"); ghost(L, open ? "" : n, n && A[n] ? shown(n) : n ? examples(n)[0] : "");
    paint(); if (old && !same) { if (!still && U.nextElementSibling.animate) document.querySelector("#ask .foot").animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, {}], 560); if (dir > 0) { slide(W, old[1] - W.offsetTop, 1, 0); slide(U, old[2] - U.offsetTop, 0.3, 5); slide(L, 70, 0, 6); } else { slide(W, -50, 0, 6); slide(U, old[0] - U.offsetTop, 0.4, 4); slide(L, old[1] - L.offsetTop, 1, 0); } } if (!same) real($("q"), 0.25);
    if (touch.matches && Q[k].pick) a.blur(); else a.focus({ preventScroll: true }); if (!same && !touch.matches) scrollTo(0, 0); else if (!same) $("ask").scrollIntoView({ block: "start" });
  }
  function answer() {
    if (!now) return;
    var raw = $("a").value.trim().replace(/\s+/g, " "), r = raw ? reader(now)(raw) : { no: Q[now].none || (Q[now].pick ? "Pick one, or type your answer." : "Type your answer first.") }; if (r.no) { wrong(r.no); if (!touch.matches || !Q[now].pick) $("a").focus(); return; } wrong(""); UNO.pulse(true);
    if (now === "need") { var was = A.need && kind(), n = count(); A.need = r.ok; if (A.need.idea && !A.idea) A.idea = A.need.idea; if (A.need.n) A.often = { n: A.need.n, by: "need" }; else if (A.often && A.often.by === "need") delete A.often; if (was && (was !== kind() || n !== count())) delete A.budget; }
    else if (now === "often") { if (A.often && A.often.n !== r.ok.n) delete A.budget; A.often = r.ok; }
    else A[now] = now === "idea" && !brand ? r.ok.replace(/^for\s+/i, "") : r.ok;
    onward();
  }
  function onward() { var l = steps(), k; for (k = 0; k < l.length; k++) if (!A[l[k]]) return ask(l[k]); if (!brand && day(A.when) < earliest()) { delete A.when; ask("when"); wrong(soonest("That date is taken now. ")); return; } finish(); }

  /* ---- the last step: every answer in one list ---- */
  function finish() {
    now = ""; rest(); sent = false; $("v-order").classList.remove("asking"); $("v-order").classList.add("ending"); $("sent").textContent = ""; $("check").hidden = false; $("send").textContent = ready(); var box = $("rows"); box.textContent = "";
    steps().forEach(function (k) { var b = btn("", function () { if (!sending && !sent) ask(k); }); b.dataset.k = k; b.appendChild(el("small", "", k === "chat" && A.chat.app ? A.chat.app : k === "idea" && brand ? "About" : Q[k].row)); b.appendChild(el("b", "", told(k))); box.appendChild(b); }); real(box, 0.7); scrollTo(0, 0); $("sure").focus({ preventScroll: true }); UNO.say("READY", 1);
  }
  function ready() { return brand ? "Send to Uno" : "Send the order"; }
  function rest() { clearTimeout(timer); clearTimeout(soon); }
  function extras() { var s = (A.idea + " " + A.need.raw).toLowerCase(); return [["Voice-over", /voice.?over/], ["Project files", /project files?|source files?/], ["Extra revisions", /(extra|more) revisions?/], ["More sizes and formats", /(sizes|formats)/]].filter(function (x) { return x[1].test(s); }).map(function (x) { return x[0]; }).join(", "); }
  function order() { return brand ? { brand: A.company, name: A.name, email: A.email, chat: chatFull(), budget: A.budget, when: A.when, details: A.idea, hp: $("hp").value } : { name: A.name, email: A.email, chat: chatFull(), type: many() ? "Monthly retainer" : kind(), videos: many(), seconds: A.need.sec, kind: many() ? kind() : "", delivery: A.when, extras: extras(), budget: A.budget + (many() ? " a month" : ""), details: A.idea + "\nThey asked for: " + A.need.raw, hp: $("hp").value }; }
  function box(title, body, nodes) { var s = $("sent"), h = el("h2", "", title); s.textContent = ""; h.tabIndex = -1; s.appendChild(h); s.appendChild(el("p", "sub", body)); var b = el("p", "ways"); (nodes || []).forEach(function (n) { b.appendChild(n); }); if (nodes) s.appendChild(b); $("check").hidden = true; real(h, 0.4); scrollTo(0, 0); h.focus({ preventScroll: true }); }
  function byEmail(o, why) {
    var subj = brand ? "Brand project: " + o.brand : "New order: " + o.type, body = brand ? "Company: " + o.brand + "\nName: " + o.name + "\nEmail: " + o.email + (o.chat ? "\n" + o.chat : "") + "\nBudget: " + o.budget + "\nWhen: " + o.when + "\n\n" + o.details : "Name: " + o.name + "\nEmail: " + o.email + (o.chat ? "\n" + o.chat : "") + "\nProject: " + o.type + (o.videos ? ", " + o.videos + " a month, " + o.kind : "") + ", " + o.seconds + " seconds\nDelivery by: " + day(o.delivery).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) + "\nExtras: " + (o.extras || "none") + "\nMy budget: " + o.budget + "\n\n" + o.details, S = encodeURIComponent(subj), B = encodeURIComponent(body), link = "mailto:" + C.EMAIL + "?subject=" + S + "&body=" + B;
    box("One more step", why + (why ? " " : "") + "Your order is written in an email. It reaches me once you press send there.", [btn("Open in Gmail", null, "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(C.EMAIL) + "&su=" + S + "&body=" + B), btn("Open my email app", function () { location.href = link; }), btn("Copy it", function (e) { var b = e.currentTarget, no = function () { b.textContent = "Couldn’t copy"; }; if (!navigator.clipboard) return no(); navigator.clipboard.writeText("To: " + C.EMAIL + "\n" + subj + "\n\n" + body).then(function () { b.textContent = "Copied"; }, no); }), btn("Change something", finish)]); UNO.say("EMAIL", 1);
    return link;
  }
  $("send").addEventListener("click", function () {
    if (sending) return; var o = order(); if (!C.LINK) { byEmail(o, ""); return; } sending = true; $("send").disabled = true; $("send").textContent = "Sending…";
    fetch(C.LINK, { method: "POST", body: JSON.stringify(o) }).then(function (r) { return r.json(); }).then(function (r) { if (r.ok) { sent = true; var how = A.chat && A.chat.app ? "message you on " + A.chat.app : "email you"; box(r.id ? "Order " + r.id + " is placed" : "Message sent", r.delivery ? "Delivery by " + nice(day(r.delivery)) + ". I’ll " + how + " about the price and payment, and the date is yours once the payment arrives." : "Thank you. I’ll " + how + " soon."); UNO.say("SENT", 1); UNO.pulse(true); A = {}; kept = {}; monthly = false; load(); } else if (r.why === "date") { /* somebody else, or you, just changed the free dates */ dates(r); delete A.when; ask("when"); wrong(soonest("That date was just taken. ")); } else byEmail(o, r.why === "busy" ? "I have several orders waiting right now." : "The order couldn’t be saved."); })
      .catch(function () { byEmail(o, "The order system didn’t answer."); }).then(function () { sending = false; $("send").disabled = false; $("send").textContent = ready(); });
  });
  $("ask").addEventListener("submit", function (e) { e.preventDefault(); answer(); });
  $("a").addEventListener("input", function () { var k = now; wrong(""); if (k === "when" && !brand) { month = null; calendar(); } else mark(); clearTimeout(soon); soon = setTimeout(function () { if (now === k) paint(); }, 200); });
  /* while the keyboard of a phone is open, only the question itself stays, so the field is never behind it */
  var vv = window.visualViewport; if (vv) vv.addEventListener("resize", function () { $("v-order").classList.toggle("typing", touch.matches && document.activeElement === $("a") && vv.height * vv.scale < document.documentElement.clientHeight * 0.8); });
  function previous() { var l = steps(); ask(l[Math.max(0, l.indexOf(now) - 1)]); }
  $("back").addEventListener("click", previous); $("was").addEventListener("click", previous); ["Telegram", "Discord"].forEach(function (n, i) { if (i) $("apps").appendChild(el("span", "", "/")); $("apps").appendChild(btn(n, function () { use(n, true); })); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("ordering")) location.hash = document.querySelector(".close").hash; });

  /* ---- where the order starts: the menu, a price, or a larger brand ---- */
  var given = null; $("pricing-go").addEventListener("click", function () { given = UNO.picked(); }); document.querySelector("[data-brand]").addEventListener("click", function () { given = "brand"; });
  document.addEventListener("uno", function (e) {
    if (e.detail !== "order") return rest(); load(); if (sent) { A = {}; sent = false; } var b = given === "brand"; if (given && b !== brand || !given && brand) { brand = b; A = { name: A.name, email: A.email, chat: A.chat }; kept = {}; }
    if (given && !b) { var m = given === "Monthly retainer"; if (m !== monthly) { monthly = m; delete A.often; delete A.budget; if (m) delete A.need; } if (!m && (!A.need || A.need.kind !== given)) { A.need = readNeed(C.TYPES[given].one).ok; delete A.budget; } } given = null; onward();
  });
  C.read = { need: readNeed, often: readOften, money: readMoney, budget: readBudget, chat: readChat, day: readDay, order: order, answers: function () { return A; }, load: load }; UNO.show();
})();
