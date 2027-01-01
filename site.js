/* CREATOR UNO: pages, the 0 and 1 objects, floating objects and the lamp. */

/* ---- YOUR WORK: add a line for every project. cover = a 16:9 picture in the images folder, without .webp.
   video = a video file to play on the page, or "" to open Instagram instead ---- */
var UNO_WORK = [
  { name: "Want better motion?", meta: "Kinetic typography and sound design", cover: "reel", video: "", link: "https://www.instagram.com/reel/DcoTW0Jvvsk/" },
  { name: "Hey Clicky AI", meta: "A short concept with UI-based motion", cover: "clicky", video: "hey-clicky.mp4", link: "https://www.instagram.com/reel/DhKhdjPRk2_/" }
];
var UNO = (function () {
  "use strict";
  var O = UNO_OBJECTS, root = document.documentElement, body = document.body, $ = function (i) { return document.getElementById(i); }, all = function (q, e) { return Array.prototype.slice.call((e || document).querySelectorAll(q)); };
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches, small = matchMedia("(max-width:860px),(max-aspect-ratio:1/1)");
  var mouse = { x: -1e4, y: -1e4 }, things = [], here = "", before = "home", raf = 0, last = 0, floats = new Map();
  var dark = function () { return root.classList.contains("night"); }, dpr = function () { return Math.min(devicePixelRatio || 1, 2); };
  var ease = function (v) { return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---- 0s and 1s, drawn once and then stamped, so thousands of them stay fast ---- */
  var sheets = {};
  function paper(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; c.addEventListener("contextrestored", fresh); return c; }
  function fresh() { sheets = {}; fields = {}; made.forEach(function (l) { l.forEach(function (x) { if (x instanceof Code) x.shown = 9; }); }); if (still) go(); } /* a computer that wakes up can lose its drawings: make them again */
  function sheet(w, h, night) { /* columns: 0 and 1. rows: ink, blue, warm */
    var key = [w, h, night].join(); if (sheets[key]) return sheets[key];
    var c = paper(w * 2, h * 3), g = c.getContext("2d"); g.font = "700 " + h * 0.98 + "px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"; g.textAlign = "center"; g.textBaseline = "middle";
    [night ? "#dbe7ff" : "#101114", night ? "#6ea6ff" : "#0a66f2", "#ffd79a"].forEach(function (col, r) { g.fillStyle = col; g.fillText("0", w / 2, h * (r + 0.54)); g.fillText("1", w * 1.5, h * (r + 0.54)); }); return sheets[key] = c;
  }

  /* ---- one big sheet of random 0s and 1s. Every object shows its own part of it through a tiny stencil with one dot for every 0 or 1, so thousands of them cost almost nothing ---- */
  var fields = {}, pad = document.createElement("canvas"), pg = pad.getContext("2d"), INK = [[[16, 17, 20], [10, 102, 242], [255, 215, 154]], [[219, 231, 255], [110, 166, 255], [255, 215, 154]]]; /* day and night: ink, blue, warm */
  function field(cw, ch, W, H) {
    var key = cw + "," + ch, f = fields[key], B = 47, L = 31, b, g, x, y; if (f && f.c.width >= W && f.c.height >= H) return f; x = Math.ceil(Math.max(W, innerWidth * dpr()) / cw) + 1; y = Math.ceil(Math.max(H, innerHeight * dpr()) / ch) + 1; f = fields[key] = { N: x, M: y, cw: cw, ch: ch, s: sheet(cw, ch, false), c: paper(x * cw, y * ch) };
    b = document.createElement("canvas"); b.width = B * cw; b.height = L * ch; g = b.getContext("2d"); for (x = 0; x < B; x++) for (y = 0; y < L; y++) g.drawImage(f.s, Math.random() < 0.5 ? 0 : cw, 0, cw, ch, x * cw, y * ch, cw, ch);
    f.g = f.c.getContext("2d"); for (x = 0; x < f.N; x += B) for (y = 0; y < f.M; y += L) f.g.drawImage(b, x * cw, y * ch); return f;
  }
  function flicker() { for (var k in fields) { var f = fields[k], q = f.N * f.M * 0.025, x, y; while (q-- > 0) { x = (Math.random() * f.N | 0) * f.cw; y = (Math.random() * f.M | 0) * f.ch; f.g.clearRect(x, y, f.cw, f.ch); f.g.drawImage(f.s, Math.random() < 0.5 ? 0 : f.cw, 0, f.cw, f.ch, x, y, f.cw, f.ch); } } }
  function stencil(g, dots, N, M, cw, ch, W, H, ox, oy) { /* dots is a tiny picture: the colour and strength of every 0 and 1 */
    var f = field(cw, ch, W, H); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.imageSmoothingEnabled = false; g.drawImage(dots, 0, 0, N * cw, M * ch); g.globalCompositeOperation = "destination-in"; g.drawImage(f.c, Math.min(ox, f.N - N) * cw, Math.min(oy, f.M - M) * ch, W, H, 0, 0, W, H); g.globalCompositeOperation = "source-over"; g.imageSmoothingEnabled = true;
  }
  UNO_WORK.forEach(function (x) { if (!O[x.cover]) O[x.cover] = { w: 1280, h: 720, map: "images/" + x.cover + ".webp" }; });
  var cache = {};
  function picture(u) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = u; }); }
  function get(name, tiny) { /* a tiny copy of every object comes with the page, the big picture is fetched. Reading the tiny one also works when the page is opened from a folder */
    var c = cache[name] || (cache[name] = { map: picture(O[name].map).then(function (i) { c.mp = i; }) }); if (!tiny && !c.all) c.all = Promise.all([c.map, picture("images/" + name + ".webp").then(function (i) { c.im = i; })]); return c;
  }
  Object.keys(O).forEach(function (n) { if (/^data:/.test(O[n].map)) get(n, true); });

  /* ---- an object that starts as 0s and 1s and becomes real ---- */
  function Code(c) {
    this.c = c; this.g = c.getContext("2d"); this.name = c.dataset.src; this.base = +c.dataset.at; this.soft = +c.dataset.soft; this.dir = +(c.dataset.dir || 0); this.flip = !!c.dataset.flip; this.at = 1.25; c.addEventListener("contextrestored", fresh); this.fit(); if (c.dataset.reel && !still) this.film(c.dataset.reel);
  }
  Code.prototype.fit = function () { var o = O[this.name], ar = o.w / o.h; this.c.style.aspectRatio = o.w + "/" + o.h; this.c.style.setProperty("--ar", ar); };
  Code.prototype.enter = function (soon) { /* the 0s and 1s are there at once, and turn real when the big picture has arrived */
    var me = this, name = this.name, c = get(name), start = function () { if (me.name !== name || me.mp || !c.mp) return; me.mp = c.mp; me.im = c.im; if (!c.im) me.at = 1.25; if (still) me.build(); }; this.at = still ? this.base : 1.25; this.born = 0; this.wait = soon || 0; this.N = 0; this.gate = this.mp = this.im = null;
    if (still) c.all.then(start); else { if (c.mp) start(); else c.map.then(start); c.all.then(function () { if (me.name === name) me.im = c.im; }); }
  };
  Code.prototype.swap = function (name) { if (name === (this.to || this.name)) return; this.to = name; if (still || !this.N) this.change(); };
  Code.prototype.change = function () { this.name = this.to; this.to = null; this.fit(); this.enter(); };
  Code.prototype.build = function (quiet) {
    var w = this.c.offsetWidth, h = this.c.offsetHeight, d = dpr(); if (!w || !this.mp) return; this.w = w; this.h = h; this.d = d; this.c.width = Math.round(w * d); this.c.height = Math.round(h * d);
    var size = (small.matches ? clamp(innerWidth / 78, 4.7, 6.4) : 6 * clamp(innerWidth / 1280, 0.85, 1.5)); this.cw = Math.round(size * d); this.ch = Math.round(size * 1.5 * d); var N = this.N = Math.ceil(this.c.width / this.cw), M = this.M = Math.ceil(this.c.height / this.ch), n = N * M;
    var s = document.createElement("canvas"); s.width = N; s.height = M; var z = s.getContext("2d", { willReadFrequently: true }); z.imageSmoothingQuality = "high"; if (this.flip) { z.translate(N, 0); z.scale(-1, 1); } z.drawImage(this.mp, 0, 0, N * this.c.width / (N * this.cw), M * this.c.height / (M * this.ch));
    var D = z.getImageData(0, 0, N, M).data, cs = Math.cos(this.dir), sn = Math.sin(this.dir), lo = 1e9, hi = -1e9, k, i, j, p; this.p = new Float32Array(n); this.a = new Float32Array(n); this.kind = new Uint8Array(n); this.r = new Float32Array(n);
    for (k = 0; k < n; k++) { i = k % N; j = (k - i) / N; p = this.p[k] = (i / N - 0.5) * cs + (j / M - 0.5) * sn; if (D[k * 4 + 3] > 90) { lo = Math.min(lo, p); hi = Math.max(hi, p); } this.r[k] = Math.random(); }
    this.lo = lo; this.span = hi - lo; this.night = dark();
    for (k = 0; k < n; k++) {
      this.p[k] = (this.p[k] - lo) / this.span; var a = D[k * 4 + 3], L = (D[k * 4] * 0.3 + D[k * 4 + 1] * 0.59 + D[k * 4 + 2] * 0.11) / 255, blue = (D[k * 4 + 2] - D[k * 4]) / 255 > 0.28; if (a < 90) continue;
      var edge = k >= N && D[(k - N) * 4 + 3] < 90 || k % N && D[(k - 1) * 4 + 3] < 90 || (k + 1) % N && D[(k + 1) * 4 + 3] < 90 ? 0.22 : 0;
      this.a[k] = Math.min(1, (this.night ? 0.28 + 0.72 * Math.min(1, L * 1.6 + 0.12) : 0.2 + 0.8 * Math.pow(1 - L, 0.9)) + edge); this.kind[k] = blue ? 1 : 0;
    }
    this.mask = s; this.mg = z; z.setTransform(1, 0, 0, 1, 0, 0); this.md = z.createImageData(N, M); this.id = z.createImageData(N, M); for (k = 0; k < n; k++) this.tint(k); this.ox = Math.random() * 40 | 0; this.oy = Math.random() * 20 | 0; this.shown = 9; if (this.gate && this.gate.at.length !== n) this.gate = null; if (!quiet) this.draw();
  };
  Code.prototype.tint = function (k) { var c = INK[this.night ? 1 : 0][this.kind[k]], I = this.id.data; I[k * 4] = c[0]; I[k * 4 + 1] = c[1]; I[k * 4 + 2] = c[2]; };
  Code.prototype.seen = function (k) { var G = this.gate; return !G || (G.out ? G.trip.clock < G.at[k] : G.trip.clock >= G.at[k]); }; /* while 0s and 1s fly to or from this object */
  Code.prototype.cells = function () { /* the parts of the object that can be seen now */
    var l = [], at = this.at, k, intro = this.gate ? 1 : clamp(this.born / 0.5, 0, 1); for (k = 0; k < this.a.length; k++) { if (!this.a[k] || !this.seen(k)) continue; if (this.p[k] - at + (this.r[k] - 0.5) * this.soft <= 0 && (this.r[k] * 7.3 % 1 < 0.5 - this.p[k] / Math.max(at, 0.05) * 1.7 || this.r[k] > intro)) continue; l.push(k); } return l;
  };
  Code.prototype.spot = function () { /* where the object is on the screen: its middle, its turn and its size */
    var f = floats.get(this.c), b; if (f) return { x: f.cx + f.x - scrollX, y: f.cy + f.y - scrollY, r: (f.turn || 0) / 57.2958, w: this.w, h: this.h }; b = this.c.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: 0, w: b.width, h: b.height };
  };

  /* the showreel on the laptop: the video is bent to the corners of the screen, and the 0s and 1s follow it too */
  Code.prototype.film = function (src) { var v = this.v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = src; };
  Code.prototype.live = function () { var v = this.v; return v && !this.to && v.readyState > 1 && O[this.name].tl; };
  Code.prototype.screen = function (g, W, H) {
    var o = O[this.name], v = this.v, q = [o.tl, o.tr, o.br, o.bl].map(function (p) { return [p[0] * W, p[1] * H]; }), S = 18, dx1 = q[1][0] - q[2][0], dx2 = q[3][0] - q[2][0], sx = q[0][0] - q[1][0] + q[2][0] - q[3][0], dy1 = q[1][1] - q[2][1], dy2 = q[3][1] - q[2][1], sy = q[0][1] - q[1][1] + q[2][1] - q[3][1], D = dx1 * dy2 - dx2 * dy1, gg = (sx * dy2 - dx2 * sy) / D, h = (dx1 * sy - sx * dy1) / D;
    var a = q[1][0] - q[0][0] + gg * q[1][0], b = q[3][0] - q[0][0] + h * q[3][0], d = q[1][1] - q[0][1] + gg * q[1][1], e = q[3][1] - q[0][1] + h * q[3][1], at = function (u, w) { var z = gg * u + h * w + 1; return [(a * u + b * w + q[0][0]) / z, (d * u + e * w + q[0][1]) / z]; };
    g.fillStyle = "#000"; g.beginPath(); q.forEach(function (p, i) { g[i ? "lineTo" : "moveTo"](p[0], p[1]); }); g.fill(); var vw = v.videoWidth, vh = v.videoHeight, r = vw / vh / 1.539, u0 = 0, w0 = 0; if (r > 1) w0 = (1 - 1 / r) / 2; else u0 = (1 - r) / 2; var U = 1 - 2 * u0, w1 = 1 - w0;
    for (var i = 0; i < S; i++) { var A = at(u0 + U * i / S, w0), B = at(u0 + U * (i + 1) / S, w0), C = at(u0 + U * i / S, w1), k = i < S - 1 ? 1.04 : 1; g.setTransform(B[0] - A[0], B[1] - A[1], C[0] - A[0], C[1] - A[1], A[0], A[1]); g.drawImage(v, vw * i / S, 0, vw / S * k, vh, 0, 0, k, 1); } g.setTransform(1, 0, 0, 1, 0, 0); var e1 = w0 + 0.008, e2 = u0 + 0.004; [[0, 0, 1, e1], [0, 1 - e1, 1, 1], [0, 0, e2, 1], [1 - e2, 0, 1, 1]].forEach(function (b) { g.beginPath(); [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].forEach(function (c, i) { var p = at(c[0], c[1]); g[i ? "lineTo" : "moveTo"](p[0], p[1]); }); g.fill(); }); /* clean edges */
  };
  Code.prototype.follow = function () { /* the code half of the laptop shows the same video */
    if (this.blind) return; var N = this.N, M = this.M, c = this.tiny || (this.tiny = document.createElement("canvas")), g, D, k; if (c.width !== N || c.height !== M) { c.width = N; c.height = M; this.tg = c.getContext("2d", { willReadFrequently: true }); } g = this.tg; g.clearRect(0, 0, N, M); this.screen(g, this.c.width / this.cw, this.c.height / this.ch);
    try { D = g.getImageData(0, 0, N, M).data; } catch (e) { this.blind = true; this.tiny = null; return; }
    for (k = 0; k < N * M; k++) if (D[k * 4 + 3] > 200 && this.a[k]) { var r = D[k * 4], b = D[k * 4 + 2], L = (r * 0.3 + D[k * 4 + 1] * 0.59 + b * 0.11) / 255; this.a[k] = this.night ? 0.24 + 0.76 * Math.min(1, L * 1.5 + 0.08) : 0.16 + 0.84 * Math.pow(1 - L, 0.9); this.kind[k] = (b - r) / 255 > 0.22 ? 1 : 0; this.tint(k); }
  };
  var built = 0; /* not more than one new object in every frame, so nothing stops */
  Code.prototype.step = function (t, dt) {
    if (!this.N) { if (!this.mp || built === t) return; this.build(true); if (!this.N) return; built = t; } if (this.base < -0.25 && !this.to && this.night === dark() && this.shown < -0.24 && Math.abs(this.c.offsetWidth - this.w) < 2) return; if (this.night !== dark() || Math.abs(this.c.offsetWidth - this.w) > 1 || this.d !== dpr()) this.build(); this.born += dt; var goal = this.base + (still ? 0 : Math.sin(t * 0.8 + this.base * 9) * 0.022), speed = 2.4;
    if (this.born < 0.45 + this.wait || !this.im) goal = 1.25;
    else if (!small.matches && mouse.x > -9e3 && this.born > 1.8) { /* point at it to turn the rest of it real */
      var b = this.c.getBoundingClientRect(), x = (mouse.x - b.left) / b.width, y = (mouse.y - b.top) / b.height; if (x > 0 && x < 1 && y > 0 && y < 1) { goal = -0.25; speed = 5; }
    }
    if (this.to) { goal = 1.3; speed = 9; if (this.at > 1.15) return this.change(); }
    this.at += (goal - this.at) * (1 - Math.exp(-dt * speed)); this.tick = (this.tick || 0) + dt;
    var film = this.live(); if (film) { this.beat = (this.beat || 0) + dt; this.since = (this.since || 0) + dt; if (this.since > 0.14) { this.since = 0; this.follow(); } if (this.beat > 0.038) { this.beat = 0; this.shown = 9; } }
    if (Math.abs(this.at - this.shown) > 0.003 || this.tick > 0.12 || this.born < 0.6 || this.gate) { if (this.tick > 0.12) this.tick = 0; this.draw(); }
  };
  Code.prototype.draw = function () {
    var g = this.g, N = this.N, M = this.M, n = N * M, at = this.shown = this.at, D = this.md.data, I = this.id.data, cw = this.cw, ch = this.ch, W = this.c.width, H = this.c.height, intro = still || this.gate ? 1 : clamp(this.born / 0.5, 0, 1), P = this.p, R = this.r, A = this.a, soft = this.soft, thin = 1.7 / Math.max(at, 0.05), G = this.gate, now = G ? G.trip.clock : 0, k, r, real = false, code = false;
    for (k = 0; k < n; k++) { /* which parts are real, and which are 0s and 1s */
      if (G && (G.out ? now >= G.at[k] : now < G.at[k])) { D[k * 4 + 3] = I[k * 4 + 3] = 0; continue; } r = R[k]; if (P[k] - at + (r - 0.5) * soft > 0) { D[k * 4 + 3] = 255; I[k * 4 + 3] = 0; real = true; }
      else { D[k * 4 + 3] = 0; I[k * 4 + 3] = !A[k] || r > intro || r * 7.3 % 1 < 0.5 - P[k] * thin ? 0 : A[k] * 255; code = code || A[k] > 0; }
    }
    if (code) { if (pad.width < W || pad.height < H) { pad.width = Math.max(pad.width, W); pad.height = Math.max(pad.height, H); } this.mg.putImageData(this.id, 0, 0); pg.save(); pg.beginPath(); pg.rect(0, 0, W, H); pg.clip(); pg.clearRect(0, 0, W, H); stencil(pg, this.mask, N, M, cw, ch, W, H, this.ox, this.oy); pg.restore(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
    if (real && this.im) { this.mg.putImageData(this.md, 0, 0); if (this.flip) g.setTransform(-1, 0, 0, 1, W, 0); g.drawImage(this.im, 0, 0, W, H); g.setTransform(1, 0, 0, 1, 0, 0); if (this.live()) this.screen(g, W, H); g.globalCompositeOperation = "destination-in"; g.imageSmoothingEnabled = false; g.drawImage(this.mask, 0, 0, N * cw, M * ch); g.imageSmoothingEnabled = true; g.globalCompositeOperation = "source-over"; }
    if (code) g.drawImage(pad, 0, 0, W, H, 0, 0, W, H);
  };

  /* ---- the order page: one big word of 0s and 1s, and a few loose ones that drift by. The word turns into what the client writes, and fills with blue on the way to the last question ---- */
  var SAY = ["UNO", 0];
  function Word(c) { this.c = c; this.g = c.getContext("2d"); this.name = "word"; this.at = this.soft = this.wait = 0; this.mp = this.im = true; this.time = Math.random() * 40; this.ring = this.turn = this.blink = 9; c.addEventListener("contextrestored", fresh); }
  Word.prototype = Object.create(Code.prototype);
  Word.prototype.enter = function () { this.born = 0; this.N = 0; this.gate = null; };
  Word.prototype.build = function (quiet) {
    var w = this.c.offsetWidth, h = this.c.offsetHeight, d = dpr(); if (!w) return; this.w = w; this.h = h; this.d = d; this.c.width = Math.round(w * d); this.c.height = Math.round(h * d);
    var size = small.matches ? clamp(innerWidth / 78, 4.7, 6.4) : 6 * clamp(innerWidth / 1280, 0.85, 1.5); this.cw = Math.round(size * d); this.ch = Math.round(size * 1.5 * d); var N = this.N = Math.ceil(this.c.width / this.cw), M = this.M = Math.ceil(this.c.height / this.ch), n = N * M, k;
    this.mask = document.createElement("canvas"); this.mask.width = N; this.mask.height = M; this.mg = this.mask.getContext("2d", { willReadFrequently: true }); this.id = this.mg.createImageData(N, M); this.a = new Float32Array(n); this.old = new Float32Array(n); this.late = new Float32Array(n); this.calm = new Float32Array(n); this.kind = new Uint8Array(n); this.hue = new Uint8Array(n); this.r = new Float32Array(n); for (k = 0; k < n; k++) this.r[k] = Math.random();
    this.X = new Float32Array(N); this.Y = new Float32Array(M); this.Z = new Float32Array(N + M); this.ox = this.oy = 0; this.night = dark(); this.spell(); this.turn = 9; if (this.gate && this.gate.at.length !== n) this.gate = null; if (!quiet) this.draw();
  };
  Word.prototype.spell = function () { /* the letters as a tiny picture, with one dot for every 0 or 1 */
    var g = this.mg, N = this.N, M = this.M, d = this.d, W = this.w, H = this.h, sm = small.matches, u = sm ? 1 : clamp(Math.min(innerWidth / 1280, innerHeight / 800), 0.68, 1.9), cap = sm ? Math.min(W * 0.34, H * 0.17) : 236 * u, wide = sm ? Math.min(W - 36, 700) : 1120 * u, f = cap / 0.715, k, i, j, D, lo = N, hi = 0, on = this.night ? 0.44 : 0.36, size, box = document.querySelector("#v-order .flow:not([hidden])"), l = [], foot = [];
    this.old.set(this.a); this.hue.set(this.kind); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, M); g.setTransform(d / this.cw, 0, 0, d / this.ch, 0, 0); g.fillStyle = "#000"; g.textAlign = "center"; g.textBaseline = "alphabetic"; size = function (s) { g.font = "600 " + s + "px -apple-system,'SF Pro Display',Inter,'Helvetica Neue',Arial,sans-serif"; if ("letterSpacing" in g) g.letterSpacing = -0.03 * s + "px"; }; size(f); f *= Math.min(1, wide / g.measureText(SAY[0]).width); size(f); g.fillText(SAY[0], W / 2, H - (sm ? 26 : 34 * u));
    D = g.getImageData(0, 0, N, M).data; for (k = 0; k < N * M; k++) if (D[k * 4 + 3] > 120) { i = k % N; if (i < lo) lo = i; if (i > hi) hi = i; }
    Array.prototype.forEach.call(document.querySelectorAll("#v-order .flow"), function (e) { if (e.offsetWidth) box = e; }); if (box && box.offsetWidth) { var b = box.getBoundingClientRect(), c = this.c.getBoundingClientRect(), p = parseFloat(getComputedStyle(box).paddingTop); l = [b.left - c.left, b.top - c.top + p, b.right - c.left, b.bottom - c.top]; Array.prototype.forEach.call(box.querySelectorAll(".back,.step,.hint,.err,#tip,.ways,.sub"), function (e) { var q = e.getBoundingClientRect(); if (q.width) foot.push([q.left - c.left - 14, q.top - c.top - 4, q.right - c.left + 14, q.bottom - c.top + 4]); }); }
    for (k = 0; k < N * M; k++) { /* hardly any loose ones near the text, and softer letters right behind it */
      i = k % N; j = (k - i) / N; var x = (i + 0.5) * this.cw / d, y = (j + 0.5) * this.ch / d, far = l.length ? Math.hypot(Math.max(l[0] - x, x - l[2], 0), Math.max(l[1] - y, y - l[3], 0)) : 200; this.calm[k] = clamp((far - 20) / (sm ? 90 : 170), 0, 1); this.a[k] = D[k * 4 + 3] > 120 ? on * (far > 16 ? 1 : foot.some(function (q) { return x > q[0] && x < q[2] && y > q[1] && y < q[3]; }) ? 0.1 : 0.36) : 0; this.kind[k] = this.a[k] && (i - lo + 0.5) / (hi - lo + 1) < SAY[1] ? 1 : 0; this.late[k] = clamp(i / N, 0, 1) * 0.55 + this.r[k] * 0.28;
    }
  };
  Word.prototype.tell = function () { if (!this.N || !this.c.offsetWidth) return; this.spell(); this.turn = still ? 9 : 0; if (still) this.draw(); };
  Word.prototype.cells = function () { for (var l = [], k = 0; k < this.a.length; k++) if (this.a[k] && this.seen(k)) l.push(k); return l; };
  Word.prototype.step = function (t, dt) {
    if (!this.N) { this.build(true); if (!this.N) return; } else if (this.night !== dark() || Math.abs(this.c.offsetWidth - this.w) > 1 || Math.abs(this.c.offsetHeight - this.h) > 1 || this.d !== dpr()) this.build();
    this.born += dt; this.time += dt; this.turn += dt; this.ring += dt; this.blink += dt; this.tick = (this.tick || 0) + dt; if (still || this.tick > (this.gate || this.turn < 1 || this.ring < 1.2 || this.born < 1 ? 0.03 : 0.08)) { this.tick = 0; this.draw(); }
  };
  Word.prototype.draw = function () { /* soft waves run through it. Around the cursor the 0s and 1s get a little stronger */
    var N = this.N, M = this.M, t = this.time, I = this.id.data, C = INK[this.night ? 1 : 0], X = this.X, Y = this.Y, Z = this.Z, A = this.a, B = this.old, G = this.gate, turn = this.turn, px = this.cw / this.d, py = this.ch / this.d, r = this.c.getBoundingClientRect(), mx = (mouse.x - r.left) / px, my = (mouse.y - r.top) / py, mr = 120 / px, sq = py / px, soft = this.night ? 0.17 : 0.13, ring = this.ring < 1.2 ? this.ring * 620 / px : -99, rf = (1 - this.ring / 1.2) * 0.3, cx = N / 2, cy = (this.from || M * 0.45), dim = this.blink < 0.12 || this.blink > 0.2 && this.blink < 0.3 ? 0.35 : 1, k = 0, i, j, v, on, al, c, e;
    for (i = 0; i < N; i++) X[i] = Math.sin(i * 0.052 + t * 0.42); for (j = 0; j < M; j++) Y[j] = Math.sin(j * 0.1 - t * 0.31); for (i = 0; i < N + M; i++) Z[i] = Math.sin(i * 0.037 + t * 0.24);
    for (j = 0; j < M; j++) for (i = 0; i < N; i++, k++) {
      if (G && !this.seen(k) || !G && this.born < 0.7 && this.r[k] > this.born / 0.7) { I[k * 4 + 3] = 0; continue; }
      v = X[i] + Y[j] + Z[i + j]; e = turn - this.late[k]; on = e < 0 ? B[k] : A[k]; c = (e < 0 ? this.hue[k] : this.kind[k]) || 0; if (e > 0 && e < 0.09 && (A[k] || B[k])) { on = 0.5; c = 1; }
      al = on ? on * (c ? 1.5 : 1) * (0.8 + (v > 0.4 ? (v - 0.4) * 0.3 : 0)) : v > 0.9 && this.r[k] < (v - 0.9) * 0.45 * this.calm[k] ? (0.35 + v * 0.3) * soft * this.calm[k] : 0; if (i > mx - mr && i < mx + mr) { e = Math.hypot(i - mx, (j - my) * sq) / mr; if (e < 1) al += (1 - e) * (on ? 0.3 : 0.16 * this.calm[k]); } if (ring > 0) { e = Math.abs(Math.hypot(i - cx, (j - cy) * sq) - ring); if (e < 7) al += (1 - e / 7) * rf * (on ? 1 : this.calm[k] * 0.8); }
      al *= dim; if (al < 0.02) { I[k * 4 + 3] = 0; continue; } c = C[c]; I[k * 4] = c[0]; I[k * 4 + 1] = c[1]; I[k * 4 + 2] = c[2]; I[k * 4 + 3] = al > 1 ? 255 : al * 255;
    }
    var g = this.g, W = this.c.width, H = this.c.height; this.mg.setTransform(1, 0, 0, 1, 0, 0); this.mg.putImageData(this.id, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); stencil(g, this.mask, N, M, this.cw, this.ch, W, H, 0, 0);
  };
  function word() { return made.get($("word")) ? made.get($("word"))[0] : null; }

  /* ---- floating: every object hangs on a soft spring. It moves away from the mouse, and you can grab and throw it ---- */
  function Float(el) {
    var me = this; this.el = el; this.rot = +(el.dataset.rot || 0); this.calm = "calm" in el.dataset; this.ph = Math.random() * 6; this.x = this.y = this.vx = this.vy = 0; this.lx = this.ly = 0; floats.set(el, this); if (this.calm) return;
    el.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button) return; me.drag = [e.clientX - me.x, e.clientY - me.y]; me.moved = 0; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", function (e) { if (!me.drag) return; me.hold = [e.clientX - me.drag[0], e.clientY - me.drag[1]]; me.moved += Math.abs(e.movementX) + Math.abs(e.movementY); });
    ["pointerup", "pointercancel"].forEach(function (n) { el.addEventListener(n, function () { me.drag = me.hold = null; }); });
    el.addEventListener("click", function (e) { if (me.moved > 6) { e.preventDefault(); e.stopImmediatePropagation(); } me.moved = 0; }, true);
  }
  Float.prototype.enter = function () { this.lx = this.ly = 0; this.x = still ? 0 : (Math.random() - 0.5) * 70; this.y = still ? 0 : 60; this.vx = this.vy = 0; this.place(); this.paint(0); };
  Float.prototype.place = function () { var p = this.el.offsetParent; if (!p) return; var r = p.getBoundingClientRect(); this.cx = r.left + scrollX + this.el.offsetLeft; this.cy = r.top + scrollY + this.el.offsetTop; this.w = this.el.offsetWidth; this.h = this.el.offsetHeight; };
  Float.prototype.paint = function (r) { this.turn = this.rot + r; this.el.style.transform = "translate(" + this.x.toFixed(2) + "px," + this.y.toFixed(2) + "px) rotate(" + (this.rot + r).toFixed(2) + "deg)"; };
  Float.prototype.step = function (t, dt) {
    if (still) { this.x = this.lx; this.y = this.ly; return this.paint(0); } if (this.fly) return;
    var amp = this.calm ? 0 : 1, tx = this.lx + Math.sin(t * 0.55 + this.ph) * 5 * amp, ty = this.ly + Math.cos(t * 0.75 + this.ph) * 8 * amp, k = 26, damp = 4.4;
    if (this.hold) { tx = this.hold[0]; ty = this.hold[1]; k = 240; damp = 22; }
    else if (!this.calm && mouse.x > -9e3) { var dx = this.cx + this.x - mouse.x - scrollX, dy = this.cy + this.y - mouse.y - scrollY, reach = 60 + this.w * 0.5, d = Math.hypot(dx, dy) || 1; if (d < reach && this.w < 260) { var f = (1 - d / reach) * 34; tx += dx / d * f; ty += dy / d * f; } }
    this.vx += ((tx - this.x) * k - this.vx * damp) * dt; this.vy += ((ty - this.y) * k - this.vy * damp) * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.paint(clamp(this.vx * 0.02, -14, 14) + Math.sin(t * 0.4 + this.ph) * 1.6 * amp);
  };

  /* ---- loose 0s and 1s: the trail of the paper plane and the fire of the rocket ---- */
  var PATHS = { /* laptop: in the 1280 x 800 drawing. phone: in percent of the picture. The last point is the tail of the plane */
    loop: { big: [[-30, 560], [70, 600], [170, 540], [215, 400], [150, 300], [80, 390], [170, 590], [430, 690], [760, 690], [965, 600], [1030, 470], [1012, 370], [985, 305]], little: [[-6, 88], [14, 92], [36, 78], [44, 46], [28, 30], [14, 50], [26, 78], [46, 86], [62, 72], [69, 47]], n: 1700 }
  };
  function Bits(c) { this.c = c; this.g = c.getContext("2d"); this.kind = c.dataset.bits; this.n = (PATHS[this.kind] || { n: 900 }).n; this.plane = c.parentNode.querySelector("[data-fly]"); this.s = []; for (var i = 0; i < this.n; i++) this.s.push([Math.pow(Math.random(), 0.62), (Math.random() + Math.random() + Math.random() - 1.5) / 1.5, Math.random(), Math.random()]); }
  Bits.prototype.enter = function () { this.age = this.late = 0; this.W = 0; this.f = still ? 1 : 0; this.path = this.gate = null; this.ride = false; var p = this.plane && floats.get(this.plane); if (p) { p.fly = !still; if (p.fly) this.plane.style.transform = "translate(-300vw,0)"; } };
  Bits.prototype.size = function () { var d = dpr(), w = this.c.clientWidth, h = this.c.clientHeight; if (w === this.W && h === this.H && d === this.D || !w) return; this.W = w; this.H = h; this.D = d; this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); this.cw = Math.round(6 * d * (small.matches ? 0.8 : 1)); this.ch = Math.round(9 * d * (small.matches ? 0.8 : 1)); this.path = null; };
  Bits.prototype.line = function () {
    var P = PATHS[this.kind], W = this.W, H = this.H, u = parseFloat(getComputedStyle(this.c).getPropertyValue("--px")) || 1, sm = small.matches, r = this.plane, tail = [r.offsetLeft - r.offsetWidth * 0.12, r.offsetTop + r.offsetHeight * 0.34];
    if (!sm) u = clamp(Math.min(innerWidth / 1280, innerHeight / 800), 0.68, 1.9); var pts = (sm ? P.little : P.big).map(function (p) { return sm ? [p[0] / 100 * W, p[1] / 100 * H] : [W / 2 + (p[0] - 640) * u, H / 2 + (p[1] - 400) * u]; }); pts[pts.length - 1] = tail;
    var out = [], S = 160, turn = 0, prev = null; for (var q = 0; q <= S; q++) { var t = q / S * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(t)), v = t - i, at = function (j) { return pts[clamp(j, 0, pts.length - 1)]; }, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * v + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * v * v + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v * v * v); })); }
    for (q = 0; q <= S; q++) { var A = out[Math.max(0, q - 1)], B = out[Math.min(S, q + 1)], w = Math.atan2(B[1] - A[1], B[0] - A[0]); if (prev !== null) { while (w + turn - prev > Math.PI) turn -= 2 * Math.PI; while (w + turn - prev < -Math.PI) turn += 2 * Math.PI; } prev = w + turn; out[q].push(prev); } this.path = out; this.tail = tail;
  };
  Bits.prototype.on = function (u) { var P = this.path, x = clamp(u, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), v = x - i, a = P[i], b = P[i + 1]; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v]; };
  Bits.prototype.dot = function (s, e) { /* where one 0 or 1 of the trail is when the plane is at e. The ones that came from another page follow the plane until they are at their place */
    var u = s[0], a = (0.1 + 0.8 * u) * (0.45 + 0.55 * s[2]), far = u > e; if (far) { if (!this.ride) return null; u = Math.max(0, e - s[2] * s[2] * 0.13); }
    var q = this.on(u), off = s[1] * (3 + 13 * u + (far ? 12 : 0)) * (small.matches ? 0.6 : 1); return [q[0] - Math.sin(q[2]) * off, q[1] + Math.cos(q[2]) * off, a];
  };
  Bits.prototype.put = function (x, y, a, r, seed, beat) { if (a < 0.04) return; var d = dpr(), cw = this.cw, ch = this.ch; this.g.globalAlpha = Math.min(1, a); this.g.drawImage(this.S, ((seed * 97 + beat * 0.13 | 0) & 1) * cw, r * ch, cw, ch, Math.round(x * d / cw) * cw, Math.round(y * d / ch) * ch, cw, ch); };
  Bits.prototype.step = function (t, dt) {
    this.size(); if (!this.W) return; this.age += dt; var g = this.g, beat = Math.floor(t * 9), me = this; if (this.plane) {
      if (!this.path) this.line(); var p = floats.get(this.plane), long = this.ride ? 2.2 : 2.6; if (this.f < 1) { this.f = clamp((this.age - 0.25) / long, 0, 1); }
      if (p.fly) { var e = ease(this.f), n = this.on(e), nose = clamp((e - 0.72) / 0.28, 0, 1), end = Math.round((this.on(1)[2] + 0.64) / 6.2832) * 6.2832, deg = (n[2] + 0.64) * (1 - ease(nose)) + end * ease(nose); p.x = n[0] - this.tail[0]; p.y = n[1] - this.tail[1]; p.vx = p.vy = 0; p.paint((deg - end) * 57.3); if (this.f >= 1) p.fly = false; }
    }
    if (this.f >= 1 && t - (this.drawn || 0) < 0.1 && this.plane) return; if (t - (this.drawn || 0) < 0.03) return; this.drawn = t; this.S = sheet(this.cw, this.ch, dark()); g.globalAlpha = 1; g.clearRect(0, 0, this.c.width, this.c.height);
    if (this.plane) { var ee = ease(this.f), G = this.gate; this.s.forEach(function (s, i) { if (G && G.trip.clock < G.at[i]) return; var q = me.dot(s, ee); if (q) me.put(q[0], q[1], q[2], 1, s[3], beat + s[2] * 70); }); }
    else { var R = floats.get($("rocket")), rr = R.el, noz = O.rocket.nozzle, x = rr.offsetLeft + R.x + rr.offsetWidth * (noz[0] - 0.5), y = rr.offsetTop + R.y + rr.offsetHeight * (noz[1] - 0.53), L = rr.offsetHeight * (0.42 + 0.3 * (this.power || 0)), w0 = rr.offsetWidth * 0.075, on = clamp((this.age - this.late) / 0.5, 0, 1);
      this.s.forEach(function (s) { var u = (s[0] * 7 + t * (0.55 + 0.5 * s[2])) % 1, off = s[1] * w0 * (1 + 1.5 * u), sway = Math.sin(t * 3 - u * 5) * 6 * u; me.put(x - u * L * 0.5 + off * 0.86 + sway, y + u * L * 0.86 + off * 0.5, on * Math.pow(1 - u, 1.2) * (0.4 + 0.6 * s[2]), s[3] > 0.86 ? 0 : 1, s[3], beat + s[2] * 70); }); }
    g.globalAlpha = 1;
  };

  /* ---- one clock for everything on the page you are looking at ---- */
  function frame(ms) { raf = 0; var t = ms / 1000, dt = Math.min(0.12, t - last || 0.016), n = Math.ceil(dt / 0.02); last = t; if ((spark += dt) > 0.11) { spark = 0; flicker(); } if (trip) fly(dt); things.forEach(function (x) { if (x instanceof Float) for (var i = 0; i < n; i++) x.step(t, dt / n); else x.step(t, dt); }); if (!still && !document.hidden) raf = requestAnimationFrame(frame); }
  var spark = 0; function go() { if (!raf) { last = performance.now() / 1000; raf = requestAnimationFrame(frame); } }
  var made = new Map();
  function measure() { all(".on .art").forEach(function (a) { if (a.clientHeight) { a.style.setProperty("--aw", a.clientWidth / 100 + "px"); a.style.setProperty("--ah", a.clientHeight / 100 + "px"); } }); }
  all("img.ob,.lampb img").forEach(function (i) { var o = O[i.getAttribute("src").replace(/.*\/|\.webp/g, "")]; i.closest(".ob").style.setProperty("--ar", o.w / o.h); });
  function wake(el) { /* start the objects inside a page */
    measure();
    things = all("canvas.code,canvas.word,[data-float],canvas.bits", el).filter(function (e) { return e.offsetWidth && getComputedStyle(e).visibility !== "hidden"; }).reduce(function (l, e) { var m = made.get(e); if (!m) { m = []; if (e.matches("[data-float]")) m.push(new Float(e)); if (e.matches("canvas.code")) m.push(new Code(e)); if (e.matches("canvas.bits")) m.push(new Bits(e)); if (e.matches("canvas.word")) m.push(new Word(e)); made.set(e, m); } return l.concat(m); }, []);
    made.forEach(function (l) { l.forEach(function (x) { if (x.v) { if (things.indexOf(x) > -1) x.v.play().catch(function () { addEventListener("pointerdown", function () { x.v.play().catch(function () {}); }, { once: true }); }); else x.v.pause(); } }); });
    var k = 0; things.forEach(function (x) { if (x instanceof Float) x.fly = false; }); things.forEach(function (x) { if (x instanceof Code) x.enter(k++ * 0.12); else x.enter(); }); go();
    if (still) setTimeout(go, 400);
  }

  /* ---- from page to page: the big object breaks into 0s and 1s. They fly across and land as the big object of the next page ---- */
  var sky = null, trip = null, fading = null, fadeT = 0, most = small.matches ? 1500 : 3200, SWEEP = 0.4, FLY = 0.62;
  function star(x) { if (!(x instanceof Code)) return false; var c = x.c.closest(".card"); if (c && c.dataset.slot !== "0") return false; if (!x.N && x.mp) x.build(true); return x.N > 0; } /* on the work page only the front card takes part */
  function pack() { /* every 0 and 1 that can fly away from the page you are on */
    var l = [], objs = [], T = trip; if (T) for (var q = 0; q < T.n; q++) { var z = T.now[q]; if (T.clock < T.t1[q]) l.push(z && T.clock > T.t0[q] ? z : { x: T.A[q].x, y: T.A[q].y, a: T.A[q].a, c: T.A[q].c, o: -1 }); }
    things.forEach(function (x) {
      if (star(x)) {
        var s = x.spot(), cs = Math.cos(s.r), sn = Math.sin(s.r), z = s.w / x.w, d = x.d, o = objs.length, card = x.c.closest(".card"); s.code = x; s.round = card ? parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0 : 0; if (x.gate) { s.hid = new Uint8Array(x.a.length); for (var k = 0; k < s.hid.length; k++) s.hid[k] = x.seen(k) ? 0 : 1; } objs.push(s);
        x.cells().forEach(function (k) { var u = ((k % x.N + 0.5) * x.cw / d - x.w / 2) * z, v = ((k / x.N | 0) * x.ch / d + x.ch / d / 2 - x.h / 2) * z, X = s.x + u * cs - v * sn, Y = s.y + u * sn + v * cs; if (X > -20 && Y > -20 && X < innerWidth + 20 && Y < innerHeight + 20) l.push({ x: X, y: Y, a: x.a[k], c: x.kind[k], o: o, k: k }); });
      } else if (x instanceof Bits && x.plane && x.path) { var b = x.c.getBoundingClientRect(), e = ease(x.f); objs.trail = x.c; x.s.forEach(function (s, i) { if (x.gate && x.gate.trip.clock < x.gate.at[i]) return; var p = x.dot(s, e); if (p && p[2] > 0.05) l.push({ x: b.left + p[0], y: b.top + p[1], a: p[2], c: 1, o: -1 }); }); }
    });
    if (T) stop(); return l.length > 40 ? { from: l, objs: objs, night: dark() } : null;
  }
  function row(l, dx, dy, flip) { /* in order of the way they go, and next to each other across it, so the shape stays together */
    var n = l.length, K = Math.max(1, Math.round(Math.sqrt(n / 1.6))), key = new Float64Array(n), out = new Array(n), B = 32768, num = function (v, i) { return Math.round(clamp(v + 9000, 0, 18000) * 4) * B + i; }, i, j, p, a, b, part;
    for (i = 0; i < n; i++) { p = l[i]; p.s = p.x * dx + p.y * dy; p.w = p.y * dx - p.x * dy; key[i] = num(-p.s, i); } key.sort();
    for (i = 0; i < K; i++) { a = Math.floor(i * n / K); b = Math.floor((i + 1) * n / K); part = key.subarray(a, b); for (j = 0; j < part.length; j++) { p = part[j] % B; part[j] = num(flip ? -l[p].w : l[p].w, p); } part.sort(); for (j = a; j < b; j++) out[j] = l[key[j] % B]; } return out;
  }
  function mean(l) { var x = 0, y = 0; l.forEach(function (p) { x += p.x; y += p.y; }); return [x / l.length, y / l.length]; }
  function land(T) { /* T came from pack(). The objects of the new page are in things now */
    var B = [], goals = [], ride = null, i, q, d = dpr(), size = small.matches ? clamp(innerWidth / 78, 4.7, 6.4) : 6 * clamp(innerWidth / 1280, 0.85, 1.5);
    things.forEach(function (x) { if (x instanceof Bits && x.plane) ride = x; });
    if (ride) { ride.ride = true; ride.size(); if (!ride.path) ride.line(); var b = ride.c.getBoundingClientRect(); T.bx = b.left; T.by = b.top; ride.s.forEach(function (s, k) { var p = ride.on(s[0]); B.push({ x: b.left + p[0], y: b.top + p[1], a: 0.5, c: 1, o: 0, k: k, dot: s, u: s[0] }); }); B.sort(function (a, b) { return a.u - b.u; }); }
    else things.filter(star).forEach(function (x) {
      var f = floats.get(x.c), o = goals.length, s; if (f) { f.x = f.y = f.vx = f.vy = 0; f.paint(0); } s = x.spot(); goals.push(x); x.born = 9; x.cells().forEach(function (k) { var u = (k % x.N + 0.5) * x.cw / x.d - x.w / 2, v = ((k / x.N | 0) + 0.5) * x.ch / x.d - x.h / 2; B.push({ x: s.x + u, y: s.y + v, lx: u, ly: v, a: x.a[k], c: x.kind[k], o: o, k: k }); }); x.born = 0;
    });
    if (B.length < 40) return; var A = T.from, a0 = mean(A), b0 = ride ? [B[B.length >> 3].x, B[B.length >> 3].y] : mean(B), dx = b0[0] - a0[0], dy = b0[1] - a0[1], far = Math.hypot(dx, dy); if (far < 50) { dx = 0; dy = -1; } else { dx /= far; dy /= far; }
    A = row(A, dx, dy); if (!ride) B = row(B, dx, dy, true); var n = T.n = Math.min(most, Math.max(A.length, B.length)); T.A = []; T.B = []; T.t0 = new Float32Array(n); T.t1 = new Float32Array(n); T.nx = new Float32Array(n); T.ny = new Float32Array(n); T.blue = new Uint8Array(n); T.now = new Array(n);
    for (q = 0; q < n; q++) { T.A.push(A[Math.floor(q * A.length / n)]); T.B.push(B[Math.floor(q * B.length / n)]); T.t0[q] = SWEEP * q / n + Math.random() * 0.07; T.t1[q] = T.t0[q] + FLY * (0.86 + Math.random() * 0.28); var w = Math.random() * 6.283, m = Math.random() * 26; T.nx[q] = Math.cos(w) * m; T.ny[q] = Math.sin(w) * m; T.blue[q] = Math.random() < 0.55 ? 1 : 0; }
    var gates = function (l, objs, out, times) { /* every part of a picture goes or comes together with its 0 or 1. Soft edges have none, they follow the same wave */
      var lo = 1e9, hi = -1e9; l.forEach(function (p) { lo = Math.min(lo, p.s); hi = Math.max(hi, p.s); });
      objs.forEach(function (o) { var x = out ? o.code : o, s = out ? o : x.spot(), N = x.N, at = new Float32Array(x.a.length), k; for (k = 0; k < at.length; k++) { var u = (k % N + 0.5) * x.cw / x.d - x.w / 2, v = ((k / N | 0) + 0.5) * x.ch / x.d - x.h / 2, r = clamp((hi - (s.x + u) * dx - (s.y + v) * dy) / (hi - lo || 1), 0, 1); at[k] = out && o.hid && o.hid[k] ? -1 : SWEEP * r + 0.04 + (out ? 0 : FLY); } x.gate = { at: at, out: out, trip: T }; });
      for (var i = 0; i < l.length; i++) { var p = l[i], o = p.o < 0 ? null : out ? objs[p.o].code : objs[p.o]; if (o) o.gate.at[p.k] = times[Math.min(n - 1, Math.floor(i * n / l.length))]; }
    };
    gates(A, T.objs, true, T.t0); if (ride) { ride.gate = { at: new Float32Array(ride.s.length), trip: T }; B.forEach(function (p, i) { ride.gate.at[p.k] = T.t1[Math.min(n - 1, Math.floor(i * n / B.length))]; }); } else { B.forEach(function (p) { p.s = p.x * dx + p.y * dy; }); gates(B, goals, false, T.t1); }
    T.clock = 0; T.frames = 0; T.took = 0; T.end = SWEEP + 0.07 + FLY * 1.14; T.a0 = a0; T.b0 = b0; T.dx = dx; T.dy = dy; T.bow = clamp(far * 0.2, 26, 130) * (dx < -0.2 ? -1 : 1) * (Math.abs(dx) < 0.2 ? 0.5 : 1); T.ride = ride; T.goals = goals; T.half = 1; A.forEach(function (p) { T.half = Math.max(T.half, Math.abs(p.w - a0[1] * dx + a0[0] * dy)); });
    goals.forEach(function (x) { x.wait = T.end * 0.84 - 0.45; var c = x.c.closest(".card"); if (c) cards.forEach(function (o) { o.animate([o === c ? { boxShadow: "0 30px 70px rgba(20,40,90,0)" } : { opacity: 0 }, {}], { duration: 500, delay: T.end * 620, fill: "backwards", easing: "ease-out" }); }); }); /* the cards behind it come when the front one is there */ things.forEach(function (x) { if (x instanceof Bits && !x.plane) x.late = T.end * 0.8; });
    if (!sky) { sky = document.createElement("canvas"); sky.className = "sky"; sky.setAttribute("aria-hidden", "true"); } document.body.appendChild(sky); T.d = d; T.cw = Math.round(size * d); T.ch = Math.round(size * 1.5 * d); T.W = innerWidth; T.H = innerHeight; sky.width = Math.round(T.W * d); sky.height = Math.round(T.H * d); sky.style.width = T.W + "px"; sky.style.height = T.H + "px";
    T.N = Math.ceil(sky.width / T.cw); T.M = Math.ceil(sky.height / T.ch); i = T.N * T.M; T.heat = new Float32Array(i); T.hue = new Uint8Array(i); T.seed = new Uint8Array(i); while (i--) T.seed[i] = Math.random() * 256; T.g = sky.getContext("2d"); T.mini = document.createElement("canvas"); T.mini.width = T.N; T.mini.height = T.M; T.mg = T.mini.getContext("2d", { willReadFrequently: true }); T.md = T.mg.createImageData(T.N, T.M); trip = T; go();
  }
  function stop() { if (!trip) return; var T = trip; trip = null; T.goals.forEach(function (x) { if (x.gate && x.gate.trip === T) x.gate = null; }); if (T.ride && T.ride.gate && T.ride.gate.trip === T) T.ride.gate = null; T.g.clearRect(0, 0, sky.width, sky.height); sky.width = sky.height = 0; sky.remove(); if (T.frames > 12 && T.frames / T.took < 30) most = Math.max(600, Math.round(most * 0.6)); /* fewer 0s and 1s on a slow device */ }
  function fly(dt) {
    var T = trip, g = T.g, d = T.d, cw = T.cw, ch = T.ch, N = T.N, M = T.M, heat = T.heat, hue = T.hue, k, q, c, cool = Math.exp(-dt * 13), R = T.ride, ee = R ? ease(R.f) : 0, dx = T.dx, dy = T.dy, PI = Math.PI;
    c = T.clock += T.frames++ ? Math.min(dt, 0.05) : 0; T.took += T.frames > 1 ? dt : 0; for (k = 0; k < heat.length; k++) heat[k] *= cool;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, sky.width, sky.height);
    var spots = T.goals.map(function (x) { var s = x.spot(); s.cs = Math.cos(s.r); s.sn = Math.sin(s.r); return s; });
    for (q = 0; q < T.n; q++) {
      var a = T.A[q], b = T.B[q], v = (c - T.t0[q]) / (T.t1[q] - T.t0[q]), x, y, al, hu; if (v >= 1) continue;
      if (v <= 0) { if (a.o >= 0) continue; x = a.x; y = a.y; al = a.a; hu = a.c; }
      else {
        var e = v * v * (3 - 2 * v), arc = Math.sin(PI * e), bx, by, ba = b.a; if (R) { var p = R.dot(b.dot, ee); bx = T.bx + p[0]; by = T.by + p[1]; ba = p[2]; x = a.x + (bx - a.x) * e - dy * T.bow * arc; y = a.y + (by - a.y) * e + dx * T.bow * arc; al = 1; }
        else { /* the stream makes half a turn on its way, like a ribbon */
          var s = spots[b.o], ax = a.x - T.a0[0], ay = a.y - T.a0[1], m = ax * dx + ay * dy, w = ay * dx - ax * dy, m1, w1, W; bx = s.x + b.lx * s.cs - b.ly * s.sn - T.b0[0]; by = s.y + b.lx * s.sn + b.ly * s.cs - T.b0[1]; m1 = bx * dx + by * dy; w1 = by * dx - bx * dy;
          W = w + (-w1 - w) * e; m = (m + (m1 - m) * e) * (1 - 0.18 * arc); w = W * Math.cos(PI * e) * (1 - 0.2 * arc) + T.bow * arc; x = T.a0[0] + (T.b0[0] - T.a0[0]) * e + m * dx - w * dy; y = T.a0[1] + (T.b0[1] - T.a0[1]) * e + m * dy + w * dx; al = 0.78 + 0.3 * clamp(W / T.half, -1, 1) * arc;
        }
        x += T.nx[q] * arc; y += T.ny[q] * arc; al *= a.a + (ba - a.a) * e; hu = T.blue[q] && arc > 0.3 ? 1 : e < 0.5 ? a.c : b.c; T.now[q] = { x: x, y: y, a: al, c: hu, o: -1 };
      }
      var X = x * d / cw | 0, Y = y * d / ch | 0; if (x < 0 || y < 0 || X >= N || Y >= M) continue; k = Y * N + X; if (heat[k] < al) { heat[k] = al; hue[k] = hu; }
    }
    var S0 = INK[T.night ? 1 : 0], S1 = INK[dark() ? 1 : 0], h, D = T.md.data, l = N, r = -1, t = M, u = -1, C; for (k = 0; k < heat.length; k++) { h = heat[k]; if (h < 0.06) { D[k * 4 + 3] = 0; continue; } C = (c > 0.12 + T.seed[k] * 0.001 ? S1 : S0)[hue[k]]; D[k * 4] = C[0]; D[k * 4 + 1] = C[1]; D[k * 4 + 2] = C[2]; D[k * 4 + 3] = h > 1 ? 255 : h * 255; X = k % N; Y = k / N | 0; if (X < l) l = X; if (X > r) r = X; if (Y < t) t = Y; u = Y; }
    if (r >= 0) { T.mg.putImageData(T.md, 0, 0); g.save(); g.beginPath(); g.rect(l * cw, t * ch, (r - l + 1) * cw, (u - t + 1) * ch); g.clip(); stencil(g, T.mini, N, M, cw, ch, sky.width, sky.height, 0, 0); g.restore(); }
    T.objs.forEach(function (s) { /* what is still left of the old object */
      if (c > SWEEP + 0.08) return; s.code.draw(); var cs = Math.cos(s.r) * d, sn = Math.sin(s.r) * d; g.save(); g.setTransform(cs, sn, -sn, cs, s.x * d, s.y * d); if (s.round && g.roundRect) { g.beginPath(); g.roundRect(-s.w / 2, -s.h / 2, s.w, s.h, s.round); g.clip(); } g.drawImage(s.code.c, -s.w / 2, -s.h / 2, s.w, s.h); g.restore();
    });
    if (c > T.end + 0.3) stop();
  }
  function fade(v, T) { /* the rest of the old page fades out under the new one */
    v.style.top = -scrollY + "px"; v.classList.add("off"); v.inert = true; T.objs.forEach(function (s) { s.code.c.classList.add("taken"); }); if (T.objs.trail) T.objs.trail.classList.add("taken"); fading = v; fadeT = setTimeout(faded, 260);
  }
  function faded() { if (!fading) return; clearTimeout(fadeT); var v = fading; fading = null; v.classList.remove("off"); v.style.top = ""; v.inert = false; all(".taken", v).forEach(function (c) { c.classList.remove("taken"); }); v.hidden = v.id !== "v-" + here; }

  function code(id) { return made.get($(id)) && made.get($(id)).filter(function (m) { return m instanceof Code; })[0]; }

  /* ---- pages ---- */
  var names = all(".view").map(function (v) { return v.id.slice(2); });
  function show() {
    var n = location.hash.slice(1); if (names.indexOf(n) < 0) n = "home"; if (n === here) return; faded(); var T = here && !still && !document.hidden ? pack() : null; if (T) fade($("v-" + here), T); else stop(); if (here && here !== "order") before = here; here = n;
    all(".card.playing").forEach(stopVideo); all(".view").forEach(function (v) { var on = v.id === "v-" + n; if (v !== fading) v.hidden = !on; v.classList.toggle("on", on); v.classList.toggle("came", on && !!T); });
    all(".menu a").forEach(function (a) { if (a.hash === "#" + n) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    body.classList.toggle("ordering", n === "order"); document.querySelector(".close").hash = before; document.title = n === "home" ? "CREATOR UNO – Motion Design" : $("v-" + n).dataset.title + " – CREATOR UNO"; scrollTo(0, 0); document.dispatchEvent(new CustomEvent("uno", { detail: n })); wake($("v-" + n)); if (T) land(T);
  }
  function lamp(set) { root.classList.toggle("night", set); all("[data-lamp]").forEach(function (b) { b.setAttribute("aria-pressed", dark()); }); $("theme").content = dark() ? "#0c1330" : "#fafcff"; try { sessionStorage.unoNight = root.classList.contains("night") ? "1" : ""; } catch (e) {} if (still) go(); }
  all("[data-lamp]").forEach(function (b) { b.addEventListener("click", function () { lamp(); }); });

  /* services and pricing: point at a line, or tap it */
  function list(name, start, fn) {
    var box = document.querySelector('[data-list="' + name + '"]'), items = all("button", box), wait, pick = function (b) { if (b.getAttribute("aria-pressed") === "true") return; items.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); var l = $(name + "-line"); l.textContent = ""; b.dataset.line.split("|").forEach(function (s, k) { var i = document.createElement("i"); i.textContent = s + (k ? "" : " "); l.appendChild(i); }); fn(b); };
    items.forEach(function (b) { b.addEventListener("click", function () { pick(b); }); b.addEventListener("focus", function () { if (b.matches(":focus-visible")) pick(b); }); b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { clearTimeout(wait); wait = setTimeout(function () { pick(b); }, 90); } }); b.addEventListener("pointerleave", function () { clearTimeout(wait); }); }); pick(items[start]);
  }
  list("services", 0, function (b) { var c = code("services-art"), n = b.dataset.src, el = $("services-art"); el.style.setProperty("--w", { clock: 440, mac: 560, lamp: 330 }[n]); if (c) c.swap(n); else el.dataset.src = n; if (still) setTimeout(go, 400); });
  var chosen = null; list("pricing", 2, function (b) { chosen = b.dataset.pick; $("pricing-go").textContent = b.dataset.go; lift(+b.dataset.lift); });
  function lift(v) { var f = floats.get($("rocket")), m = made.get(document.querySelector('[data-bits="flame"]')); lift.v = v; if (!f) return; f.ly = (0.6 - v) * f.h * (small.matches ? 0.12 : 0.24); if (m) m[0].power = v; if (still) go(); }
  document.addEventListener("uno", function (e) { if (e.detail === "pricing") setTimeout(function () { lift(lift.v); }, 0); });

  /* work: cards stand behind each other in depth. The next one comes forward, the last one flies past you */
  var deck = $("deck"), n = UNO_WORK.length, ring = [], p = 0; for (var r = 0; r < n * Math.ceil(5 / n); r++) ring.push(UNO_WORK[r % n]);
  var cards = ring.map(function (x) { var c = document.createElement("article"), v = document.createElement("canvas"), b = document.createElement("button"); c.className = "card"; v.className = "code"; v.dataset.src = x.cover; v.dataset.at = -0.3; v.dataset.soft = 0.14; v.setAttribute("aria-hidden", "true"); b.type = "button"; c.appendChild(v); c.appendChild(b); deck.appendChild(c); return c; });
  function stopVideo(c) { var v = c.querySelector("video"); if (v) { v.pause(); v.remove(); } c.classList.remove("playing"); }
  function deal(to) {
    var R = ring.length; p = (to + R) % R; cards.forEach(function (c, k) { var s = (k - p + R) % R, x = ring[k], cv = c.querySelector("canvas"), b = c.querySelector("button"), m = made.get(cv); if (s === R - 1) s = -1; stopVideo(c); c.dataset.slot = Math.min(s, 3); b.tabIndex = s ? -1 : 0; c.setAttribute("aria-hidden", s !== 0); b.setAttribute("aria-label", (x.video ? "Play " : "Watch on Instagram: ") + x.name); cv.dataset.at = s ? -0.3 : 0.1; if (m) m[0].base = +cv.dataset.at; });
    var x = ring[p], cap = $("work-cap"); $("work-name").textContent = x.name; $("work-meta").textContent = x.meta; $("work-link").href = x.link; $("work-play").hidden = !x.video; cap.classList.remove("next"); void cap.offsetWidth; cap.classList.add("next"); if (still) go();
  }
  function watch() { var x = ring[p], c = cards[p]; if (!x.video) return window.open(x.link, "_blank", "noopener"); if (c.classList.contains("playing")) return; var v = document.createElement("video"); v.src = x.video; v.controls = v.playsInline = v.loop = true; v.poster = "images/" + x.cover + ".webp"; c.appendChild(v); c.classList.add("playing"); v.play().catch(function () {}); }
  var swipe = null, swiped = false; cards.forEach(function (c, k) { c.querySelector("button").addEventListener("click", function () { if (swiped) return; if (k !== p) deal(k); else watch(); }); });
  deck.addEventListener("pointerdown", function (e) { swipe = [e.clientX, e.clientY]; swiped = false; }); addEventListener("pointerup", function (e) { if (!swipe) return; var dx = e.clientX - swipe[0], dy = e.clientY - swipe[1]; swipe = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3 && !cards[p].classList.contains("playing")) { swiped = true; deal(p + (dx < 0 ? 1 : -1)); setTimeout(function () { swiped = false; }, 60); } }); addEventListener("pointercancel", function () { swipe = null; });
  $("work-next").addEventListener("click", function () { deal(p + 1); }); $("work-prev").addEventListener("click", function () { deal(p - 1); }); $("work-play").addEventListener("click", watch);
  addEventListener("keydown", function (e) { if (here === "work" && e.target.tagName !== "VIDEO") { if (e.key === "ArrowRight") deal(p + 1); if (e.key === "ArrowLeft") deal(p - 1); } }); deal(0);

  /* the laptop. When the showreel is ready: put it in this folder as showreel.mp4 and add data-reel="showreel.mp4" next to data-src="mac" on the home page */
  var box = $("reel"), big = box.querySelector("video"), mac = document.querySelector("[data-reel]"); function open() { big.src = mac.dataset.reel; box.showModal(); big.play().catch(function () {}); }
  if (mac) mac.addEventListener("click", open); if (mac) mac.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }); box.addEventListener("click", function (e) { if (e.target !== big) box.close(); }); box.addEventListener("close", function () { big.pause(); big.removeAttribute("src"); big.load(); });
  addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { mouse.x = e.clientX; mouse.y = e.clientY; } }, { passive: true }); document.addEventListener("pointerleave", function () { mouse.x = mouse.y = -1e4; });
  addEventListener("resize", function () { fields = {}; measure(); things.forEach(function (x) { if (x.place) x.place(); }); lift(lift.v); if (still) go(); }); document.addEventListener("visibilitychange", function () { if (!document.hidden) { fresh(); go(); } }); addEventListener("hashchange", show);
  if (root.classList.contains("night")) lamp(true);
  var net = navigator.connection || {}; if (!net.saveData) addEventListener("load", function () { setTimeout(function () { all("[data-src]").forEach(function (e) { if (O[e.dataset.src]) get(e.dataset.src); }); }, 900); }); /* fetch the objects of the other pages early, so every page change is smooth */
  return { ready: function () { return Object.keys(cache).every(function (n) { return !cache[n].all || cache[n].im; }) && cache.plane.all && cache.u.all; }, show: show, picked: function () { return chosen; }, things: function () { return things; },
    /* the word on the order page, and how far the order is from 0 to 1 */
    say: function (t, part) { var w = word(); if (SAY[0] === t && SAY[1] === part && w && w.N) return; SAY = [t, part]; if (w) w.tell(); if (still) go(); },
    /* a soft wave after an answer. The word blinks when an answer is not right */
    pulse: function (ok) { var w = word(), f = $("a"); if (!w || still) return; if (!ok) { w.blink = 0; return; } if (w.N && f.offsetWidth) { var b = f.getBoundingClientRect(); w.from = (b.top + b.height / 2 - w.c.getBoundingClientRect().top) * w.d / w.ch; } w.ring = 0; } };
})();
