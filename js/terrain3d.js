/* ============================================================================
   Aethelgard Cartography Studio — 3D Topographical Terrain Extruder (v3.9.0)
   Zero-dependency WebGL 3D Outdoor Terrain Viewer & Elevation Sculptor
   Extrudes 2D outdoor heightmaps, mountain stamps, river valleys & road passes
   into interactive 3D topography for NWN2, Blender & Unity workflows.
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
    float hemi = 0.42 + 0.58 * ndotl;
    float slope = 1.0 - clamp(n.y, 0.0, 1.0);

    vec3 col;
    if (uShadeMode == 1) {
      // Draped 2D Map Art with subtle directional 3D hillshading
      vec3 texCol = texture2D(uMapTex, vUv).rgb;
      col = texCol * (0.64 + 0.48 * ndotl);
    } else if (uShadeMode == 2) {
      // Topographical Hypsometric Bands + Contour Lines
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
      // NWN2-Style Realistic Outdoor Relief (steep rocky cliffs, grassy highlands, alpine mist)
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

        // Steep slopes expose weathered NWN2 crag rock!
        float rockMask = smoothstep(0.14, 0.36, slope);
        col = mix(col, cliff * 0.92, rockMask * 0.85);
      }
      // Subtle tint blend from actual 2D biome/road art
      vec3 mapTint = texture2D(uMapTex, vUv).rgb;
      col = mix(col, mapTint, 0.18);
      col *= hemi;
    }

    // Atmospheric NWN2 alpine valley mist
    float fogAmt = clamp((vDist - 1.2) * 0.32 * uMist, 0.0, 0.82);
    vec3 fogCol = vec3(0.58, 0.64, 0.72);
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
  void main() { gl_FragColor = vec4(0.14, 0.42, 0.58, 0.56); }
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

export class Terrain3DViewer {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.engine = engine;
    this.gl = null;
    this.prog = null;
    this.waterProg = null;
    this.mapTex = null;

    // Interactive camera state
    this.yaw = -0.62;
    this.pitch = 0.56;
    this.distance = 2.45;
    this.target = [0, 0.08, 0];

    // Terrain extrusion settings
    this.elevationScale = 1.35;
    this.shadeMode = 0; // 0 = NWN2 Relief, 1 = Draped 2D Map, 2 = Topo Contours
    this.showWater = true;
    this.mistAmount = 0.55;
    this.sunAngle = 42;
    this.cols = 128;
    this.rows = 80;

    // Mesh buffers
    this.posBuf = null;
    this.normBuf = null;
    this.uvBuf = null;
    this.elevBuf = null;
    this.idxBuf = null;
    this.idxCount = 0;
    this.waterBuf = null;
    this.lastStats = { verts: 0, tris: 0, peakFt: 0 };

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
    this.waterProg = this._linkProgram(gl, WATER_VERT, WATER_FRAG);
    this.posBuf = gl.createBuffer();
    this.normBuf = gl.createBuffer();
    this.uvBuf = gl.createBuffer();
    this.elevBuf = gl.createBuffer();
    this.idxBuf = gl.createBuffer();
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
      this.pitch = Math.max(0.14, Math.min(1.48, this.pitch + dy * 0.008));
      this.render();
    });
    const endDrag = () => { dragging = false; };
    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);
    this.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.distance = Math.max(0.75, Math.min(5.0, this.distance * (e.deltaY > 0 ? 1.09 : 0.92)));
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
   * Build 3D vertex mesh from the active outdoor 2D engine heightmap + mountain/hill boosts + river carving!
   */
  rebuildFromEngine() {
    const eng = this.engine;
    const cols = this.cols;
    const rows = this.rows;
    const aspect = eng.mapW / eng.mapH; // 1.6
    const halfW = aspect * 0.8;
    const halfD = 0.8;

    // 1. Sample base heightmap
    const elev = new Float32Array(cols * rows);
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      const mapY = v * eng.mapH;
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const mapX = u * eng.mapW;
        elev[r * cols + c] = eng.sampleHeight(mapX, mapY);
      }
    }

    // 2. Boost 3D elevation under placed Mountain & Hill stamps (so placed crags rise in 3D!)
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

    // 3. Carve gentle river valleys along River splines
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
              const carve = 0.045 * Math.exp(-d2 / (rad * rad * 0.6));
              elev[r * cols + c] = Math.max(0.05, elev[r * cols + c] - carve);
            }
          }
        }
      }
    }

    // 4. Build positions, UVs, normals & triangle indices
    const vertCount = cols * rows;
    const positions = new Float32Array(vertCount * 3);
    const normals = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const heightScale = 0.36 * this.elevationScale;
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

    // Smooth central-difference normals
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
        // Cross(dZ, dX) -> upward normal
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

    this.idxCount = indices.length;
    this.lastStats = {
      verts: vertCount,
      tris: Math.round(indices.length / 3),
      peakFt: Math.round(Math.max(0, maxH - eng.seaLevel) * 4200 * this.elevationScale),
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

    // Water quad at y = 0 (seaLevel)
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

    // Upload current 2D map snapshot as draped texture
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
    // Render clean 2D map into offscreen texture
    octx.drawImage(this.engine.parchmentCanvas, 0, 0, off.width, off.height);
    octx.drawImage(this.engine.terrainCanvas, 0, 0, off.width, off.height);
    if (this.engine.studioMode !== "world") {
      octx.drawImage(this.engine.modeOverlayCanvas, 0, 0, off.width, off.height);
    }
    octx.drawImage(this.engine.biomeCanvas, 0, 0, off.width, off.height);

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
    // NWN2 hazy alpine sky backdrop
    gl.clearColor(0.11, 0.14, 0.19, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const eyeX = this.target[0] + Math.cos(this.pitch) * Math.sin(this.yaw) * this.distance;
    const eyeY = this.target[1] + Math.sin(this.pitch) * this.distance;
    const eyeZ = this.target[2] + Math.cos(this.pitch) * Math.cos(this.yaw) * this.distance;

    const proj = mat4Perspective((44 * Math.PI) / 180, w / h, 0.05, 40.0);
    const view = mat4LookAt([eyeX, eyeY, eyeZ], this.target, [0, 1, 0]);
    const mvp = mat4Mul(proj, view);

    // Draw Terrain Mesh
    gl.useProgram(this.prog);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.prog, "uMvp"), false, mvp);
    gl.uniform1i(gl.getUniformLocation(this.prog, "uShadeMode"), this.shadeMode);
    gl.uniform1f(gl.getUniformLocation(this.prog, "uSeaLevel"), this.engine.seaLevel);
    gl.uniform1f(gl.getUniformLocation(this.prog, "uMist"), this.mistAmount);
    const sRad = (this.sunAngle * Math.PI) / 180;
    gl.uniform3f(gl.getUniformLocation(this.prog, "uSunDir"), Math.cos(sRad), 0.72, Math.sin(sRad));

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.mapTex);
    gl.uniform1i(gl.getUniformLocation(this.prog, "uMapTex"), 0);

    const bindAttr = (name, buf, size) => {
      const loc = gl.getAttribLocation(this.prog, name);
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bindAttr("aPos", this.posBuf, 3);
    bindAttr("aNorm", this.normBuf, 3);
    bindAttr("aUv", this.uvBuf, 2);
    bindAttr("aElev", this.elevBuf, 1);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);
    gl.drawElements(gl.TRIANGLES, this.idxCount, gl.UNSIGNED_SHORT, 0);

    // Draw translucent Water Plane
    if (this.showWater && this.waterProg) {
      gl.useProgram(this.waterProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.waterProg, "uMvp"), false, mvp);
      const loc = gl.getAttribLocation(this.waterProg, "aPos");
      if (loc >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.waterBuf);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
  }
}
