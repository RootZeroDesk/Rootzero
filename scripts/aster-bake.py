"""Run after node scripts/aster-export.mjs <scratch-dir>.
python scripts/aster-bake.py <scratch-dir> (numpy, Pillow, embreex).
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from embreex import rtcore_scene, mesh_construction

root = Path(sys.argv[1])
scene = rtcore_scene.EmbreeScene()
mesh = mesh_construction.TriangleMesh(
    scene, np.fromfile(root / "triangles.bin", "f").reshape(-1, 3, 3))
atlas = Image.new("L", (2048, 2048), 255)
sun = np.array([-14, 9.5, 11], "f")
sun /= np.linalg.norm(sun)
samples = 48
idx = np.arange(samples, dtype="f") + .5
r = np.sqrt(idx / samples)
disk = np.stack([r*np.cos(idx*2.399963), r*np.sin(idx*2.399963),
                 np.sqrt(1-r*r)], axis=1)


def unit(vec):
    return vec / np.linalg.norm(vec, axis=-1, keepdims=True).clip(min=1e-8)


def irradiance(points, directions):
    origins = np.repeat(points, samples, axis=0)
    rays = (np.tile(directions, (len(points), 1)) if directions.ndim == 2
            else directions.reshape(-1, 3))
    hits = scene.run(origins, rays, output=1)
    d = hits["tfar"]
    # Sky visibility and short-range contact occlusion.
    energy = .12 + .25*(1-np.exp(-d*3)) + .19*(1-np.exp(-d*.52))
    energy[d > 15] = 1.28
    # Diffuse bounce from surfaces directly illuminated by afternoon sun.
    bright = (d < 12) & ((hits["Ng"] @ sun) > 0)
    if bright.any():
        pos = origins[bright] + rays[bright]*(d[bright, None]-.003)
        visible = scene.run(pos, np.tile(sun, (len(pos), 1))) == -1
        energy[bright] += visible * (unit(hits["Ng"][bright]) @ sun) * .9
    return energy.reshape(-1, samples).mean(axis=1)


for chart in json.loads((root / "charts.json").read_text()):
    x, y, w, h = (chart[k] for k in ("x", "y", "w", "h"))
    p, u, v, n = (np.array(chart[k], "f") for k in ("p", "u", "v", "n"))
    dirs = disk @ np.stack([unit(u), unit(v), n])
    points = (p + n*.004 + np.linspace(.001, .999, w, dtype="f")[:, None]*u +
              np.linspace(.001, .999, h, dtype="f")[:, None, None]*v)
    values = np.concatenate([irradiance(chunk, dirs) for chunk in
                             np.array_split(points.reshape(-1, 3), 1+w*h//6000)])
    pixels = (np.clip(values, 0, 1)*255).astype("uint8").reshape(h, w)
    tile = Image.fromarray(np.pad(pixels, 3, mode="edge"))
    atlas.paste(tile.filter(ImageFilter.GaussianBlur(.82)), (x-3, y-3))
atlas.save("public/demos/northline/house/surfaces/daylight.webp", lossless=True)

# Smooth upholstery, pottery and turned parts use interpolated vertex lighting.
points = np.fromfile(root / "triangles.bin", "f").reshape(-1, 3)
normals = np.fromfile(root / "normals.bin", "f").reshape(-1, 3)
shading = []
for i in range(0, len(points), 5000):
    n = unit(normals[i:i+5000])
    axis = np.eye(3, dtype="f")[np.argmin(abs(n), axis=1)]
    tangent = unit(np.cross(n, axis))
    rays = disk @ np.stack([tangent, np.cross(n, tangent), n], axis=1)
    shading.append(irradiance(points[i:i+5000] + .004*n, rays))
values = np.clip(.29 + np.concatenate(shading)*.87, .3, 1)
(values*255).astype("uint8").tofile("public/demos/northline/house/surfaces/shade.bin")
