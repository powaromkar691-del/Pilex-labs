import type * as ThreeTypes from "three";

/**
 * Five cords that can be tied into different shapes.
 *
 * The scene is measured in CSS pixels with the origin at the centre of the
 * canvas, so a shape can be fitted to a real element on the page.
 */

export const CORD_COUNT = 5;

/** One colour per kind of work. The same names are used by the CSS tokens. */
export const CORDS = [
  { id: "madder", dark: "#ff4460", light: "#e0304b" },
  { id: "cotton", dark: "#f4f0ff", light: "#2a2458" },
  { id: "indigo", dark: "#6a72ff", light: "#4a52e8" },
  { id: "marigold", dark: "#ffb01f", light: "#ffae1a" },
  { id: "peacock", dark: "#12c9b0", light: "#0fae99" },
] as const;

export type Shape = "knot" | "braid" | "gather" | "coil" | "reef" | "weave" | "loops";

export type Stage = { width: number; height: number };
export type Placement = { x: number; y: number; size: number };
type Point = [number, number, number];
type Path = (u: number) => Point;

const TAU = Math.PI * 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Offsets a cord sideways from a shared centre line so all five run side by side. */
const besideLine = (line: Path, offset: number): Path => (u) => {
  const e = 0.0008;
  const p = line(u);
  const a = line(u - e);
  const b = line(u + e);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  return [p[0] - (dy / l) * offset, p[1] + (dx / l) * offset, p[2]];
};

/** Rounded rectangle, starting at the middle of the bottom edge. */
const framePath = (w: number, h: number, r: number): Path => {
  const sx = Math.max(0, w - 2 * r);
  const sy = Math.max(0, h - 2 * r);
  const arc = (Math.PI / 2) * r;
  const parts = [sx / 2, arc, sy, arc, sx, arc, sy, arc, sx / 2];
  const total = parts.reduce((a, b) => a + b, 0);
  const hw = w / 2;
  const hh = h / 2;
  return (u) => {
    let d = ((u % 1) + 1) % 1 * total;
    let i = 0;
    while (i < parts.length - 1 && d > parts[i]) d -= parts[i++];
    const k = d / (r || 1);
    switch (i) {
      case 0: return [d, -hh, 0];
      case 1: return [hw - r + Math.sin(k) * r, -hh + r - Math.cos(k) * r, 0];
      case 2: return [hw, -hh + r + d, 0];
      case 3: return [hw - r + Math.cos(k) * r, hh - r + Math.sin(k) * r, 0];
      case 4: return [hw - r - d, hh, 0];
      case 5: return [-hw + r - Math.sin(k) * r, hh - r + Math.cos(k) * r, 0];
      case 6: return [-hw, hh - r - d, 0];
      case 7: return [-hw + r - Math.cos(k) * r, -hh + r - Math.sin(k) * r, 0];
      default: return [-hw + r + d, -hh, 0];
    }
  };
};

export function framePose(i: number, w: number, h: number, radius: number, gap: number): Path {
  const o = i * gap;
  return framePath(w + o * 2, h + o * 2, radius + o);
}

/** Cords that have come apart: each wanders across the stage on its own. */
export function loosePose(i: number, stage: Stage, at: Placement): Path {
  const span = Math.max(stage.width * 1.5, 900);
  const a = at.size;
  const s = i * 1.7;
  return (u) => {
    const v = u - 0.5;
    const env = 0.35 + 0.65 * Math.exp(-Math.pow(v / 0.3, 2));
    return [
      at.x + v * span + Math.sin(u * TAU * 1.7 + s * 2.3) * a * 0.3 * env,
      at.y + (i - 2) * a * 0.27 + (Math.sin(u * TAU * 1.6 + s) * 0.44 + Math.sin(u * TAU * 2.9 + s * 1.9) * 0.16) * a * env,
      Math.cos(u * TAU * 2.4 + s * 1.3) * 34,
    ];
  };
}

/** Loose ends: each cord comes in from the right and stops at its own point. */
export function endsPose(i: number, stage: Stage, at: Placement): Path {
  const lane = [-2, 1, -1, 2, 0][i];
  const start = at.x + [0.16, 0.02, 0.3, 0.12, 0][i] * at.size * 1.5;
  const finish = stage.width * 0.78;
  return (u) => {
    const free = Math.exp(-Math.pow(u / 0.3, 2));
    const rest = 1 - free;
    return [
      start + (finish - start) * u + Math.sin(u * TAU * 1.5 + i * 2.1) * at.size * 0.26 * Math.sin(u * Math.PI),
      at.y + lane * at.size * mix(0.3, 0.46, free) + Math.sin(u * TAU * 1.15 + i * 1.9) * at.size * 0.62 * rest * (0.4 + 0.6 * Math.sin(u * Math.PI)),
      Math.cos(u * TAU * 2.2 + i * 1.3) * 30 * rest,
    ];
  };
}

export function shapePose(shape: Shape, i: number, stage: Stage, at: Placement, gap: number): Path {
  const { x, y, size: s } = at;
  const off = (i - 2) * gap;
  const lift = gap * 1.15;
  const span = stage.width * 1.3;

  switch (shape) {
    case "knot": {
      // A carrick mat: three leads and four corners, so the knot is already a square.
      return besideLine((u) => {
        const t = u * TAU * 3;
        const c = (4 * t) / 3;
        const r = s * (0.69 + 0.36 * Math.cos(c));
        const a = t + Math.PI / 4;
        // Push the outline from a circle towards a square.
        const square = 1 + 0.1 * Math.cos(4 * t);
        return [x + Math.cos(a) * r * square, y + Math.sin(a) * r * square, -Math.sin(2 * c) * lift * 1.5];
      }, off);
    }
    case "braid":
      return (u) => {
        const t = u * TAU * 3.2 + (i * TAU) / CORD_COUNT;
        return [x + (u - 0.5) * span, y + Math.sin(t) * s * 0.62, Math.sin(2 * t + 0.6) * gap * 1.7];
      };
    case "gather":
      // Spread out on the left, one bundle on the right.
      return (u) => {
        const k = smooth(clamp((u - 0.18) / 0.44));
        const wander = Math.sin(u * TAU * 2.2 + i * 1.6) * s * 0.17 * (1 - k);
        return [x + (u - 0.5) * span, y + mix((i - 2) * s * 0.52, off, k) + wander, Math.cos(u * 9 + i * 2) * 26 * (1 - k)];
      };
    case "coil":
      return besideLine((u) => {
        const v = u - 0.5;
        const t = v * TAU * 4;
        const body = smooth(clamp((0.5 - Math.abs(v)) / 0.16));
        const run = v * s * 2.5 + Math.sign(v) * Math.pow(Math.max(0, Math.abs(v) - 0.32) / 0.18, 1.6) * span * 0.5;
        return [x + run + Math.sin(t) * s * 0.42 * body, y - Math.cos(t) * s * 0.72 * body, Math.sin(t) * gap * 3.4 * body];
      }, off * 0.92);
    case "reef": {
      // Two bundles, one from each side, hooked through each other.
      const left = i < 3;
      const n = left ? i - 1 : i - 3.5;
      const dir = left ? 1 : -1;
      const h = s * 0.46 + n * gap;
      const cy = dir * s * 0.24;
      const bend = 0.2;
      return (u) => {
        const v = u * 2 - 1;
        const m = Math.abs(v);
        const side = Math.sign(v) || 1;
        let px: number, py: number;
        if (m < bend) {
          const a = (v / bend) * (Math.PI / 2);
          px = s * 0.16 + Math.cos(a) * h;
          py = Math.sin(a) * h;
        } else {
          const k = (m - bend) / (1 - bend);
          px = s * 0.16 - k * span * 0.62;
          py = side * (h + smooth(clamp(k * 1.1)) * s * 0.5);
        }
        px *= dir;
        return [x + px, y + cy + py, -dir * clamp(px / (s * 0.5), -1, 1) * lift * 1.7];
      };
    }
    case "weave": {
      // Three run across and two run down, over and under.
      const across = i % 2 === 0;
      const row = i / 2 - 1;
      const col = i === 1 ? -1 : 1;
      const dx = s * 0.46, dy = s * 0.56;
      return (u) => {
        const v = u - 0.5;
        if (across) {
          const px = v * span;
          return [x + px, y + row * dy + Math.sin(v * 7 + i) * 7, Math.sin((px / dx) * (Math.PI / 2)) * (row ? -1 : 1) * lift];
        }
        const py = v * stage.height * 1.4;
        return [x + col * dx + Math.sin(v * 7 + i) * 7, y + py, Math.cos((py / dy) * Math.PI) * -col * lift];
      };
    }
    case "loops":
      // One bundle written across the page like a line of handwriting.
      return besideLine((u) => {
        const v = u - 0.5;
        const t = v * TAU * 2.6;
        const env = Math.exp(-Math.pow(v / 0.34, 4));
        return [x + v * span + Math.sin(t) * s * 0.92 * env, y - Math.cos(t) * s * 0.52 * env, Math.sin(t) * gap * 3.2];
      }, off);
  }
}

export type CordState = {
  /** Path for each cord right now. */
  from: Path[];
  to: Path[];
  /** 0 shows `from`, 1 shows `to`. */
  blend: number;
  /** Tilt of the shape around its own centre, in radians. */
  tilt: { x: number; y: number; cx: number; cy: number };
  radius: number;
  /** Cord with a pulse of light travelling along it, or -1. */
  active: number;
  sway: number;
  time: number;
};

export type CordRenderer = {
  resize(stage: Stage): void;
  theme(dark: boolean): void;
  draw(state: CordState): void;
  dispose(): void;
};

/** Fills `out` with the current centre line of one cord. */
export function sampleCord(i: number, s: CordState, out: Float32Array, count: number) {
  const from = s.from[i];
  const to = s.to[i];
  const cosX = Math.cos(s.tilt.x), sinX = Math.sin(s.tilt.x), cosY = Math.cos(s.tilt.y), sinY = Math.sin(s.tilt.y);
  const lag = 0.55;
  for (let k = 0; k < count; k++) {
    const u = k / (count - 1);
    // One end of the cord moves first and the rest follows, like pulling a thread.
    const w = s.blend <= 0 ? 0 : s.blend >= 1 ? 1 : smooth(clamp(s.blend * (1 + lag) - lag * Math.abs(u - 0.5) * 2));
    let x = 0, y = 0, z = 0;
    if (w < 1) { const p = from(u); x += p[0] * (1 - w); y += p[1] * (1 - w); z += p[2] * (1 - w); }
    if (w > 0) { const p = to(u); x += p[0] * w; y += p[1] * w; z += p[2] * w; }
    const mid = w * (1 - w) * 4;
    z += Math.sin(u * 17 + i * 1.9) * 46 * mid;
    if (s.sway) {
      x += Math.sin(s.time * 0.5 + u * TAU + i * 0.12) * s.sway;
      y += Math.cos(s.time * 0.43 + u * TAU * 2 + i * 0.12) * s.sway;
    }
    const dx = x - s.tilt.cx, dy = y - s.tilt.cy;
    const x1 = dx * cosY + z * sinY, z1 = -dx * sinY + z * cosY;
    const y1 = dy * cosX - z1 * sinX, z2 = dy * sinX + z1 * cosX;
    out[k * 3] = s.tilt.cx + x1; out[k * 3 + 1] = s.tilt.cy + y1; out[k * 3 + 2] = z2;
  }
}

const CAMERA_FOV = 28;

export async function createWebGLCords(canvas: HTMLCanvasElement, small: boolean): Promise<CordRenderer> {
  const THREE = await import("three");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 10, 9000);
  const sky = new THREE.HemisphereLight(0xffffff, 0x2a2560, 2);
  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 1.2;
  key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight(0x9aa4ff, 1.6);
  scene.add(sky, key, key.target, rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.receiveShadow = true;
  scene.add(ground);

  const samples = small ? 300 : 460;
  const sides = small ? 9 : 12;
  const line = new Float32Array(samples * 3);
  const pulse = { value: 0 };
  let isDark = true;

  const cords = CORDS.map((cord, i) => {
    const geometry = new THREE.BufferGeometry();
    const verts = samples * (sides + 1);
    const position = new THREE.BufferAttribute(new Float32Array(verts * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const normal = new THREE.BufferAttribute(new Float32Array(verts * 3), 3).setUsage(THREE.DynamicDrawUsage);
    // x: angle around the cord, y: distance along it in cord widths, z: 0..1 along it
    const along = new THREE.BufferAttribute(new Float32Array(verts * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const index: number[] = [];
    for (let k = 0; k < samples - 1; k++) for (let j = 0; j < sides; j++) {
      const a = k * (sides + 1) + j, b = a + sides + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
    geometry.setIndex(index);
    geometry.setAttribute("position", position);
    geometry.setAttribute("normal", normal);
    geometry.setAttribute("aAlong", along);

    const material = new THREE.MeshStandardMaterial({ color: cord.dark, roughness: 0.62, metalness: 0 });
    const glow = { value: 0 };
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uPulse = pulse;
      shader.uniforms.uGlow = glow;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec3 aAlong;\nvarying vec3 vAlong;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlong = aAlong;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>
          varying vec3 vAlong;
          uniform float uPulse;
          uniform float uGlow;
          float strandAt(){ return fract(vAlong.x * 3.0 - vAlong.y * 0.42); }`)
        // Three twisted strands: darker in the grooves, each strand rounded.
        .replace("#include <color_fragment>", `#include <color_fragment>
          float st = strandAt();
          float round_ = sqrt(max(0.0, 1.0 - pow(st * 2.0 - 1.0, 2.0)));
          float fibre = 0.5 + 0.5 * sin(st * 38.0 + vAlong.y * 2.0);
          diffuseColor.rgb *= mix(0.42, 1.0, smoothstep(0.0, 0.62, round_)) * mix(0.95, 1.04, fibre);`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
          vec3 px_ = dFdx(vViewPosition), py_ = dFdy(vViewPosition);
          float lx_ = dFdx(vAlong.y), ly_ = dFdy(vAlong.y);
          vec3 lengthDir = px_ * lx_ + py_ * ly_;
          float ll_ = length(lengthDir);
          if (ll_ > 1e-5) { lengthDir /= ll_; normal = normalize(normal - lengthDir * (strandAt() * 2.0 - 1.0) * 0.55); }`)
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          float d_ = abs(fract(vAlong.z - uPulse + 0.5) - 0.5);
          totalEmissiveRadiance += diffuseColor.rgb * uGlow * (0.22 + 1.5 * exp(-d_ * d_ * 900.0));`);
    };
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { geometry, material, mesh, position, normal, along, glow, i };
  });

  const ring = Array.from({ length: sides + 1 }, (_, j) => {
    const a = (j / sides) * TAU;
    return [Math.cos(a), Math.sin(a)] as const;
  });

  const build = (cord: (typeof cords)[number], radius: number) => {
    const P = cord.position.array as Float32Array, N = cord.normal.array as Float32Array, A = cord.along.array as Float32Array;
    let distance = 0, w = 0;
    for (let k = 0; k < samples; k++) {
      const a = Math.max(0, k - 1) * 3, b = Math.min(samples - 1, k + 1) * 3, c = k * 3;
      let tx = line[b] - line[a], ty = line[b + 1] - line[a + 1], tz = line[b + 2] - line[a + 2];
      const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      // Paths stay close to the screen plane, so "sideways on screen" is a stable frame.
      let sx = -ty, sy = tx; const sl = Math.hypot(sx, sy) || 1; sx /= sl; sy /= sl;
      const bx = -sy * tz, by = sx * tz, bz = sy * tx - sx * ty;
      if (k) distance += Math.hypot(line[c] - line[c - 3], line[c + 1] - line[c - 2], line[c + 2] - line[c - 1]);
      for (let j = 0; j <= sides; j++, w += 3) {
        const [co, si] = ring[j];
        const nx = sx * co - bx * si, ny = sy * co - by * si, nz = -bz * si;
        N[w] = nx; N[w + 1] = ny; N[w + 2] = nz;
        P[w] = line[c] + nx * radius; P[w + 1] = line[c + 1] + ny * radius; P[w + 2] = line[c + 2] + nz * radius;
        A[w] = j / sides; A[w + 1] = distance / radius; A[w + 2] = k / (samples - 1);
      }
    }
    cord.position.needsUpdate = cord.normal.needsUpdate = cord.along.needsUpdate = true;
  };

  return {
    resize({ width, height }) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.set(0, 0, height / 2 / Math.tan((CAMERA_FOV * Math.PI) / 360));
      camera.far = camera.position.z + 1500;
      camera.updateProjectionMatrix();
      const reach = Math.max(width, height) * 0.62;
      key.position.set(-width * 0.28, height * 0.5, 900);
      rim.position.set(width * 0.5, -height * 0.5, 260);
      const c = key.shadow.camera;
      c.left = -reach; c.right = reach; c.top = reach; c.bottom = -reach; c.near = 10; c.far = 2400;
      c.updateProjectionMatrix();
      ground.scale.set(width * 1.6, height * 1.6, 1);
      ground.position.z = -58;
    },
    theme(dark) {
      isDark = dark;
      cords.forEach((c) => c.material.color.set(dark ? CORDS[c.i].dark : CORDS[c.i].light));
      sky.intensity = dark ? 2.5 : 2.9;
      sky.groundColor.set(dark ? 0x3a3480 : 0xcdc9ea);
      key.intensity = dark ? 4.2 : 2.7;
      ground.visible = !dark;
    },
    draw(state) {
      pulse.value = (state.time * 0.16) % 1;
      cords.forEach((c) => {
        sampleCord(c.i, state, line, samples);
        build(c, state.radius);
        const target = state.active === c.i ? (isDark ? 0.8 : 0.4) : 0;
        c.glow.value += (target - c.glow.value) * 0.08;
      });
      renderer.render(scene, camera);
    },
    dispose() {
      cords.forEach((c) => { c.geometry.dispose(); c.material.dispose(); });
      ground.geometry.dispose();
      (ground.material as ThreeTypes.Material).dispose();
      key.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}

/** Flat drawing for browsers without WebGL. Same shapes, sorted by depth. */
export function create2DCords(canvas: HTMLCanvasElement): CordRenderer {
  const ctx = canvas.getContext("2d");
  const samples = 260;
  const line = new Float32Array(samples * 3);
  let stage: Stage = { width: 1, height: 1 };
  let dark = true;
  return {
    resize(next) {
      stage = next;
      const r = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(next.width * r);
      canvas.height = Math.round(next.height * r);
      ctx?.setTransform(r, 0, 0, r, 0, 0);
    },
    theme(value) { dark = value; },
    draw(state) {
      if (!ctx) return;
      ctx.clearRect(0, 0, stage.width, stage.height);
      const pieces: { z: number; i: number; p: number[] }[] = [];
      for (let i = 0; i < CORD_COUNT; i++) {
        sampleCord(i, state, line, samples);
        for (let k = 0; k < samples - 2; k += 2) {
          const p: number[] = [];
          for (let j = 0; j < 4 && k + j < samples; j++) p.push(stage.width / 2 + line[(k + j) * 3], stage.height / 2 - line[(k + j) * 3 + 1]);
          pieces.push({ z: line[(k + 1) * 3 + 2], i, p });
        }
      }
      pieces.sort((a, b) => a.z - b.z);
      ctx.lineJoin = "round";
      for (const piece of pieces) for (const pass of [0, 1]) {
        ctx.beginPath();
        ctx.moveTo(piece.p[0], piece.p[1]);
        for (let q = 2; q < piece.p.length; q += 2) ctx.lineTo(piece.p[q], piece.p[q + 1]);
        ctx.lineCap = pass ? "round" : "butt";
        ctx.lineWidth = state.radius * (pass ? 1.8 : 2.5);
        ctx.strokeStyle = pass ? CORDS[piece.i][dark ? "dark" : "light"] : dark ? "#000" : "#f3f2f9";
        ctx.stroke();
      }
    },
    dispose() {},
  };
}
