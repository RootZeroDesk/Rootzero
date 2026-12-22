// Particle coordinates are in CSS pixels relative to the viewport centre.
// Leave the base canvas available for stars and the software renderer.
function createParticleLayer(base) {
  const layer = document.createElement("canvas");
  const gl = layer.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
  });
  if (!gl) return null;

  const program = gl.createProgram();
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  compile(
    gl.VERTEX_SHADER,
    `
    precision highp float;
    attribute vec2 origin, destination;
    attribute vec4 seed;
    uniform vec3 accent, previous, ripple;
    uniform vec2 viewport, cursor, centres, power;
    uniform float time, blend, wind, depth, opacity, ratio, registration, rowCount, spacing, lift, scan;
    varying vec4 light;
    varying float blur;
    void main() {
      float f = smoothstep(0.,1., blend*1.6 - seed.x*.6);
      float fold = 0.;
      if (scan > 0.) {
        float column = clamp(.5+destination.x/viewport.x,0.,1.);
        float delay = column*.46 + seed.w*.08;
        f = smoothstep(.28,.67,blend);
        fold = smoothstep(.0,.32,blend)*(1.-smoothstep(.25+delay,.46+delay,blend));
      }
      vec2 p = mix(origin,destination,f);
      if (scan > 0.) {
        vec2 stripe = vec2(destination.x, (seed.z-.5)*3.);
        stripe.y += sin(stripe.x*.018+time*2.)*6.;
        p = mix(p,stripe,fold);
      }
      float line = floor(p.y/spacing + rowCount*.5);
      float order = (line + p.x/viewport.x + .5 + .04*(seed.z-.5))/rowCount;
      float loose = (1.-smoothstep(order-.085,order+.015,registration))*step(.13,seed.y)*(1.-step(.999,registration));
      p.y += mix(mix(centres.x,centres.y,f),-.04*viewport.y,lift);
      // A passing front releases the leftmost grains first. Neighbouring
      // grains share a current but travel different distances through it.
      float sweep = .5 + .58*p.x/viewport.x + .32*(seed.w-.5);
      float gust = smoothstep(0.,1.,wind*1.85 - .85*sweep);
      float s = max(gust,loose);
      float clock = time*.24 + seed.y*.85;
      vec2 q = p/min(viewport.x,viewport.y)*5.;
      vec2 current = vec2(cos(q.y+clock)+.43*sin(2.7*q.x-clock),
                          sin(q.x+clock)+.51*cos(q.x+2.4*q.y+clock));
      float reach = .24 + .76*seed.x;
      vec2 band = vec2(.36,-.06)+current*.41;
      vec2 drift = band*reach + (seed.zw-.5)*.34;
      p += min(viewport.x,viewport.y)*s*mix(drift,(seed.zw-.5)*1.7,loose);
      float z = depth + s*(seed.y-.65)*.74 + .009*(seed.z-.5);
      float scale = 1./max(.13,1.-z);
      vec2 camera = vec2(10.*sin(time*.24),7.*cos(time*.17));
      if(cursor.x > -400.) camera += cursor*.06;
      p = camera + (p-camera)*scale;
      p += .65*vec2(sin(time*.8+seed.w*19.),cos(time*.63+seed.y*29.));
      vec2 away = p-cursor;
      float distanceToPointer = length(away);
      p += away/max(1.,distanceToPointer)*21.*(1.-smoothstep(0.,130.,distanceToPointer));
      float sharp = (.85+1.55*seed.z*seed.z*seed.z)*clamp(scale,.5,2.5);
      float lens = min(25., abs(z)*min(30.,min(viewport.y*.031,viewport.x*.042))+s*3.5);
      blur = smoothstep(0.,5.,lens);
      float diameter = sharp+lens;
      float intensity = mix(power.x,power.y,f)*opacity*(.79+.21*sin(seed.x*43.+time));
      intensity *= mix(1.,.09,loose) * pow(sharp/diameter,1.68);
      // As the circle of confusion grows, thin the samples gradually so
      // neighbouring discs remain visible instead of clipping to white.
      float travel = smoothstep(.0,.17,abs(depth));
      float keep = mix(1.,clamp(.125*mix(power.x,power.y,f),.035,.105),travel);
      float coverage = 1.-smoothstep(keep*.82,keep,seed.x);
      float gain = mix(3.6,6.5, smoothstep(.12,.46,depth));
      intensity *= coverage * mix(1.,gain,travel*travel*travel);
      vec2 ray = p-ripple.xy;
      float d = length(ray)-ripple.z;
      float front = 1.-smoothstep(0.,95.,abs(d));
      vec3 hue = mix(accent,previous,smoothstep(-65.,65.,d));
      p += ray/max(1.,length(ray))*front*(4.+seed.w*13.);
      vec3 tint = mix(vec3(.98),hue,.20+.8*smoothstep(.34,1.,seed.y));
      tint = mix(tint,hue,max(max(fold,.55*blur),front));
      intensity *= 1.+front*1.6;
      intensity *= 1.-.94*fold;
      light = vec4(tint, intensity);
      gl_PointSize = diameter*ratio*(1.+.55*blur);
      gl_Position = vec4(p/viewport*vec2(2.,-2.),0.,1.);
      if (intensity<.0018) gl_Position.xy=vec2(3.);
    }`,
  );
  compile(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    varying vec4 light;
    varying float blur;
    void main() {
      float r = length(gl_PointCoord-.5);
      float core = 1.-smoothstep(.05,.5,r);
      float lens = (1.-smoothstep(.26,.34,r))*(.46+.54*smoothstep(.17,.29,r))+.16*exp(-r*r*12.);
      float a = light.a*mix(core,lens,blur);
      vec3 edge = vec3(-1.,0.,1.)*(gl_PointCoord.x-.5)*blur*.85;
      gl_FragColor = vec4((light.rgb+edge)*a,a);
    }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen";
  base.after(layer);
  const uniforms = {};
  for (
    let i = 0;
    i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    i++
  ) {
    const { name } = gl.getActiveUniform(program, i);
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  const locations = ["origin", "destination", "seed"].map((n) =>
    gl.getAttribLocation(program, n),
  );
  const buffers = new Map();
  function bind(slot, data) {
    let buffer = buffers.get(data);
    if (!buffer) {
      buffer = gl.createBuffer();
      buffers.set(data, buffer);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    } else gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(locations[slot]);
    gl.vertexAttribPointer(
      locations[slot],
      slot === 2 ? 4 : 2,
      gl.FLOAT,
      false,
      0,
      0,
    );
  }
  return {
    reset(w, h, count) {
      for (const buffer of buffers.values()) gl.deleteBuffer(buffer);
      buffers.clear();
      layer.width = base.width;
      layer.height = base.height;
      gl.viewport(0, 0, layer.width, layer.height);
      gl.uniform2f(uniforms.viewport, w, h);
      gl.uniform1f(uniforms.ratio, layer.width / w);
      bind(
        2,
        Float32Array.from({ length: count * 4 }, () => Math.random()),
      );
    },
    clear(t, x, y, theme, wave) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3fv(uniforms.accent, theme.rgb);
      gl.uniform3fv(uniforms.previous, (wave?.previous || theme).rgb);
      gl.uniform3f(
        uniforms.ripple,
        (wave?.x || 0) - innerWidth / 2,
        (wave?.y || 0) - innerHeight / 2,
        wave?.radius ?? -200,
      );
      gl.uniform1f(uniforms.time, t);
      gl.uniform2f(uniforms.cursor, x, y);
    },
    draw(a, b, params) {
      bind(0, a.coords);
      bind(1, b.coords);
      gl.uniform2f(
        uniforms.centres,
        a.cy - innerHeight / 2,
        b.cy - innerHeight / 2,
      );
      gl.uniform2f(uniforms.power, a.strength, b.strength);
      for (const [name, value] of Object.entries(params))
        gl.uniform1f(uniforms[name], value);
      gl.drawArrays(gl.POINTS, 0, a.coords.length / 2);
    },
  };
}
