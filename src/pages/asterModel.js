import * as T from "three";
import { furnish } from "./asterFurnishings.js";
import { layoutLightmap } from "./asterAtlas.js";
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
  const sun = new T.DirectionalLight("#fff6e9", 3.65);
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
    scene.environment = tex;
    scene.environmentIntensity = 0.89;
    scene.environmentRotation.y = 2.15;
    scene.background = new T.Color("#c4dcfa");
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
  const clay = surface("plaster", "#e5d5bd", 1.9, 0.85, 0.42),
    linen = surface("linen", "#efe7db", 0.7, 0.95, 0.65);
  const olive = surface("linen", "#858775", 0.58, 0.94, 0.55),
    iron = material("#222326"),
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
  const lawn = surface("lawn", "#b7eb97", 2.8, 0.96, 0.77);
  const glass = material("#d3e9e6", {
    transparent: true,
    opacity: 0.13,
    side: T.DoubleSide,
    roughness: 0.06,
    metalness: 0.6,
    depthWrite: false,
  });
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
        if (mesh.userData.fabric) {
          uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
          continue;
        }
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
  function turned(mat, x, y, z, profile, depth = 1) {
    const geometry = new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      64,
    );
    shape(geometry, mat, x, y, z, 1, 1, depth);
    geometry.dispose();
  }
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
  function windowFrame(x, z, width, turn = false) {
    const beam = (u, y, w, h) =>
      box(
        iron,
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
  box(lawn, 0, -0.59, 0, 100, 0.3, 100);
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
  box(oak, -7.7, 1.6, 5.94, 2.6, 3.2, 0.22);
  box(oak, -2.15, 1.6, 5.94, 2.8, 3.2, 0.22);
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
  box(plaster, 0, 3.13, 0, 18.35, 0.08, 12.3);
  // Recessed upper pavilion and projecting timber terrace.
  const charred = surface("oak", "#32353c", 2.4, 0.53, 0.6);
  box(charred, -4.62, 4.96, 1.94, 8.45, 3.15, 7.9);
  box(iron, -4.62, 6.56, 1.94, 8.61, 0.1, 8.04);
  const tinted = material("#283340", { metalness: 0.74, roughness: 0.095 });
  box(tinted, -4.62, 4.96, 5.917, 7.65, 2.48, 0.045);
  for (let i = 0; i <= 32; i++)
    box(
      iron,
      -8.46 + i * 0.24,
      4.96,
      6.01,
      i % 4 === 0 ? 0.065 : 0.024,
      2.55,
      i % 4 === 0 ? 0.28 : 0.13,
    );
  for (const y of [3.67, 6.25]) box(iron, -4.62, y, 6.02, 7.83, 0.09, 0.36);
  for (let i = 0; i < 32; i++)
    box(iron, -0.389, 4.96, -1.88 + i * 0.246, 0.045, 3.12, 0.028);
  box(oak, 4.09, 3.29, 7.43, 10.24, 0.52, 2.78);
  box(iron, 4.09, 3.57, 7.43, 10.3, 0.052, 2.85);
  box(plaster, 4.09, 3.02, 7.45, 10.06, 0.04, 2.59);
  for (const x of [-0.93, 9.09]) box(iron, x, 1.5, 8.7, 0.106, 3.1, 0.106);
  for (let i = 0; i < 20; i++)
    box(oak, 4.09, -0.065, 6.08 + i * 0.14, 10.26, 0.155, 0.136);
  tree(-7.9, 9.2, 8.9);
  // Keep the far planting beyond the camera's approach, including portrait.
  for (let i = 0; i < 22; i++)
    tree(-24 + i * 2.5, 39 + Math.sin(i) * 2, 7 + 3 * Math.cos(i * 1.7));
  for (let i = 0; i < 9; i++) tree(26, 8 + i * 3, 7 + 2 * Math.sin(i));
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
  const saddle = surface("linen", "#c78a5d", 0.42, 0.69, 0.18);
  furnish({
    shape,
    round,
    cyl,
    walnut,
    linen,
    olive,
    rug,
    saddle,
    iron,
    white,
  });
  turned(
    limestone,
    -4.25,
    0.43,
    2.3,
    [
      [0, 0],
      [0.745, 0],
      [0.79, 0.025],
      [0.79, 0.053],
      [0.78, 0.06],
      [0, 0.06],
    ],
    0.74,
  );
  for (const x of [-4.64, -3.86])
    cyl(walnut, x, 0.262, 2.3, 0.315, 0.337, 0.58);
  box(olive, -4.55, 0.53, 2.3, 0.46, 0.05, 0.32, -0.18);
  placeProp("vase.glb", [
    [-4.08, 0.49, 2.15, "y", 0.31, 0.4],
    [-1.13, 0.606, 5.57, "y", 0.28, 2],
    [8.48, 2.14, -1.3, "y", 0.28, 0.7],
  ]);
  for (let i = 0; i < 12; i++) {
    const x = -5.48 + (i % 4) * 0.62,
      y = 2.62 - Math.floor(i / 4) * 0.56;
    box(iron, x, y, -0.43, 0.595, 0.538, 0.065);
    box(white, x, y, -0.398, 0.566, 0.509, 0.011);
    const print = material("#f7efdf", {
      map: surfaceImage("print-" + i + ".webp", true),
      roughness: 0.98,
    });
    box(print, x, y, -0.388, 0.359, 0.304, 0.005);
    if (i < 3) {
      const center = -4.14 + i * 0.84;
      box(oak, center, 2.19, -5.788, 0.76, 0.94, 0.065);
      box(white, center, 2.19, -5.75, 0.72, 0.9, 0.015);
      box(print, center, 2.19, -5.735, 0.56, 0.68, 0.008);
    }
  }
  placeProp("plant.glb", [
    [-7.65, 0.03, 0.8, "y", 1.39, 1],
    [-2.49, 0.03, -0.04, "y", 0.89, 2],
    [-0.68, 0.03, -4.61, "y", 1.07, 0.9],
    [-8.3, 0.03, -5.45, "y", 1.2, 2.5],
    [5.75, -0.36, -9.64, "y", 1.35, 0],
    [8.42, 1.15, -3.54, "y", 0.66, 0.2],
    [5.76, 1.02, -2.59, "y", 0.53, 1.4],
  ]);
  placeProp("chair.glb", [[-6.95, 0.09, 3.42, "y", 1.07, 2.1]], (m) => {
    if (m.name.includes("Mango")) m.color.set("#82745e");
  });
  box(linen, -4.53, 0.563, 2.3, 0.43, 0.018, 0.29, -0.18);
  cyl(walnut, -2.06, 0.075, 0.19, 0.42, 0.1, 0.42);
  cyl(brass, -2.06, 0.81, 0.19, 0.032, 1.48, 0.032);
  cyl(linen, -2.06, 1.63, 0.19, 0.63, 0.31, 0.63);
  warmLight(-2.06, 1.49, 0.19, 3, 4.1);
  // The south media wall sits beside the open doorway, facing the sofa.
  box(walnut, -2.15, 0.433, 5.593, 2.55, 0.334, 0.443);
  for (let i = 0; i < 4; i++)
    box(oak, -3.1025 + i * 0.635, 0.433, 5.36, 0.626, 0.319, 0.023);
  box(limestone, -2.15, 0.604, 5.59, 2.56, 0.022, 0.452);
  box(iron, -2.15, 1.496, 5.745, 1.968, 1.124, 0.083);
  const screen = material("#0b1119", {
    roughness: 0.46,
    metalness: 1,
    envMapIntensity: 0.25,
    emissive: "#070a10",
  });
  box(screen, -2.15, 1.5, 5.699, 1.932, 1.087, 0.012);
  round(iron, -2.15, 0.658, 5.54, 1.18, 0.082, 0.112);
  box(lamp, -2.15, 0.942, 5.697, 0.023, 0.004, 0.006);
  for (let i = 0; i < 3; i++)
    box(
      i === 1 ? olive : linen,
      -3.09,
      0.639 + i * 0.047,
      5.565,
      0.384,
      0.046,
      0.254,
      0.085 * i,
    );
  warmLight(-2.15, 0.23, 5.64, 0.47, 1.95);
  // Dining table and six curved-back chairs.
  box(rug, 3.05, 0.055, 2.65, 4.6, 0.05, 3);
  turned(
    limestone,
    3,
    0.858,
    2.6,
    [
      [0, 0],
      [1.59, 0],
      [1.694, 0.036],
      [1.7, 0.06],
      [1.689, 0.072],
      [0, 0.072],
    ],
    0.458,
  );
  for (const x of [2.28, 3.72]) {
    cyl(walnut, x, 0.47, 2.6, 0.515, 0.78, 0.59);
    cyl(brass, x, 0.106, 2.6, 0.553, 0.052, 0.628);
    for (let i = 0; i < 32; i++) {
      const angle = (i * Math.PI) / 16;
      cyl(
        walnut,
        x + 0.253 * Math.cos(angle),
        0.494,
        2.6 + 0.292 * Math.sin(angle),
        0.047,
        0.727,
        0.047,
      );
    }
  }
  turned(olive, 3, 0.931, 2.6, [
    [0, 0],
    [0.088, 0],
    [0.125, 0.02],
    [0.21, 0.094],
    [0.21, 0.105],
    [0.196, 0.105],
    [0.115, 0.042],
    [0, 0.03],
  ]);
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
  for (const x of [2.035, 3, 3.965])
    for (const d of [-1, 1]) {
      const z = 2.6 + d * (x === 3 ? 0.492 : 0.348);
      turned(white, x, 0.932, z, [
        [0, 0],
        [0.096, 0],
        [0.166, 0.026],
        [0.168, 0.032],
        [0.16, 0.032],
        [0.096, 0.009],
        [0, 0.009],
      ]);
      turned(ceramic, x, 0.942, z, [
        [0, 0],
        [0.053, 0],
        [0.102, 0.048],
        [0.104, 0.059],
        [0.098, 0.059],
        [0.075, 0.024],
        [0.041, 0.009],
        [0, 0.009],
      ]);
      round(linen, x + 0.224, 0.939, z, 0.079, 0.016, 0.225);
      box(brass, x + 0.224, 0.952, z, 0.014, 0.009, 0.212);
      cyl(glass, x - 0.232, 1.002, z - d * 0.112, 0.089, 0.14, 0.089);
    }
  // Kitchen island: panelled fronts, waterfall stone, sink and tap.
  box(oak, 6.8, 0.47, -2.55, 2.78, 0.88, 1.04);
  box(limestone, 6.8, 0.95, -2.55, 2.91, 0.14, 1.15);
  for (let i = 0; i < 26; i++)
    box(walnut, 5.46 + i * 0.105, 0.47, -2.016, 0.022, 0.84, 0.025);
  round(iron, 7.35, 1.025, -2.55, 0.66, 0.018, 0.42);
  round(walnut, 6.38, 1.043, -2.48, 0.52, 0.044, 0.37, -0.17);
  turned(ceramic, 6.38, 1.065, -2.48, [
    [0, 0],
    [0.074, 0],
    [0.14, 0.038],
    [0.165, 0.089],
    [0.156, 0.09],
    [0.128, 0.05],
    [0.062, 0.014],
    [0, 0.014],
  ]);
  const citrus = material("#bf731b", { roughness: 0.74 });
  for (const [dx, dy, dz] of [
    [0, 0, 0.055],
    [-0.06, 0, -0.037],
    [0.053, 0, -0.044],
    [0.012, 0.073, -0.01],
  ])
    shape(
      pebble,
      citrus,
      6.38 + dx,
      1.144 + dy,
      -2.48 + dz,
      0.108,
      0.102,
      0.105,
    );
  cyl(brass, 7.35, 1.23, -2.84, 0.04, 0.41, 0.04);
  box(brass, 7.35, 1.41, -2.75, 0.04, 0.04, 0.19);
  for (let i = 0; i < 6; i++) {
    box(white, 8.52, 0.53, -4.97 + i * 0.85, 0.64, 1.03, 0.83);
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
  for (let i = 0; i < 3; i++) {
    const z = -2.9 + i * 0.205,
      h = 0.26 - i * 0.045;
    turned(ceramic, 8.54, 1.15, z, [
      [0, 0],
      [0.073, 0],
      [0.081, 0.012],
      [0.081, h - 0.02],
      [0.072, h],
      [0, h],
    ]);
    cyl(walnut, 8.54, 1.16 + h, z, 0.145, 0.02, 0.145);
  }
  // Bedroom to the west and sheltered bath at its far end.
  box(rug, -3.3, 0.06, -3.87, 3.9, 0.045, 3.55);
  box(oak, -3.3, 0.85, -5.67, 3.72, 1.45, 0.12);
  for (const x of [-5.28, -1.34]) {
    cyl(walnut, x, 0.678, -5.19, 0.66, 0.054, 0.66);
    for (const a of [0, 2.094, 4.189])
      cyl(
        walnut,
        x + 0.245 * Math.sin(a),
        0.34,
        -5.19 + 0.245 * Math.cos(a),
        0.042,
        0.63,
        0.042,
      );
    turned(ceramic, x, 0.705, -5.19, [
      [0, 0],
      [0.078, 0],
      [0.104, 0.04],
      [0.11, 0.105],
      [0.082, 0.166],
      [0.044, 0.19],
      [0.038, 0.239],
      [0, 0.239],
    ]);
    cyl(brass, x, 0.958, -5.19, 0.029, 0.095, 0.029);
    turned(lamp, x, 0.969, -5.19, [
      [0, 0],
      [0.188, 0],
      [0.131, 0.239],
      [0, 0.239],
    ]);
    cyl(brass, x, 0.971, -5.19, 0.378, 0.008, 0.378);
  }
  for (const x of [-5.28, -1.34]) warmLight(x, 1.19, -5.12, 2.3, 3.5);
  for (let i = 0; i < 23; i++)
    box(walnut, -4.89 + i * 0.144, 1.095, -5.596, 0.015, 0.96, 0.015);
  turned(
    white,
    -7.57,
    0.03,
    -4.35,
    [
      [0, 0],
      [0.45, 0],
      [0.47, 0.04],
      [0.54, 0.12],
      [0.63, 0.35],
      [0.694, 0.7],
      [0.7, 0.758],
      [0.694, 0.77],
      [0.657, 0.77],
      [0.65, 0.755],
      [0.59, 0.39],
      [0.49, 0.18],
      [0.4, 0.12],
      [0, 0.12],
    ],
    1.59,
  );
  cyl(water, -7.57, 0.688, -4.35, 1.265, 0.012, 2.01);
  // Wall-hung WC, concealed cistern, flush plate and porcelain seat.
  const porcelain = material("#faf9f5", { roughness: 0.18 });
  box(limestone, -6.38, 0.581, -5.702, 0.973, 1.112, 0.245);
  box(oak, -6.38, 1.151, -5.68, 1, 0.035, 0.315);
  round(iron, -6.38, 1.046, -5.57, 0.244, 0.143, 0.024);
  for (const [dx, r] of [
    [-0.049, 0.04],
    [0.053, 0.028],
  ]) {
    const button = new T.CylinderGeometry(r, r, 0.016, 32);
    button.rotateX(Math.PI / 2);
    shape(button, brass, -6.38 + dx, 1.046, -5.553, 1, 1, 1);
    button.dispose();
  }
  round(porcelain, -6.38, 0.313, -5.466, 0.367, 0.291, 0.264);
  turned(
    porcelain,
    -6.38,
    0.166,
    -5.302,
    [
      [0, 0],
      [0.113, 0],
      [0.152, 0.038],
      [0.184, 0.126],
      [0.19, 0.254],
      [0.182, 0.275],
      [0.14, 0.275],
      [0.126, 0.19],
      [0.09, 0.121],
      [0, 0.108],
    ],
    1.39,
  );
  turned(
    porcelain,
    -6.38,
    0.449,
    -5.302,
    [
      [0.14, 0],
      [0.19, 0],
      [0.192, 0.024],
      [0.183, 0.038],
      [0.143, 0.038],
      [0.136, 0.025],
      [0.14, 0],
    ],
    1.39,
  );
  cyl(water, -6.38, 0.307, -5.302, 0.179, 0.008, 0.234);
  const lid = new T.CylinderGeometry(0.188, 0.188, 0.026, 48);
  lid.scale(1, 1, 1.335).rotateX(1.42);
  shape(lid, porcelain, -6.38, 0.705, -5.518, 1, 1, 1);
  lid.dispose();
  box(brass, -5.979, 0.724, -5.021, 0.184, 0.022, 0.023);
  const roll = new T.CylinderGeometry(0.065, 0.065, 0.109, 32);
  roll.rotateZ(Math.PI / 2);
  shape(roll, white, -6.013, 0.724, -5.021, 1, 1, 1);
  roll.dispose();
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
  const opaque = [...batches].filter(
    ([mat]) => !mat.transparent && !mat.alphaTest,
  );
  layoutLightmap(opaque.flatMap(([, parts]) => parts));
  const litMaterials = opaque.map(([mat]) => mat);
  const daylight = loader.load(base + "daylight.webp", (map) => {
    if (disposed) return;
    for (const mat of litMaterials) {
      mat.aoMap = map;
      mat.needsUpdate = true;
    }
  });
  daylight.flipY = false;
  daylight.channel = 1;
  daylight.generateMipmaps = false;
  daylight.minFilter = T.LinearFilter;
  textures.push(daylight);
  // Only curved parts use the second bake. Rectangular faces already have
  // per-pixel lighting from the atlas; their vertex colors stay white.
  const curved = [];
  let vertices = 0;
  for (const [mat, parts] of batches) {
    const geo = mergeGeometries(parts);
    if (litMaterials.includes(mat)) {
      const count = geo.attributes.position.count;
      const spans = [];
      let local = 0;
      for (const part of parts) {
        const n = part.attributes.position.count;
        if (n !== 36) spans.push([local, n]);
        local += n;
      }
      if (spans.length)
        curved.push({ geo, mat, spans, start: vertices, count });
      vertices += count;
    }
    const mesh = new T.Mesh(geo, mat);
    mesh.castShadow = mat !== glass;
    mesh.receiveShadow = true;
    scene.add(mesh);
    parts.forEach((p) => p.dispose());
  }
  new T.FileLoader(manager)
    .setResponseType("arraybuffer")
    .load(base + "shade.bin", (buffer) => {
      if (disposed || buffer.byteLength !== vertices) return;
      const shade = new Uint8Array(buffer);
      for (const { geo, mat, spans, start, count } of curved) {
        const rgb = new Uint8Array(count * 3).fill(255);
        for (const [offset, length] of spans) {
          for (let i = offset; i < offset + length; i++)
            rgb.fill(shade[start + i], 3 * i, 3 * i + 3);
        }
        geo.setAttribute("color", new T.BufferAttribute(rgb, 3, true));
        mat.vertexColors = true;
        mat.needsUpdate = true;
      }
    });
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
  shadow(-5.69, 0.533, 0.72, 0.84, 0.54);
  shadow(-3.65, 0.533, 0.78, 1.22, 0.67);
  shadow(-4.25, 0.093, 2.3, 2.3, 1.8);
  shadow(-6.83, 0.093, 3.38, 1.72, 1.45);
  shadow(-7.65, 0.025, 0.8, 1.48, 1.3);
  shadow(-2.06, 0.025, 0.19, 0.97, 0.83);
  shadow(3, 0.08, 2.6, 5.45, 3.84);
  shadow(-3.3, 0.083, -4.21, 4, 4.4);
  shadow(-7.57, 0.025, -4.35, 2.8, 3.4);
  shadow(6.8, 0.025, -2.55, 4.46, 2.34);
  shadow(-4.08, 0.49, 2.15, 0.46, 0.36);
  shadow(3, 0.93, 2.61, 0.48, 0.38);
  shadow(-6.38, 0.025, -5.29, 0.75, 0.93);
  for (const card of billboards)
    shadow(card.position.x, -0.364, card.position.z, 5, 4);
  renderer.shadowMap.needsUpdate = true;
  // Even-numbered route points are stops; odd points guide the camera
  // around furniture and through real openings, rather than through walls.
  const positions = [
    [8.2, 2.32, 22.1],
    [-5, 3.8, 14],
    [-5, 1.66, 7.65],
    [-5.3, 1.62, 4.65],
    [-1.05, 1.62, 4.15],
    [-2.42, 1.49, 2.46],
    [0.42, 1.62, 0.48],
    [3.8, 1.65, 0.35],
    [4.85, 1.63, -0.24],
    [3, 1.65, -1.75],
    [-1, 1.65, -2],
    [-4.8, 1.65, -2],
    [-6.51, 1.56, -2.755],
    [-5.5, 1.65, -2.4],
    [-1.2, 1.65, -2.12],
    [1.4, 1.65, -4.42],
    [1.58, 1.59, -6.29],
  ];
  const targets = [
    [0, 2.41, 4.5],
    [-5, 1.55, 2],
    [-4.5, 1.25, 0.5],
    [-4.5, 1.08, 0.3],
    [-5, 1.1, 0.55],
    [-2.15, 1.31, 5.75],
    [3.4, 1.17, 2.65],
    [6.7, 1.16, -2.5],
    [7.9, 1.28, -2.9],
    [-1.4, 1.16, -2.8],
    [-3.55, 1.05, -4.9],
    [-6.9, 1.1, -3.8],
    [-6.98, 0.875, -5.03],
    [-3.4, 1.45, -2.4],
    [1.6, 1.4, -4],
    [2, 1.4, -8.3],
    [2.55, 0.86, -9.8],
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
    const wide = T.MathUtils.smoothstep(at, 0.48, 0.62);
    camera.fov = w < h ? 70 + wide * 6 : 54 + wide * 11;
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
    renderer.toneMappingExposure = 1.02 + 0.48 * indoor;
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
