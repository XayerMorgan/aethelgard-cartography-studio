/* ============================================================================
   Aethelgard Cartography Studio — Seeded PRNG & Multi-Octave Terrain Noise
   ============================================================================ */

export class SeededRNG {
  constructor(seed = 1337) {
    this.seed = (typeof seed === "string" ? SeededRNG.hashString(seed) : seed) >>> 0;
    this.state = this.seed || 0x9e3779b9;
  }

  static hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  next() {
    // Mulberry32
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + this.next() * (max - min);
  }

  int(min, max) {
    return Math.floor(this.range(min, max + 1));
  }

  pick(arr) {
    return arr[Math.floor(this.next() * arr.length)];
  }
}

export class Noise2D {
  constructor(seed = 1337) {
    const rng = new SeededRNG(seed);
    this.perm = new Uint8Array(512);
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      const tmp = p[i];
      p[i] = p[j];
      p[j] = tmp;
    }
    for (let i = 0; i < 512; i++) this.perm[i] = p[i & 255];
  }

  static fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  static lerp(a, b, t) {
    return a + t * (b - a);
  }

  static grad(hash, x, y) {
    const h = hash & 7;
    const u = h < 4 ? x : y;
    const v = h < 4 ? y : x;
    return ((h & 1) ? -u : u) + ((h & 2) ? -2.0 * v : 2.0 * v);
  }

  noise(x, y) {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = Noise2D.fade(xf);
    const v = Noise2D.fade(yf);

    const p = this.perm;
    const aa = p[p[X] + Y];
    const ab = p[p[X] + Y + 1];
    const ba = p[p[X + 1] + Y];
    const bb = p[p[X + 1] + Y + 1];

    const x1 = Noise2D.lerp(Noise2D.grad(aa, xf, yf), Noise2D.grad(ba, xf - 1, yf), u);
    const x2 = Noise2D.lerp(Noise2D.grad(ab, xf, yf - 1), Noise2D.grad(bb, xf - 1, yf - 1), u);
    return Noise2D.lerp(x1, x2, v) * 0.45 + 0.5; // normalized ~0..1
  }

  fbm(x, y, octaves = 5, lacunarity = 2.05, gain = 0.5) {
    let total = 0;
    let amp = 1;
    let freq = 1;
    let maxVal = 0;
    for (let i = 0; i < octaves; i++) {
      total += this.noise(x * freq, y * freq) * amp;
      maxVal += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return total / maxVal;
  }

  ridged(x, y, octaves = 4, lacunarity = 2.1, gain = 0.5) {
    let total = 0;
    let amp = 1;
    let freq = 1;
    let maxVal = 0;
    for (let i = 0; i < octaves; i++) {
      const n = this.noise(x * freq, y * freq);
      const r = 1.0 - Math.abs(n * 2.0 - 1.0);
      total += r * r * amp;
      maxVal += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return total / maxVal;
  }

  domainWarped(x, y, octaves = 5) {
    const qx = this.fbm(x + 5.2, y + 1.3, 3) - 0.5;
    const qy = this.fbm(x + 1.7, y + 9.2, 3) - 0.5;
    return this.fbm(x + qx * 1.4, y + qy * 1.4, octaves);
  }
}
