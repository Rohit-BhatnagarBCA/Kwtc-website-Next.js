'use client';

// ============================================================
// GridDistortion.js
// Image ko WebGL2 se dikhata hai. Mouse hilane par image kheenchti hai,
// click par lehar nikalti hai, aur mouse ruke to bhi halka hilti hai.
//
// Kaam kaise karta hai (short me):
//   1) Image ke upar ek chhota grid hota hai (jaise 15 columns).
//   2) Har cell me "kitna khiskana hai" (x, y) save hota hai (state.sim).
//   3) Mouse paas aaye to us area ke cells me push add hota hai (brush).
//   4) Har frame me push dheere kam hota hai (relaxation).
//   5) Shader (GPU) us grid ko padh ke image ke pixels khiskata hai.
//
// Props (sirf imageSrc zaroori hai, baaki optional):
//   imageSrc    image ka path
//   grid        grid columns (zyada = smooth, lekin bhaari)
//   radius      mouse ka asar kitni door tak (0 se 1)
//   strength    distortion kitna tez
//   relaxation  kitni der me shant ho (0.9 jaldi, 0.97 der se)
//   mode        'drag' | 'push' | 'swirl'
//   softness    0 = blocky, 1 = smooth
//   chroma      RGB split (0 = band)
//   idle        mouse ruke tab bhi halka hilna (0 = band)
//   clickRipple click par lehar
//   intro       image load hone par intro animation
// ============================================================

import { useEffect, useRef } from 'react';

import './GridDistortion.css';

// ---------- Vertex shader: ek bada triangle jo poori screen cover kare ----------
const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

// ---------- Fragment shader: har pixel ka rang yahan tay hota hai ----------
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uImage;   // asli image
uniform sampler2D uField;   // distortion grid (push values)
uniform vec2 uGrid;         // grid ke columns aur rows
uniform vec2 uCover;        // image ko screen par "cover" karne ka scale
uniform float uSoftness;
uniform float uChroma;
uniform float uReveal;      // intro fade (0 se 1)
in vec2 vUv;
out vec4 outColor;

// Ek grid cell ka push value padho (grid ke bahar na jaye isliye clamp)
vec2 fieldAt(ivec2 cell) {
  return texelFetch(uField, clamp(cell, ivec2(0), ivec2(uGrid) - 1), 0).rg;
}

// Image se rang lo (cover scale ke saath)
vec3 sampleImage(vec2 uv) {
  return texture(uImage, (uv - 0.5) * uCover + 0.5).rgb;
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 g = uv * uGrid;

  // Blocky version: seedha cell ka value
  vec2 blocky = fieldAt(ivec2(floor(g)));

  // Soft version: 4 paas ke cells ka smooth mix
  vec2 p = g - 0.5;
  ivec2 base = ivec2(floor(p));
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 soft = mix(
    mix(fieldAt(base), fieldAt(base + ivec2(1, 0)), f.x),
    mix(fieldAt(base + ivec2(0, 1)), fieldAt(base + ivec2(1, 1)), f.x),
    f.y
  );

  // softness ke hisaab se blocky aur soft ka mix
  vec2 shift = mix(blocky, soft, uSoftness);

  // Chroma: red, green, blue ko alag-alag khiskao (glitch look)
  float spread = uChroma * 0.35;
  vec3 color = vec3(
    sampleImage(uv - shift * (1.0 + spread)).r,
    sampleImage(uv - shift).g,
    sampleImage(uv - shift * (1.0 - spread)).b
  );
  outColor = vec4(color * uReveal, uReveal);
}`;

const MODES = ['drag', 'push', 'swirl'];
const GAIN = 18; // mouse ki speed ko push me badalne ka multiplier
const RIPPLE_LIFE = 1.6; // click ki lehar kitne second chalti hai

// Value ko min aur max ke beech rakhta hai
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Pseudo-random number (-1 se 1), same input par same output.
// Intro ke "scramble" effect me kaam aata hai.
const hash = (x, y, z) => {
  let h = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(z, 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
};

// Shader compile karne ka helper
const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const GridDistortion = ({
  imageSrc,
  grid = 15,
  radius = 0.18,
  strength = 0.15,
  relaxation = 0.96,
  mode = 'drag',
  softness = 0,
  chroma = 0,
  idle = 0.3,
  clickRipple = true,
  intro = true,
  className = '',
  style
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const controlRef = useRef(null);

  // Props ko safe range me rakho
  const settings = {
    grid: clamp(Math.round(grid), 2, 120),
    radius: clamp(radius, 0.01, 1),
    strength: Math.max(0, strength),
    relaxation: clamp(relaxation, 0, 0.995),
    mode: MODES.includes(mode) ? mode : 'drag',
    softness: clamp(softness, 0, 1),
    chroma: clamp(chroma, 0, 2),
    idle: clamp(idle, 0, 1),
    clickRipple,
    intro
  };
  // ref me rakhte hain taaki animation loop hamesha latest settings padhe
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // ---------- Main setup (sirf ek baar chalta hai) ----------
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!root || !canvas || !gl) return undefined;

    // Shader program banao
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return undefined;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);

    // Poori screen cover karne wala triangle
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    // Shader ke variables (uniforms) ke locations
    const uniforms = {};
    for (const name of ['uImage', 'uField', 'uGrid', 'uCover', 'uSoftness', 'uChroma', 'uReveal']) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    gl.uniform1i(uniforms.uImage, 0); // image texture slot 0 me
    gl.uniform1i(uniforms.uField, 1); // grid texture slot 1 me

    // Image texture (abhi 1 pixel ka khaali, image aane par bharega)
    const imageTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, imageTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    // Grid (field) texture: har cell ka push value yahan jaata hai
    const fieldTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    // Agar user ne system me "reduce motion" on kiya hai to animations kam
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    // Mouse ki position (px, py = pichli position)
    const pointer = { x: 0, y: 0, px: 0, py: 0, inside: false };

    // Saara changing data ek jagah
    const state = {
      width: 1,
      height: 1,
      cols: 0,
      rows: 0,
      sim: new Float32Array(0), // asli push values
      out: new Float32Array(0), // sim + ripples (GPU ko jaata hai)
      ripples: [],
      time: 0,
      reveal: 0,
      loaded: false,
      imageAspect: 1,
      request: 0,
      lastMove: -10,
      phantom: 1
    };
    let raf = 0;
    let last = 0;
    let visible = true;
    let alive = true;

    // Grid ka size tay karo (screen ke ratio ke hisaab se rows)
    const layout = () => {
      const cols = settingsRef.current.grid;
      const rows = Math.max(1, Math.round((cols * state.height) / state.width));
      if (cols === state.cols && rows === state.rows) return;
      state.cols = cols;
      state.rows = rows;
      state.sim = new Float32Array(cols * rows * 2);
      state.out = new Float32Array(cols * rows * 2);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, cols, rows, 0, gl.RG, gl.FLOAT, state.out);
    };

    // Intro: shuru me har cell ko random khiska do, phir wo shant hoga
    const scramble = () => {
      const { sim, cols, rows, width, height } = state;
      const reach = Math.min(width, height) * 0.12;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = (row * cols + col) * 2;
          sim[i] = (hash(col + 1, row + 1, 11) * reach) / width;
          sim[i + 1] = (hash(col + 1, row + 1, 23) * reach) / height;
        }
      }
    };

    // Brush: (x, y) ke paas ke cells me push add karta hai
    const brush = (s, x, y, dx, dy, weight) => {
      const { sim, cols, rows, width, height } = state;
      const reach = Math.max(1, s.radius * width);
      const cellWidth = width / cols;
      const cellHeight = height / rows;
      const speed = Math.hypot(dx, dy);
      const limit = (0.25 + s.strength) * 0.4 * width; // push ki max limit
      const fromCol = Math.max(0, Math.floor((x - reach) / cellWidth));
      const toCol = Math.min(cols - 1, Math.floor((x + reach) / cellWidth));
      const fromRow = Math.max(0, Math.floor((y - reach) / cellHeight));
      const toRow = Math.min(rows - 1, Math.floor((y + reach) / cellHeight));
      for (let row = fromRow; row <= toRow; row++) {
        for (let col = fromCol; col <= toCol; col++) {
          const ox = (col + 0.5) * cellWidth - x;
          const oy = (row + 0.5) * cellHeight - y;
          const distance = Math.hypot(ox, oy);
          if (distance >= reach) continue;
          const t = 1 - (distance / reach) ** 2; // paas = zyada asar
          const k = s.strength * GAIN * weight * t * t;
          let vx = dx;
          let vy = dy;
          if (s.mode !== 'drag') {
            // push = bahar dhakelo, swirl = ghumao
            const nx = distance > 0 ? ox / distance : 0;
            const ny = distance > 0 ? oy / distance : 0;
            vx = s.mode === 'push' ? nx * speed : -ny * speed;
            vy = s.mode === 'push' ? ny * speed : nx * speed;
          }
          const i = (row * cols + col) * 2;
          const px = sim[i] * width + vx * k;
          const py = sim[i + 1] * height + vy * k;
          const length = Math.hypot(px, py);
          // tanh se push ko limit ke andar smoothly rokte hain
          const scale = length > 0 ? (limit * Math.tanh(length / limit)) / length : 0;
          sim[i] = (px * scale) / width;
          sim[i + 1] = (py * scale) / height;
        }
      }
    };

    // Idle ke liye nakli mouse jo screen par ghumta rehta hai
    const wander = t => [
      state.width * (0.5 + 0.34 * Math.sin(t * 0.43) + 0.08 * Math.sin(t * 1.21 + 1.7)),
      state.height * (0.5 + 0.3 * Math.sin(t * 0.61 + 0.9) + 0.08 * Math.cos(t * 1.03 + 0.4))
    ];

    // Ek frame ki simulation: shant karo, mouse ka push jodo, idle jodo
    const simulate = (s, dt) => {
      const { sim } = state;
      const decay = Math.pow(s.relaxation, dt * 60);
      let peak = 0;
      for (let i = 0; i < sim.length; i++) {
        sim[i] *= decay;
        if (Math.abs(sim[i]) < 1e-5) sim[i] = 0;
        else peak = Math.max(peak, Math.abs(sim[i]));
      }
      if (s.strength <= 0) return peak;

      // Asli mouse ka push
      const dx = pointer.x - pointer.px;
      const dy = pointer.y - pointer.py;
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      if (pointer.inside && (dx || dy)) {
        state.lastMove = state.time;
        brush(s, pointer.x, pointer.y, dx, dy, 1);
        peak = Math.max(peak, 1e-3);
      }

      // Mouse 2.5 second ruka to nakli mouse se halka hilna
      const drift = reduce ? 0 : s.idle;
      const resting = state.time - state.lastMove > 2.5;
      state.phantom = clamp(state.phantom + (resting ? dt : -dt * 3), 0, 1);
      if (drift > 0 && state.phantom > 0) {
        const [x, y] = wander(state.time);
        const [px, py] = wander(state.time - dt);
        brush(s, x, y, x - px, y - py, drift * 0.6 * state.phantom * state.phantom);
      }
      return peak;
    };

    // sim ki copy banao aur usme click ki lehar (ripple) jodo
    const compose = s => {
      const { sim, out, cols, rows, width, height, time } = state;
      out.set(sim);
      if (state.ripples.length) {
        const cellWidth = width / cols;
        const cellHeight = height / rows;
        const span = Math.hypot(width, height);
        const band = Math.max(cellWidth, cellHeight) * 1.2 + span * 0.03;
        const amount = width * (0.03 + s.strength * 0.3);
        // Purani lehar hata do
        state.ripples = state.ripples.filter(ripple => time - ripple.start < RIPPLE_LIFE);
        for (const ripple of state.ripples) {
          const age = (time - ripple.start) / RIPPLE_LIFE;
          const front = age * span * 0.75; // lehar ka kinara kahan hai
          const fade = (1 - age) ** 2;
          for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
              const ox = (col + 0.5) * cellWidth - ripple.x;
              const oy = (row + 0.5) * cellHeight - ripple.y;
              const distance = Math.hypot(ox, oy);
              const wave = Math.exp(-(((distance - front) / band) ** 2)) * fade;
              if (wave < 0.002 || distance === 0) continue;
              const i = (row * cols + col) * 2;
              out[i] += (ox / distance) * ((wave * amount) / width);
              out[i + 1] += (oy / distance) * ((wave * amount) / height);
            }
          }
        }
      }
    };

    // GPU par draw karo
    const render = () => {
      const { width, height } = state;
      const aspect = width / height;
      // Image ko bina kheenche poori screen par failao (CSS "cover" jaisa)
      const cover = aspect > state.imageAspect ? [1, state.imageAspect / aspect] : [aspect / state.imageAspect, 1];
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, state.cols, state.rows, gl.RG, gl.FLOAT, state.out);
      const s = settingsRef.current;
      gl.uniform2f(uniforms.uGrid, state.cols, state.rows);
      gl.uniform2f(uniforms.uCover, cover[0], cover[1]);
      gl.uniform1f(uniforms.uSoftness, s.softness);
      gl.uniform1f(uniforms.uChroma, s.chroma);
      gl.uniform1f(uniforms.uReveal, state.reveal);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // Animation loop ka ek frame
    const frame = now => {
      raf = 0;
      if (!alive || !visible) return;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      state.time += dt;
      layout();
      if (state.loaded) state.reveal = reduce ? 1 : Math.min(1, state.reveal + dt / 0.6);
      const peak = simulate(s, dt);
      compose(s);
      render();
      // Kuch chal raha ho tabhi agla frame lo (battery bachane ke liye)
      const busy = peak > 0 || state.ripples.length > 0 || (s.idle > 0 && !reduce) || state.reveal < 1;
      if (busy) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    // Loop dobara chalu karo (agar ruka hua ho)
    const wake = () => {
      if (raf || !alive || !visible) return;
      raf = requestAnimationFrame(frame);
    };

    // Image load karo aur GPU texture me daalo
    const load = src => {
      const request = ++state.request;
      if (!src) return;
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.decoding = 'async';
      image.onload = () => {
        if (!alive || request !== state.request) return;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, imageTexture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        state.imageAspect = image.naturalWidth / Math.max(1, image.naturalHeight);
        layout();
        if (settingsRef.current.intro && !reduce) scramble();
        state.loaded = true;
        wake();
      };
      image.src = src;
    };

    // Mouse hila
    const onPointerMove = event => {
      const rect = root.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (inside && !pointer.inside) {
        pointer.px = x;
        pointer.py = y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.inside = inside;
      if (inside) wake();
    };

    // Click hui: lehar shuru karo (max 4 ek saath)
    const onPointerDown = event => {
      if (!settingsRef.current.clickRipple || reduce) return;
      const rect = root.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      state.ripples.push({ x, y, start: state.time });
      if (state.ripples.length > 4) state.ripples.shift();
      wake();
    };

    // Size badla
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = Math.max(1, root.clientWidth);
      state.height = Math.max(1, root.clientHeight);
      canvas.width = Math.round(state.width * dpr);
      canvas.height = Math.round(state.height * dpr);
      layout();
      compose(settingsRef.current);
      render();
      wake();
    };

    // Bahar ke effects (neeche wale) in functions ko yahin se use karte hain
    controlRef.current = { load, wake };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    // Screen se bahar ho to loop rok do (performance)
    const visibility = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      if (visible) {
        last = 0;
        wake();
      }
    });
    visibility.observe(root);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    resize();

    // Cleanup: component hatne par sab saaf
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      controlRef.current = null;
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      gl.deleteTexture(imageTexture);
      gl.deleteTexture(fieldTexture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  // Image ka path badle to nayi image load karo
  useEffect(() => {
    controlRef.current?.load(imageSrc);
  }, [imageSrc]);

  // Props badle to loop jagao
  useEffect(() => {
    controlRef.current?.wake();
  });

  return (
    <div ref={rootRef} className={`distortion-container${className ? ` ${className}` : ''}`} style={style}>
      <canvas ref={canvasRef} className="distortion-container__canvas" aria-hidden="true" />
    </div>
  );
};

export default GridDistortion;