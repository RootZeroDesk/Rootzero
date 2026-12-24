import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";

// All rooms share one coordinate system, in metres. South (positive Z)
// is the street; the north doors open onto the planted sun court.
export function mountHouse(canvas, invalidate) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  scene.background = new T.Color("#e6ded0");
  scene.fog = new T.FogExp2("#d7d6ce", 0.006);
  const camera = new T.PerspectiveCamera(54, 1, 0.035, 190);
  scene.add(new T.HemisphereLight("#e8efff", "#9e7955", 0.72));
  const sun = new T.DirectionalLight("#fff1d6", 3.0);
  sun.position.set(-14, 9.5, 11);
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
  const base = "/demos/northline/house/surfaces/";
  let disposed = false;
  const manager = new T.LoadingManager();
  manager.onProgress = () => {
    if (!disposed) invalidate();
  };
  const loader = new T.TextureLoader(manager);
  const materialScale = new Map();
  const billboards = [];
  const propResources = new Set();
  function surfaceImage(file, color = false) {
    const tex = loader.load(base + file);
    if (color) tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    textures.push(tex);
    return tex;
  }
  const props = new GLTFLoader(manager);
  function placeProp(file, placements, prepare) {
    props.load(base + file, ({ scene: source }) => {
      const resources = new Set();
      source.traverse((obj) => {
        if (!obj.isMesh) return;
        resources.add(obj.geometry);
        for (const m of [obj.material].flat()) {
          resources.add(m);
          for (const value of Object.values(m))
            if (value?.isTexture) resources.add(value);
          prepare?.(m);
        }
        obj.castShadow = obj.receiveShadow = true;
      });
      if (disposed) {
        resources.forEach((r) => r.dispose());
        return;
      }
      resources.forEach((r) => propResources.add(r));
      for (const [x, y, z, axis, length, turn] of placements) {
        const obj = source.clone();
        const bounds = new T.Box3().setFromObject(obj);
        const center = bounds.getCenter(new T.Vector3()),
          size = bounds.getSize(new T.Vector3());
        const wrapper = new T.Group();
        obj.position.sub(new T.Vector3(center.x, bounds.min.y, center.z));
        wrapper.add(obj);
        wrapper.scale.setScalar(length / size[axis]);
        wrapper.position.set(x, y, z);
        wrapper.rotation.y = turn;
        scene.add(wrapper);
      }
      renderer.shadowMap.needsUpdate = true;
      invalidate();
    });
  }
  new HDRLoader(manager).load(base + "garden.hdr", (tex) => {
    if (disposed) {
      tex.dispose();
      return;
    }
    textures.push(tex);
    tex.mapping = T.EquirectangularReflectionMapping;
    scene.environment = scene.background = tex;
    scene.environmentIntensity = 0.68;
    scene.backgroundIntensity = 0.85;
    scene.backgroundBlurriness = 0.012;
    scene.backgroundRotation.y = scene.environmentRotation.y = 2.15;
    invalidate();
  });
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
  const maps = {};
  function surface(name, color, size, roughness, relief) {
    maps[name] ??= {
      map: surfaceImage(name + "-color.webp", true),
      normalMap: surfaceImage(name + "-normal.webp"),
    };
    const mat = material(color, {
      ...maps[name],
      roughness,
      normalScale: new T.Vector2(relief, relief),
    });
    materialScale.set(mat, size);
    return mat;
  }
  const oak = surface("oak", "#fff1d5", 1.65, 0.43, 0.42),
    walnut = surface("oak", "#ac805e", 1.75, 0.49, 0.55);
  const plaster = surface("plaster", "#fff9ef", 2.3, 0.9, 0.26),
    limestone = surface("stone", "#fff9eb", 2.2, 0.56, 0.48);
  const clay = surface("plaster", "#c78064", 1.9, 0.85, 0.42),
    linen = surface("linen", "#efe7db", 0.7, 0.95, 0.65);
  const olive = surface("linen", "#858775", 0.58, 0.94, 0.55),
    iron = material("#36372f"),
    brass = material("#ae8a50", { metalness: 0.46 });
  const rug = surface("linen", "#c4b49d", 0.48, 0.96, 0.85),
    white = material("#fbf4e6");
  const water = material("#849f98", { roughness: 0.08, metalness: 0.69 });
  const ceramic = material("#dbd4b8", { roughness: 0.23 });
  const lamp = material("#fffae8", {
    emissive: "#ffe3ac",
    emissiveIntensity: 1.2,
  });
  const warmLight = (x, y, z, power, reach) => {
    const point = new T.PointLight("#ffd6a2", power, reach, 2);
    point.position.set(x, y, z);
    scene.add(point);
  };
  const lawn = surface("lawn", "#e6edcb", 2.8, 0.96, 0.77);
  const glass = material("#d3e9e6", {
    transparent: true,
    opacity: 0.13,
    side: T.DoubleSide,
    roughness: 0.06,
    metalness: 0.6,
    depthWrite: false,
  });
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
    // Metre-based texture coordinates keep grain size consistent from a
    // door frame to an entire wall. Never stretch one tile across a room.
    const tile = materialScale.get(mat);
    if (tile) {
      const { position, normal, uv } = copy.attributes;
      for (let i = 0; i < uv.count; i++) {
        const nx = Math.abs(normal.getX(i)),
          ny = Math.abs(normal.getY(i)),
          nz = Math.abs(normal.getZ(i));
        const px = position.getX(i),
          py = position.getY(i),
          pz = position.getZ(i);
        const u = nx > ny && nx > nz ? pz : px;
        const v = ny >= nx && ny >= nz ? pz : py;
        uv.setXY(i, u / tile, v / tile);
      }
    }
    if (!batches.has(mat)) batches.set(mat, []);
    batches.get(mat).push(copy);
  }
  const box = (...args) => shape(cube, ...args);
  const round = (...args) => shape(cushion, ...args);
  const cyl = (...args) => shape(drum, ...args);
  const treeImages = ["canopy.webp", "jacaranda.webp"].map((file) => {
    const mat = new T.MeshStandardMaterial({
      map: surfaceImage(file, true),
      alphaTest: 0.38,
      side: T.DoubleSide,
      roughness: 1,
      emissive: "#13170a",
    });
    materials.push(mat);
    return mat;
  });
  function tree(x, z, h) {
    const wide = billboards.length % 3 !== 0;
    const height = h * 1.28;
    const card = new T.Mesh(
      new T.PlaneGeometry(height * (wide ? 1.33 : 0.68), height),
      treeImages[Number(wide)],
    );
    card.position.set(x, height / 2 - 0.36, z);
    card.castShadow = true;
    scene.add(card);
    billboards.push(card);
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
    box(glass, x, 1.6, z, turn ? 0.016 : width, 2.72, turn ? width : 0.016);
  }
  // Garden plinth, step stones and shadow-catching ground.
  box(lawn, 0, -0.59, 0, 65, 0.3, 65);
  box(lawn, 0, -0.43, -0.9, 26, 0.13, 23);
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
  for (let i = 0; i < 25; i++) {
    const theta = i * 2.4;
    const x = Math.cos(theta) * 23,
      z = Math.sin(theta) * 23;
    if (z < 10 || x < -12) tree(x, z, 4.5 + rand() * 5);
  }
  for (let i = 0; i < 11; i++)
    tree(-16 + i * 3.3, -15 - rand() * 3, 5 + rand() * 3);
  for (const x of [-12.4, 12.4]) {
    box(plaster, x, 0.27, -2, 0.19, 1.38, 18);
    box(walnut, x, 0.99, -2, 0.23, 0.05, 18.04);
  }
  for (const x of [-8.8, -1.15, 5.3, 8.72])
    box(walnut, x, 1.55, 6.13, 0.16, 3.15, 0.26);
  box(clay, -7.7, 1.6, 5.94, 2.6, 3.2, 0.22);
  box(plaster, -2.15, 1.6, 5.94, 2.8, 3.2, 0.22);
  windowFrame(2.45, 5.94, 6.35);
  for (let i = 0; i < 24; i++)
    box(oak, 5.75 + i * 0.138, 1.58, 5.98, 0.075, 3.16, 0.28);
  box(clay, -8.94, 1.6, -2.5, 0.22, 3.2, 7);
  box(clay, -8.94, 1.6, 5.65, 0.22, 3.2, 0.7);
  windowFrame(-8.94, 3.15, 4.3, true);
  box(plaster, 8.94, 1.6, 2, 0.22, 3.2, 8);
  windowFrame(8.94, -4, 4, true);
  box(plaster, -4.05, 1.6, -5.94, 3.5, 3.2, 0.22);
  box(limestone, -7.4, 0.63, -5.94, 3.2, 1.26, 0.22);
  box(plaster, -7.4, 2.97, -5.94, 3.2, 0.47, 0.22);
  for (const x of [-8.9, -7.42, -5.9])
    box(walnut, x, 2, -5.94, 0.075, 1.55, 0.15);
  box(oak, -7.4, 1.28, -5.86, 3.24, 0.1, 0.41);
  box(glass, -7.4, 2, -5.94, 3.2, 1.5, 0.02);
  for (let i = 0; i < 9; i++)
    box(oak, -8.84 + i * 0.12, 2, -6.08, 0.048, 1.54, 0.14);
  windowFrame(-1.05, -5.94, 2.5);
  windowFrame(6.75, -5.94, 4.45);
  box(plaster, 0, 3.27, 0, 18.65, 0.22, 12.62);
  box(iron, 0, 3.17, 0, 18.72, 0.045, 12.68);
  box(limestone, 0, 3.38, 0, 18.27, 0.06, 12.27);
  for (const x of [-9.23, 9.23]) box(plaster, x, 3.48, 0, 0.18, 0.25, 12.62);
  for (const z of [-6.23, 6.23]) box(plaster, 0, 3.48, z, 18.65, 0.25, 0.16);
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
  for (const z of [0.75, 0.84, 4.06, 4.15])
    box(olive, -4.25, 0.095, z, 5.45, 0.006, 0.023);
  placeProp("sofa.glb", [[-4.55, 0.09, 0.65, "x", 3.55, 0]]);
  cyl(oak, -4.25, 0.43, 2.3, 1.57, 0.12, 1.15);
  cyl(walnut, -4.25, 0.24, 2.3, 0.65, 0.36, 0.47);
  box(olive, -4.55, 0.53, 2.3, 0.46, 0.05, 0.32, -0.18);
  placeProp("vase.glb", [
    [-4.08, 0.49, 2.15, "y", 0.31, 0.4],
    [3, 0.93, 2.61, "y", 0.38, 2],
    [8.48, 2.14, -1.3, "y", 0.28, 0.7],
  ]);
  for (let i = 0; i < 3; i++) {
    box(walnut, -6 + i * 1.35, 1.96, -0.43, 1, 0.99, 0.065);
    box(linen, -6 + i * 1.35, 1.96, -0.38, 0.91, 0.9, 0.025);
    const print = material("#f7efdf", {
      map: surfaceImage("print-" + i + ".webp", true),
      roughness: 0.98,
    });
    box(print, -6 + i * 1.35, 1.96, -0.356, 0.71, 0.7, 0.008);
  }
  placeProp("plant.glb", [
    [-7.65, 0.03, 0.8, "y", 1.83, 1],
    [-8.3, 0.03, -5.45, "y", 1.2, 2.5],
    [4.4, -0.2, -9.8, "y", 1.8, 0],
  ]);
  placeProp("chair.glb", [[-6.95, 0.09, 3.42, "y", 1.07, 2.1]], (m) => {
    if (m.name.includes("Mango")) m.color.set("#82745e");
  });
  box(linen, -4.53, 0.563, 2.3, 0.43, 0.018, 0.29, -0.18);
  cyl(walnut, -2.06, 0.075, 0.19, 0.42, 0.1, 0.42);
  cyl(brass, -2.06, 0.81, 0.19, 0.032, 1.48, 0.032);
  cyl(linen, -2.06, 1.63, 0.19, 0.63, 0.31, 0.63);
  warmLight(-2.06, 1.49, 0.19, 3, 4.1);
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
    cyl(lamp, x, 2.36, 2.6, 0.48, 0.02, 0.48);
  }
  warmLight(3, 2.29, 2.6, 6, 5.3);
  // Full-height curtain folds behind the table.
  for (let i = 0; i < 24; i++) {
    const x = i < 12 ? -0.72 + i * 0.074 : 4.72 + (i - 12) * 0.073;
    cyl(linen, x, 1.56, 5.72 + Math.cos(i * 1.8) * 0.043, 0.125, 3.02, 0.115);
  }
  for (const x of [1.97, 4.03])
    for (const z of [2.23, 2.98]) {
      cyl(white, x, 0.944, z, 0.34, 0.023, 0.34);
      cyl(limestone, x, 0.958, z, 0.25, 0.012, 0.25);
      box(brass, x + 0.24, 0.95, z, 0.025, 0.018, 0.27);
      cyl(glass, x - 0.26, 1.002, z, 0.11, 0.14, 0.11);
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
  for (let i = 0; i < 4; i++) {
    const z = -4.09 + 0.45 * i;
    for (let j = 0; j < 4 - (i % 2); j++)
      cyl(ceramic, 8.49, 2.13 + j * 0.028, z, 0.32, 0.025, 0.32);
  }
  box(lamp, 8.45, 2.036, -2.53, 0.05, 0.012, 4);
  warmLight(7.99, 1.86, -2.53, 8, 3);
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
  for (const x of [-5.28, -1.34]) warmLight(x, 1.19, -5.12, 2.3, 3.5);
  for (let i = 0; i < 23; i++)
    box(walnut, -4.89 + i * 0.144, 1.12, -5.596, 0.015, 1.02, 0.015);
  round(linen, -3.32, 0.815, -3.31, 2.63, 0.12, 0.53);
  const pillow = new T.SphereGeometry(0.5, 32, 18);
  const points = pillow.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const soft = (n) => Math.sign(n) * Math.pow(Math.abs(n) * 2, 0.55) * 0.5;
    const x = soft(points.getX(i)),
      y = soft(points.getY(i)),
      z = soft(points.getZ(i));
    points.setXYZ(
      i,
      x,
      y,
      z * (1 - 0.32 * Math.exp(-20 * (x * x + y * y))) +
        0.012 * Math.sin(x * 29) * Math.abs(y),
    );
  }
  pillow.computeVertexNormals();
  for (const x of [-3.78, -2.84])
    shape(
      pillow,
      rug,
      x,
      0.94,
      -4.86,
      0.96,
      0.54,
      0.32,
      0.12,
      x < -3.5 ? 0.06 : -0.08,
    );
  pillow.dispose();
  const textile = new T.PlaneGeometry(2.76, 1.31, 56, 36);
  textile.rotateX(-Math.PI / 2);
  const threads = textile.attributes.position;
  for (let i = 0; i < threads.count; i++) {
    const x = threads.getX(i),
      z = threads.getZ(i);
    const ripple =
      0.014 * Math.sin(x * 14 + z * 3) +
      0.01 * Math.cos(9 * z - x * 6) +
      0.008 * Math.sin(25 * x + z * 5);
    threads.setY(i, ripple - Math.max(0, Math.abs(x) - 1.23) * 1.6);
  }
  textile.computeVertexNormals();
  shape(textile, olive, -3.3, 0.91, -3.45, 1, 1, 1);
  textile.dispose();
  round(limestone, -7.57, 0.4, -4.35, 1.5, 0.78, 2.32);
  round(water, -7.57, 0.795, -4.35, 1.19, 0.035, 1.94);
  box(oak, -7.54, 0.83, -4.65, 1.62, 0.055, 0.28);
  for (let i = 0; i < 3; i++)
    round(linen, -6.99, 0.91 + i * 0.095, -4.63, 0.45, 0.09, 0.24, i * 0.05);
  for (let i = 0; i < 4; i++)
    cyl(
      i % 2 ? walnut : ceramic,
      -7.74 + i * 0.23,
      1.44,
      -5.77,
      0.13,
      0.24,
      0.13,
    );
  warmLight(-8.26, 2.28, -4.35, 3.6, 3.4);
  box(oak, -8.8, 2.28, -4.35, 0.1, 0.52, 0.085);
  cyl(lamp, -8.69, 2.28, -4.35, 0.13, 0.47, 0.13);
  cyl(white, -7.86, 0.94, -4.64, 0.15, 0.18, 0.15);
  cyl(brass, -8.44, 0.66, -4.62, 0.046, 1.22, 0.046);
  box(brass, -8.29, 1.24, -4.62, 0.34, 0.05, 0.05);
  // North court: open pergola, still water and stepping stones.
  box(limestone, 2.35, -0.24, -7.95, 5.55, 0.38, 4);
  box(water, 2.9, -0.024, -8.22, 3.97, 0.06, 2.8);
  for (let i = 0; i < 4; i++)
    box(plaster, 1.67, 0.04, -6.66 - i * 0.76, 1.12, 0.13, 0.54);
  for (const x of [-0.3, 5.1]) box(oak, x, 1.5, -9.7, 0.13, 3, 0.13);
  for (let i = 0; i < 16; i++)
    box(oak, -0.36 + i * 0.37, 3.04, -7.75, 0.095, 0.15, 4.18);
  box(walnut, 2.42, 2.94, -9.7, 5.78, 0.17, 0.14);
  box(clay, 1.3, 0.77, -11.15, 16.2, 2.35, 0.27);
  box(plaster, 1.3, 1.98, -11.15, 16.39, 0.12, 0.4);
  for (let i = 0; i < 54; i++) {
    const x = -6.5 + i * 0.295;
    box(oak, x, 2.37, -11.16, 0.12, 0.73, 0.14);
  }
  tree(4.75, -10.48, 3.8);
  const hedge = material("#e6e7bb", {
    map: treeImages[0].map,
    alphaTest: 0.33,
    side: T.DoubleSide,
    emissive: "#111807",
  });
  const frond = new T.PlaneGeometry(1, 1);
  for (let i = 0; i < 92; i++) {
    const s = 0.95 + rand() * 1.4;
    const side = i >= 50;
    shape(
      frond,
      hedge,
      side ? -11.6 + rand() * 0.56 : -7 + i * 0.34,
      s * 0.25 - 0.37,
      side ? -8 + (i - 50) * 0.4 : -10.61 + rand() * 0.58,
      s * 1.08,
      s * 1.6,
      1,
      (side ? Math.PI / 2 : 0) + rand() - 0.5,
    );
  }
  frond.dispose();
  box(walnut, 3.93, 0.39, -9.43, 2.06, 0.13, 0.52);
  for (const x of [3.18, 4.68]) box(limestone, x, 0.15, -9.43, 0.22, 0.4, 0.45);
  for (const [mat, parts] of batches) {
    const geo = mergeGeometries(parts);
    const mesh = new T.Mesh(geo, mat);
    mesh.castShadow = mat !== glass;
    mesh.receiveShadow = true;
    scene.add(mesh);
    parts.forEach((p) => p.dispose());
  }
  [cube, cushion, drum, pebble].forEach((g) => g.dispose());
  // Broad, feathered contact shadows on the receiving surfaces. One shared
  // texture keeps the indirect shadow pass inexpensive on mobile GPUs.
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 128;
  const ctx = sheet.getContext("2d");
  const shade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  shade.addColorStop(0, "#190d06bf");
  shade.addColorStop(0.53, "#190d0677");
  shade.addColorStop(1, "#190d0600");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 128, 128);
  const shadowTex = new T.CanvasTexture(sheet);
  textures.push(shadowTex);
  const contact = new T.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  materials.push(contact);
  const patch = new T.PlaneGeometry(1, 1);
  function shadow(x, y, z, w, d) {
    const mesh = new T.Mesh(patch, contact);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(w, d, 1);
    mesh.position.set(x, y + 0.003, z);
    scene.add(mesh);
  }
  shadow(-4.55, 0.093, 0.69, 5.45, 2.5);
  shadow(-4.25, 0.093, 2.3, 2.3, 1.8);
  shadow(-6.83, 0.093, 3.38, 1.72, 1.45);
  shadow(-7.65, 0.025, 0.8, 1.48, 1.3);
  shadow(-2.06, 0.025, 0.19, 0.97, 0.83);
  shadow(3, 0.08, 2.6, 5.45, 3.84);
  shadow(-3.3, 0.083, -4.21, 4, 4.4);
  shadow(-7.57, 0.025, -4.35, 2.8, 3.4);
  shadow(6.8, 0.025, -2.55, 4.46, 2.34);
  shadow(-4.08, 0.49, 2.15, 0.46, 0.36);
  shadow(3, 0.93, 2.61, 0.74, 0.48);
  for (const card of billboards)
    shadow(card.position.x, -0.364, card.position.z, 5, 4);
  renderer.shadowMap.needsUpdate = true;
  // Even-numbered route points are stops; odd points guide the camera
  // around furniture and through real openings, rather than through walls.
  const positions = [
    [12.8, 6.35, 19.6],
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
    [0, 1.5, 1.2],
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
    for (const card of billboards)
      card.rotation.y = Math.atan2(
        eye.x - card.position.x,
        eye.z - card.position.z,
      );
    // Interior exposure adapts as the lens crosses the shaded threshold.
    const indoor =
      T.MathUtils.smoothstep(at, 0.08, 0.19) *
      (1 - T.MathUtils.smoothstep(at, 0.88, 1));
    renderer.toneMappingExposure = 1.04 + 0.25 * indoor;
    renderer.render(scene, camera);
  }
  return {
    render,
    dispose() {
      disposed = true;
      scene.traverse((o) => o.geometry?.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      propResources.forEach((r) => r.dispose());
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
