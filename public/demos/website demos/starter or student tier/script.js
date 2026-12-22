(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const mix = (a, b, t) => a + (b - a) * t;
  const random = Math.random;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const themes = $("#themes"),
    toggle = $("#themeToggle"),
    palette = $("#palette");
  const colors = [
    ["Obsidian + Cyan", "#030708", "#67e8f9"],
    ["Midnight + Lavender", "#080610", "#b69cff"],
    ["Carbon + Amber", "#090704", "#ffb454"],
    ["Black + Champagne", "#080807", "#e8d5ac"],
    ["Deep Ocean + Mint", "#030b0d", "#5ef2c2"],
  ].map(([name, space, accent]) => ({
    name,
    space,
    accent,
    rgb: accent
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16) / 255),
  }));
  const preference = "ananya.theme";
  let theme, wave;
  function choose(next) {
    if (theme === next) return;
    if (theme && !reduced) {
      const box = toggle.querySelector("i").getBoundingClientRect();
      const x = box.left + box.width / 2,
        y = box.top + box.height / 2;
      wave = {
        x,
        y,
        previous: theme,
        start: performance.now(),
        reach:
          Math.hypot(
            Math.max(x, innerWidth - x),
            Math.max(y, innerHeight - y),
          ) + 180,
      };
    }
    theme = next;
    document.documentElement.style.setProperty("--accent", theme.accent);
    document.documentElement.style.setProperty("--space", theme.space);
    $('meta[name="theme-color"]').content = theme.space;
    toggle.title = `Theme: ${theme.name}`;
    toggle.setAttribute("aria-label", toggle.title);
    colors.forEach((item, i) =>
      palette.children[i].setAttribute("aria-pressed", String(item === theme)),
    );
  }
  function menu(open) {
    palette.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open)
      palette
        .querySelector('[aria-pressed="true"]')
        .focus({ preventScroll: true });
  }
  colors.forEach((item) => {
    const option = document.createElement("button");
    option.style.setProperty("--swatch", item.accent);
    option.append(document.createElement("i"), item.name);
    option.onclick = () => {
      choose(item);
      try {
        localStorage.setItem(preference, item.name);
      } catch {}
      menu(false);
      toggle.focus({ preventScroll: true });
      requestDraw();
    };
    palette.append(option);
  });
  let saved;
  try {
    saved = localStorage.getItem(preference);
  } catch {}
  choose(colors.find((c) => c.name === saved) || colors[0]);
  themes.hidden = false;
  toggle.onclick = () => menu(palette.hidden);
  for (const event of ["pointerdown", "focusin"])
    document.addEventListener(event, (e) => {
      if (!themes.contains(e.target)) menu(false);
    });
  themes.onkeydown = (e) => {
    if (palette.hidden) return;
    e.stopPropagation();
    if (e.key === "Escape") {
      menu(false);
      toggle.focus({ preventScroll: true });
    }
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      const step = ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : -1;
      const options = [...palette.children];
      options[
        (options.indexOf(e.target) + step + options.length) % options.length
      ].focus();
    }
  };
  const canvas = $("#fieldCanvas"),
    ctx = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  const ink = mask.getContext("2d", { willReadFrequently: true });
  let gpu;
  if (!reduced) {
    try {
      gpu = createParticleLayer(canvas);
    } catch (error) {
      console.warn("Using Canvas particles", error);
    }
  }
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
    stops,
    count,
    points,
    stars,
    position = 0,
    current = -1,
    mode = "gate",
    start = performance.now();
  let last = 0,
    frame = 0,
    shortcut,
    press,
    mouseX = -500,
    mouseY = -500;
  const cache = new Map();
  const gridIndex = first("skills");
  const aboutIndex = first("about");
  const offsets = [0, -0.12, 0.12, -0.06, 0.09];
  const bio = $(".home-intro");
  const introTiming = [
    // formation, hold, dissolution, pause (seconds)
    [3, 1.6, 2.2, 0],
    [2.4, 2.2, 2.2, 0],
    [2.4, 1.6, 2.2, 0.7],
    [2.4, 2, 2.2, 0],
  ];
  const cue = $(".scroll-cue");
  const hud = all(".hud");
  let arrival = null;
  let lastPhrase = { from: -1, to: -1, progress: 0, scatter: 1 };
  function scrollPosition() {
    const next = stops.findIndex((y) => y > scrollY);
    if (next < 0) return end;
    if (!next) return 0;
    return (
      next - 1 + (scrollY - stops[next - 1]) / (stops[next] - stops[next - 1])
    );
  }
  history.scrollRestoration = "manual";
  $("#app").hidden = true;

  function layout() {
    w = innerWidth;
    h = innerHeight;
    const touch = matchMedia("(pointer: coarse)").matches;
    const step = touch ? 523 : 1045;
    stops = [0];
    for (let i = 0; i < end; i++)
      stops.push(stops[i] + (i === gridIndex ? (touch ? 900 : 2400) : step));
    $("#scrollTrack").style.height = `${h + stops[end]}px`;
    const ratio = Math.min(devicePixelRatio, 1.6);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    count = gpu ? (w < 768 ? 22000 : 52000) : w < 760 ? 8500 : 20500;
    gpu?.reset(w, h, count);
    points = Array.from({ length: gpu ? 0 : count }, (_, i) => {
      const angle = random() * Math.PI * 2;
      const r = random() ** 2;
      return {
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        seed: random(),
        phase: angle,
        size: 0.65 + random() ** 3 * 1.65,
        tinted: i % 10 >= 6,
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
      const i = Math.floor(position);
      scrollTo(0, mix(stops[i], stops[Math.min(end, i + 1)], position - i));
      show(Math.round(position), true);
    }
    requestDraw();
  }

  // Use the actual line breaks of the selectable bio for the particle reveal.
  function rasterBio() {
    mask.width = w;
    mask.height = h;
    const transform = bio.style.transform;
    bio.style.transform = "translate(-50%,-50%)";
    ink.textAlign = "left";
    ink.textBaseline = "middle";
    ink.fillStyle = "white";
    const range = document.createRange();
    for (const paragraph of bio.querySelectorAll("p")) {
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const style = getComputedStyle(node.parentElement);
        ink.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        for (const match of node.data.matchAll(/\S+/g)) {
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const box = range.getBoundingClientRect();
          ink.fillText(match[0], box.left, box.top + box.height / 2);
        }
      }
    }
    bio.style.transform = transform;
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
    const skill = scene?.station === 3 && scene.beat > 1;
    const offset = project
      ? offsets[scene.beat]
      : skill
        ? offsets[scene.beat - 1]
        : 0;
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
      project ? Math.min(150, w * (w < 768 ? 0.16 : 0.1)) : 220,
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
    if (key === 0) {
      // A direct return from another station may need the hidden bio as
      // a destination before it becomes the visible panel.
      const section = sections[0];
      const wasCurrent = section.classList.contains("is-current");
      const wasVisible = bio.classList.contains("is-on");
      section.classList.add("is-current");
      bio.classList.add("is-on");
      rasterBio();
      section.classList.toggle("is-current", wasCurrent);
      bio.classList.toggle("is-on", wasVisible);
    }
    const pixels = ink.getImageData(0, 0, mask.width, mask.height).data;
    const valid = [];
    for (let i = 3; i < pixels.length; i += 4)
      if (pixels[i] > 100) valid.push((i - 3) / 4);
    const coords = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const pixel = valid[Math.floor(random() * valid.length)] || 0;
      coords[i * 2] =
        (pixel % mask.width) +
        random() -
        mask.width / 2 +
        offset * w * (w < 768 ? 0.68 : 1);
      coords[i * 2 + 1] =
        Math.floor(pixel / mask.width) + random() - mask.height / 2;
    }
    const result = {
      coords,
      cy: key === 0 ? h / 2 : center * h,
      strength: gpu
        ? Math.min(1.42, 0.15 + (valid.length / count) * 1.5)
        : clamp((valid.length / count) * 0.54) + 0.09,
      fs,
    };
    cache.set(key, result);
    return result;
  }

  function atmosphere(t) {
    ctx.clearRect(0, 0, w, h);
    if (wave) {
      const phase = clamp((performance.now() - wave.start) / 1550);
      wave.radius = wave.reach * (1 - (1 - phase) ** 1.65);
      if (phase === 1) wave = null;
    }
    gpu?.clear(t, mouseX - w / 2, mouseY - h / 2, theme, wave);
    if (wave) {
      const { x, y, radius: r } = wave;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, r + 150);
      for (const [offset, alpha] of [
        [-270, "00"],
        [-65, "15"],
        [-8, "32"],
        [0, "50"],
        [5, "28"],
        [50, "0c"],
        [150, "00"],
      ]) {
        halo.addColorStop(
          clamp((r + offset) / (r + 150)),
          theme.accent + alpha,
        );
      }
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = theme.accent;
    for (const [x, y, z, a] of stars) {
      const depth = (z + position * 0.37) % 1;
      const magnification = 0.85 + depth ** 3 * 1.9;
      const size = 0.55 + depth ** 4 * 4;
      ctx.globalAlpha =
        ((0.03 + a * 0.18) * Math.min(1, depth * 10, (1 - depth) * 10)) /
        (size * 1.3);
      const px =
        w / 2 + (x - 0.5) * w * magnification + Math.sin(t * 0.2 + y * 30) * 10;
      const py =
        h / 2 + (((y * h + t * (2 + z * 7)) % h) - h / 2) * magnification;
      if (wave) {
        const d = Math.hypot(px - wave.x, py - wave.y) - wave.radius;
        ctx.fillStyle = d > 0 ? wave.previous.accent : theme.accent;
        ctx.globalAlpha = clamp(
          ctx.globalAlpha + a * a * smooth(1 - Math.abs(d) / 100),
        );
      }
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function paint(
    from,
    to,
    progress,
    t,
    scatter = 0,
    registration = 1,
    depth = 0,
    opacity = 1,
  ) {
    if (opacity < 0.001) return;
    if (mode !== "live") lastPhrase = { from, to, progress, scatter };
    const a = target(from),
      b = target(to);
    // Move elevated headings into the centre of the tunnel as their
    // supporting copy fades, keeping passing letters away from the HUD.
    const lift = smooth((Math.abs(depth) - 0.08) / 0.32);
    const scan =
      (from !== to && to === aboutIndex) ||
      (from === aboutIndex && to === aboutIndex + 1);
    if (gpu)
      return gpu.draw(a, b, {
        blend: progress,
        scan: Number(scan),
        wind: scatter,
        registration,
        depth,
        opacity,
        lift,
        spacing: a.fs * 1.22,
        rowCount: w < 760 ? 4 : 3,
      });
    const zoom = 1 / Math.max(0.13, 1 - depth);
    const spread = Math.min(w, h) * 0.52;
    const density = mix(a.strength, b.strength, progress);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < count; i++) {
      const p = points[i];
      const f = scan
        ? smooth((progress - 0.28) / 0.39)
        : progress === 0 || progress === 1
          ? progress
          : smooth(progress * 1.6 - p.seed * 0.6);
      let dx = mix(a.coords[2 * i], b.coords[2 * i], f),
        dy = mix(a.coords[2 * i + 1], b.coords[2 * i + 1], f);
      let fold = 0;
      if (scan) {
        const delay = (0.5 + b.coords[2 * i] / w) * 0.46 + p.seed * 0.08;
        fold =
          smooth(progress / 0.32) *
          (1 - smooth((progress - 0.25 - delay) / 0.21));
        dx = mix(dx, b.coords[2 * i], fold);
        dy = mix(dy, Math.sin(dx * 0.018 + t * 2) * 6 + p.y * 2, fold);
      }
      const row =
        registration < 1
          ? Math.round(dy / a.fs / 1.22 + (w < 760 ? 1.5 : 1))
          : 0;
      const order = (row + dx / w + 0.5) / (w < 760 ? 4 : 3);
      const loose =
        registration < 1 && p.seed > 0.13
          ? smooth((order - registration + 0.01) / 0.09)
          : 0;
      const drift = Math.max(
        loose,
        smooth(
          scatter * 1.8 - 0.8 * (0.5 + (dx / w) * 0.62 + (p.seed - 0.5) * 0.35),
        ),
      );
      const curl = drift ? Math.sin(dx * 0.006 + t * 0.43 + p.y * 2) : 0;
      let x = w / 2 + dx * zoom + drift * spread * (p.x + 0.38 * curl);
      let y =
        h / 2 +
        (mix(mix(a.cy, b.cy, f), h * 0.46, lift) - h / 2 + dy) * zoom +
        drift * spread * (p.y - 0.52 * curl);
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
      const size =
        p.size * Math.min(2, zoom) +
        drift * (2 + p.seed * 4) +
        Math.abs(depth) * 19;
      const focus = smooth(Math.abs(depth) / 0.24);
      if (p.seed > 1 - focus * 0.8) continue;
      const outside =
        wave && (x - wave.x) ** 2 + (y - wave.y) ** 2 > wave.radius ** 2;
      ctx.fillStyle =
        fold > 0.5 || p.tinted
          ? (outside ? wave.previous : theme).accent
          : "#f5f5fa";
      ctx.globalAlpha = clamp(
        (density *
          (0.65 + 0.32 * Math.sin(p.phase + t)) *
          mix(1, 0.035, loose) *
          opacity *
          (1 - 0.94 * fold) *
          mix(1, depth > 0 ? 5 : 0.7, focus)) /
          (1 + drift * drift * 16 + depth * depth * 85),
      );
      if (Math.abs(depth) > 0.08 || (drift > 0.1 && !loose && p.seed > 0.72)) {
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
  function playIntro(elapsed, t) {
    // Release the gate, let the cloud drift, then assemble each phrase.
    if (elapsed < 3) return paint(-1, -1, 0, t, smooth(elapsed / 1.2));
    let local = elapsed - 3;
    for (const [index, [form, hold, release, pause]] of introTiming.entries()) {
      const length = form + hold + release + pause;
      if (local < length) {
        const progress = clamp(local / form);
        const gust =
          local < form
            ? 1 - smooth(progress)
            : smooth((local - form - hold) / release);
        return paint(-1 - index, -2 - index, progress, t, gust);
      }
      local -= length;
    }
    live(0, 2.8);
    revealBio(0, t);
  }

  // Keep the current cloud on screen through the hand-off, even when
  // Skip or a wheel gesture interrupts a half-formed phrase.
  function revealBio(elapsed, t) {
    const { source, duration, release } = arrival;
    const local = elapsed - release;
    const formation = clamp(local / duration);
    const focus = smooth((local - duration + 0.32) / 1.45);
    const clear = smooth((local - duration - 0.15) / 1.85);
    const chrome = source.to < 0 ? smooth((elapsed - 0.12) / 1.6) : 1;
    for (const el of hud) el.style.opacity = chrome;
    cue.style.opacity = clear;
    bio.style.opacity = focus;
    bio.style.filter = `blur(${(1 - focus) * 4}px)`;
    bio.style.pointerEvents = focus > 0.6 ? "auto" : "none";

    if (local < 0) {
      const unwind = smooth(elapsed / release);
      paint(
        source.from,
        source.to,
        mix(source.progress, 1, unwind),
        t,
        mix(source.scatter, 1, unwind),
      );
    } else {
      // Morph into the exact glyph positions before fading the real
      // paragraphs in. Only the residual dust drifts away afterwards.
      const wind = 1 - smooth(formation) + clear;
      const energy = (1 - 0.78 * focus) * (1 - clear);
      paint(source.to, 0, formation, t, wind, 1, 0, energy);
    }
    if (clear === 1) finishArrival();
  }

  function finishArrival() {
    arrival = null;
    for (const el of hud) el.style.removeProperty("opacity");
    cue.style.opacity = 1;
    bio.style.opacity = 1;
    bio.style.filter = "none";
    bio.style.pointerEvents = "auto";
  }

  // Reveal the existing text in reading order. The clipping path follows
  // the browser's actual line wraps without changing layout or link targets.
  function typeParagraph(el, delay) {
    const text = el.firstChild;
    if (!text || text.nodeType !== Node.TEXT_NODE) return;
    const box = el.getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
    const range = document.createRange();
    const frames = [];
    const clip = (top, x) => ({
      clipPath: `polygon(0 0,100% 0,100% ${top}px,${x}px ${top}px,${x}px ${top + lineHeight}px,0 ${top + lineHeight}px)`,
      easing: "steps(1,end)",
    });
    frames.push(clip(0, 0));
    for (let i = 0; i < text.length; i++) {
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const rect = range.getBoundingClientRect();
      if (!rect.width) continue;
      const row = Math.floor(
        (rect.top + rect.height / 2 - box.top) / lineHeight,
      );
      frames.push(clip(row * lineHeight, rect.right - box.left + 1));
    }
    el.animate(frames, {
      duration: Math.min(2300, frames.length * 15),
      delay,
      fill: "backwards",
    });
  }

  let displayedPanel;
  function animatePanel(section) {
    if (reduced || !Element.prototype.animate) return;
    const panel = section.querySelector(".panel.is-on:not([hidden])");
    if (panel === displayedPanel) return;
    if (!panel || panel === bio) {
      displayedPanel = panel;
      return;
    }
    if (+section.style.opacity < 0.04) return;
    displayedPanel = panel;
    const animate = (el, frames, duration, delay = 0) => {
      el.animate(frames, {
        duration,
        delay,
        fill: "backwards",
        easing: "cubic-bezier(.19,.7,.22,1)",
      });
    };
    const rise = [
      { opacity: 0, transform: "translateY(12px)", filter: "blur(4px)" },
      { opacity: 1, transform: "none", filter: "blur(0)" },
    ];
    panel.querySelectorAll(".project-row").forEach((row, i) => {
      const delay = i * 165;
      animate(
        row,
        [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
        800,
        delay,
      );
      animate(row.querySelector(".project-main"), rise, 700, delay + 110);
      animate(row.querySelector(".project-side"), rise, 540, delay + 360);
    });
    panel
      .querySelectorAll(".focus-meta span")
      .forEach((node, i) => animate(node, rise, 550, i * 90));
    panel
      .querySelectorAll(".focus-desc,.contact-lead")
      .forEach((el) => typeParagraph(el, 230));
    panel
      .querySelectorAll(".about-copy p")
      .forEach((p, i) => animate(p, rise, 950, i * 320));
    panel.querySelectorAll(".col-list > div").forEach((row, i) => {
      const delay = 160 * i;
      animate(
        row,
        [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }],
        790,
        delay,
      );
      animate(row.querySelector("dd"), rise, 820, delay + 140);
    });
    panel
      .querySelectorAll(".big-link,.skill-col")
      .forEach((el, i) => animate(el, rise, 740, 160 + i * 135));
    panel
      .querySelectorAll(
        ".focus-nav,.panel-hint,.about-links,.contact-loc,.skills-note",
      )
      .forEach((el) => animate(el, rise, 650, 800));
  }

  function renderTravel(t) {
    const skills = gridIndex;
    const registration = clamp(position - skills);
    const inGrid = position >= skills && position <= skills + 1;
    const active =
      inGrid && registration < 0.995 ? skills : Math.round(position);
    show(active);
    const section = sections[scenes[active].station];
    const separation = Math.abs(position - active);
    section.style.opacity =
      reduced || inGrid ? 1 : 1 - smooth((separation - 0.16) / 0.24);
    section.inert = !reduced && !inGrid && separation > 0.39;
    animatePanel(section);
    if (reduced) {
      if (active) paint(active, active, 0, t);
      return;
    }
    if (active === skills || active === skills + 1) {
      $("#registered").textContent =
        `registered ${Math.round(registration * 100)}%`;
      $("#meter").style.setProperty("--progress", `${registration * 100}%`);
    }
    if (!active) {
      const fade = 1 - smooth((position - 0.02) / 0.34);
      const zoom = 1 / (1 - position * 0.52);
      bio.style.transform = `translate(-50%,-50%) scale(${zoom})`;
      bio.style.filter = `blur(${smooth(position / 0.44) * 8}px)`;
      bio.style.opacity = fade;
      bio.style.pointerEvents = fade > 0.5 ? "auto" : "none";
      $(".scroll-cue").style.opacity = fade;
      const dust =
        smooth(position / 0.15) * (1 - smooth((position - 0.14) / 0.35));
      paint(0, 0, 0, t, smooth((position - 0.08) / 0.41), 1, 0, dust * 0.62);
    } else $(".scroll-cue").style.opacity = 1;

    // Adjacent words occupy different focal planes. The camera passes
    // through the front one while the next comes into focus behind it.
    const near = Math.floor(position);
    if (near === aboutIndex || near === aboutIndex - 1) {
      return paint(near, near + 1, clamp((position - near - 0.07) / 0.86), t);
    }
    if (inGrid) return paint(skills, skills, 0, t, 0, registration);
    for (let key = Math.min(end, near + 1); key >= Math.max(1, near); key--) {
      const distance = position - key;
      const depth = distance * (distance > 0 ? 0.98 : 0.91);
      const visibility =
        distance > 0
          ? 1 - smooth((distance - 0.32) / 0.5)
          : smooth((distance + 1) / 0.78);
      paint(key, key, 0, t, 0, key === skills ? 0 : 1, depth, visibility);
    }
  }

  function renderShortcut(now, t) {
    const { from, to, began } = shortcut;
    const elapsed = (now - began) / 1000;
    const leaving = elapsed < 1;
    const progress = clamp((elapsed - 1) / 2.4);
    const key = leaving ? from : to;
    position = key;
    show(key);
    const section = sections[scenes[key].station];
    section.inert = false;
    if (!leaving && to === 0) {
      shortcut = null;
      section.style.opacity = 1;
      bio.style.transform = "translate(-50%,-50%)";
      arrival = {
        source: { from, to: from, progress: 1, scatter: 1 },
        duration: 2,
        release: 0,
      };
      start = now;
      return revealBio(0, t);
    }
    section.style.opacity = leaving
      ? 1 - smooth(elapsed / 0.75)
      : smooth((progress - 0.52) / 0.48);
    if (!leaving) animatePanel(section);
    if (!key) {
      bio.style.transform = "translate(-50%,-50%)";
      bio.style.filter = "none";
      bio.style.opacity = 1;
      bio.style.pointerEvents = "auto";
    }
    if (key === gridIndex || key === gridIndex + 1) {
      const percent = key === gridIndex ? "0%" : "100%";
      $("#registered").textContent = `registered ${percent}`;
      $("#meter").style.setProperty("--progress", percent);
    }
    $(".scroll-cue").style.opacity = section.style.opacity;
    if (to === aboutIndex) {
      const sweep = clamp(elapsed / 3.4);
      paint(from, to, sweep, t, 0, 1, 0, from ? 1 : smooth(sweep / 0.3));
      if (sweep === 1) shortcut = null;
      return;
    }
    // Do not fly through unrelated stations on a navigation shortcut.
    const gust = leaving ? smooth(elapsed) : 1 - smooth(progress);
    paint(
      from,
      to,
      progress,
      t,
      gust,
      key === gridIndex ? 0 : 1,
      0,
      key ? 1 : gust,
    );
    if (progress === 1) shortcut = null;
  }

  function draw(now) {
    frame = 0;
    const dt = Math.max(0, Math.min(100, now - last));
    last = now;
    const t = reduced ? 0 : now / 1000;
    const elapsed = Math.max(0, now - start) / 1000;
    if (trail.length) drawTrail(dt, t);
    atmosphere(t);
    document.body.classList.add("drawn");
    if (mode === "gate") {
      paint(-1, -1, 0, t, reduced ? 0 : 1 - smooth(elapsed / 2.8));
    } else if (mode === "intro") {
      playIntro(elapsed, t);
    } else if (shortcut) {
      renderShortcut(now, t);
    } else if (arrival) {
      revealBio(elapsed, t);
    } else {
      const destination = scrollPosition();
      position = reduced
        ? Math.round(destination)
        : mix(position, destination, 1 - Math.exp(-dt * 0.0032));
      if (Math.abs(position - destination) < 0.001 && !reduced)
        position = destination;
      renderTravel(t);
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
  function live(index, formation = 2.2) {
    menu(false);
    $(".hud--bl").append(themes);
    mode = "live";
    if (!reduced && index === 0 && formation) {
      arrival = {
        source: lastPhrase,
        duration: formation,
        release: 0.95 * (1 - lastPhrase.scatter),
      };
      // Set the initial state before unhiding the app. Otherwise a full
      // frame of sharp text flashes between the intro and particle pass.
      bio.style.opacity = 0;
      bio.style.pointerEvents = "none";
      cue.style.opacity = 0;
      for (const el of hud) el.style.opacity = 0;
    }
    start = performance.now();
    $("#gate").hidden = $("#intro").hidden = $(".skip-link").hidden = true;
    $("#app").hidden = false;
    position = index;
    scrollTo(0, stops[index]);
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
  function jump(index, transition = true) {
    index = Math.max(0, Math.min(end, index));
    if (mode !== "live") return live(index);
    if (arrival) {
      if (!index) return;
      finishArrival();
    }
    shortcut =
      transition && !reduced && index !== current
        ? { from: current, to: index, began: performance.now() }
        : null;
    if (!shortcut && Math.abs(index - position) > 1.5) position = index;
    scrollTo({ top: stops[index], behavior: "instant" });
    requestDraw();
  }
  function tune(direction) {
    const station = scenes[Math.max(0, current)].station;
    jump(first(names[(station + direction + names.length) % names.length]));
  }
  function advance(direction) {
    jump(Math.round(scrollPosition()) + direction, false);
  }
  addEventListener(
    "scroll",
    () => {
      if (mode !== "live") return;
      if (shortcut && Math.abs(scrollY - stops[shortcut.to]) > 1) {
        position = shortcut.to;
        shortcut = null;
      }
      requestDraw();
    },
    { passive: true },
  );
  let wheelTime = 0;
  addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || themes.contains(e.target)) return;
      if (mode !== "live") {
        live(0);
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (
        Math.abs(e.deltaX) > Math.abs(e.deltaY) &&
        Math.abs(e.deltaX) > 15 &&
        performance.now() - wheelTime > 700
      ) {
        tune(Math.sign(e.deltaX));
        wheelTime = performance.now();
      }
    },
    { passive: false },
  );
  addEventListener(
    "touchstart",
    (e) => {
      press = themes.contains(e.target) ? null : e.touches[0];
    },
    { passive: true },
  );
  addEventListener(
    "touchmove",
    (e) => {
      if (mode === "live" || !press || e.touches.length !== 1) return;
      if (Math.abs(press.clientY - e.touches[0].clientY) > 10) live(0);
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
    },
    { passive: true },
  );
  addEventListener("touchcancel", () => {
    press = null;
  });
  const trail = [];
  let orbit = 0;
  function drawTrail(dt, t) {
    orbit = mix(
      orbit,
      Number(document.body.classList.contains("over-link")),
      1 - Math.exp(-dt / 110),
    );
    trail.forEach((grain, i) => {
      const phase = i * 2.4 + t;
      const radius = i === 0 ? 0 : orbit * 15 + (1 - orbit) * 2.3;
      const ease = i === 0 ? 1 : 1 - Math.exp(-dt / (24 + i * 7));
      grain.x = mix(grain.x, mouseX + radius * Math.cos(phase), ease);
      grain.y = mix(grain.y, mouseY + radius * Math.sin(phase), ease);
      grain.el.style.transform = `translate3d(${grain.x}px,${grain.y}px,0) scale(${grain.size})`;
    });
  }
  addEventListener("pointermove", (e) => {
    if (
      e.pointerType !== "mouse" ||
      reduced ||
      !matchMedia("(pointer:fine)").matches
    )
      return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!trail.length) {
      for (let i = 0; i < 20; i++) {
        const el = document.createElement("span");
        el.className = "cursor-grain";
        el.style.opacity = i === 0 ? 1 : 0.55 - i * 0.025;
        document.body.append(el);
        trail.push({
          x: mouseX,
          y: mouseY,
          el,
          size: i === 0 ? 1 : 0.45 + random() * 0.55,
        });
      }
      document.body.classList.add("tracking");
    }
    document.body.classList.toggle("over-link", !!e.target.closest("button,a"));
  });
  document.documentElement.addEventListener("pointerleave", () => {
    mouseX = mouseY = -500;
    for (const grain of trail.splice(0)) grain.el.remove();
    document.body.classList.remove("tracking", "over-link");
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
      return live(0, 2);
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
    else if (el.dataset.gotoBeat) {
      const project = first("work") + Number(el.dataset.gotoBeat);
      jump(project, Math.abs(current - project) > 1);
    } else live(0);
  });
  $("#prev").onclick = () => tune(-1);
  $("#next").onclick = () => tune(1);
  $("#enterBtn").onclick = enter;
  $("#skip").onclick = () => live(0, 2);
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
