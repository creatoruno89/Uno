/* CREATOR UNO: the titles are alive. Letters near the cursor grow, and the one you touch spins into a small 3D thing, then back.
   Which thing hides behind which letter is written next to each title in index.html: data-things="plane plant o ...", one word for every letter, - for none.
   "auto" picks a different one for every letter. The things: lamp mug clock kb mac rocket plane o n key1 key0 mouse plant */
UNO.small = (function () {
  "use strict";
  var M = UNO_SMALL.things, TURN = UNO_SMALL.turn, still = matchMedia("(prefers-reduced-motion:reduce)").matches, pics = {};
  /* how tall every thing is next to a letter, and how far it floats above the line */
  var TALL = { lamp: 1.14, rocket: 1.2, plant: 1.04, mug: 0.86, o: 0.8, n: 0.8, key1: 0.8, key0: 0.8, mouse: 0.94, kb: 0.6, clock: 0.76, mac: 0.86, plane: 0.74 }, LIFT = { plane: 0.1, kb: 0.05 }, ALL = ["plane", "mug", "key1", "plant", "mouse", "rocket", "key0", "clock", "o", "mac", "lamp", "kb", "n"];
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, now = function () { return performance.now() / 1000; };
  function pic(n) { if (!pics[n]) { pics[n] = new Image(); pics[n].src = "images/small/" + n + ".webp"; } return pics[n]; }
  function ready(n) { var p = pic(n); return p.complete && p.naturalWidth > 0; }
  function lost(n) { var p = pic(n); return p.complete && !p.naturalWidth; }

  /* one thing, seen from an angle. Every file holds 17 angles side by side, and the two nearest are mixed */
  function Thing(name, tall, more) {
    var m = M[name], h = tall / (m.box[3] - m.box[1]), d = Math.min(devicePixelRatio || 1, 2) * (more || 1); this.name = name; this.m = m; this.h = h; this.w = h * m.w / m.h; this.wide = (m.box[2] - m.box[0]) * this.w; this.seen = null;
    var e = this.el = document.createElement("span"), c = this.c = document.createElement("canvas"); e.className = "thing"; e.style.width = this.w + "px"; e.style.height = h + "px"; e.style.transformOrigin = (m.box[0] + m.box[2]) * 50 + "% " + m.box[3] * 100 + "%"; c.width = Math.round(this.w * d); c.height = Math.round(h * d); this.g = c.getContext("2d");
    if (m.glow) { var i = this.i = document.createElement("i"); i.style.left = m.glow[0] * 100 + "%"; i.style.top = m.glow[1] * 100 + "%"; i.style.width = i.style.height = tall * 1.5 + "px"; } e.appendChild(c); if (this.i) e.appendChild(this.i);
  }
  Thing.prototype.turn = function (a) {
    a = clamp(a, -90, 90); if (this.seen !== null && Math.abs(a - this.seen) < 0.12 || !ready(this.name)) return; this.seen = a;
    var m = this.m, g = this.g, W = this.c.width, H = this.c.height, k = 0, t; while (k < TURN.length - 2 && a > TURN[k + 1]) k++; t = (a - TURN[k]) / (TURN[k + 1] - TURN[k]);
    g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H); g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 - t; g.drawImage(pics[this.name], k * m.w, 0, m.w, m.h, 0, 0, W, H); if (t > 0.01) { g.globalAlpha = t; g.drawImage(pics[this.name], (k + 1) * m.w, 0, m.w, m.h, 0, 0, W, H); }
    if (this.i) this.i.style.opacity = Math.pow(Math.cos(a / 57.3), 3).toFixed(2);
  };

  /* ---- titles ---- */
  var P = { x: -1e4, y: -1e4, from: null, dir: 1, seen: 0 }, titles = [], live = [], raf = 0, last = 0;
  function Title(el) { this.el = el; this.names = el.dataset.things ? el.dataset.things.trim().split(/\s+/) : []; this.auto = this.names[0] === "auto"; this.all = this.auto ? ALL : this.names.filter(function (n) { return M[n]; }); this.size = +(el.dataset.size || 1); this.L = null; el.classList.add("tt"); }
  Title.prototype.open = function () { /* put every letter in its own box, exactly on top of the real title */
    var el = this.el, box = el.getBoundingClientRect(), cs = getComputedStyle(el), r = document.createRange(), w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = [], n, i, b, me = this; this.fs = parseFloat(cs.fontSize); var ls = parseFloat(cs.letterSpacing) || 0;
    while ((n = w.nextNode())) { if (n.parentNode.closest(".sr")) continue; for (i = 0; i < n.length; i++) { if (/\s/.test(n.data[i])) continue; r.setStart(n, i); r.setEnd(n, i + 1); b = r.getBoundingClientRect(); if (b.width) L.push({ t: n.data[i], p: n.parentNode, x: b.left - box.left, y: b.top - box.top, w: b.width, h: b.height, s: 1, vs: 0, a: 0, va: 0, goal: 0, on: false, until: 0, wave: 0, off: 0, more: 0, fit: 1 }); } }
    L.forEach(function (l, k) { var e = l.e = document.createElement("span"), g = l.g = document.createElement("span"); e.className = "ch"; e.setAttribute("aria-hidden", "true"); g.textContent = l.t; e.appendChild(g); e.style.cssText = "left:" + l.x + "px;top:" + l.y + "px;width:" + l.w + "px;height:" + l.h + "px"; l.name = me.auto ? /[a-z0-9]/i.test(l.t) ? ALL[(k * 5 + L.length) % ALL.length] : "" : me.names[k] && M[me.names[k]] ? me.names[k] : ""; l.mid = (l.w - ls) / 2; l.cx = l.x + l.mid; l.base = l.h * 0.8; l.by = l.y + l.base; g.style.transformOrigin = l.mid + "px " + l.base + "px"; });
    L.forEach(function (l) { l.p.appendChild(l.e); }); L.forEach(function (l) { r.selectNodeContents(l.g); b = r.getBoundingClientRect(); l.fx = l.x - (b.left - box.left); l.fy = l.y - (b.top - box.top); }); L.forEach(function (l) { if (Math.abs(l.fx) > 0.02 || Math.abs(l.fy) > 0.02) { l.e.style.left = l.x + l.fx + "px"; l.e.style.top = l.y + l.fy + "px"; } });
    this.lines = []; L.forEach(function (l) { var o = me.lines.filter(function (q) { return Math.abs(q.by - l.by) < me.fs * 0.5; })[0]; if (!o) me.lines.push(o = { by: l.by, a: 1e9, b: -1e9, L: [] }); o.a = Math.min(o.a, l.x); o.b = Math.max(o.b, l.x + l.w); o.L.push(l); l.line = o; }); this.lines.forEach(function (o) { o.L.sort(function (a, b) { return a.x - b.x; }); }); this.ls = ls; this.L = L; this.px = null; this.ax = 0; el.classList.add("lit"); live.push(this);
  };
  Title.prototype.close = function () { this.L.forEach(function (l) { l.e.remove(); }); this.L = null; this.el.classList.remove("lit"); live.splice(live.indexOf(this), 1); };
  Title.prototype.at = function () { /* where the cursor is on the title, or nothing when it is not on it */
    if (P.x < -9e3 || !this.L) return null; var b = this.el.getBoundingClientRect(), x = P.x - b.left, y = P.y - b.top, f = this.fs, best = null; this.lines.forEach(function (o) { var d = Math.abs(y - o.by + f * 0.3); if (d < f * 0.68 && x > o.a - f * 0.14 && x < o.b + f * 0.14 && (!best || d < best.d)) best = { x: x, y: y, line: o, d: d }; }); return best;
  };
  Title.prototype.near = function () { /* the same question, asked cheaply before the letters are split */
    var b = this.el.getBoundingClientRect(), r, w, n, f, i, q; if (!b.width || P.y < b.top - 20 || P.y > b.bottom + 20) return false; f = parseFloat(getComputedStyle(this.el).fontSize); r = document.createRange(); w = document.createTreeWalker(this.el, NodeFilter.SHOW_TEXT);
    while ((n = w.nextNode())) { if (n.parentNode.closest(".sr")) continue; r.selectNodeContents(n); q = r.getClientRects(); for (i = 0; i < q.length; i++) if (P.x > q[i].left - f * 0.12 && P.x < q[i].right + f * 0.12 && Math.abs(P.y - q[i].top - q[i].height * 0.8 + f * 0.3) < f * 0.66) return true; } return false;
  };
  Title.prototype.ripple = function (x) { var me = this, t = now(); this.L.forEach(function (l) { l.wave = t + Math.abs(l.cx - x) / me.fs * 0.075; }); };
  Title.prototype.step = function (t, dt) {
    var me = this, f = this.fs, q = this.at(), L = this.L, quiet = !q, a = q ? this.px === null ? q.x : Math.min(this.px, q.x) : 0, b = q ? this.px === null ? q.x : Math.max(this.px, q.x) : 0, i; this.px = q ? q.x : null; if (q) this.ax = q.x;
    L.forEach(function (l) {
      var over = q && l.line === q.line && b >= l.x && a <= l.x + l.w, on = q && l.line === q.line && q.x >= l.x && q.x <= l.x + l.w, near = 0; if (q) { var dx = (q.x - l.cx) / f, dy = (q.y - l.by + f * 0.3) / f; near = Math.exp(-(dx * dx + dy * dy * 1.6) / 0.85); }
      if (l.wave && t > l.wave && (!l.name || ready(l.name) || t > l.wave + 4)) { l.wave = 0; over = true; l.until = t + 0.75; } if (l.wave) quiet = false;
      if (over && l.name && ready(l.name)) { if (!l.on) { l.on = true; l.goal += 180 * P.dir; } l.until = Math.max(l.until, t + 0.45); } else if (l.on && t > l.until) { l.on = false; l.goal += 180 * P.dir; }
      var goal = l.goal + (l.on && on ? clamp((q.x - l.cx) / (f * 0.5), -1, 1) * 24 : 0), big = 1 + (me.names.length ? 0.3 : 0.17) * near;
      for (i = 0; i < 2; i++) { var h = dt / 2; l.va += ((goal - l.a) * 150 - l.va * 15) * h; l.a += l.va * h; l.vs += ((big - l.s) * 260 - l.vs * 21) * h; l.s += l.vs * h; }
      if (!l.on && l.goal && Math.abs(l.a - l.goal) < 0.4 && Math.abs(l.va) < 6) { l.a -= l.goal; l.goal = 0; } if (l.on || l.goal || Math.abs(l.s - 1) > 0.002 || Math.abs(l.vs) > 0.02) quiet = false;
      var m = l.m = 0.5 - 0.5 * Math.cos(l.a / 57.29578), yaw = ((l.a + 90) % 180 + 180) % 180 - 90; l.yaw = yaw; if (m > 0.5 && !l.thing) { l.thing = new Thing(l.name, TALL[l.name] * f * me.size, 1.08); l.e.appendChild(l.thing.el); var T = l.thing, B = T.m.box; T.el.style.left = l.mid - (B[0] + B[2]) / 2 * T.w + "px"; T.el.style.top = l.base + f * (0.015 - (LIFT[l.name] || 0)) - B[3] * T.h + "px"; }
      l.ts = 0.86 + 0.14 * clamp((l.s - 1) / 0.28, 0, 1.15); var room = l.thing ? l.thing.wide * l.ts * 0.96 : 0; l.full = (l.w + (l.w - me.ls) * (l.s - 1)) * (1 - m) + room * m; l.more = Math.max(0, l.full - l.w);
    });
    /* make room: the line opens up around the cursor, and it never leaves the page */
    var box = this.el.getBoundingClientRect(), min = 10 - box.left, max = document.documentElement.clientWidth - 10 - box.left; this.lines.forEach(function (o) {
      var need = 0, sum = 0, at = 0, k; o.L.forEach(function (l) { need += l.more; }); k = need > 0 ? Math.min(1, Math.max(0, max - min - o.b + o.a) / need) : 1; o.L.forEach(function (l) { var e = l.more * k; l.off = sum + e / 2; at += e * clamp((me.ax - l.x) / l.w, 0, 1); sum += e; l.fit = k < 1 && l.full > l.w ? (l.w + e) / l.full : 1; });
      o.go = clamp(-at, Math.min(0, min - o.a), Math.max(Math.min(0, min - o.a), max - o.b - sum));
    });
    L.forEach(function (l) {
      l.e.style.transform = "translate(" + (l.off + l.line.go).toFixed(2) + "px," + (-(l.s - 1) * f * 0.1).toFixed(2) + "px)"; l.e.style.zIndex = l.m > 0.02 ? 3 : l.s > 1.05 ? 2 : 1;
      var thing = l.m > 0.5; l.g.style.visibility = thing ? "hidden" : ""; l.g.style.transform = "perspective(" + (f * 5).toFixed(0) + "px) rotateY(" + l.yaw.toFixed(2) + "deg) scale(" + (l.s * l.fit).toFixed(4) + ")"; if (l.thing) { l.thing.el.style.visibility = thing ? "visible" : "hidden"; if (thing) { l.thing.turn(l.yaw); var c = Math.cos(l.yaw / 57.3); l.thing.el.style.transform = "scale(" + (l.ts * l.fit * (0.62 + 0.38 * Math.sqrt(Math.max(0, c)))).toFixed(4) + ")"; } }
    });
    if (quiet) this.close();
  };

  function frame(ms) { raf = 0; var t = ms / 1000, dt = clamp(t - last, 0.001, 0.05), more; last = t; live.slice().forEach(function (o) { o.step(t, dt); }); more = live.length > 0; if (more && !document.hidden) raf = requestAnimationFrame(frame); }
  function run() { if (!raf) { last = now(); raf = requestAnimationFrame(frame); } }
  function poke() { /* is the cursor on a title? */
    titles.forEach(function (o) { if (!o.L && o.near()) { o.open(); o.all.forEach(pic); } }); if (live.length) run();
  }
  function shut() { live.slice().forEach(function (o) { o.close(); }); }
  if (!still) {
    titles = Array.prototype.map.call(document.querySelectorAll("[data-things],[data-grow]"), function (e) { return new Title(e); });
    addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse" && !e.buttons) return; if (Math.abs(e.clientX - P.x) > 0.5 && P.x > -9e3) P.dir = e.clientX > P.x ? 1 : -1; P.x = e.clientX; P.y = e.clientY; poke(); }, { passive: true });
    addEventListener("pointerdown", function (e) { if (e.button) return; P.x = e.clientX; P.y = e.clientY; poke(); live.forEach(function (o) { var q = o.at(); if (q && o.names.length) o.ripple(q.x); }); }, { passive: true });
    ["pointerup", "pointercancel"].forEach(function (n) { addEventListener(n, function (e) { if (e.pointerType !== "mouse") P.x = P.y = -1e4; }, { passive: true }); }); document.addEventListener("pointerleave", function () { P.x = P.y = -1e4; });
    addEventListener("resize", shut); document.addEventListener("uno", shut); document.addEventListener("visibilitychange", function () { if (!document.hidden && live.length) run(); });
    /* fetch the things quietly once a page has settled, so the first touch is smooth. Phones fetch them on the first tap */
    var net = navigator.connection || {}, wait = 0, early = function () { clearTimeout(wait); wait = setTimeout(function () { titles.forEach(function (o) { if (o.el.offsetWidth) o.all.forEach(pic); }); }, 1200); }; if (matchMedia("(hover:hover)").matches && !net.saveData) { addEventListener("load", early); document.addEventListener("uno", early); }
  }
  return { shut: shut, titles: function () { return titles; }, live: function () { return live; } };
})();
