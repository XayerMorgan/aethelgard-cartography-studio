/* ============================================================================
   Aethelgard Cartography Studio — 3D Topographical Terrain Extruder (v3.9.1)
   Zero-dependency WebGL 3D Outdoor Terrain + Extruded 3D Buildings, Trees,
   Walls, & Props for NWN2, Blender & Unity workflows.
   ============================================================================ */

import { STAMP_BY_ID } from "./stamps.js";

const VERT_SRC = `
  attribute vec3 aPos;
  attribute vec3 aNorm;
  attribute vec2 aUv;
  attribute float aElev;

  uniform mat4 uMvp;
  varying vec3 vNorm;
  varying vec2 vUv;
  varying float vElev;
  varying float vDist;

  void main() {
    vec4 clipPos = uMvp * vec4(aPos, 1.0);
    gl_Position = clipPos;
    vNorm = aNorm;
    vUv = aUv;
    vElev = aElev;
    vDist = clipPos.z;
  }
`;

const FRAG_SRC = `
  precision mediump float;

  varying vec3 vNorm;
  varying vec2 vUv;
  varying float vElev;
  varying float vDist;

  uniform sampler2D uMapTex;
  uniform int uShadeMode;      // 0 = NWN2 Relief, 1 = Draped 2D Map, 2 = Topo Contours
  uniform float uSeaLevel;
  uniform float uMist;
  uniform vec3 uSunDir;

  void main() {
    vec3 n = normalize(vNorm);
    vec3 sun = normalize(uSunDir);
    float ndotl = max(dot(n, sun), 0.0);
    float hemi = 0.44 + 0.56 * ndotl;
    float slope = 1.0 - clamp(n.y, 0.0, 1.0);

    vec3 col;
    if (uShadeMode == 1) {
      vec3 texCol = texture2D(uMapTex, vUv).rgb;
      col = texCol * (0.66 + 0.44 * ndotl);
    } else if (uShadeMode == 2) {
      float hNorm = clamp((vElev - uSeaLevel) / max(0.05, 1.0 - uSeaLevel), 0.0, 1.0);
      vec3 lowC = vec3(0.32, 0.50, 0.34);
      vec3 midC = vec3(0.76, 0.66, 0.44);
      vec3 hiC  = vec3(0.56, 0.40, 0.30);
      vec3 pkC  = vec3(0.93, 0.92, 0.90);
      if (vElev < uSeaLevel) {
        col = mix(vec3(0.08, 0.22, 0.36), vec3(0.22, 0.48, 0.60), clamp(vElev / max(0.01, uSeaLevel), 0.0, 1.0));
      } else if (hNorm < 0.45) {
        col = mix(lowC, midC, hNorm / 0.45);
      } else if (hNorm < 0.80) {
        col = mix(midC, hiC, (hNorm - 0.45) / 0.35);
      } else {
        col = mix(hiC, pkC, (hNorm - 0.80) / 0.20);
      }
      float band = fract(vElev * 24.0);
      float line = smoothstep(0.0, 0.06, band) * smoothstep(1.0, 0.94, band);
      col *= mix(0.28, 1.0, line);
      col *= (0.72 + 0.36 * ndotl);
    } else {
      float hNorm = clamp((vElev - uSeaLevel) / max(0.05, 1.0 - uSeaLevel), 0.0, 1.0);
      vec3 deepSea = vec3(0.07, 0.19, 0.30);
      vec3 shallow = vec3(0.18, 0.42, 0.49);
      vec3 sand    = vec3(0.68, 0.61, 0.45);
      vec3 meadow  = vec3(0.35, 0.44, 0.26);
      vec3 moor    = vec3(0.46, 0.42, 0.30);
      vec3 cliff   = vec3(0.37, 0.34, 0.33);
      vec3 snow    = vec3(0.88, 0.90, 0.93);

      if (vElev < uSeaLevel) {
        col = mix(deepSea, shallow, clamp(vElev / max(0.01, uSeaLevel), 0.0, 1.0));
      } else {
        if (hNorm < 0.06) col = mix(sand, meadow, hNorm / 0.06);
        else if (hNorm < 0.48) col = mix(meadow, moor, (hNorm - 0.06) / 0.42);
        else if (hNorm < 0.82) col = mix(moor, cliff, (hNorm - 0.48) / 0.34);
        else col = mix(cliff, snow, (hNorm - 0.82) / 0.18);

        float rockMask = smoothstep(0.14, 0.36, slope);
        col = mix(col, cliff * 0.92, rockMask * 0.85);
      }
      // Blend roads, biomes & ground detail from actual 2D map
      vec3 mapTint = texture2D(uMapTex, vUv).rgb;
      col = mix(col, mapTint, 0.38);
      col *= hemi;
    }

    float fogAmt = clamp((vDist - 1.35) * 0.28 * uMist, 0.0, 0.78);
    vec3 fogCol = vec3(0.56, 0.62, 0.70);
    col = mix(col, fogCol, fogAmt);

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Solid lit 3D geometry shader for extruded Trees, Buildings, Walls, Towers, Crates & Props!
const PROP_VERT = `
  attribute vec3 aPos;
  attribute vec3 aNorm;
  attribute vec3 aCol;

  uniform mat4 uMvp;
  varying vec3 vNorm;
  varying vec3 vCol;
  varying float vDist;

  void main() {
    vec4 clipPos = uMvp * vec4(aPos, 1.0);
    gl_Position = clipPos;
    vNorm = aNorm;
    vCol = aCol;
    vDist = clipPos.z;
  }
`;

const PROP_FRAG = `
  precision mediump float;

  varying vec3 vNorm;
  varying vec3 vCol;
  varying float vDist;

  uniform vec3 uSunDir;
  uniform float uMist;

  void main() {
    vec3 n = normalize(vNorm);
    vec3 sun = normalize(uSunDir);
    float ndotl = max(dot(n, sun), 0.0);
    float hemi = 0.42 + 0.58 * ndotl;
    vec3 col = vCol * hemi;

    float fogAmt = clamp((vDist - 1.35) * 0.28 * uMist, 0.0, 0.78);
    vec3 fogCol = vec3(0.56, 0.62, 0.70);
    col = mix(col, fogCol, fogAmt);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const WATER_VERT = `
  attribute vec3 aPos;
  uniform mat4 uMvp;
  void main() { gl_Position = uMvp * vec4(aPos, 1.0); }
`;

const WATER_FRAG = `
  precision mediump float;
  void main() { gl_FragColor = vec4(0.14, 0.42, 0.58, 0.52); }
`;

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4LookAt(eye, target, up) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

function mat4Mul(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

// Helper: Append lit 3D primitives (boxes, pyramids/cones, wall segments) into flat vertex arrays
function pushTri(pos, norm, col, p0, p1, p2, c) {
  const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
  const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
  let nx = uy * vz - uz * vy;
  let ny = uz * vx - ux * vz;
  let nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz) || 1;
  nx /= len; ny /= len; nz /= len;
  for (const pt of [p0, p1, p2]) {
    pos.push(pt[0], pt[1], pt[2]);
    norm.push(nx, ny, nz);
    col.push(c[0], c[1], c[2]);
  }
}

function pushBox(pos, norm, col, cx, baseY, cz, sx, sy, sz, rotY, c) {
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const hw = sx * 0.5, hd = sz * 0.5;
  const xf = (lx, ly, lz) => [cx + lx * ca - lz * sa, baseY + ly, cz + lx * sa + lz * ca];
  const b0 = xf(-hw, 0, -hd), b1 = xf(hw, 0, -hd), b2 = xf(hw, 0, hd), b3 = xf(-hw, 0, hd);
  const t0 = xf(-hw, sy, -hd), t1 = xf(hw, sy, -hd), t2 = xf(hw, sy, hd), t3 = xf(-hw, sy, hd);
  // Top
  pushTri(pos, norm, col, t0, t3, t2, c); pushTri(pos, norm, col, t0, t2, t1, c);
  // Front (+Z)
  pushTri(pos, norm, col, b3, b2, t2, c); pushTri(pos, norm, col, b3, t2, t3, c);
  // Back (-Z)
  pushTri(pos, norm, col, b1, b0, t0, c); pushTri(pos, norm, col, b1, t0, t1, c);
  // Right (+X)
  pushTri(pos, norm, col, b2, b1, t1, c); pushTri(pos, norm, col, b2, t1, t2, c);
  // Left (-X)
  pushTri(pos, norm, col, b0, b3, t3, c); pushTri(pos, norm, col, b0, t3, t0, c);
}

function pushPyramid(pos, norm, col, cx, baseY, cz, radius, height, sides, rotY, c) {
  const apex = [cx, baseY + height, cz];
  for (let i = 0; i < sides; i++) {
    const a0 = rotY + (i / sides) * Math.PI * 2;
    const a1 = rotY + ((i + 1) / sides) * Math.PI * 2;
    const p0 = [cx + Math.cos(a0) * radius, baseY, cz + Math.sin(a0) * radius];
    const p1 = [cx + Math.cos(a1) * radius, baseY, cz + Math.sin(a1) * radius];
    pushTri(pos, norm, col, p0, apex, p1, c);
  }
}

export class Terrain3DViewer {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.engine = engine;
    this.gl = null;
    this.prog = null;
    this.propProg = null;
    this.waterProg = null;
    this.mapTex = null;

    this.yaw = -0.62;
    this.pitch = 0.56;
    this.distance = 2.45;
    this.target = [0, 0.08, 0];

    this.elevationScale = 1.35;
    this.shadeMode = 0; // 0 = NWN2 Relief, 1 = Draped 2D Map, 2 = Topo Contours
    this.showWater = true;
    this.mistAmount = 0.50;
    this.sunAngle = 42;
    this.cols = 128;
    this.rows = 80;

    this.posBuf = null;
    this.normBuf = null;
    this.uvBuf = null;
    this.elevBuf = null;
    this.idxBuf = null;
    this.idxCount = 0;

    this.propPosBuf = null;
    this.propNormBuf = null;
    this.propColBuf = null;
    this.propVertCount = 0;

    this.waterBuf = null;
    this.lastStats = { verts: 0, tris: 0, peakFt: 0, props3d: 0 };

    this._initGL();
    this._bindPointer();
  }

  _compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("Terrain3D shader warning:", gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  _linkProgram(gl, vsSrc, fsSrc) {
    const vs = this._compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = this._compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn("Terrain3D link warning:", gl.getProgramInfoLog(p));
      return null;
    }
    return p;
  }

  _initGL() {
    const gl = this.canvas.getContext("webgl", { antialias: true, preserveDrawingBuffer: true });
    if (!gl) return;
    this.gl = gl;
    this.prog = this._linkProgram(gl, VERT_SRC, FRAG_SRC);
    this.propProg = this._linkProgram(gl, PROP_VERT, PROP_FRAG);
    this.waterProg = this._linkProgram(gl, WATER_VERT, WATER_FRAG);
    this.posBuf = gl.createBuffer();
    this.normBuf = gl.createBuffer();
    this.uvBuf = gl.createBuffer();
    this.elevBuf = gl.createBuffer();
    this.idxBuf = gl.createBuffer();
    this.propPosBuf = gl.createBuffer();
    this.propNormBuf = gl.createBuffer();
    this.propColBuf = gl.createBuffer();
    this.waterBuf = gl.createBuffer();
    this.mapTex = gl.createTexture();
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  _bindPointer() {
    let dragging = false;
    let lastX = 0, lastY = 0;
    this.canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      this.canvas.setPointerCapture?.(e.pointerId);
    });
    this.canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      this.yaw += dx * 0.008;
      this.pitch = Math.max(0.12, Math.min(1.48, this.pitch + dy * 0.008));
      this.render();
    });
    const endDrag = () => { dragging = false; };
    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);
    this.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.distance = Math.max(0.65, Math.min(5.0, this.distance * (e.deltaY > 0 ? 1.09 : 0.92)));
      this.render();
    }, { passive: false });
  }

  setCameraPreset(preset) {
    if (preset === "nwn2_pass") {
      this.yaw = -0.35; this.pitch = 0.24; this.distance = 1.45; this.target = [0, 0.14, 0];
    } else if (preset === "low_horizon") {
      this.yaw = 0.82; this.pitch = 0.30; this.distance = 1.95; this.target = [0, 0.10, 0];
    } else if (preset === "top_down") {
      this.yaw = 0; this.pitch = 1.45; this.distance = 2.60; this.target = [0, 0, 0];
    } else {
      this.yaw = -0.62; this.pitch = 0.56; this.distance = 2.45; this.target = [0, 0.08, 0];
    }
    this.render();
  }

  /**
   * Build 3D vertex mesh + extruded 3D Trees, Buildings, Walls, Towers & Props from the active outdoor 2D map!
   */
  rebuildFromEngine() {
    const eng = this.engine;
    const cols = this.cols;
    const rows = this.rows;
    const aspect = eng.mapW / eng.mapH; // 1.6
    const halfW = aspect * 0.8;
    const halfD = 0.8;

    // 1. Sample base heightmap & check relief range
    const elev = new Float32Array(cols * rows);
    let minLand = 1, maxLand = 0;
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      const mapY = v * eng.mapH;
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const mapX = u * eng.mapW;
        const h = eng.sampleHeight(mapX, mapY);
        elev[r * cols + c] = h;
        if (h >= eng.seaLevel) {
          if (h < minLand) minLand = h;
          if (h > maxLand) maxLand = h;
        }
      }
    }

    // 1B. If the outdoor map is flat (e.g. Camp / Village / inland City), synthesize NWN2 rolling perimeter hills
    // while keeping the central camp/town plaza flat & walkable!
    if (eng.studioMode !== "world" && (maxLand - minLand) < 0.09) {
      const s = (eng.seed % 1000) * 0.013;
      for (let r = 0; r < rows; r++) {
        const v = r / (rows - 1);
        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1);
          const idx = r * cols + c;
          if (elev[idx] < eng.seaLevel) continue;
          const distFromCenter = Math.hypot((u - 0.5) * 1.4, (v - 0.5) * 1.2);
          const rimFactor = Math.max(0, Math.min(1, (distFromCenter - 0.22) * 1.55));
          const hill =
            0.5 * Math.sin(u * 6.5 + s) * Math.cos(v * 5.2 - s) +
            0.3 * Math.sin((u + v) * 11.0 + s * 2) +
            0.2 * Math.cos((u - v) * 15.0);
          elev[idx] = Math.min(0.98, elev[idx] + rimFactor * (0.14 + 0.11 * Math.max(0, hill + 0.35)));
        }
      }
    }

    // 2. Boost 3D elevation under placed Mountain & Hill stamps
    for (const st of eng.stamps || []) {
      const def = STAMP_BY_ID[st.stampId];
      if (!def) continue;
      const isMtn = def.category === "mountains";
      const isHill = def.category === "hills";
      if (!isMtn && !isHill) continue;
      const cu = st.x / eng.mapW;
      const cv = st.y / eng.mapH;
      const rad = (isMtn ? 0.045 : 0.036) * (st.scale || 1);
      const boost = (isMtn ? 0.24 : 0.10) * Math.min(1.6, st.scale || 1);
      const minC = Math.max(0, Math.floor((cu - rad * 2) * cols));
      const maxC = Math.min(cols - 1, Math.ceil((cu + rad * 2) * cols));
      const minR = Math.max(0, Math.floor((cv - rad * 2) * rows));
      const maxR = Math.min(rows - 1, Math.ceil((cv + rad * 2) * rows));
      for (let r = minR; r <= maxR; r++) {
        const dv = r / (rows - 1) - cv;
        for (let c = minC; c <= maxC; c++) {
          const du = c / (cols - 1) - cu;
          const d2 = du * du + dv * dv;
          if (d2 < rad * rad * 3.5) {
            elev[r * cols + c] = Math.min(1.0, elev[r * cols + c] + boost * Math.exp(-d2 / (rad * rad * 0.85)));
          }
        }
      }
    }

    // 3. Carve river valleys along River splines
    for (const sp of eng.splines || []) {
      if (sp.type !== "river" || !sp.points || sp.points.length < 2) continue;
      for (const pt of sp.points) {
        const cu = pt.x / eng.mapW;
        const cv = pt.y / eng.mapH;
        const rad = 0.022;
        const minC = Math.max(0, Math.floor((cu - rad * 2) * cols));
        const maxC = Math.min(cols - 1, Math.ceil((cu + rad * 2) * cols));
        const minR = Math.max(0, Math.floor((cv - rad * 2) * rows));
        const maxR = Math.min(rows - 1, Math.ceil((cv + rad * 2) * rows));
        for (let r = minR; r <= maxR; r++) {
          const dv = r / (rows - 1) - cv;
          for (let c = minC; c <= maxC; c++) {
            const du = c / (cols - 1) - cu;
            const d2 = du * du + dv * dv;
            if (d2 < rad * rad * 2.5) {
              const carve = 0.055 * Math.exp(-d2 / (rad * rad * 0.6));
              elev[r * cols + c] = Math.max(0.05, elev[r * cols + c] - carve);
            }
          }
        }
      }
    }

    const heightScale = 0.36 * this.elevationScale;
    const sampleElev3D = (mapX, mapY) => {
      const u = Math.max(0, Math.min(1, mapX / eng.mapW));
      const v = Math.max(0, Math.min(1, mapY / eng.mapH));
      const c = Math.min(cols - 1, Math.round(u * (cols - 1)));
      const r = Math.min(rows - 1, Math.round(v * (rows - 1)));
      const h = elev[r * cols + c];
      return {
        x: (u - 0.5) * 2 * halfW,
        y: (h - eng.seaLevel) * heightScale,
        z: (v - 0.5) * 2 * halfD,
        h,
      };
    };

    // 4. Build terrain mesh
    const vertCount = cols * rows;
    const positions = new Float32Array(vertCount * 3);
    const normals = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    let maxH = 0;

    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      const z = (v - 0.5) * 2 * halfD;
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const x = (u - 0.5) * 2 * halfW;
        const h = elev[r * cols + c];
        if (h > maxH) maxH = h;
        const y = (h - eng.seaLevel) * heightScale;
        const idx = r * cols + c;
        positions[idx * 3 + 0] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;
        uvs[idx * 2 + 0] = u;
        uvs[idx * 2 + 1] = v;
      }
    }

    for (let r = 0; r < rows; r++) {
      const r0 = Math.max(0, r - 1), r1 = Math.min(rows - 1, r + 1);
      for (let c = 0; c < cols; c++) {
        const c0 = Math.max(0, c - 1), c1 = Math.min(cols - 1, c + 1);
        const iL = (r * cols + c0) * 3;
        const iR = (r * cols + c1) * 3;
        const iU = (r0 * cols + c) * 3;
        const iD = (r1 * cols + c) * 3;
        const dxX = positions[iR] - positions[iL];
        const dxY = positions[iR + 1] - positions[iL + 1];
        const dzY = positions[iD + 1] - positions[iU + 1];
        const dzZ = positions[iD + 2] - positions[iU + 2];
        let nx = -dxY * dzZ;
        let ny = dxX * dzZ;
        let nz = -dxX * dzY;
        const len = Math.hypot(nx, ny, nz) || 1;
        const idx = (r * cols + c) * 3;
        normals[idx] = nx / len;
        normals[idx + 1] = ny / len;
        normals[idx + 2] = nz / len;
      }
    }

    const indices = new Uint16Array((cols - 1) * (rows - 1) * 6);
    let p = 0;
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = r * cols + c;
        const b = a + 1;
        const d = a + cols;
        const e = d + 1;
        indices[p++] = a; indices[p++] = d; indices[p++] = b;
        indices[p++] = b; indices[p++] = d; indices[p++] = e;
      }
    }

    // 5. Extrude REAL 3D Objects (Trees, Buildings, Keeps, Crates/Boxes, Rocks, Campfires, Curtain Walls!)
    const pPos = [], pNorm = [], pCol = [];
    let props3d = 0;
    const gs = eng.globalObjectScale || 1.0;

    // 5A. Extrude Wall & Palisade & Breakwater Splines into 3D masonry/timber walls
    for (const sp of eng.splines || []) {
      if (!["wall_stone", "wall_palisade", "harbor_mole"].includes(sp.type) || !sp.points || sp.points.length < 2) continue;
      const pts = sp.closed ? [...sp.points, sp.points[0]] : sp.points;
      const isPalisade = sp.type === "wall_palisade";
      const wallCol = isPalisade ? [0.46, 0.34, 0.22] : [0.58, 0.55, 0.50];
      const wallH = isPalisade ? 0.055 : 0.072;
      const wallT = isPalisade ? 0.018 : 0.026;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = sampleElev3D(pts[i].x, pts[i].y);
        const b = sampleElev3D(pts[i + 1].x, pts[i + 1].y);
        const segLen = Math.hypot(b.x - a.x, b.z - a.z);
        if (segLen < 0.005) continue;
        const ang = Math.atan2(b.z - a.z, b.x - a.x);
        const mx = (a.x + b.x) * 0.5;
        const my = Math.min(a.y, b.y) - 0.005;
        const mz = (a.z + b.z) * 0.5;
        pushBox(pPos, pNorm, pCol, mx, my, mz, segLen, wallH, wallT, -ang, wallCol);
        // Bastion tower at wall vertex
        pushBox(pPos, pNorm, pCol, a.x, a.y - 0.005, a.z, wallT * 1.75, wallH * 1.32, wallT * 1.75, 0, [0.50, 0.48, 0.44]);
        props3d++;
      }
    }

    // 5B. Extrude EVERY placed 2D stamp (trees, buildings, keeps, crates/boxes, tents, fires, crystals!)
    for (const st of eng.stamps || []) {
      if (!eng.isStampVisible(st)) continue;
      const def = STAMP_BY_ID[st.stampId];
      if (!def || def.dmOnly || def.category === "mountains" || def.category === "hills" || def.category === "ornaments") continue;

      const pt = sampleElev3D(st.x, st.y);
      const sc = Math.max(0.28, Math.min(1.6, (st.scale || 0.6) * gs));
      const rot = ((st.rotation || 0) * Math.PI) / 180;
      const id = String(st.stampId || "").toLowerCase();
      const cat = def.category;

      if (cat === "forests" || id.includes("tree") || id.includes("pine") || id.includes("oak") || id.includes("maple") || id.includes("palm") || id.includes("glade")) {
        // 3D Tree (trunk + tiered foliage canopy!)
        const isAutumn = id.includes("autumn") || id.includes("maple");
        const isPine = id.includes("pine");
        const trunkH = 0.028 * sc;
        const canopyR = (isPine ? 0.026 : 0.032) * sc;
        const canopyH = (isPine ? 0.075 : 0.055) * sc;
        const leafCol = isAutumn ? [0.76, 0.34, 0.16] : isPine ? [0.16, 0.35, 0.20] : [0.24, 0.46, 0.22];
        pushBox(pPos, pNorm, pCol, pt.x, pt.y - 0.004, pt.z, 0.009 * sc, trunkH, 0.009 * sc, 0, [0.38, 0.26, 0.16]);
        pushPyramid(pPos, pNorm, pCol, pt.x, pt.y + trunkH * 0.7, pt.z, canopyR, canopyH, isPine ? 5 : 6, rot, leafCol);
        if (isPine) {
          pushPyramid(pPos, pNorm, pCol, pt.x, pt.y + trunkH * 0.7 + canopyH * 0.45, pt.z, canopyR * 0.72, canopyH * 0.75, 5, rot + 0.5, [0.18, 0.40, 0.24]);
        }
        props3d++;
      } else if (cat === "cities" || cat === "topdown" || cat === "tavern" || cat === "military" || cat === "rural" || id.includes("keep") || id.includes("tower") || id.includes("house") || id.includes("tent") || id.includes("pavilion")) {
        // 3D Building / Keep / Tent (stone or timber walls + pitched roof!)
        const isKeep = id.includes("keep") || id.includes("castle") || id.includes("citadel") || id.includes("fort");
        const isTent = id.includes("tent") || id.includes("pavilion");
        const w = (isKeep ? 0.072 : isTent ? 0.044 : 0.052) * sc;
        const d = (isKeep ? 0.072 : isTent ? 0.044 : 0.042) * sc;
        const h = (isKeep ? 0.078 : isTent ? 0.022 : 0.038) * sc;
        const wallC = isTent ? [0.84, 0.78, 0.64] : isKeep ? [0.56, 0.54, 0.50] : [0.74, 0.69, 0.58];
        const roofC = isTent ? [0.72, 0.24, 0.20] : isKeep ? [0.34, 0.38, 0.46] : [0.66, 0.28, 0.20];
        pushBox(pPos, pNorm, pCol, pt.x, pt.y - 0.005, pt.z, w, h, d, rot, wallC);
        pushPyramid(pPos, pNorm, pCol, pt.x, pt.y + h - 0.005, pt.z, Math.max(w, d) * 0.74, isTent ? 0.040 * sc : 0.032 * sc, 4, rot + Math.PI * 0.25, roofC);
        props3d++;
      } else if (cat === "lights" || id.includes("fire") || id.includes("brazier") || id.includes("lava") || id.includes("lantern")) {
        // 3D Glowing Campfire / Brazier
        pushBox(pPos, pNorm, pCol, pt.x, pt.y - 0.003, pt.z, 0.026 * sc, 0.014 * sc, 0.026 * sc, rot, [0.35, 0.30, 0.28]);
        pushPyramid(pPos, pNorm, pCol, pt.x, pt.y + 0.008 * sc, pt.z, 0.018 * sc, 0.034 * sc, 5, 0, [0.98, 0.56, 0.14]);
        props3d++;
      } else if (cat === "nautical" || id.includes("ship") || id.includes("boat")) {
        // 3D Ship Hull + Sail
        const waterY = Math.max(pt.y, 0.002);
        pushBox(pPos, pNorm, pCol, pt.x, waterY, pt.z, 0.056 * sc, 0.016 * sc, 0.022 * sc, rot, [0.46, 0.30, 0.18]);
        pushBox(pPos, pNorm, pCol, pt.x, waterY + 0.016 * sc, pt.z, 0.006 * sc, 0.048 * sc, 0.032 * sc, rot, [0.92, 0.89, 0.80]);
        props3d++;
      } else {
        // 3D Crates, Boxes, Barrels, Ruins, Crystals, Boulders & General Props!
        const isCrystal = id.includes("crystal") || id.includes("obelisk") || cat === "magic";
        const isRock = id.includes("rock") || id.includes("rubble") || id.includes("ruin") || cat === "ruins";
        const boxCol = isCrystal ? [0.42, 0.78, 0.94] : isRock ? [0.48, 0.46, 0.44] : [0.64, 0.46, 0.26];
        const sz = (isRock ? 0.036 : 0.028) * sc;
        const sh = (isCrystal ? 0.056 : 0.026) * sc;
        if (isCrystal) {
          pushPyramid(pPos, pNorm, pCol, pt.x, pt.y - 0.004, pt.z, sz * 0.65, sh, 5, rot, boxCol);
        } else {
          pushBox(pPos, pNorm, pCol, pt.x, pt.y - 0.004, pt.z, sz, sh, sz, rot, boxCol);
        }
        props3d++;
      }
    }

    this.idxCount = indices.length;
    this.propVertCount = Math.floor(pPos.length / 3);
    this.lastStats = {
      verts: vertCount + this.propVertCount,
      tris: Math.round(indices.length / 3) + Math.round(this.propVertCount / 3),
      peakFt: Math.round(Math.max(0, maxH - eng.seaLevel) * 4200 * this.elevationScale),
      props3d,
    };

    if (!this.gl) return;
    const gl = this.gl;

    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, normals, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.elevBuf);
    gl.bufferData(gl.ARRAY_BUFFER, elev, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.propPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pPos), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.propNormBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pNorm), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.propColBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pCol), gl.STATIC_DRAW);

    const waterVerts = new Float32Array([
      -halfW, 0.002, -halfD,
      halfW, 0.002, -halfD,
      -halfW, 0.002, halfD,
      halfW, 0.002, -halfD,
      halfW, 0.002, halfD,
      -halfW, 0.002, halfD,
    ]);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.waterBuf);
    gl.bufferData(gl.ARRAY_BUFFER, waterVerts, gl.STATIC_DRAW);

    this._uploadMapTexture();
    this.render();
  }

  _uploadMapTexture() {
    if (!this.gl) return;
    const gl = this.gl;
    const off = document.createElement("canvas");
    off.width = 1024;
    off.height = 640;
    const octx = off.getContext("2d");
    // Render FULL 2D map (parchment, terrain, overlay, biomes, roads/rivers/walls & stamps!) onto the draped texture
    octx.drawImage(this.engine.parchmentCanvas, 0, 0, off.width, off.height);
    octx.drawImage(this.engine.terrainCanvas, 0, 0, off.width, off.height);
    if (this.engine.studioMode !== "world") {
      octx.drawImage(this.engine.modeOverlayCanvas, 0, 0, off.width, off.height);
    }
    octx.drawImage(this.engine.biomeCanvas, 0, 0, off.width, off.height);
    octx.save();
    octx.scale(off.width / this.engine.mapW, off.height / this.engine.mapH);
    if (this.engine.settings.showSplines) this.engine.drawSplines(octx);
    if (this.engine.settings.showStamps) this.engine.drawStamps(octx);
    octx.restore();

    gl.bindTexture(gl.TEXTURE_2D, this.mapTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
  }

  render() {
    const gl = this.gl;
    if (!gl || !this.prog || !this.idxCount) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width * dpr));
    const h = Math.max(240, Math.floor(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }

    gl.viewport(0, 0, w, h);
    gl.clearColor(0.11, 0.14, 0.19, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const eyeX = this.target[0] + Math.cos(this.pitch) * Math.sin(this.yaw) * this.distance;
    const eyeY = this.target[1] + Math.sin(this.pitch) * this.distance;
    const eyeZ = this.target[2] + Math.cos(this.pitch) * Math.cos(this.yaw) * this.distance;

    const proj = mat4Perspective((44 * Math.PI) / 180, w / h, 0.05, 40.0);
    const view = mat4LookAt([eyeX, eyeY, eyeZ], this.target, [0, 1, 0]);
    const mvp = mat4Mul(proj, view);
    const sRad = (this.sunAngle * Math.PI) / 180;

    // 1. Draw Terrain Mesh
    gl.useProgram(this.prog);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.prog, "uMvp"), false, mvp);
    gl.uniform1i(gl.getUniformLocation(this.prog, "uShadeMode"), this.shadeMode);
    gl.uniform1f(gl.getUniformLocation(this.prog, "uSeaLevel"), this.engine.seaLevel);
    gl.uniform1f(gl.getUniformLocation(this.prog, "uMist"), this.mistAmount);
    gl.uniform3f(gl.getUniformLocation(this.prog, "uSunDir"), Math.cos(sRad), 0.72, Math.sin(sRad));

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.mapTex);
    gl.uniform1i(gl.getUniformLocation(this.prog, "uMapTex"), 0);

    const bindAttr = (prog, name, buf, size) => {
      const loc = gl.getAttribLocation(prog, name);
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bindAttr(this.prog, "aPos", this.posBuf, 3);
    bindAttr(this.prog, "aNorm", this.normBuf, 3);
    bindAttr(this.prog, "aUv", this.uvBuf, 2);
    bindAttr(this.prog, "aElev", this.elevBuf, 1);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);
    gl.drawElements(gl.TRIANGLES, this.idxCount, gl.UNSIGNED_SHORT, 0);

    // 2. Draw Extruded 3D Trees, Buildings, Walls, Towers, Crates & Props!
    if (this.propProg && this.propVertCount > 0) {
      gl.useProgram(this.propProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.propProg, "uMvp"), false, mvp);
      gl.uniform3f(gl.getUniformLocation(this.propProg, "uSunDir"), Math.cos(sRad), 0.72, Math.sin(sRad));
      gl.uniform1f(gl.getUniformLocation(this.propProg, "uMist"), this.mistAmount);
      bindAttr(this.propProg, "aPos", this.propPosBuf, 3);
      bindAttr(this.propProg, "aNorm", this.propNormBuf, 3);
      bindAttr(this.propProg, "aCol", this.propColBuf, 3);
      gl.drawArrays(gl.TRIANGLES, 0, this.propVertCount);
    }

    // 3. Draw Translucent Water Plane
    if (this.showWater && this.waterProg) {
      gl.useProgram(this.waterProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.waterProg, "uMvp"), false, mvp);
      bindAttr(this.waterProg, "aPos", this.waterBuf, 3);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
  }
}
