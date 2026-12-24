// Offline tool: extract the same static surfaces used in the browser without
// creating a WebGL context. Run from the repo root before aster-bake.py.
import { readFileSync, writeFileSync } from "node:fs";
import * as T from "three";
import { furnish } from "../src/pages/asterFurnishings.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { layoutLightmap } from "../src/pages/asterAtlas.js";
const source = readFileSync("src/pages/asterModel.js", "utf8");
const start = source.indexOf("const batches =");
const end = source.indexOf("const opaque");
if (start < 0 || end <= start)
  throw Error("Update Aster model extraction points");
class Stub {
  load() {
    return new T.Texture();
  }
}
const collect = new Function(
  "T",
  "RoundedBoxGeometry",
  "GLTFLoader",
  "HDRLoader",
  "furnish",
  `
  const renderer={capabilities:{getMaxAnisotropy:()=>1}},scene=new T.Scene();
  ${source.slice(start, end)}
  return [...batches].filter(([mat])=>!mat.transparent&&!mat.alphaTest).flatMap(([,parts])=>parts);
`,
);
const parts = collect(
  { ...T, TextureLoader: Stub },
  RoundedBoxGeometry,
  Stub,
  Stub,
  furnish,
);
const charts = layoutLightmap(parts).map(({ uv, i, ...chart }) => chart);
const triangles = parts.map((g) =>
  Buffer.from(g.attributes.position.array.buffer),
);
writeFileSync(process.argv[2] + "/charts.json", JSON.stringify(charts));
writeFileSync(process.argv[2] + "/triangles.bin", Buffer.concat(triangles));
writeFileSync(
  process.argv[2] + "/normals.bin",
  Buffer.concat(
    parts.map((g) => Buffer.from(g.attributes.normal.array.buffer)),
  ),
);
console.log(
  charts.length,
  "charts,",
  charts.reduce((s, c) => s + c.w * c.h, 0),
  "texels",
);
