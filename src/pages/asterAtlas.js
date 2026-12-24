import { BufferAttribute, Vector3 } from "three";

// One set of six rectangular light charts per architectural box.
// Keep the layout deterministic so a baked map can be shared across devices.
export function layoutLightmap(parts) {
  const size = 2048;
  const charts = [];
  for (const geo of parts) {
    const { position, normal } = geo.attributes;
    const uv = new BufferAttribute(
      new Float32Array(position.count * 2).fill(0.5 / size),
      2,
    );
    geo.setAttribute("uv1", uv);
    if (position.count !== 36) continue;
    const point = (i) => new Vector3().fromBufferAttribute(position, i);
    for (let i = 0; i < 36; i += 6) {
      const p = point(i),
        down = point(i + 1).sub(p),
        across = point(i + 2).sub(p);
      if (
        Math.max(across.length(), down.length()) > 20 ||
        across.length() * down.length() < 0.05
      )
        continue;
      charts.push({
        uv,
        i,
        p: p.toArray(),
        u: across.toArray(),
        v: down.toArray(),
        n: new Vector3().fromBufferAttribute(normal, i).toArray(),
        w: Math.max(3, Math.ceil(across.length() * 20)),
        h: Math.max(3, Math.ceil(down.length() * 20)),
      });
    }
  }
  charts.sort((a, b) => b.h - a.h);
  let x = 4,
    y = 4,
    row = 0;
  for (const chart of charts) {
    const { w, h, uv, i } = chart;
    if (x + w + 4 > size) {
      x = 4;
      y += row + 6;
      row = 0;
    }
    if (y + h + 4 > size) throw Error("Aster House lightmap overflow");
    chart.x = x;
    chart.y = y;
    for (const [k, a, b] of [
      [0, 0, 0],
      [1, 0, 1],
      [2, 1, 0],
      [3, 0, 1],
      [4, 1, 1],
      [5, 1, 0],
    ]) {
      uv.setXY(
        i + k,
        (x + 0.5 + a * (w - 1)) / size,
        (y + 0.5 + b * (h - 1)) / size,
      );
    }
    x += w + 6;
    row = Math.max(row, h);
  }
  return charts;
}
