import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// All rooms share one coordinate system, in metres. South (positive Z)
// is the street; the north doors open onto the planted sun court.
export function mountHouse(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  scene.background = new T.Color("#e6ded0");
  scene.fog = new T.FogExp2("#e6ded0", 0.016);
  const camera = new T.PerspectiveCamera(54, 1, 0.035, 190);
  scene.add(new T.HemisphereLight("#fff4e0", "#c5ac94", 2.1));
  const sun = new T.DirectionalLight("#fff1d0", 2.5);
  sun.position.set(-10, 17, 11);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -16,
    right: 16,
    top: 16,
    bottom: -16,
    near: 0.2,
    far: 55,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.014;
  sun.shadow.bias = -0.0002;
  scene.add(sun);
  const batches = new Map(),
    materials = [],
    textures = [];
  const material = (color, options = {}) => {
    const m = new T.MeshStandardMaterial({
      color,
      roughness: 0.87,
      ...options,
    });
    materials.push(m);
    return m;
  };
  let seed = 374;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function grain(wood) {
    const sheet = document.createElement("canvas");
    sheet.width = 256;
    sheet.height = 128;
    const c = sheet.getContext("2d");
    c.fillStyle = "#efe8db";
    c.fillRect(0, 0, 256, 128);
    for (let i = 0; i < (wood ? 900 : 4800); i++) {
      const x = rand() * 256,
        y = rand() * 128;
      c.fillStyle = `rgba(60,38,18,${rand() * (wood ? 0.13 : 0.045)})`;
      c.fillRect(
        x,
        y,
        wood ? rand() * 90 + 2 : rand() * 2 + 1,
        rand() * 1.5 + 0.3,
      );
    }
    const tex = new T.CanvasTexture(sheet);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    textures.push(tex);
    return tex;
  }
  const timber = grain(true),
    stone = grain(false);
  const oak = material("#af7644", { map: timber }),
    walnut = material("#785038", { map: timber });
  const plaster = material("#f3e8d5", { map: stone }),
    limestone = material("#d6c7ac", { map: stone });
  const clay = material("#b96542", { map: stone }),
    linen = material("#f1e5cf", { map: stone });
  const olive = material("#777754"),
    iron = material("#36372f"),
    brass = material("#ae8a50", { metalness: 0.46 });
  const rug = material("#b9a58a", { map: stone }),
    white = material("#fbf4e6");
  const water = material("#819993", { roughness: 0.24, metalness: 0.25 });
  const leaves = ["#69734d", "#859069", "#535f41", "#92956e"].map((c) =>
    material(c),
  );
  const cube = new T.BoxGeometry(),
    cushion = new RoundedBoxGeometry(1, 1, 1, 2, 0.13);
  const drum = new T.CylinderGeometry(0.5, 0.5, 1, 32),
    pebble = new T.IcosahedronGeometry(0.56, 1);
  const tmp = new T.Object3D();
  function shape(mesh, mat, x, y, z, a, b, c, ry = 0, rz = 0) {
    tmp.position.set(x, y, z);
    tmp.rotation.set(0, ry, rz);
    tmp.scale.set(a, b, c);
    tmp.updateMatrix();
    const copy = (mesh.index ? mesh.toNonIndexed() : mesh.clone()).applyMatrix4(
      tmp.matrix,
    );
    if (!batches.has(mat)) batches.set(mat, []);
    batches.get(mat).push(copy);
  }
  const box = (...args) => shape(cube, ...args);
  const round = (...args) => shape(cushion, ...args);
  const cyl = (...args) => shape(drum, ...args);
  function tree(x, z, h) {
    cyl(walnut, x, h * 0.35, z, h * 0.055, h * 0.7, h * 0.055);
    for (let i = 0; i < 17; i++) {
      const angle = i * 2.4,
        dist = (0.08 + rand() * 0.22) * h,
        dx = Math.cos(angle) * dist,
        dz = Math.sin(angle) * dist;
      shape(
        cube,
        walnut,
        x + dx * 0.46,
        h * 0.62,
        z + dz * 0.46,
        0.055,
        h * 0.32,
        0.055,
        -angle,
        -0.82,
      );
      shape(
        pebble,
        leaves[i % 4],
        x + dx,
        h * (0.69 + rand() * 0.27),
        z + dz,
        h * 0.34,
        h * 0.23,
        h * 0.32,
        angle,
      );
    }
  }
  function plant(x, z, s) {
    cyl(clay, x, 0.18 * s, z, 0.43 * s, 0.36 * s, 0.43 * s);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4;
      shape(
        pebble,
        leaves[i % 4],
        x + Math.cos(a) * s * 0.18,
        s * (0.52 + rand() * 0.27),
        z + Math.sin(a) * s * 0.18,
        s * 0.24,
        s * 0.59,
        s * 0.18,
        a,
        0.38,
      );
    }
  }
  function windowFrame(x, z, width, turn = false) {
    const beam = (u, y, w, h) =>
      box(
        walnut,
        x + (turn ? 0 : u),
        y,
        z + (turn ? u : 0),
        turn ? 0.11 : w,
        h,
        turn ? w : 0.11,
      );
    beam(0, 0.22, width, 0.14);
    beam(0, 3.0, width, 0.16);
    for (let i = 0; i <= 4; i++) beam(width * (i / 4 - 0.5), 1.61, 0.075, 2.84);
  }
  // Garden plinth, step stones and shadow-catching ground.
  box(material("#cfc7b7"), 0, -0.59, 0, 180, 0.3, 180);
  box(material("#abb08a"), 0, -0.43, -0.9, 23, 0.13, 19.5);
  // Dry-jointed paving, a gravel margin and weathered coping.
  for (let i = 0; i < 8; i++)
    box(limestone, -3 + i * 1.67, -0.17, 6.65, 1.64, 0.12, 1.23);
  box(plaster, 0, -0.23, 0, 18.4, 0.42, 12.3);
  box(limestone, 0, -0.015, 0, 18, 0.08, 12);
  for (let i = 0; i < 8; i++)
    box(limestone, -5, -0.28, 6.3 + i * 0.64, 2.4, 0.18, 0.56);
  for (const [x, z, h] of [
    [-10, 2, 5.2],
    [10.7, 4, 5.1],
    [-8, -9, 5.5],
    [3, -10, 6],
    [12, -6, 6],
    [-13, 8, 4.4],
  ])
    tree(x, z, h);
  // Front façade: solid west return, open entry, framed glazing and timber screen.
  box(clay, -7.7, 1.6, 5.94, 2.6, 3.2, 0.22);
  box(plaster, -2.15, 1.6, 5.94, 2.8, 3.2, 0.22);
  windowFrame(2.45, 5.94, 6.35);
  for (let i = 0; i < 24; i++)
    box(oak, 5.75 + i * 0.138, 1.58, 5.98, 0.075, 3.16, 0.28);
  box(clay, -8.94, 1.6, 0.0, 0.22, 3.2, 12);
  box(plaster, 8.94, 1.6, 2, 0.22, 3.2, 8);
  windowFrame(8.94, -4, 4, true);
  box(plaster, -4.4, 1.6, -5.94, 9.2, 3.2, 0.22);
  windowFrame(6.75, -5.94, 4.45);
  box(plaster, 0, 3.27, 0, 18.65, 0.22, 12.62);
  box(walnut, 0, 3.13, 0, 18.35, 0.08, 12.3);
  // Recessed roof lantern and entrance canopy.
  box(clay, -5.2, 3.54, -1.7, 5.2, 0.43, 5);
  box(limestone, -5.2, 3.79, -1.7, 5.5, 0.12, 5.3);
  box(oak, -5, 2.95, 6.63, 3.25, 0.14, 1.85);
  for (let i = 0; i < 14; i++)
    box(walnut, -6.52 + i * 0.235, 2.81, 6.64, 0.075, 0.14, 1.8);
  // West gallery connects the living room to the bedroom and garden bath.
  box(plaster, -4.6, 1.55, -0.55, 8.8, 3.1, 0.17);
  box(clay, -0.18, 1.55, -4.88, 0.17, 3.1, 1.96);
  box(plaster, -0.18, 1.55, -0.72, 0.17, 3.1, 0.78);
  box(plaster, -5.8, 1.55, -4.65, 0.16, 3.1, 2.6);
  box(plaster, -7.7, 1.55, -2.25, 2.6, 3.1, 0.16);
  // Lounge: saddle leather sectional, turned timber table, linen rug and art wall.
  box(rug, -4.25, 0.065, 2.45, 5.5, 0.055, 3.8);
  for (let i = 0; i < 23; i++)
    box(linen, -4.25, 0.095, 0.65 + i * 0.16, 5.45, 0.008, 0.018);
  box(walnut, -4.55, 0.22, 0.46, 3.9, 0.26, 1.02);
  for (let i = 0; i < 3; i++) {
    round(clay, -5.74 + i * 1.2, 0.49, 0.55, 1.22, 0.36, 1.03);
    round(clay, -5.74 + i * 1.2, 0.84, 0.04, 1.22, 0.83, 0.25);
  }
  for (const x of [-6.51, -2.58]) round(clay, x, 0.61, 0.5, 0.23, 0.58, 1.14);
  round(linen, -5.72, 0.88, 0.33, 0.64, 0.56, 0.22, -0.12, -0.1);
  cyl(oak, -4.25, 0.43, 2.3, 1.57, 0.12, 1.15);
  cyl(walnut, -4.25, 0.24, 2.3, 0.65, 0.36, 0.47);
  box(olive, -4.55, 0.53, 2.3, 0.46, 0.05, 0.32, -0.18);
  cyl(white, -4.08, 0.61, 2.15, 0.15, 0.28, 0.15);
  for (let i = 0; i < 3; i++) {
    box(walnut, -6 + i * 1.35, 1.96, -0.43, 1, 0.99, 0.065);
    box(linen, -6 + i * 1.35, 1.96, -0.38, 0.91, 0.9, 0.025);
    shape(
      drum,
      [clay, olive, rug][i],
      -6 + i * 1.35,
      1.98,
      -0.35,
      0.58,
      0.57,
      0.09,
      0,
      0.65,
    );
  }
  plant(-7.55, 1, 1.7);
  // A sling chair, open book, reading lamp and stitched sofa seams.
  round(linen, -6.95, 0.52, 3.42, 0.96, 0.17, 0.85, 0.32);
  round(linen, -7.12, 0.86, 3.75, 0.96, 0.65, 0.17, 0.32);
  for (const x of [-7.4, -6.5]) {
    for (const z of [3.13, 3.71]) box(walnut, x, 0.27, z, 0.06, 0.47, 0.06);
    box(oak, x, 0.72, 3.42, 0.09, 0.08, 0.89, 0.15);
  }
  box(linen, -4.53, 0.563, 2.3, 0.43, 0.018, 0.29, -0.18);
  cyl(walnut, -2.06, 0.075, 0.19, 0.42, 0.1, 0.42);
  cyl(brass, -2.06, 0.81, 0.19, 0.032, 1.48, 0.032);
  cyl(linen, -2.06, 1.63, 0.19, 0.63, 0.31, 0.63);
  // Dining table and six curved-back chairs.
  box(rug, 3.05, 0.055, 2.65, 4.6, 0.05, 3);
  round(oak, 3, 0.86, 2.6, 3.25, 0.14, 1.28);
  for (const x of [1.93, 4.07]) box(walnut, x, 0.43, 2.6, 0.19, 0.82, 0.91);
  for (const x of [1.9, 3, 4.1])
    for (const d of [-1, 1]) {
      const z = 2.6 + d * 0.99;
      round(olive, x, 0.49, z, 0.55, 0.12, 0.53);
      round(oak, x, 0.76, z + d * 0.25, 0.55, 0.49, 0.09);
      for (const dx of [-0.2, 0.2])
        for (const dz of [-0.18, 0.18])
          box(walnut, x + dx, 0.25, z + dz, 0.046, 0.48, 0.046);
    }
  for (const x of [2.3, 3.7]) {
    cyl(iron, x, 2.82, 2.6, 0.014, 0.58, 0.014);
    cyl(brass, x, 2.45, 2.6, 0.56, 0.17, 0.56);
    cyl(white, x, 2.36, 2.6, 0.48, 0.02, 0.48);
  }
  cyl(clay, 3, 1.09, 2.6, 0.24, 0.33, 0.24);
  for (const x of [1.97, 4.03])
    for (const z of [2.23, 2.98]) {
      cyl(white, x, 0.944, z, 0.34, 0.023, 0.34);
      cyl(limestone, x, 0.958, z, 0.25, 0.012, 0.25);
      box(brass, x + 0.24, 0.95, z, 0.025, 0.018, 0.27);
      cyl(water, x - 0.26, 1.002, z, 0.11, 0.14, 0.11);
    }
  // Kitchen island: panelled fronts, waterfall stone, sink and tap.
  box(oak, 6.8, 0.47, -2.55, 2.78, 0.88, 1.04);
  box(limestone, 6.8, 0.95, -2.55, 2.91, 0.14, 1.15);
  for (let i = 0; i < 26; i++)
    box(walnut, 5.46 + i * 0.105, 0.47, -2.016, 0.022, 0.84, 0.025);
  box(iron, 7.35, 1.025, -2.55, 0.66, 0.018, 0.42);
  cyl(brass, 7.35, 1.23, -2.84, 0.04, 0.41, 0.04);
  box(brass, 7.35, 1.41, -2.75, 0.04, 0.04, 0.19);
  for (let i = 0; i < 6; i++) {
    box(oak, 8.52, 0.53, -4.97 + i * 0.85, 0.64, 1.03, 0.83);
    box(brass, 8.18, 0.78, -4.97 + i * 0.85, 0.03, 0.04, 0.32);
  }
  box(limestone, 8.49, 1.09, -2.83, 0.77, 0.12, 5.2);
  box(walnut, 8.62, 2.08, -2.53, 0.58, 0.07, 4.25);
  for (let i = 0; i < 9; i++)
    cyl(i % 2 ? clay : white, 8.48, 2.22, -4 + i * 0.36, 0.17, 0.22, 0.17);
  plant(5.75, -2.56, 0.33);
  // Bedroom to the west and sheltered bath at its far end.
  box(rug, -3.3, 0.06, -3.87, 3.9, 0.045, 3.55);
  round(walnut, -3.3, 0.3, -4.21, 2.65, 0.46, 2.9);
  round(linen, -3.3, 0.59, -4.21, 2.59, 0.24, 2.85);
  round(olive, -3.3, 0.74, -3.62, 2.61, 0.12, 1.5);
  box(oak, -3.3, 0.85, -5.67, 3.72, 1.45, 0.12);
  for (const x of [-3.97, -2.65])
    round(white, x, 0.79, -5.18, 0.94, 0.21, 0.51);
  for (const x of [-5.28, -1.34]) {
    cyl(walnut, x, 0.38, -5.19, 0.65, 0.65, 0.65);
    cyl(brass, x, 0.86, -5.19, 0.05, 0.33, 0.05);
    cyl(linen, x, 1.1, -5.19, 0.38, 0.34, 0.38);
  }
  round(limestone, -7.57, 0.4, -4.35, 1.5, 0.78, 2.32);
  round(water, -7.57, 0.795, -4.35, 1.19, 0.035, 1.94);
  box(oak, -7.54, 0.83, -4.65, 1.62, 0.055, 0.28);
  cyl(white, -7.86, 0.94, -4.64, 0.15, 0.18, 0.15);
  cyl(brass, -8.44, 0.66, -4.62, 0.046, 1.22, 0.046);
  box(brass, -8.29, 1.24, -4.62, 0.34, 0.05, 0.05);
  plant(-8.2, -5.46, 0.93);
  // North court: open pergola, still water and stepping stones.
  box(limestone, 2.35, -0.24, -7.95, 5.55, 0.38, 4);
  box(water, 2.9, -0.024, -8.22, 3.97, 0.06, 2.8);
  for (let i = 0; i < 4; i++)
    box(plaster, 1.67, 0.04, -6.66 - i * 0.76, 1.12, 0.13, 0.54);
  for (const x of [-0.3, 5.1]) box(oak, x, 1.5, -9.7, 0.13, 3, 0.13);
  for (let i = 0; i < 16; i++)
    box(oak, -0.36 + i * 0.37, 3.04, -7.75, 0.095, 0.15, 4.18);
  box(walnut, 2.42, 2.94, -9.7, 5.78, 0.17, 0.14);
  for (let i = 0; i < 7; i++)
    plant(-0.72, -6.25 - i * 0.45, 0.7 + rand() * 0.7);
  box(clay, 1.3, 0.77, -11.15, 16.2, 2.35, 0.27);
  box(plaster, 1.3, 1.98, -11.15, 16.39, 0.12, 0.4);
  for (let i = 0; i < 54; i++) {
    const x = -6.5 + i * 0.295;
    box(oak, x, 2.37, -11.16, 0.12, 0.73, 0.14);
  }
  tree(4.75, -10.48, 3.8);
  for (let i = 0; i < 23; i++)
    plant(-6.1 + i * 0.64, -10.56, 0.55 + rand() * 0.67);
  box(walnut, 3.93, 0.39, -9.43, 2.06, 0.13, 0.52);
  for (const x of [3.18, 4.68]) box(limestone, x, 0.15, -9.43, 0.22, 0.4, 0.45);
  for (const [mat, parts] of batches) {
    const geo = mergeGeometries(parts);
    const mesh = new T.Mesh(geo, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    parts.forEach((p) => p.dispose());
  }
  [cube, cushion, drum, pebble].forEach((g) => g.dispose());
  renderer.shadowMap.needsUpdate = true;
  // Even-numbered route points are stops; odd points guide the camera
  // around furniture and through real openings, rather than through walls.
  const positions = [
    [15.9, 11, 21],
    [-5, 3.8, 14],
    [-5, 1.66, 7.65],
    [-5.3, 1.62, 4.65],
    [-1.05, 1.62, 4.15],
    [0.15, 1.65, 3.3],
    [0.42, 1.62, 0.48],
    [3.8, 1.65, 0.35],
    [4.85, 1.63, -0.24],
    [3, 1.65, -1.75],
    [-1, 1.65, -2],
    [-4.8, 1.65, -2],
    [-6.75, 1.65, -2.88],
    [-5.5, 1.65, -2.4],
    [-1.2, 1.65, -2.12],
    [1.4, 1.65, -4.42],
    [1.65, 1.65, -7.15],
  ];
  const targets = [
    [0, 1, 0],
    [-5, 1.55, 2],
    [-4.5, 1.25, 0.5],
    [-4.5, 1.08, 0.3],
    [-5, 1.1, 0.55],
    [1.95, 1.24, 2.8],
    [3.4, 1.17, 2.65],
    [6.7, 1.16, -2.5],
    [7.9, 1.28, -2.9],
    [-1.4, 1.16, -2.8],
    [-3.55, 1.05, -4.9],
    [-6.9, 1.1, -3.8],
    [-7.8, 1.04, -4.99],
    [-3.4, 1.45, -2.4],
    [1.6, 1.4, -4],
    [2, 1.4, -8.3],
    [3.2, 1, -9.8],
  ];
  const curve = (v) =>
    new T.CatmullRomCurve3(v.map((p) => new T.Vector3(...p)));
  const route = curve(positions),
    look = curve(targets),
    eye = new T.Vector3(),
    aim = new T.Vector3();
  function render(at) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (
      canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(h * renderer.getPixelRatio())
    )
      renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 70 : 54;
    camera.updateProjectionMatrix();
    route.getPoint(at, eye);
    look.getPoint(at, aim);
    if (w < h)
      eye.addScaledVector(
        eye.clone().sub(aim),
        0.59 * Math.max(0, 1 - at * 12),
      );
    camera.position.copy(eye);
    camera.lookAt(aim);
    renderer.render(scene, camera);
  }
  return {
    render,
    dispose() {
      scene.traverse((o) => o.geometry?.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
