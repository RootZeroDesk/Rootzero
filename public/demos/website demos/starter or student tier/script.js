/* Ananya Rao — sample student portfolio.
   Gate intro, particle canvas titles, starfield, HUD navigation and a small
   optional ambient sound. No dependencies. */

(function () {
  "use strict";

  var doc = document;
  var TAU = Math.PI * 2;
  var VIEWS = ["home", "work", "about", "skills", "contact"];
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var finePointer = !!(window.matchMedia && window.matchMedia("(pointer: fine)").matches);

  function $(selector, context) { return (context || doc).querySelector(selector); }
  function $$(selector, context) { return Array.prototype.slice.call((context || doc).querySelectorAll(selector)); }
  function clamp(value, min, max) { return value < min ? min : value > max ? max : value; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function dprCap() { return Math.min(window.devicePixelRatio || 1, 2); }

  /* ---------------------------------------------------------------
     Starfield
     --------------------------------------------------------------- */
  var starfield = (function () {
    var canvas = $("#stars");
    if (!canvas || !canvas.getContext) return { start: function () {}, resize: function () {} };
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0, dpr = 1;
    var stars = [], bokeh = [], shooting = null, nextShoot = 0;
    var raf = 0, running = false, last = 0, t0 = 0;
    var COLORS = ["rgb(226,229,255)", "rgb(203,192,255)", "rgb(255,231,208)"];

    function build() {
      var rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      dpr = dprCap();
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = clamp(Math.round((w * h) / 2300), 140, 620);
      stars = [];
      for (var i = 0; i < count; i++) {
        var q = Math.random(), r;
        if (q < 0.72) r = 0.35 + Math.random() * 0.55;
        else if (q < 0.94) r = 0.9 + Math.random() * 0.7;
        else r = 1.6 + Math.random() * 1.3;
        var cq = Math.random();
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: r,
          a: 0.16 + Math.random() * 0.6,
          ph: Math.random() * TAU,
          sp: 0.35 + Math.random() * 1.7,
          c: cq < 0.86 ? 0 : cq < 0.96 ? 1 : 2,
          dx: (Math.random() - 0.35) * 0.006,
          dy: -0.0015 - Math.random() * 0.002
        });
      }
      stars.sort(function (a, b) { return a.c - b.c; });

      bokeh = [];
      var bcount = clamp(Math.round((w * h) / 70000), 5, 14);
      for (var j = 0; j < bcount; j++) {
        bokeh.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 5 + Math.random() * 13,
          a: 0.025 + Math.random() * 0.045,
          ph: Math.random() * TAU,
          sp: 0.2 + Math.random() * 0.4,
          c: Math.random() < 0.5 ? "150,128,255" : "210,214,255"
        });
      }
    }

    function draw(now) {
      var t = (now - t0) / 1000;
      var dt = Math.min(48, now - last || 16);
      last = now;
      ctx.clearRect(0, 0, w, h);

      for (var b = 0; b < bokeh.length; b++) {
        var bk = bokeh[b];
        var ba = bk.a * (0.72 + 0.28 * Math.sin(t * bk.sp + bk.ph));
        var g = ctx.createRadialGradient(bk.x, bk.y, 0, bk.x, bk.y, bk.r);
        g.addColorStop(0, "rgba(" + bk.c + "," + ba + ")");
        g.addColorStop(0.55, "rgba(" + bk.c + "," + (ba * 0.45) + ")");
        g.addColorStop(1, "rgba(" + bk.c + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bk.x, bk.y, bk.r, 0, TAU);
        ctx.fill();
      }

      var currentColor = -1;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        if (!reduceMotion) {
          s.x += s.dx * dt;
          s.y += s.dy * dt;
          if (s.x < -4) s.x = w + 4; else if (s.x > w + 4) s.x = -4;
          if (s.y < -4) s.y = h + 4; else if (s.y > h + 4) s.y = -4;
        }
        var tw = reduceMotion ? 0.86 : 0.68 + 0.32 * Math.sin(t * s.sp + s.ph);
        if (s.c !== currentColor) { currentColor = s.c; ctx.fillStyle = COLORS[s.c]; }
        ctx.globalAlpha = s.a * tw;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, TAU);
        ctx.fill();
      }

      if (!reduceMotion) {
        if (!shooting && now > nextShoot) {
          var sx = w * (0.15 + Math.random() * 0.65);
          var sy = h * (0.05 + Math.random() * 0.3);
          var ang = (Math.random() < 0.5 ? 1 : -1) * (0.38 + Math.random() * 0.3);
          shooting = {
            x: sx, y: sy,
            vx: Math.cos(ang) * 0.55,
            vy: Math.sin(ang) * 0.55 + 0.12,
            life: 0,
            max: 900 + Math.random() * 500
          };
          nextShoot = now + 6500 + Math.random() * 9000;
        }
        if (shooting) {
          shooting.life += dt;
          shooting.x += shooting.vx * dt;
          shooting.y += shooting.vy * dt;
          var k = shooting.life / shooting.max;
          if (k >= 1) {
            shooting = null;
          } else {
            var fade = Math.sin(Math.PI * k) * 0.75;
            var mag = Math.hypot(shooting.vx, shooting.vy) || 1;
            var nx = shooting.vx / mag, ny = shooting.vy / mag;
            var len = 78;
            var lg = ctx.createLinearGradient(shooting.x, shooting.y, shooting.x - nx * len, shooting.y - ny * len);
            lg.addColorStop(0, "rgba(232,230,255," + fade.toFixed(3) + ")");
            lg.addColorStop(0.35, "rgba(170,150,255," + (fade * 0.45).toFixed(3) + ")");
            lg.addColorStop(1, "rgba(170,150,255,0)");
            ctx.strokeStyle = lg;
            ctx.lineWidth = 1.2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(shooting.x, shooting.y);
            ctx.lineTo(shooting.x - nx * len, shooting.y - ny * len);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (!running) return;
      draw(now);
      raf = window.requestAnimationFrame(loop);
    }

    function start() {
      if (running || !w) return;
      t0 = performance.now();
      last = t0;
      nextShoot = t0 + 5500;
      if (reduceMotion) {
        running = false;
        draw(t0);
        return;
      }
      running = true;
      raf = window.requestAnimationFrame(loop);
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (Math.round(rect.width) === w && Math.round(rect.height) === h) return;
      if (running) {
        running = false;
        window.cancelAnimationFrame(raf);
      }
      build();
      start();
    }

    build();
    return { start: start, resize: resize };
  })();

  /* ---------------------------------------------------------------
     Particle text (grainy stippled lettering + violet signal orb)
     --------------------------------------------------------------- */
  var FONT_STACK = '"CalSans", "Segoe UI", Arial, sans-serif';
  var PARTICLE_COLORS = ["rgb(236,234,252)", "rgb(176,160,255)", "rgb(132,108,255)"];

  function drawOrb(ctx, orb, t) {
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.1);
    var haloR = orb.r * (2.7 + pulse * 0.55);
    var g = ctx.createRadialGradient(orb.x, orb.y, orb.r * 0.55, orb.x, orb.y, haloR);
    g.addColorStop(0, "rgba(124,94,255,0.55)");
    g.addColorStop(0.45, "rgba(108,80,255,0.17)");
    g.addColorStop(1, "rgba(108,80,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, haloR, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.shadowColor = "rgba(124,94,255,0.95)";
    ctx.shadowBlur = orb.r * 1.9;
    ctx.fillStyle = "#7d5eff";
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r, 0, TAU);
    ctx.arc(orb.x, orb.y, orb.r * 0.38, 0, TAU, true);
    ctx.fill("evenodd");
    ctx.restore();

    ctx.strokeStyle = "rgba(255,255,255,0.32)";
    ctx.lineWidth = Math.max(0.6, orb.r * 0.07);
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r * 0.8, Math.PI * 1.05, Math.PI * 1.75);
    ctx.stroke();

    ctx.fillStyle = "rgba(205,190,255," + (0.35 + 0.45 * pulse).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, Math.max(1, orb.r * 0.14), 0, TAU);
    ctx.fill();
  }

  function ParticleTitle(canvas, source, opts) {
    this.canvas = canvas;
    this.source = source;
    this.opts = opts || {};
    this.ctx = null;
    this.w = 0;
    this.h = 0;
    this.dpr = 1;
    this.raf = 0;
    this.running = false;
    this.animIn = false;
    this.startTime = 0;
    this.introStart = 0;
    this.buckets = [[], [], []];
    this.orb = null;
    this.pointer = { x: -99999, y: -99999, active: false };
    var self = this;
    this._onMove = function (event) {
      if (!self.running) return;
      var rect = self.canvas.getBoundingClientRect();
      self.pointer.x = event.clientX - rect.left;
      self.pointer.y = event.clientY - rect.top;
      self.pointer.active = true;
    };
    this._onLeave = function () {
      self.pointer.active = false;
      self.pointer.x = -99999;
      self.pointer.y = -99999;
    };
  }

  ParticleTitle.prototype.build = function (animateIn) {
    var canvas = this.canvas;
    var source = this.source;
    if (!canvas || !canvas.getContext || !source) return false;
    var rect = canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return false;
    var ctx = canvas.getContext("2d");
    if (!ctx) return false;

    this.ctx = ctx;
    this.dpr = dprCap();
    this.w = rect.width;
    this.h = rect.height;
    canvas.width = Math.round(rect.width * this.dpr);
    canvas.height = Math.round(rect.height * this.dpr);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);

    var target = source.getBoundingClientRect();
    var cx = target.left + target.width / 2 - rect.left;
    var cy = target.top + target.height / 2 - rect.top;
    var cs = window.getComputedStyle(source);
    var fs = parseFloat(cs.fontSize) || 80;
    var weight = 700;
    var text = (source.textContent || "").trim();
    if (!text) return false;

    var mctx = doc.createElement("canvas").getContext("2d");
    var cssFs = fs;
    mctx.font = weight + " " + fs + "px " + FONT_STACK;
    var tw0 = mctx.measureText(text).width || 1;
    var maxW = (this.opts.maxWidth || 0.9) * (rect.width - 8);
    var fitByWidth = maxW / (tw0 / cssFs);
    // Short words may grow to fill the title band; long ones stay within the column.
    var growCap = cssFs;
    if (this.opts.heightCap) growCap = rect.height * this.opts.heightCap;
    else if (this.opts.grow) growCap = cssFs * this.opts.grow;
    fs = Math.min(fitByWidth, Math.max(cssFs, growCap));
    mctx.font = weight + " " + fs + "px " + FONT_STACK;
    var tw = mctx.measureText(text).width;

    var padX = Math.ceil(fs * 0.22);
    var off = doc.createElement("canvas");
    var ow = Math.max(2, Math.ceil(tw + padX * 2));
    var oh = Math.max(2, Math.ceil(fs * 1.3));
    off.width = ow;
    off.height = oh;
    var octx = off.getContext("2d");
    octx.font = weight + " " + fs + "px " + FONT_STACK;
    octx.textAlign = "left";
    octx.textBaseline = "middle";
    octx.fillStyle = "#fff";
    octx.fillText(text, padX, oh / 2 + fs * 0.02);

    var data;
    try {
      data = octx.getImageData(0, 0, ow, oh).data;
    } catch (err) {
      return false;
    }

    var step = this.opts.step || Math.max(1.55, fs / 92);
    var originX = cx - tw / 2 - padX;
    var originY = cy - oh / 2;
    var parts = [];
    for (var y = 0; y < oh; y += step) {
      for (var x = 0; x < ow; x += step) {
        var ix = Math.floor(x), iy = Math.floor(y);
        if (ix < 0 || iy < 0 || ix >= ow || iy >= oh) continue;
        if (data[(iy * ow + ix) * 4 + 3] > 105) {
          var px = originX + x + (Math.random() - 0.5) * step * 0.9;
          var py = originY + y + (Math.random() - 0.5) * step * 0.9;
          var roll = Math.random();
          parts.push({
            x: px, y: py,
            ox: px - cx, oy: py - cy,
            jr: Math.random() * 1.15,
            ph: Math.random() * TAU,
            sp: 0.5 + Math.random() * 1.7,
            sz: Math.random() < 0.08 ? 1.75 : 0.62 + Math.random() * 0.78,
            a: 0.42 + Math.random() * 0.52,
            c: roll < 0.74 ? 0 : roll < 0.91 ? 1 : 2
          });
        }
      }
    }

    var maxParts = this.opts.maxParts || 7000;
    if (parts.length > maxParts) {
      var ratio = maxParts / parts.length, kept = [];
      for (var p = 0; p < parts.length; p++) if (Math.random() < ratio) kept.push(parts[p]);
      parts = kept;
    }
    var buckets = [[], [], []];
    for (var k = 0; k < parts.length; k++) buckets[parts[k].c].push(parts[k]);
    this.buckets = buckets;

    // The violet orb sits on the closing period of the wordmark.
    var lastIdx = text.length - 1;
    var lastChar = text.charAt(lastIdx);
    var isPunct = /[.,!?]/.test(lastChar);
    var prefixW = mctx.measureText(text.slice(0, lastIdx)).width;
    var lastW = mctx.measureText(lastChar).width;
    var orbX = isPunct ? cx - tw / 2 + prefixW + lastW * 0.5 : cx + tw / 2 - fs * 0.1;
    var orbY = cy + fs * 0.02 + (isPunct ? fs * 0.02 : 0);
    this.orb = this.opts.orb === false ? null : { x: orbX, y: orbY, r: Math.max(4.2, fs * 0.098) };

    this.fontSize = fs;
    this.animIn = !!animateIn && !reduceMotion;
    this.startTime = performance.now();
    this.introStart = this.startTime;
    return true;
  };

  ParticleTitle.prototype.frame = function (now) {
    if (!this.ctx) return;
    var ctx = this.ctx;
    var t = (now - this.startTime) / 1000;
    var intro = (!this.animIn || reduceMotion) ? 1 : clamp((now - this.introStart) / 1150, 0, 1);
    var ie = easeOut(intro);
    var R = this.opts.repelR || 95;
    var push = this.opts.repel || 15;
    var px0 = this.pointer.x, py0 = this.pointer.y;
    var active = this.pointer.active && finePointer && !reduceMotion;

    ctx.clearRect(0, 0, this.w, this.h);
    ctx.globalCompositeOperation = "lighter";
    for (var b = 0; b < 3; b++) {
      var arr = this.buckets[b];
      if (!arr.length) continue;
      ctx.fillStyle = PARTICLE_COLORS[b];
      for (var i = 0; i < arr.length; i++) {
        var p = arr[i];
        var local = 1;
        if (ie < 1) {
          var wv = clamp(ie * 1.55 - (p.x / this.w) * 0.55, 0, 1);
          local = wv * wv * (3 - 2 * wv);
          if (local <= 0.004) continue;
        }
        var tw = reduceMotion ? 0.86 : 0.64 + 0.36 * Math.sin(t * p.sp + p.ph);
        var px = p.x + (reduceMotion ? 0 : Math.sin(t * p.sp * 0.9 + p.ph) * p.jr);
        var py = p.y + (reduceMotion ? 0 : Math.cos(t * p.sp * 0.72 + p.ph * 1.37) * p.jr);
        if (active) {
          var dx = px - px0, dy = py - py0, d2 = dx * dx + dy * dy;
          if (d2 < R * R) {
            var d = Math.sqrt(d2) || 1;
            var f = (1 - d / R) * push;
            px += dx / d * f;
            py += dy / d * f;
          }
        }
        if (ie < 1) {
          px += p.ox * (1 - ie) * 0.05;
          py += p.oy * (1 - ie) * 0.05;
        }
        ctx.globalAlpha = Math.min(1, p.a * tw * local);
        ctx.fillRect(px, py, p.sz, p.sz);
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    if (this.orb) {
      var orb = this.orb;
      drawOrb(ctx, { x: orb.x, y: orb.y, r: orb.r * (0.72 + 0.28 * ie) }, t);
    }
  };

  ParticleTitle.prototype.start = function (animateIn) {
    if (!this.ctx && !this.canvas) return false;
    this.stop();
    if (!this.build(animateIn)) return false;
    var self = this;
    this.running = true;
    this.frame(this.introStart);
    if (this.canvas.parentNode && this.canvas.parentNode.classList) {
      this.canvas.parentNode.classList.add("has-canvas");
    }
    this.canvas.classList.add("is-drawn");
    window.addEventListener("pointermove", this._onMove, { passive: true });
    window.addEventListener("pointerleave", this._onLeave, { passive: true });
    doc.addEventListener("mouseleave", this._onLeave, { passive: true });
    if (reduceMotion) {
      this.running = false;
      return true;
    }
    this._loop = function (now) {
      if (!self.running) return;
      self.frame(now);
      self.raf = window.requestAnimationFrame(self._loop);
    };
    this.raf = window.requestAnimationFrame(this._loop);
    return true;
  };

  ParticleTitle.prototype.stop = function () {
    this.running = false;
    if (this.raf) {
      window.cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    window.removeEventListener("pointermove", this._onMove);
    window.removeEventListener("pointerleave", this._onLeave);
    doc.removeEventListener("mouseleave", this._onLeave);
  };

  /* ---------------------------------------------------------------
     Gate, navigation, views
     --------------------------------------------------------------- */
  var gate = $("#gate");
  var gateCanvas = $("#gateCanvas");
  var gateName = $("#gateName");
  var app = $("#app");
  var enterBtn = $("#enterBtn");
  var stage = $("#stage");
  var gateTitle = null;
  var viewTitles = {};
  var currentView = "home";
  var entered = false;
  var viewEls = {};
  var navBtns = $$("[data-nav]");
  var freqTimer = 0;

  function setupTitles() {
    $$(".view").forEach(function (view) {
      var name = view.getAttribute("data-view");
      if (!name) return;
      viewEls[name] = view;
      if (name === "home") return;
      var wrap = $(".ptitle-wrap", view);
      var canvas = $(".ptitle-canvas", wrap);
      var heading = $(".ptitle", wrap);
      if (wrap && canvas && heading) {
        viewTitles[name] = new ParticleTitle(canvas, heading, {
          maxWidth: 0.9, heightCap: 0.68, repelR: 80, repel: 12, maxParts: 5200
        });
      }
    });
  }

  function setupGateTitle() {
    if (entered || !gate || !gateCanvas || !gateName || gate.hidden) return;
    gateTitle = new ParticleTitle(gateCanvas, gateName, {
      maxWidth: 0.9, grow: 1.18, repelR: 130, repel: 24, maxParts: 9000
    });
    gateTitle.start(true);
  }

  function rememberView(name) {
    try {
      var url = location.pathname + location.search + (name === "home" ? "" : "#" + name);
      window.history.replaceState(null, "", url);
    } catch (err) { /* file:// or sandboxed contexts */ }
  }

  function showView(name, options) {
    if (VIEWS.indexOf(name) === -1) return;
    var instant = !!(options && options.instant);
    currentView = name;

    VIEWS.forEach(function (key) {
      var el = viewEls[key];
      if (!el) return;
      var on = key === name;
      el.classList.toggle("is-active", on);
      if (on) {
        el.hidden = false;
        el.removeAttribute("aria-hidden");
        el.scrollTop = 0;
      } else {
        el.hidden = true;
        el.setAttribute("aria-hidden", "true");
      }
    });

    navBtns.forEach(function (btn) {
      if (btn.getAttribute("data-nav") === name) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    Object.keys(viewTitles).forEach(function (key) {
      if (key !== name) viewTitles[key].stop();
    });

    if (name !== "home" && viewTitles[name]) {
      viewTitles[name].start(!instant);
    }
    rememberView(name);
  }

  function startFrequency() {
    var el = $("#signalFreq");
    if (!el || reduceMotion || freqTimer) return;
    var base = 1420.406;
    freqTimer = window.setInterval(function () {
      var value = base + (Math.random() - 0.5) * 0.012;
      el.textContent = value.toFixed(3);
    }, 1500);
  }

  function enter(initialView) {
    if (entered) return;
    entered = true;

    if (gate) {
      gate.classList.add("is-leaving");
      gate.setAttribute("aria-hidden", "true");
    }
    if (gateTitle) gateTitle.stop();
    window.setTimeout(function () {
      if (gate) gate.hidden = true;
    }, 1050);

    if (app) {
      app.classList.add("is-live");
      app.setAttribute("aria-hidden", "false");
    }
    starfield.start();
    startFrequency();

    if (initialView && initialView !== currentView) {
      showView(initialView);
    } else if (currentView !== "home") {
      showView(currentView);
    }

    if (stage) {
      stage.setAttribute("tabindex", "-1");
      try { stage.focus({ preventScroll: true }); } catch (err) { stage.focus(); }
    }
  }

  function readInitialView() {
    var hash = (location.hash || "").replace(/^#/, "");
    return VIEWS.indexOf(hash) > 0 ? hash : null;
  }

  /* ---------------------------------------------------------------
     Optional ambient sound (brown noise + low drone)
     --------------------------------------------------------------- */
  var ambient = (function () {
    var btn = $("#soundBtn");
    var label = $("#soundLabel");
    if (!btn) return { init: function () {} };
    var audio = null, on = false, offTimer = 0;

    function create() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      var ac = new AC();
      var master = ac.createGain();
      master.gain.value = 0;
      master.connect(ac.destination);

      // brown-ish noise bed
      var len = Math.floor(ac.sampleRate * 3);
      var buf = ac.createBuffer(1, len, ac.sampleRate);
      var d = buf.getChannelData(0), lastV = 0;
      for (var i = 0; i < len; i++) {
        var white = Math.random() * 2 - 1;
        lastV = (lastV + 0.02 * white) / 1.02;
        d[i] = lastV * 3.2;
      }
      var noise = ac.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      var nf = ac.createBiquadFilter();
      nf.type = "lowpass";
      nf.frequency.value = 420;
      nf.Q.value = 0.6;
      var ng = ac.createGain();
      ng.gain.value = 0.34;
      noise.connect(nf);
      nf.connect(ng);
      ng.connect(master);

      // low drone
      var osc1 = ac.createOscillator();
      osc1.type = "sine";
      osc1.frequency.value = 55;
      var g1 = ac.createGain();
      g1.gain.value = 0.05;
      osc1.connect(g1);
      g1.connect(master);

      var osc2 = ac.createOscillator();
      osc2.type = "sine";
      osc2.frequency.value = 82.41;
      var g2 = ac.createGain();
      g2.gain.value = 0.02;
      osc2.connect(g2);
      g2.connect(master);

      var osc3 = ac.createOscillator();
      osc3.type = "triangle";
      osc3.frequency.value = 110.3;
      var lp3 = ac.createBiquadFilter();
      lp3.type = "lowpass";
      lp3.frequency.value = 260;
      var g3 = ac.createGain();
      g3.gain.value = 0.022;
      osc3.connect(lp3);
      lp3.connect(g3);
      g3.connect(master);

      // slow swells
      var lfo = ac.createOscillator();
      lfo.frequency.value = 0.07;
      var lg = ac.createGain();
      lg.gain.value = 0.12;
      lfo.connect(lg);
      lg.connect(ng.gain);

      var lfo2 = ac.createOscillator();
      lfo2.frequency.value = 0.05;
      var lg2 = ac.createGain();
      lg2.gain.value = 0.7;
      lfo2.connect(lg2);
      lg2.connect(osc2.frequency);

      noise.start();
      osc1.start();
      osc2.start();
      osc3.start();
      lfo.start();
      lfo2.start();
      return { ac: ac, master: master };
    }

    function toggle() {
      try {
        if (!audio) audio = create();
      } catch (err) { audio = null; }
      if (!audio) {
        btn.disabled = true;
        if (label) label.textContent = "sound n/a";
        return;
      }
      on = !on;
      var now = audio.ac.currentTime;
      window.clearTimeout(offTimer);
      if (on) {
        if (audio.ac.state === "suspended") audio.ac.resume();
        audio.master.gain.cancelScheduledValues(now);
        audio.master.gain.setValueAtTime(audio.master.gain.value, now);
        audio.master.gain.linearRampToValueAtTime(0.32, now + 1.2);
      } else {
        audio.master.gain.cancelScheduledValues(now);
        audio.master.gain.setValueAtTime(audio.master.gain.value, now);
        audio.master.gain.linearRampToValueAtTime(0, now + 0.5);
        offTimer = window.setTimeout(function () {
          if (!on && audio) audio.ac.suspend();
        }, 700);
      }
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      if (label) label.textContent = on ? "sound on" : "sound off";
    }

    return {
      init: function () { btn.addEventListener("click", toggle); }
    };
  })();

  /* ---------------------------------------------------------------
     Wiring + boot
     --------------------------------------------------------------- */
  if (enterBtn) enterBtn.addEventListener("click", function () { enter(); });

  var skipLink = $(".skip-link");
  if (skipLink) {
    skipLink.addEventListener("click", function (event) {
      event.preventDefault();
      enter();
    });
  }

  doc.addEventListener("keydown", function (event) {
    if (entered) return;
    if (event.key !== "Enter") return;
    var target = event.target;
    if (target && target.closest && target.closest("a")) return;
    enter();
  });

  navBtns.forEach(function (btn) {
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      var name = btn.getAttribute("data-nav");
      if (VIEWS.indexOf(name) === -1) return;
      if (!entered) enter(name);
      else showView(name);
    });
  });

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      starfield.resize();
      if (!entered) {
        if (gate && !gate.classList.contains("is-leaving")) {
          setupGateTitle();
        }
      } else if (currentView !== "home" && viewTitles[currentView]) {
        viewTitles[currentView].start(false);
      }
    }, 160);
  });

  ambient.init();
  setupTitles();

  function boot() {
    var initial = readInitialView();
    if (initial) {
      enter(initial);
      return;
    }
    if (!entered) {
      setupGateTitle();
    } else if (currentView !== "home" && viewTitles[currentView] && !viewTitles[currentView].running) {
      viewTitles[currentView].start(true);
    }
  }

  function whenFontsReady() {
    var tasks = [];
    if (doc.fonts && doc.fonts.ready) tasks.push(doc.fonts.ready.catch(function () {}));
    if (doc.fonts && doc.fonts.load) {
      tasks.push(doc.fonts.load('700 100px "CalSans"').catch(function () {}));
      tasks.push(doc.fonts.load('400 16px "CalSans"').catch(function () {}));
      tasks.push(doc.fonts.load('400 11px "GeistMono"').catch(function () {}));
    }
    if (!tasks.length) {
      boot();
      return;
    }
    Promise.all(tasks).then(boot, boot);
  }

  whenFontsReady();
})();
