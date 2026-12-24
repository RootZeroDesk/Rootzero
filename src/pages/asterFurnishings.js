import * as T from "three";

export function furnish({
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
}) {
  const { sin, cos, abs, pow } = Math;
  const point = (...xyz) => new T.Vector3(...xyz);
  function add(g, mat, x = 0, y = 0, z = 0) {
    shape(g, mat, x, y, z, 1, 1, 1);
    g.dispose();
  }
  function panel(mat, n, m, at, reverse = false) {
    const g = new T.PlaneGeometry(1, 1, n, m);
    // Keep weave continuous across creases and overhanging corners.
    g.userData.fabric = true;
    const width = point(...at(0, 0.5)).distanceTo(point(...at(1, 0.5)));
    const height = point(...at(0.5, 0)).distanceTo(point(...at(0.5, 1)));
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const p = at(reverse ? 1 - i / n : i / n, j / m);
        g.attributes.position.setXYZ(j * (n + 1) + i, ...p);
        g.attributes.uv.setXY(
          j * (n + 1) + i,
          (width * i) / n,
          height * (1 - j / m),
        );
      }
    g.computeVertexNormals();
    add(g, mat);
  }
  function pipe(mat, points, r, steps = 24, closed = false) {
    const path = new T.CatmullRomCurve3(
      points.map((p) => point(...p)),
      closed,
    );
    add(new T.TubeGeometry(path, steps, r, 6, closed), mat);
  }
  function leg(mat, a, b, r1, r2) {
    const start = point(...a),
      end = point(...b),
      axis = end.clone().sub(start);
    const g = new T.CylinderGeometry(r2, r1, axis.length(), 10);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(point(0, 1, 0), axis.normalize()),
    );
    add(g, mat, ...start.lerp(end, 0.5).toArray());
  }
  // Upholstered shells curve around each diner. The two end pairs turn
  // inward to follow the elliptical perimeter of the stone top.
  for (const x of [1.98, 3, 4.02])
    for (const d of [-1, 1]) {
      const z = 2.6 + d * (x === 3 ? 1.01 : 0.833);
      const tilt = (x - 3) * 0.28;
      const local = (u, y, v) => [
        x + u * cos(tilt) + v * sin(tilt),
        y,
        z + d * (v * cos(tilt) - u * sin(tilt)),
      ];
      const seat = new T.SphereGeometry(1, 32, 14);
      const pos = seat.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const soften = (t) => Math.sign(t) * pow(abs(t), 0.68);
        pos.setXYZ(
          i,
          ...local(
            d * 0.309 * soften(pos.getX(i)),
            0.54 + 0.068 * soften(pos.getY(i)),
            0.282 * soften(pos.getZ(i)),
          ),
        );
      }
      seat.computeVertexNormals();
      add(seat, linen);
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          leg(
            iron,
            local(a * 0.226, 0.08, b * 0.208),
            local(a * 0.179, 0.527, b * 0.165),
            0.015,
            0.023,
          );
      const shell = new T.SphereGeometry(1, 40, 22);
      const p = shell.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const soften = (t) => Math.sign(t) * pow(abs(t), 0.42);
        const a = soften(p.getX(i)) * 1.48,
          v = soften(p.getY(i)),
          r = 0.3 + 0.049 * soften(p.getZ(i));
        p.setXYZ(
          i,
          ...local(
            d * r * sin(a),
            0.79 + 0.245 * v - 0.157 * pow(abs(a) / 1.48, 2) * (v + 1) * 0.5,
            r * cos(a) + 0.039 * v,
          ),
        );
      }
      shell.computeVertexNormals();
      add(shell, linen);
      pipe(
        rug,
        Array.from({ length: 25 }, (_, i) => {
          const a = (i / 12 - 1) * 1.42;
          return local(
            0.302 * sin(a),
            1.035 - 0.157 * (a / 1.48) ** 2,
            0.302 * cos(a) + 0.039,
          );
        }),
        0.004,
      );
    }
  // Sewn pillow panels taper into a piped perimeter. Wrinkles concentrate
  // around the corners and fade into the centre of the stuffing.
  function pillow(mat, x, y, z, w, h, depth, roll, lean, yaw = 0) {
    const rot = new T.Euler(-lean, yaw, roll);
    function at(i, j, side) {
      const u = 2 * i - 1,
        v = 1 - 2 * j;
      const edge = Math.max(0, (1 - u * u) * (1 - v * v));
      const fold =
        sin(23 * u + 4 * v + x) * cos(13 * v + 3 * u) * 0.023 +
        sin(37 * v + 5 * u) * 0.013;
      const puff =
        pow(edge, 0.42) *
        (0.53 + 0.035 * sin(5 * u + 2 * v) + fold * (1 - edge) * 6);
      return point(
        w * 0.5 * u * (0.945 + 0.055 * v * v) + 0.009 * sin(6 * v + x),
        h * 0.5 * v * (0.91 + 0.09 * u * u) - 0.021 * cos(4 * u + x) * v,
        depth * puff * side +
          0.024 * sin(5 * u + v + x) * v +
          0.015 * cos(5 * v) * u,
      )
        .applyEuler(rot)
        .add(point(x, y, z))
        .toArray();
    }
    for (const s of [-1, 1]) panel(mat, 33, 26, (i, j) => at(i, j, s), s < 0);
    const seam = [];
    for (const edge of [
      (t) => [t, 0],
      (t) => [1, t],
      (t) => [1 - t, 1],
      (t) => [0, 1 - t],
    ])
      for (let i = 0; i < 12; i++) seam.push(at(...edge(i / 12), 0));
    pipe(mat, seam, 0.004, 72, true);
  }
  // Low platform with individually welted seat cushions.
  round(walnut, -4.55, 0.253, 0.65, 3.58, 0.13, 1.12);
  for (const x of [-6.12, -2.98])
    for (const z of [0.22, 1.11])
      leg(iron, [x, 0.09, z], [x, 0.25, z], 0.019, 0.027);
  round(saddle, -4.55, 0.61, 0.12, 3.5, 0.73, 0.21);
  for (const x of [-6.23, -2.87])
    round(saddle, x, 0.49, 0.65, 0.205, 0.53, 1.16);
  for (const x of [-5.59, -4.55, -3.51]) {
    round(saddle, x, 0.42, 0.71, 1.036, 0.225, 1.055);
    for (const y of [0.363, 0.49])
      pipe(
        saddle,
        [
          [x - 0.485, y, 1.22],
          [x - 0.42, y, 1.24],
          [x, y + 0.006, 1.241],
          [x + 0.42, y, 1.24],
          [x + 0.485, y, 1.22],
        ],
        0.006,
      );
    pillow(
      saddle,
      x,
      0.803,
      0.349,
      1.17,
      0.735,
      0.415,
      0.018 * sin(x * 4),
      0.21,
    );
  }
  pillow(linen, -5.785, 0.818, 0.688, 0.625, 0.655, 0.29, 0.19, 0.32, 0.34);
  pillow(olive, -3.35, 0.814, 0.674, 0.65, 0.66, 0.31, -0.21, 0.32, -0.35);
  pillow(rug, -3.78, 0.719, 0.857, 0.64, 0.435, 0.262, -0.12, 0.38, -0.16);

  // Mattress and layered linens. Arc length bends over both long edges
  // and the foot, gathering at the two unsupported corners.
  round(walnut, -3.3, 0.263, -4.21, 2.48, 0.293, 2.77);
  round(linen, -3.3, 0.526, -4.21, 2.52, 0.273, 2.83);
  for (const x of [-3.87, -2.73]) {
    pillow(
      white,
      x,
      0.984,
      -5.275,
      1.25,
      0.791,
      0.38,
      0.032 * sin(x * 3),
      0.29,
    );
    pillow(
      linen,
      x,
      0.881,
      -4.957,
      1.137,
      0.571,
      0.37,
      0.05 * cos(x * 3),
      0.36,
    );
  }
  pillow(saddle, -3.3, 0.88, -4.679, 0.72, 0.45, 0.28, -0.075, 0.34);
  const bend = (t) => (t <= 0 ? t : 0.109 * Math.tanh(t / 0.109));
  const drop = (t) => (t <= 0 ? 0 : t - 0.076 * Math.tanh(t / 0.076));
  function drape(i, j, throwLayer = false) {
    const u = i * 2 - 1;
    const a = u * (throwLayer ? 1.79 : 1.67);
    const b = throwLayer
      ? -0.96 + j * 0.84 + 0.105 * u + 0.04 * sin(6 * u)
      : -1.922 + j * 2.423 + 0.044 * sin(7 * u + 0.5);
    const side = abs(a) - 1.185,
      foot = b + 0.045;
    const fall = Math.hypot(drop(side), drop(foot));
    const ripple =
      sin(14 * a + 3 * b + sin(7 * b)) +
      0.56 * sin(24 * b + 6 * a + sin(11 * a)) +
      0.43 * cos(29 * a - 11 * b) +
      0.23 * sin(48 * a + 17 * b);
    const crease =
      (0.008 + 0.005 * sin(4 * a + 3 * b)) * ripple +
      0.009 * sin(8 * a - 6 * b) +
      0.002 * sin(66 * a + 6 * sin(b * 7));
    const corner = Math.max(0, Math.min(side, foot));
    const flap =
      0.052 * Math.exp(-Math.pow((j - 0.105) * 23, 2)) -
      0.058 * Math.exp(-j * 34);
    return [
      -3.3 +
        Math.sign(a) *
          (1.185 +
            bend(side) +
            fall * 0.125 +
            corner * 0.37 +
            fall * 0.092 * sin(21 * b + 3 * a) +
            (throwLayer ? 0.034 * Math.max(0, Math.tanh(side * 10)) : 0)),
      0.796 -
        fall +
        crease +
        (throwLayer ? 0.036 + 0.006 * cos(31 * a + 6 * b) : flap),
      -2.805 +
        bend(foot) +
        corner * 0.37 +
        drop(foot) * (0.18 + 0.12 * sin(18 * a + 3 * b)),
    ];
  }
  linen.side = olive.side = T.DoubleSide;
  panel(linen, 112, 92, drape);
  panel(olive, 116, 40, (i, j) => drape(i, j, true));
  for (const j of [0, 1])
    pipe(
      olive,
      Array.from({ length: 101 }, (_, i) => drape(i / 100, j, true)),
      0.009,
      120,
    );
  for (let i = 0; i < 99; i++) {
    const [x, y, z] = drape(i / 98, 1, true);
    leg(
      rug,
      [x, y, z],
      [x + 0.011 * sin(i), y - 0.046 - 0.013 * cos(i), z + 0.052],
      0.004,
      0.002,
    );
  }
}
