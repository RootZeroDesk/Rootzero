(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const mix = (a, b, t) => a + (b - a) * t;
  const random = Math.random;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = $("#fieldCanvas"),
    ctx = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  const ink = mask.getContext("2d", { willReadFrequently: true });
  const sections = all(".station");
  const names = sections.map((s) => s.dataset.station);
  const frequencies = [
    "1420.406",
    "1612.231",
    "1665.402",
    "1667.359",
    "1720.530",
  ];
  const words = [
    ["", "Ananya Rao"],
    ["Selected work", "Transit", "Kettle & Co.", "Spendly", "Sidewalk"],
    ["About", "Ananya Rao"],
    [
      "One must learn how to use the\ngrid; it is an art that requires\npractice.",
      "Skills",
      "Design",
      "Research",
      "Making",
    ],
    ["Say hello", "WhatsApp", "Email", "Résumé"],
  ];
  const scenes = words.flatMap((group, station) =>
    group.map((text, beat) => ({ station, beat, text })),
  );
  const first = (id) => scenes.findIndex((s) => names[s.station] === id);
  const intro = [
    "ananya",
    "I’m Ananya.",
    "Interaction design.\nBengaluru, India.",
    "I design for people",
    "on the move.",
  ];
  const end = scenes.length - 1;
  let w,
    h,
    step,
    count,
    points,
    stars,
    position = 0,
    current = -1,
    mode = "gate",
    start = performance.now();
  let last = 0,
    frame = 0,
    settle,
    press,
    mouseX = -500,
    mouseY = -500;
  const cache = new Map();
  const gridIndex = first("skills");
  history.scrollRestoration = "manual";
  $("#app").hidden = true;

  function layout() {
    w = innerWidth;
    h = innerHeight;
    step = Math.round(Math.min(850, Math.max(360, h * 0.82)));
    $("#scrollTrack").style.height = `${h + step * end}px`;
    const ratio = Math.min(devicePixelRatio, 1.6);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    count = w < 760 ? 8500 : 20500;
    points = Array.from({ length: count }, (_, i) => {
      const angle = random() * Math.PI * 2;
      const r = random() ** 2;
      return {
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        seed: random(),
        phase: angle,
        size: 0.65 + random() ** 3 * 1.65,
        color: i % 10 < 7 ? "#eeeefe" : i % 10 < 9 ? "#959aff" : "#ffcfb9",
      };
    });
    stars = Array.from({ length: Math.min(3200, (w * h) / 370) }, () => [
      random(),
      random(),
      random() ** 3,
      random(),
    ]);
    cache.clear();
    if (mode === "live") {
      scrollTo(0, Math.round(position * step));
      show(Math.round(position), true);
    }
    requestDraw();
  }

  // Rasterize each target once. A stable index connects each particle to
  // both endpoints, so reversing scroll retraces the same paths.
  function target(key) {
    if (key === gridIndex + 1 && !reduced) key = gridIndex;
    if (key === gridIndex && reduced) key++;
    if (cache.has(key)) return cache.get(key);
    const opening = key < 0;
    const scene = scenes[key];
    const grid = key === gridIndex;
    const text = opening
      ? intro[-key - 1]
      : grid && w < 760
        ? "One must learn how\nto use the grid; it is\nan art that requires\npractice."
        : scene.text;
    const project = scene?.station === 1 && scene.beat > 0;
    const center = opening
      ? key === -1
        ? w < 760
          ? 0.29
          : 0.33
        : 0.49
      : key === 1 || project || grid
        ? 0.46
        : w < 760
          ? 0.265
          : 0.3;
    const lines = text.split("\n");
    ink.font = "560 100px Cal";
    const fs = Math.min(
      h * (key === -1 ? 0.16 : grid ? 0.08 : opening ? 0.19 : 0.145),
      (w * (w < 760 ? 0.85 : 0.78) * 100) /
        Math.max(1, ...lines.map((l) => ink.measureText(l).width)),
      project ? w * 0.16 : 220,
    );
    mask.width = Math.ceil(w);
    mask.height = Math.ceil(fs * (lines.length + 0.55));
    ink.font = `560 ${fs}px Cal`;
    ink.fillStyle = "white";
    ink.textAlign = "center";
    ink.textBaseline = "middle";
    lines.forEach((line, i) =>
      ink.fillText(
        line,
        w / 2,
        mask.height / 2 + (i - (lines.length - 1) / 2) * fs * 1.22,
      ),
    );
    const pixels = ink.getImageData(0, 0, mask.width, mask.height).data;
    const valid = [];
    for (let i = 3; i < pixels.length; i += 4)
      if (pixels[i] > 100) valid.push((i - 3) / 4);
    const xs = new Float32Array(count),
      ys = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const pixel = valid[Math.floor(random() * valid.length)] || 0;
      xs[i] = (pixel % mask.width) + random() - mask.width / 2;
      ys[i] = Math.floor(pixel / mask.width) + random() - mask.height / 2;
    }
    const result = {
      xs,
      ys,
      cy: center * h,
      strength: clamp((valid.length / count) * 0.54) + 0.09,
      fs,
    };
    cache.set(key, result);
    return result;
  }

  function atmosphere(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#b1b4eb";
    for (const [x, y, z, a] of stars) {
      const depth = (z + position * 0.135) % 1;
      const size = 0.55 + depth ** 4 * 4;
      ctx.globalAlpha = (0.03 + a * 0.18) / (size * 1.3);
      ctx.beginPath();
      ctx.arc(
        (x * w + Math.sin(t * 0.2 + y * 30) * 10 + w) % w,
        (y * h + t * (2 + depth * 7)) % h,
        size,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function paint(from, to, progress, t, scatter = 0, registration = 1) {
    const a = target(from),
      b = target(to);
    const travel = from !== to && from >= 0;
    const wave = Math.sin(Math.PI * progress);
    const spread = Math.min(w, h) * 0.52;
    const density = mix(a.strength, b.strength, progress);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < count; i++) {
      const p = points[i];
      const f =
        progress === 0 || progress === 1
          ? progress
          : smooth(progress * 1.36 - p.seed * 0.36);
      const flight = Math.sin(Math.PI * f);
      const zoom = travel ? 1 + flight * (1 - f) * 1.35 : 1;
      const dx = mix(a.xs[i], b.xs[i], f),
        dy = mix(a.ys[i], b.ys[i], f);
      const row =
        registration < 1
          ? Math.round(dy / a.fs / 1.22 + (w < 760 ? 1.5 : 1))
          : 0;
      const loose =
        registration < 1 &&
        (row + dx / w + 0.5) / (w < 760 ? 4 : 3) > registration &&
        p.seed > 0.13;
      const drift = loose ? 1 : Math.max(scatter, flight);
      const curl = drift ? Math.sin(dx * 0.006 + t * 0.43 + p.y * 2) : 0;
      let x = w / 2 + dx * zoom + drift * spread * (p.x + 0.38 * curl);
      let y =
        mix(a.cy, b.cy, f) + dy * zoom + drift * spread * (p.y - 0.52 * curl);
      if (!reduced) {
        x += Math.sin(t + p.phase) * 0.65;
        y += Math.cos(t * 0.7 + p.phase) * 0.65;
        if (Math.abs(x - mouseX) < 95 && Math.abs(y - mouseY) < 95) {
          const d = Math.hypot(x - mouseX, y - mouseY);
          if (d < 95) {
            const force = ((1 - d / 95) ** 2 * 19) / (d + 1);
            x += (x - mouseX) * force;
            y += (y - mouseY) * force;
          }
        }
      }
      const size = p.size + drift * (2 + p.seed * 4);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = clamp(
        (density *
          (0.65 + 0.32 * Math.sin(p.phase + t)) *
          (loose ? 0.035 : 1)) /
          (1 + drift * drift * 16 + wave * 2),
      );
      if (drift > 0.1 && !loose && p.seed > 0.72) {
        ctx.beginPath();
        ctx.arc(x, y, size * 0.53, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    const dt = Math.min(100, now - last);
    last = now;
    const t = reduced ? 0 : now / 1000;
    const elapsed = (now - start) / 1000;
    atmosphere(t);
    document.body.classList.add("drawn");
    if (mode === "gate") {
      paint(-1, -1, 0, t, reduced ? 0 : (1 - smooth(elapsed / 2.3)) ** 2);
    } else if (mode === "intro") {
      const phase = elapsed / 3.6;
      const index = Math.floor(phase);
      if (index >= intro.length - 1) live(0);
      else paint(-index - 1, -index - 2, clamp((phase - index) * 1.45), t);
    } else {
      const destination = Math.min(end, Math.max(0, scrollY / step));
      position = reduced
        ? Math.round(destination)
        : mix(position, destination, 1 - Math.exp(-dt / 115));
      if (Math.abs(position - destination) < 0.001 && !reduced)
        position = destination;
      const i = Math.floor(position),
        j = Math.min(i + 1, end),
        part = position - i;
      const active = Math.round(position);
      show(active);
      const amt = smooth((part - 0.09) / 0.82);
      const skills = gridIndex;
      const registration = reduced ? 1 : clamp(position - skills);
      if (i === skills || active === skills) {
        $("#registered").textContent =
          `registered ${Math.round(registration * 100)}%`;
        $("#meter").style.setProperty("--progress", `${registration * 100}%`);
      }
      if (i === 0) {
        const cloud = 1 - amt;
        const haze = reduced ? 0.1 : 1 - 0.9 * smooth((elapsed - 1.6) / 3);
        canvas.style.opacity = String(mix(haze, 1, amt));
        if (amt > 0 || haze > 0.1) paint(1, 1, 0, t, cloud);
        else canvas.style.opacity = "1";
      } else if (i === skills && !reduced) {
        canvas.style.opacity = "1";
        paint(i, i, 0, t, 0, registration);
      } else {
        canvas.style.opacity = "1";
        paint(i, j, amt, t, 0, j === skills && !reduced ? 1 - amt : 1);
      }
      const fade = reduced
        ? 1
        : 1 - smooth((Math.abs(position - active) - 0.18) / 0.32);
      const section = sections[scenes[active].station];
      section.style.opacity = fade;
      if (!active) {
        const bio = $(".home-intro");
        bio.style.transform = `translate(-50%,-50%) scale(${1 + position * 1.6})`;
        bio.style.filter = `blur(${position * 20}px)`;
        bio.style.opacity = reduced ? 1 : smooth(elapsed / 0.95);
      }
    }
    if (!reduced) requestDraw();
  }

  function show(index, force = false) {
    if (current === index && !force) return;
    current = index;
    const { station, beat, text } = scenes[index],
      id = names[station];
    $("#title").textContent =
      station === 3 && beat === 0 && reduced ? "Skills" : text || "Ananya Rao";
    sections.forEach((section, i) => {
      section.classList.toggle("is-current", station === i);
      section.dataset.beat = beat;
      section.querySelectorAll(".panel").forEach((panel) => {
        const [lo, hi = lo] = (panel.dataset.beatM || panel.dataset.beat)
          .split("-")
          .map(Number);
        panel.classList.toggle(
          "is-on",
          station === i && beat >= lo && beat <= hi,
        );
      });
      section
        .querySelectorAll("[data-focus]")
        .forEach((el) =>
          el.classList.toggle(
            "active",
            +el.dataset.focus === (id === "skills" ? beat - 1 : beat),
          ),
        );
    });
    for (const btn of all("nav [data-nav]")) {
      if (btn.dataset.nav === id) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    }
    $(".hud-signal").textContent =
      `rx ${frequencies[station]} mhz · ${station ? id : "hydrogen line"}`;
    $("#back").hidden = !station;
    const grid = id === "skills" && beat <= 1 && !reduced;
    $("#registered").hidden = $("#meter").hidden = !grid;
    $(".skills-wrap").hidden = grid;
    $("#meter").hidden = !grid || beat === 1;
    $(".scroll-cue").textContent = grid
      ? beat === 0
        ? "Scroll to set the grid. Scroll back to break it."
        : "— Josef Müller-Brockmann · scroll for skills"
      : index === 0
        ? w < 760
          ? "Swipe sideways to tune · drag up to travel"
          : "← → to tune between frequencies · scroll to travel"
        : index === end
          ? "Scroll back to return"
          : "";
    const hash = station ? "#" + id : "";
    if (location.hash !== hash)
      history.replaceState(
        null,
        "",
        location.pathname + location.search + hash,
      );
  }
  function live(index) {
    mode = "live";
    start = performance.now();
    $("#gate").hidden = $("#intro").hidden = $(".skip-link").hidden = true;
    $("#app").hidden = false;
    position = index;
    scrollTo(0, index * step);
    show(index, true);
    $("#stage").focus({ preventScroll: true });
    requestDraw();
  }
  function enter() {
    if (mode !== "gate") return;
    if (reduced) return live(0);
    mode = "intro";
    start = performance.now();
    $("#gate").hidden = true;
    $("#intro").hidden = false;
    $("#skip").focus({ preventScroll: true });
  }
  function jump(index) {
    clearTimeout(settle);
    index = Math.max(0, Math.min(end, index));
    if (mode !== "live") return live(index);
    scrollTo({ top: step * index, behavior: reduced ? "instant" : "smooth" });
  }
  function tune(direction) {
    const station = scenes[Math.max(0, current)].station;
    jump(first(names[(station + direction + names.length) % names.length]));
  }
  function advance(direction) {
    jump(Math.round(scrollY / step) + direction);
  }
  let previous = 0;
  addEventListener(
    "scroll",
    () => {
      if (mode !== "live") return;
      requestDraw();
      clearTimeout(settle);
      // Resolve partial words after a gesture, without interrupting touch drags.
      const fraction = scrollY / step;
      const delta = fraction - previous;
      previous = fraction;
      const rest = Math.round(fraction);
      if (!press && Math.abs(fraction - rest) > 0.001) {
        const forward = delta > 0 && fraction - rest > 0.085;
        const backward = delta < 0 && rest - fraction > 0.085;
        settle = setTimeout(
          () => jump(rest + Number(forward) - Number(backward)),
          340,
        );
      }
    },
    { passive: true },
  );
  let wheelTime = 0;
  addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey) return;
      if (mode !== "live") live(0);
      if (
        Math.abs(e.deltaX) > Math.abs(e.deltaY) &&
        Math.abs(e.deltaX) > 15 &&
        performance.now() - wheelTime > 700
      ) {
        tune(Math.sign(e.deltaX));
        wheelTime = performance.now();
      }
    },
    { passive: true },
  );
  addEventListener(
    "touchstart",
    (e) => {
      clearTimeout(settle);
      press = e.touches[0];
      if (mode !== "live" && !e.target.closest("button,a")) live(0);
    },
    { passive: true },
  );
  addEventListener(
    "touchend",
    (e) => {
      if (!press) return;
      const dx = press.clientX - e.changedTouches[0].clientX;
      const dy = press.clientY - e.changedTouches[0].clientY;
      press = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5)
        tune(Math.sign(dx));
      else if (Math.abs(dy) > 15) dispatchEvent(new Event("scroll"));
    },
    { passive: true },
  );
  addEventListener("touchcancel", () => {
    press = null;
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || reduced) return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    document.body.style.setProperty(
      "--pointer",
      `translate(${mouseX}px,${mouseY}px)`,
    );
    document.body.classList.toggle("over-link", !!e.target.closest("button,a"));
  });
  document.documentElement.addEventListener("pointerleave", () => {
    mouseX = mouseY = -500;
  });
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Enter" || e.key === " ") {
      if (e.target.closest("button,a")) return;
      if (mode === "gate") {
        e.preventDefault();
        return enter();
      }
    }
    if (mode === "intro" && ["Escape", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      return live(0);
    }
    const commands = {
      ArrowRight: () => tune(1),
      ArrowLeft: () => tune(-1),
      Escape: () => jump(0),
      ArrowDown: () => advance(1),
      ArrowUp: () => advance(-1),
      " ": () => advance(e.shiftKey ? -1 : 1),
      PageDown: () => advance(1),
      PageUp: () => advance(-1),
      Home: () => jump(0),
      End: () => jump(end),
      m: sound,
    };
    if (Object.hasOwn(commands, e.key)) {
      e.preventDefault();
      commands[e.key]();
    }
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-nav],[data-goto-beat],.skip-link");
    if (!el) return;
    e.preventDefault();
    if (el.dataset.nav) jump(first(el.dataset.nav));
    else if (el.dataset.gotoBeat)
      jump(first("work") + Number(el.dataset.gotoBeat));
    else live(0);
  });
  $("#prev").onclick = () => tune(-1);
  $("#next").onclick = () => tune(1);
  $("#enterBtn").onclick = enter;
  $("#skip").onclick = () => live(0);
  $("#soundEnter").onclick = () => {
    sound();
    enter();
  };
  $("#soundBtn").onclick = sound;
  let audio,
    volume,
    enabled = false;
  function sound() {
    if (!window.AudioContext) return;
    if (!audio) {
      audio = new AudioContext();
      volume = audio.createGain();
      volume.gain.value = 0;
      volume.connect(audio.destination);
      for (const frequency of [55, 82.41, 110.24, 165]) {
        const tone = audio.createOscillator();
        tone.frequency.value = frequency;
        const gain = audio.createGain();
        gain.gain.value = 0.09;
        const lfo = audio.createOscillator(),
          depth = audio.createGain();
        lfo.frequency.value = frequency / 1400;
        depth.gain.value = 0.07;
        lfo.connect(depth).connect(gain.gain);
        lfo.start();
        tone.connect(gain).connect(volume);
        tone.start();
      }
    }
    enabled = !enabled;
    if (enabled) audio.resume();
    volume.gain.setTargetAtTime(enabled ? 0.32 : 0, audio.currentTime, 0.16);
    $("#soundBtn").setAttribute("aria-pressed", String(enabled));
    $("#soundLabel").textContent = enabled ? "sound on" : "sound off";
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) audio?.suspend();
    else if (enabled) audio.resume();
  });
  addEventListener("hashchange", () => jump(first(location.hash.slice(1))));
  let resizing;
  addEventListener("resize", () => {
    clearTimeout(resizing);
    resizing = setTimeout(layout, 120);
  });
  layout();
  const initial = first(location.hash.slice(1));
  if (initial >= 0) live(initial);
  document.fonts.load("560 100px Cal").then(() => {
    cache.clear();
    requestDraw();
  });
})();
