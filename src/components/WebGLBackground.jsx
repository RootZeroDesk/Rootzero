import { useEffect, useRef } from "react";
import { getTheme } from "../lib/themes";

/* --------------------------------------------------------------------------
   Animated WebGL shader backdrop (three.js).
   A domain-warped fbm field in the Root Zero palette (ink / forest / lime /
   clay) that drifts over time and leans toward the pointer. Rendered on a
   single full-screen quad, paused when off-screen or when the tab is hidden,
   and reduced to a still frame for `prefers-reduced-motion`.

   three.js is loaded lazily (dynamic import) so the shader code never blocks
   the first paint; the CSS gradients underneath act as the fallback.
   -------------------------------------------------------------------------- */

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uRes;
  uniform float uOpacity;
  uniform float uSeed;
  uniform vec3 uInk;
  uniform vec3 uForest;
  uniform vec3 uLime;
  uniform vec3 uClay;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.03 + 11.7;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0);
    vec2 m = uMouse * 0.30;
    float t = uTime * 0.07 + uSeed;

    vec2 q = vec2(
      fbm(p * 1.45 + vec2(0.0, t)),
      fbm(p * 1.45 + vec2(5.2, 1.3 - t * 0.9))
    );
    vec2 r = vec2(
      fbm(p * 2.0 + 3.1 * q + vec2(1.7, 9.2) + 0.55 * t + m * 2.4),
      fbm(p * 2.0 + 3.1 * q + vec2(8.3, 2.8) - 0.42 * t - m * 2.4)
    );
    float f = fbm(p * 1.9 + 2.4 * r + m);

    // Deep green body
    vec3 col = mix(uInk, uForest, smoothstep(0.12, 0.86, f + 0.34 * q.x));

    // Lime aurora bands
    float limeBand = smoothstep(0.53, 0.94, q.y * 0.62 + r.x * 0.56 + 0.10 * sin(t * 4.0 + p.x * 2.0));
    col = mix(col, uLime, limeBand * 0.50);

    // Clay warm bands
    float clayBand = smoothstep(0.63, 0.99, r.y * 0.72 + (1.0 - q.x) * 0.36);
    col = mix(col, uClay, clayBand * 0.30);

    // Soft light following the pointer
    float glow = exp(-length(p - m * 0.85) * 2.3);
    col += (uLime * 0.75 + vec3(0.20)) * glow * 0.075;

    // Vignette + slow diagonal sheen
    col *= 1.0 - 0.46 * smoothstep(0.28, 1.08, length(p));
    float sheen = pow(max(0.0, 1.0 - abs(p.y - p.x * 0.35 + 0.22 + 0.08 * sin(t * 2.6))), 7.0);
    col += vec3(0.10, 0.13, 0.09) * sheen * 0.45;

    gl_FragColor = vec4(col, uOpacity);
  }
`;

const VARIANTS = {
  hero: { opacity: 0.94, intensity: 1.0, seed: 0.4 },
  page: { opacity: 0.9, intensity: 0.9, seed: 1.9 },
  cta: { opacity: 0.7, intensity: 0.8, seed: 3.7 },
};

function initScene(THREE, canvas, config) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
  } catch (error) {
    // No WebGL available — the CSS gradients remain as the backdrop.
    return undefined;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geometry = new THREE.PlaneGeometry(2, 2);
  const palette = getTheme(document.documentElement.dataset.theme).colors;
  const uniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uRes: { value: new THREE.Vector2(1, 1) },
    uOpacity: { value: config.opacity },
    uSeed: { value: config.seed },
    uInk: { value: new THREE.Color(palette[0]) },
    uForest: { value: new THREE.Color(palette[1]) },
    uLime: { value: new THREE.Color(palette[2]) },
    uClay: { value: new THREE.Color(palette[3]) },
  };
  const colorUniforms = [uniforms.uInk, uniforms.uForest, uniforms.uLime, uniforms.uClay];
  let targetColors = palette.map((hex) => new THREE.Color(hex));
  const onThemeChange = (event) => {
    targetColors = getTheme(event.detail).colors.map((hex) => new THREE.Color(hex));
    if (reduceMotion) {
      colorUniforms.forEach((uniform, index) => uniform.value.copy(targetColors[index]));
      renderer.render(scene, camera);
    }
  };
  window.addEventListener("rootzero:theme", onThemeChange);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const resize = () => {
    const parent = canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    uniforms.uRes.value.set(width, height);
  };

  const target = new THREE.Vector2(0, 0);
  const handlePointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    target.set(
      ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      -(((event.clientY - rect.top) / rect.height - 0.5) * 2)
    );
  };

  resize();
  renderer.render(scene, camera);

  const dispose = () => {
    window.removeEventListener("rootzero:theme", onThemeChange);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };

  if (reduceMotion) {
    return dispose;
  }

  let rafId = 0;
  let visible = true;
  let inView = true;
  let lastTime = performance.now();
  let elapsed = 0;
  let hasPointer = false;

  const tick = (now) => {
    rafId = window.requestAnimationFrame(tick);
    if (!visible || !inView) {
      lastTime = now;
      return;
    }
    const delta = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += delta;

    if (hasPointer) {
      uniforms.uMouse.value.x += (target.x * config.intensity - uniforms.uMouse.value.x) * Math.min(1, delta * 2.4);
      uniforms.uMouse.value.y += (target.y * config.intensity - uniforms.uMouse.value.y) * Math.min(1, delta * 2.4);
    }
    colorUniforms.forEach((uniform, index) => {
      uniform.value.lerp(targetColors[index], Math.min(1, delta * 3.2));
    });
    uniforms.uTime.value = elapsed;
    renderer.render(scene, camera);
  };

  const start = () => {
    if (rafId) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
  };
  const stop = () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  };

  const handleVisibility = () => {
    visible = document.visibilityState !== "hidden";
    if (visible) start();
    else stop();
  };

  const handlePointerMove = (event) => {
    hasPointer = true;
    handlePointer(event);
  };

  const resizeObserver = new ResizeObserver(() => resize());
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      inView = entries[0] ? entries[0].isIntersecting : true;
    },
    { rootMargin: "120px 0px" }
  );
  intersectionObserver.observe(canvas);

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.addEventListener("visibilitychange", handleVisibility);
  start();

  return () => {
    stop();
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    window.removeEventListener("pointermove", handlePointerMove);
    document.removeEventListener("visibilitychange", handleVisibility);
    dispose();
  };
}

export default function WebGLBackground({ variant = "hero" }) {
  const canvasRef = useRef(null);
  const config = VARIANTS[variant] || VARIANTS.hero;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let cancelled = false;
    let cleanup;

    import("three")
      .then((THREE) => {
        if (cancelled) return;
        cleanup = initScene(THREE, canvas, config);
      })
      .catch(() => {
        // Chunk failed to load or WebGL is unavailable — keep the CSS backdrop.
      });

    return () => {
      cancelled = true;
      if (cleanup) cleanup();
    };
  }, [variant, config]);

  return (
    <canvas
      ref={canvasRef}
      className={`webgl-layer webgl-layer--${variant}`}
      aria-hidden="true"
      style={{ "--webgl-opacity": config.opacity }}
    />
  );
}
