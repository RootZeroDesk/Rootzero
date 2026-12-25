const $ = (id) => document.getElementById(id);
const media = matchMedia("(prefers-reduced-motion: reduce)");
let paused = media.matches,
  lenis;
function motion(value) {
  paused = value;
  document.body.classList.toggle("paused", paused);
  $("motion").textContent = paused ? "▷ Play motion" : "Ⅱ Pause motion";
  lenis?.destroy();
  lenis = null;
  if (!paused && window.Lenis)
    lenis = new Lenis({ autoRaf: true, anchors: { offset: -20 }, lerp: 0.13 });
  window.dispatchEvent(new Event("motionchange"));
}
$("motion").onclick = () => motion(!paused);
media.addEventListener("change", () => motion(media.matches));
motion(paused);
// All traces use ms and volts. The RC example is the steady state solution.
const tau = 2 * Math.PI;
const rc = tau * 1000 * 1e-6;
const projects = [
  {
    name: "Half wave rectifier",
    category: "Power electronics",
    sub: "AC to pulsating DC",
    accent: "#bb401c",
    tint: "#fcf1e8",
    description:
      "I wanted to see how much of a 50 Hz sine wave reaches a 1 kΩ load through one silicon diode. The input trace goes below zero. The load voltage stays at zero for that entire half cycle.",
    setting: "Input peak",
    options: [4, 7, 10],
    value: 10,
    unit: "V",
    measure: (v) => `Peak current: ${(v - 0.7).toFixed(1)} mA`,
    result: (v) =>
      `At ${v} V peak, the load sees ${(v - 0.7).toFixed(1)} V peak. The same 0.7 V diode drop costs a larger share of the signal at lower input voltages.`,
    method:
      "Vin = Vpeak × sin(2π × 50 × t), where t is in seconds. Vout = max(0, Vin − 0.7 V). I divided the output by 1,000 Ω to get load current. This model uses a fixed diode drop and no smoothing capacitor.",
    end: 40,
    limit: 12,
    step: 5,
    read(t) {
      const v = this.value * Math.sin((tau * t) / 20);
      return [v, Math.max(0, v - 0.7)];
    },
    wire: "M60 67V36H144 M176 36H280V54 M280 118V140H60V107",
    parts: `<path d="M144 22l32 14-32 14Z" fill="currentColor"/><path d="M176 20v32M280 54v6l-8 5 16 9-16 9 16 9-16 9 8 6v11"/>`,
    labels: [
      [160, 13, "D₁"],
      [310, 90, "1 kΩ"],
      [31, 92, "AC"],
    ],
    out: 240,
  },
  {
    name: "RC low pass filter",
    category: "Signal processing",
    sub: "Amplitude and phase shift",
    accent: "#176b63",
    tint: "#e9f4ed",
    description:
      "I connected a 1 kΩ resistor in series with a 1 µF capacitor and measured the voltage across the capacitor in the model. I kept the input at 5 V peak and varied the frequency.",
    setting: "Signal frequency",
    options: [50, 100, 300],
    value: 100,
    unit: "Hz",
    measure: (v) => `Output peak: ${(5 / Math.hypot(1, rc * v)).toFixed(2)} V`,
    result: (v) =>
      `At ${v} Hz, the output lags the input by ${((Math.atan(rc * v) * 360) / tau).toFixed(1)}°. The cutoff is 159 Hz. The output retains ${(100 / Math.hypot(1, rc * v)).toFixed(1)}% of the input amplitude.`,
    method:
      "The time constant is R × C = 1 ms. I used fc = 1 / (2πRC) for the cutoff. For a steady sine wave, the amplitude ratio is 1 / √(1 + (f / fc)²) and the phase is −atan(f / fc). The plot shows two full cycles at each frequency.",
    get end() {
      return 2000 / this.value;
    },
    limit: 6,
    step: 2.5,
    read(t) {
      const phase = (tau * t * this.value) / 1000;
      return [
        5 * Math.sin(phase),
        (5 * Math.sin(phase - Math.atan(rc * this.value))) /
          Math.hypot(1, rc * this.value),
      ];
    },
    wire: "M60 67V36H112 M184 36H259V81 M259 93V140H60V107",
    parts: `<path d="M112 36h6l5-8 10 16 10-16 10 16 10-16 10 16 5-8h6M238 81h42M238 93h42"/>`,
    labels: [
      [148, 17, "1 kΩ"],
      [305, 91, "1 µF"],
      [31, 92, "AC"],
    ],
    out: 259,
  },
  {
    name: "Inverting amplifier",
    category: "Analog circuits",
    sub: "Gain and signal inversion",
    accent: "#4d59a5",
    tint: "#eef0fb",
    description:
      "I used an ideal op amp to invert a 1 kHz sine wave. The input resistor stays at 10 kΩ. Changing the feedback resistor controls how much the signal is amplified.",
    setting: "Feedback resistor",
    options: [10, 20, 30],
    value: 20,
    unit: "kΩ",
    measure: (v) => `Voltage gain: −${v / 10} V/V`,
    result: (v) =>
      `When the input reaches +2 V, the output reaches −${v / 5} V. The peaks line up with the opposite troughs because the amplifier reverses the signal.`,
    method:
      "With the noninverting input grounded, the inverting input is at virtual ground. The same current flows through both resistors. Vout = −Vin × Rf / Rin. I assumed an ideal amplifier with ±12 V supplies and ignored bandwidth limits.",
    end: 2,
    limit: 7,
    step: 3,
    read(t) {
      const v = 2 * Math.sin(tau * t);
      return [v, (-v * this.value) / 10];
    },
    wire: "M23 78H49 M107 78H160 M130 78V27H172 M230 27H270V94H228 M270 94H315 M160 110H130V139",
    parts: `<path d="M49 78l5-7 10 14 10-14 10 14 10-14 9 14 4-7M172 27l5-7 10 14 10-14 10 14 10-14 9 14 4-7M160 57v74l68-37Z M118 139h24m-20 6h16m-12 6h8"/><circle cx="130" cy="78" r="3" fill="currentColor"/><circle cx="270" cy="94" r="3" fill="currentColor"/>`,
    labels: [
      [78, 58, "10 kΩ"],
      [201, 12, "20 kΩ"],
      [173, 82, "−"],
      [173, 115, "+"],
      [25, 65, "Vin"],
    ],
    out: 315,
  },
];
function drawing(p, i) {
  const y = i === 2 ? 94 : 36;
  return `<svg viewBox="0 0 340 168" aria-hidden="true" style="color:${p.accent}">
  <g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
    <path d="${p.wire}" stroke="#35444a"/><path class="flow" stroke-width="3.8" d="${p.wire}"/>
    ${i < 2 ? '<circle cx="60" cy="87" r="20"/><path d="M47 87q6-16 13 0t13 0M160 140v8m-11 0h22m-18 5h14m-10 5h6"/>' : ""}
    ${p.parts}<circle cx="${p.out}" cy="${y}" r="4" fill="currentColor"/>
  </g><g font-family="Geist,monospace" font-size="12" text-anchor="middle" fill="currentColor">
    ${[...p.labels, [p.out, y - 13, "Vout"]].map(([x, y, text]) => `<text x="${x}" y="${y}">${text}</text>`).join("")}
  </g></svg>`;
}
$("cards").innerHTML = projects
  .map(
    (
      p,
      i,
    ) => `<button class="card" style="--accent:${p.accent};--tint:${p.tint}" aria-controls="study">
 <div class="diagram"><div class="meta"><span>0${i + 1} / ${p.category}</span><span>◉</span></div>${drawing(p, i)}</div>
 <div class="card-body"><div><span class="name">${p.name}</span><span class="sub">${p.sub}</span></div><span class="arrow">↘</span></div></button>`,
  )
  .join("");
const cards = [...document.querySelectorAll(".card")];
const colors = ["#1c61b3", "#c54315"];
let active = 0;
const probe = $("probe");
const fixed = (v) => (Math.abs(v) < 0.005 ? "0.00" : v.toFixed(2));
const time = (v) => Number(v.toFixed(3));
function choose(i, scroll) {
  active = i;
  const p = projects[i];
  cards.forEach((c, j) => c.setAttribute("aria-pressed", j === i));
  $("number").textContent = `Project 0${i + 1} / ${p.category}`;
  $("title").textContent = p.name;
  $("summary").textContent = p.description;
  $("setting").textContent = p.setting;
  $("method").textContent = p.method;
  document.querySelector("#study details").open = false;
  $("choices").innerHTML = p.options
    .map(
      (v) => `<button aria-pressed="${p.value === v}">${v} ${p.unit}</button>`,
    )
    .join("");
  [...$("choices").children].forEach(
    (btn, j) =>
      (btn.onclick = () => {
        p.value = p.options[j];
        [...$("choices").children].forEach((b, k) =>
          b.setAttribute("aria-pressed", k === j),
        );
        if (i === 2) {
          p.labels[1][2] = `${p.value} kΩ`;
          cards[i].querySelector("svg").outerHTML = drawing(p, i);
        }
        update(p);
      }),
  );
  probe.value = 75;
  update(p);
  if (scroll) {
    $("study").focus({ preventScroll: true });
    if (lenis) lenis.scrollTo($("study"), { offset: -22 });
    else $("study").scrollIntoView({ behavior: "instant" });
  }
}
function update(p) {
  $("finding").textContent = p.result(p.value);
  $("measure").textContent = p.measure(p.value);
  const times = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (p.end * k) / 16);
  $("table").innerHTML =
    `<thead><tr><th>Time (ms)</th><th style="color:${colors[0]}">In (V)</th><th style="color:${colors[1]}">Out (V)</th></tr></thead><tbody>${times
      .map(
        (t) =>
          `<tr><td>${time(t)}</td>${p
            .read(t)
            .map((v) => `<td>${fixed(v)}</td>`)
            .join("")}</tr>`,
      )
      .join("")}</tbody>`;
  draw();
}
cards.forEach((c, i) => (c.onclick = () => choose(i, true)));
function draw() {
  const tip = $("tooltip");
  tip.hidden = true;
  const p = projects[active],
    w = Math.max(270, $("plot").clientWidth),
    h = Math.min(284, Math.max(204, w * 0.44));
  const x = (t) => 36 + ((w - 54) * t) / p.end,
    y = (v) => h / 2 - (v * (h - 36)) / (2 * p.limit);
  const grid = [];
  for (let k = 0; k <= 8; k++) {
    const t = (k * p.end) / 8;
    grid.push(`<path d="M${x(t)} 12V${h - 12}"/>`);
    if (k % 2 === 0)
      grid.push(
        `<text x="${x(t)}" y="${h + 7}" text-anchor="middle">${time(t)}</text>`,
      );
  }
  for (let k = -2; k <= 2; k++) {
    const v = k * p.step;
    grid.push(
      `<path d="M36 ${y(v)}H${w - 18}" stroke="${k ? "#e1e6e8" : "#89969b"}"/><text x="28" y="${y(v) + 4}" text-anchor="end">${v}</text>`,
    );
  }
  $("plot").innerHTML =
    `<svg viewBox="0 0 ${w} ${h + 30}" role="img" aria-label="Input and output voltage in volts over time in milliseconds">
  <style> #plot text{stroke:none;fill:#50606a;font:11px Geist,monospace}</style>
  <g stroke="#e1e6e8">${grid.join("")}<text x="12" y="12">V</text><text x="${w / 2}" y="${h + 26}" text-anchor="middle">Time (ms)</text></g>
  ${colors
    .map(
      (color, j) =>
        `<path class="trace" pathLength="1" d="${Array.from(
          { length: 601 },
          (_, k) => {
            const t = (k * p.end) / 600;
            return `${k ? "L" : "M"}${x(t).toFixed(2)},${y(p.read(t)[j]).toFixed(2)}`;
          },
        ).join(
          "",
        )}" fill="none" stroke="${color}" stroke-width="${j ? 2.4 : 2}"/>`,
    )
    .join("")}
  ${paused ? "" : `<path class="sweep" d="M0 12V${h - 12}" stroke="#258979" stroke-width="2" opacity=".36"><animateTransform attributeName="transform" type="translate" from="36 0" to="${w - 18} 0" dur="5s" repeatCount="indefinite"/></path>`}
  <g id="markers"></g></svg>`;
  for (const path of $("plot").querySelectorAll(".trace")) {
    const pulse = path.cloneNode();
    pulse.setAttribute("class", "pulse");
    path.after(pulse);
  }
  probe.style.marginLeft = `${(36 / w) * 100}%`;
  probe.style.width = `${((w - 54) / w) * 100}%`;
  function read() {
    const t = (probe.value / 600) * p.end,
      vs = p.read(t);
    tip.innerHTML = `${time(t)} ms<br><b>In  ${fixed(vs[0])} V</b><br><strong>Out ${fixed(vs[1])} V</strong>`;
    tip.style.left = `${x(t) + (x(t) > w / 2 ? -134 : 12)}px`;
    tip.style.top = `${Math.max(0, Math.min(h - 78, y(vs[1]) - 40))}px`;
    $("legend").innerHTML =
      `<span>${time(t)} ms</span><b style="color:${colors[0]}">● In ${fixed(vs[0])} V</b><b style="color:${colors[1]}">● Out ${fixed(vs[1])} V</b>`;
    probe.setAttribute(
      "aria-valuetext",
      `${time(t)} milliseconds, input ${fixed(vs[0])} volts, output ${fixed(vs[1])} volts`,
    );
    $("markers").innerHTML =
      `<path d="M${x(t)} 12V${h - 12}" stroke="#263840" stroke-dasharray="3 4"/>${vs.map((v, j) => `<circle cx="${x(t)}" cy="${y(v)}" r="${j ? 4 : 6}" fill="${colors[j]}" stroke="white" stroke-width="1.3"/>`).join("")}`;
  }
  $("plot").onpointermove = $("plot").onpointerdown = (e) => {
    const rect = $("plot").getBoundingClientRect();
    tip.hidden = false;
    probe.value =
      ((((e.clientX - rect.left) * w) / rect.width - 36) / (w - 54)) * 600;
    read();
  };
  $("plot").onpointerleave = $("plot").onpointercancel = () =>
    (tip.hidden = true);
  probe.oninput = () => {
    tip.hidden = true;
    read();
  };
  read();
}
$("csv").onclick = () => {
  const p = projects[active];
  const rows = Array.from({ length: 601 }, (_, k) => {
    const t = (k * p.end) / 600;
    return [t.toFixed(6), ...p.read(t).map((v) => v.toFixed(6))].join(",");
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([["Time (ms),Input (V),Output (V)", ...rows].join("\r\n")], {
      type: "text/csv",
    }),
  );
  link.download = p.name.replaceAll(" ", "-") + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
choose(0, false);
window.addEventListener("motionchange", draw);
window.addEventListener("resize", draw);
