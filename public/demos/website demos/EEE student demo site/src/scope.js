// From the demo folder: npx esbuild src/scope.js --bundle --minify --outfile=scope.min.js
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const host = document.getElementById("instrument");
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("webgl2", { alpha: true, antialias: true });
if (ctx) build();
else {
  const still = new Image();
  still.src = "instrument.webp";
  still.alt = "";
  still.style.width = "100%";
  host.append(still);
}
function build() {
  const renderer = new T.WebGLRenderer({
    canvas,
    context: ctx,
    alpha: true,
    antialias: true,
  });
  host.append(canvas);
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 2.7, -2.7, 0.1, 60);
  camera.position.set(0, 0, 16);
  const unit = new T.Group();
  scene.add(unit);
  scene.add(new T.HemisphereLight(0xffffff, 0xb6aea2, 1.63));
  const sun = new T.DirectionalLight(0xfff7ec, 2.15);
  sun.position.set(-4, 7, 5);
  scene.add(sun);
  const rim = new T.DirectionalLight(0xdcecff, 1);
  rim.position.set(4, 2, -5);
  scene.add(rim);
  function mesh(geo, color, x, y, z) {
    const m = new T.Mesh(
      geo,
      color.isMaterial
        ? color
        : new T.MeshStandardMaterial({ color, roughness: 0.59 }),
    );
    m.position.set(x, y, z);
    unit.add(m);
    return m;
  }
  const box = (x, y, z, w, h, d, r, color) =>
    mesh(new RoundedBoxGeometry(w, h, d, 3, r), color, x, y, z);
  const disc = (x, y, z, r, d, color) => {
    const m = mesh(new T.CylinderGeometry(r, r, d, 40), color, x, y, z);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  const navy = 0x253039,
    gray = 0xa5aaa5,
    cream = 0xece9dd,
    red = 0xfb501c;
  box(0, 0, 0, 5.97, 3.44, 2.41, 0.21, 0x9a9e99);
  box(0, 0, 0.06, 6.02, 3.5, 2.07, 0.19, 0xc9c9bc);
  box(0, 0, 1.08, 6, 3.48, 0.19, 0.09, navy);
  box(0, 0, 1.23, 6.03, 3.51, 0.24, 0.11, cream);
  for (const x of [-2.27, 2.27])
    for (const z of [-0.82, 0.86])
      box(x, -1.82, z, 0.73, 0.25, 0.51, 0.07, navy);
  for (let i = 0; i < 23; i++) {
    box(-2.3 + i * 0.127, 1.751, -0.18, 0.062, 0.014, 0.96, 0.006, 0x505857);
    if (i < 13)
      box(3.012, 0.98 - i * 0.13, -0.18, 0.016, 0.055, 1.28, 0.007, 0x505857);
  }
  box(-1, 0.05, 1.386, 3.56, 2.77, 0.17, 0.08, 0x999d95);
  box(-1, 0.05, 1.477, 3.47, 2.686, 0.19, 0.09, navy);
  box(-1, 0.05, 1.578, 3.19, 2.35, 0.06, 0.03, 0x09191f);
  function surface(w, h) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    const map = new T.CanvasTexture(el);
    map.colorSpace = T.SRGBColorSpace;
    map.generateMipmaps = false;
    map.minFilter = T.LinearFilter;
    return {
      map,
      c: el.getContext("2d"),
      mat: new T.MeshBasicMaterial({ map, transparent: true }),
    };
  }
  const display = surface(640, 460),
    panel = surface(1200, 700);
  mesh(new T.PlaneGeometry(3.13, 2.26), display.mat, -1, 0.05, 1.611);
  mesh(new T.PlaneGeometry(6, 3.5), panel.mat, 0, 0, 1.353);
  const g = panel.c;
  g.fillStyle = "#283843";
  g.font = "bold 22px monospace";
  g.fillText("KR  •  204", 798, 58);
  g.font = "bold 15px monospace";
  g.fillText("OSCILLOSCOPE", 1000, 58);
  g.fillText("DUAL TRACE     /     20 MHz", 58, 668);
  g.fillText("POWER", 620, 668);
  for (const y of [82, 286, 492]) {
    g.fillStyle = "#858d88";
    g.fillRect(791, y, 357, 2);
  }
  for (const [x, y, r, title, col] of [
    [1.39, 0.79, 0.285, "VOLTS / DIV", navy],
    [2.31, 0.79, 0.285, "TIME / DIV", navy],
    [1.39, -0.18, 0.226, "POSITION", gray],
    [2.31, -0.18, 0.226, "TRIGGER", red],
  ]) {
    const u = 600 + x * 200,
      v = 350 - y * 200;
    g.fillStyle = "#23343c";
    g.textAlign = "center";
    g.fillText(title, u, v + 86);
    for (let j = -11; j <= 11; j++) {
      g.save();
      g.translate(u, v);
      g.rotate(j * 0.198);
      g.fillRect(-1, -r * 200 - 19, 2, j % 3 === 0 ? 11 : 6);
      g.restore();
    }
    disc(x, y, 1.37, r + 0.016, 0.044, 0x858c87);
    disc(x, y, 1.49, r, 0.21, col);
    disc(x, y, 1.605, r * 0.85, 0.036, col);
    const a = x * y * 1.3;
    box(
      x - Math.sin(a) * r * 0.57,
      y + Math.cos(a) * r * 0.57,
      1.63,
      0.031,
      r * 0.57,
      0.01,
      0.004,
      col === gray ? navy : cream,
    ).rotation.z = a;
  }
  for (let i = 0; i < 3; i++) {
    const x = 1.21 + i * 0.64;
    disc(x, -1.08, 1.405, 0.18, 0.115, navy);
    disc(x, -1.08, 1.49, 0.138, 0.12, 0xbcc1bb);
    disc(x, -1.08, 1.567, 0.105, 0.04, navy);
    g.fillText(["CH 1", "CH 2", "EXT"][i], 600 + x * 200, 634);
  }
  for (const x of [-2.78, 2.78])
    for (const y of [-1.53, 1.53]) {
      disc(x, y, 1.36, 0.046, 0.018, gray);
      box(x, y, 1.373, 0.058, 0.011, 0.009, 0.003, navy).rotation.z = 0.75;
    }
  box(0.56, -1.553, 1.394, 0.218, 0.114, 0.089, 0.018, red);
  disc(
    -0.21,
    -1.553,
    1.375,
    0.048,
    0.05,
    new T.MeshBasicMaterial({ color: 0x01ab76 }),
  );
  function cable(x, col, path) {
    disc(x, -1.08, 1.75, 0.119, 0.39, col);
    disc(x, -1.08, 1.97, 0.077, 0.16, col);
    mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          [[x, -1.08, 2], ...path].map((v) => new T.Vector3(...v)),
        ),
        72,
        0.042,
        9,
      ),
      col,
      0,
      0,
      0,
    );
  }
  cable(1.21, red, [
    [1.21, -1.21, 2.43],
    [1.05, -1.59, 2.78],
    [0.26, -1.83, 2.92],
    [-1.45, -1.81, 2.77],
    [-2.37, -1.82, 3.46],
  ]);
  cable(1.85, navy, [
    [1.85, -1.31, 2.31],
    [1.69, -1.77, 2.41],
    [1.08, -1.84, 3.11],
    [-0.62, -1.84, 3.31],
    [-1.45, -1.84, 3.74],
  ]);
  function paint(t) {
    const c = display.c;
    c.fillStyle = "#10252b";
    c.fillRect(0, 0, 640, 460);
    for (let i = 0; i < 13; i++) {
      c.fillStyle = "#295057";
      c.fillRect(20 + 50 * i, 30, 1, 400);
      if (i < 9) c.fillRect(20, 30 + i * 50, 600, 1);
    }
    c.fillStyle = "#8caeac";
    for (let j = 0; j < 61; j++) {
      c.fillRect(20 + j * 10, 226, 1, 8);
      if (j < 41) c.fillRect(316, 30 + j * 10, 8, 1);
    }
    for (const [a, color, phase] of [
      [116, "#64fbd4", 0],
      [73, "#ff9860", -1.12],
    ]) {
      c.strokeStyle = c.shadowColor = color;
      c.shadowBlur = 10;
      c.lineWidth = 4.5;
      c.beginPath();
      for (let x = 0; x <= 600; x += 2)
        c.lineTo(x + 20, 230 - a * Math.sin(x * 0.027 + t + phase));
      c.stroke();
      c.shadowBlur = 0;
    }
    c.fillStyle = "#baf8dc";
    c.font = "bold 19px monospace";
    c.fillText("CH1   2V", 22, 54);
    c.fillText("1.00 ms", 525, 54);
    c.fillStyle = "#ff9860";
    c.fillText("CH2   2V", 22, 416);
    display.map.needsUpdate = true;
  }
  let dx = 0,
    dy = 0,
    visible = true,
    frame,
    last = -100;
  host.onpointermove = (e) => {
    const b = host.getBoundingClientRect();
    dx = (e.clientX - b.left) / b.width - 0.5;
    dy = (e.clientY - b.top) / b.height - 0.5;
  };
  host.onpointerleave = () => {
    dx = dy = 0;
  };
  function tick(t) {
    if (!visible) return;
    const stop = document.body.classList.contains("paused");
    if (t - last > 31 || stop) {
      last = t;
      unit.rotation.order = "YXZ";
      unit.rotation.y +=
        (-0.38 + (stop ? 0 : dx * 0.36) - unit.rotation.y) * 0.14;
      unit.rotation.x +=
        (0.22 + (stop ? 0 : dy * 0.26) - unit.rotation.x) * 0.14;
      paint(t * 0.00165);
      renderer.render(scene, camera);
    }
    if (!stop) frame = requestAnimationFrame(tick);
  }
  unit.position.set(0.2, 0.32, 0);
  unit.rotation.set(0.22, -0.38, 0);
  function refresh() {
    cancelAnimationFrame(frame);
    last = -100;
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    tick(performance.now());
  }
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    refresh();
  }).observe(host);
  window.addEventListener("resize", refresh);
  window.addEventListener("motionchange", refresh);
  refresh();
}
