// Mountain building: land is pushed up, streams cut it down. Solved coarse to fine so valleys, spurs and gullies all join up.
class Flow {
  constructor(nx, nz, dx, x0, z0) { this.nx = nx; this.nz = nz; this.dx = dx; this.x0 = x0; this.z0 = z0; const n = this.n = nx * nz; this.h = new Float32Array(n); this.u = new Float32Array(n); this.s = new Float32Array(n); this.fix = new Uint8Array(n); this.a = new Float32Array(n); this.e = new Float32Array(n).fill(1); }
  // k = how fast streams cut, it = passes
  run(k, it) {
    const { nx, nz, n, dx, h, u, s, fix, a, e: ez } = this, rc = new Int32Array(n), hd = new Int32Array(n), nxt = new Int32Array(n), st = new Int32Array(n), q = Math.SQRT1_2, cell = dx * dx, J = new Float32Array(1024), jr = rng(5); for (let i = 0; i < 1024; i++) J[i] = 1 + (jr() - .5) * 1.3; // uneven rock keeps gullies from lining up with the grid
    for (let t = 0; t < it; t++) {
      hd.fill(-1); let m = 0;
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const c = j * nx + i; if (fix[c] || !i || !j || i === nx - 1 || j === nz - 1) { rc[c] = c; st[m++] = c; continue; } const H = h[c], w = Math.imul(c + 1, 0x9E3779B1) >>> 9; let b = 0, r = c, d;
        d = (H - h[c + 1]) * J[w & 1023]; if (d > b) { b = d; r = c + 1; } d = (H - h[c - 1]) * J[w + 151 & 1023]; if (d > b) { b = d; r = c - 1; } d = (H - h[c + nx]) * J[w + 307 & 1023]; if (d > b) { b = d; r = c + nx; } d = (H - h[c - nx]) * J[w + 449 & 1023]; if (d > b) { b = d; r = c - nx; }
        d = (H - h[c + nx + 1]) * J[w + 577 & 1023] * q; if (d > b) { b = d; r = c + nx + 1; } d = (H - h[c + nx - 1]) * J[w + 683 & 1023] * q; if (d > b) { b = d; r = c + nx - 1; } d = (H - h[c - nx + 1]) * J[w + 797 & 1023] * q; if (d > b) { b = d; r = c - nx + 1; } d = (H - h[c - nx - 1]) * J[w + 911 & 1023] * q; if (d > b) { b = d; r = c - nx - 1; }
        rc[c] = r; if (r === c) st[m++] = c; else { nxt[c] = hd[r]; hd[r] = c; }
      }
      for (let i = 0; i < m; i++) for (let c = hd[st[i]]; c >= 0; c = nxt[c]) st[m++] = c; // every cell after the one it drains into
      a.fill(cell); for (let i = m - 1; i >= 0; i--) { const c = st[i], r = rc[c]; if (r !== c) a[r] += a[c]; }
      for (let i = 0; i < m; i++) { const c = st[i], r = rc[c]; if (r === c) { if (!fix[c]) h[c] += u[c]; continue; } const o = r - c, L = o === 1 || o === -1 || o === nx || o === -nx ? dx : dx * Math.SQRT2, f = k * ez[c] * Math.sqrt(a[c]) / L, v = (h[c] + u[c] + f * h[r]) / (1 + f), g = h[r] + s[c] * L; h[c] = v < g ? v : g; }
    }
  }
  // soil creep: rounds off crests and slopes a little, leaves the streams alone
  creep(d, t, A) { const { nx, nz, h, fix, a } = this; for (; t > 0; t--) for (let j = 1; j < nz - 1; j++) { let c = j * nx + 1; for (let i = 1; i < nx - 1; i++, c++) if (!fix[c]) h[c] += d / (1 + a[c] / A) * ((h[c - 1] + h[c + 1] + h[c - nx] + h[c + nx]) * .2 + (h[c - nx - 1] + h[c - nx + 1] + h[c + nx - 1] + h[c + nx + 1]) * .05 - h[c]); } }
  // fill a finer grid from this one. w bends the copy so straight grid-aligned valleys start to wander
  to(f, k, w = 0) { const A = this[k], B = f[k], D = this.dx, q = 1 / (D * 4.3), a = D * w, N = Noise; for (let j = 0, c = 0; j < f.nz; j++) for (let i = 0; i < f.nx; i++, c++) { const x = f.x0 + i * f.dx, z = f.z0 + j * f.dx; B[c] = w ? this.at(A, x + (N.n(x * q, z * q + 40) + .5 * N.n(x * q * 2.3 + 9, z * q * 2.3)) * a, z + (N.n(x * q + 80, z * q) + .5 * N.n(x * q * 2.3, z * q * 2.3 + 60)) * a) : this.at(A, x, z); } }
  // smooth copy of a field at any point (cubic)
  at(F, x, z) { const { nx, nz, dx } = this, fx = clamp((x - this.x0) / dx, 1, nx - 2.001), fz = clamp((z - this.z0) / dx, 1, nz - 2.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, C = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); let o = (j - 1) * nx + i; const r = k => C(F[k - 1], F[k], F[k + 1], F[k + 2], u); return C(r(o), r(o + nx), r(o + 2 * nx), r(o + 3 * nx), v); }
}
const Relief = {
  // how strongly the land rises here, 0 in the lowlands
  mask(x, z) { const m = sstep(-1900, -4900, z + Noise.n(x / 3100, z / 3100 + 3) * 850 + (x > 2500 ? (x - 2500) * .16 : 0)); return m && x > 12000 ? m * (1 - sstep(5300, 6500, .55 * x + .83 * z)) : m; },
  // calmer ground around settlements and airfields
  calm(x, z) { let k = 1; for (const l of LOCS) { if (l.peak || l.kind === 'wild') continue; const R = l.calm || (l.rx ? 1900 : l.r * 2.2 + 170), dx = x - l.x, dz = z - l.z; let d = (dx * dx + dz * dz) / (R * R); if (l.rx > 600 && d < 40) { const c = Math.cos(l.yaw), s = Math.sin(l.yaw), u = Math.max(0, Math.abs(dx * c - dz * s) - 3000), v = (dx * s + dz * c) * 1.15; d = (u * u + v * v) / (R * R); } if (d < 6) k *= 1 - .95 * Math.exp(-Math.pow(d, 1.7)); } return k; },
  lift(x, z) { const m = this.mask(x, z); if (m <= 0) return 0; const N = Noise, a = N.fbm(x / 4300 + 11, z / 4300 + 7, 3), b = N.n(x / 1300 + 3, z / 1300); return m * Math.max(.22, .72 + a * 1.2 + b * .2) * this.calm(x, z) * lerp(1, .32, Zone.in(x, z)) * (1 + .35 * sstep(-3600, -5200, z) * sstep(-9400, -7400, z)); },
  LV: [[512, 40, 2.4], [256, 26, 1.6], [128, 18, .8], [64, 12, .3], [32, 6, .12], [16, 3, .06]], UK: 138,
  async build(prog) {
    const W = World, N = Noise, R = 36864, S1 = 512; let g = null; // coarse grids reach past the edge of the map, 32 m covers the map, 16 m its middle
    for (const [dx, it, k] of this.LV) {
      const x0 = dx < 32 ? -CW - 512 : dx < 64 ? -WH - 512 : -R, z0 = x0, f = new Flow(Math.round(-x0 * 2 / dx) + 1, Math.round((S1 - z0) / dx) + 1, dx, x0, z0), top = dx > 64;
      if (top) for (let j = 0, c = 0; j < f.nz; j++) for (let i = 0; i < f.nx; i++, c++) { const x = x0 + i * dx, z = z0 + j * dx; f.u[c] = this.lift(x, z); const q = sat(N.fbm(x / 2100 + 40, z / 2100, 5) * 1.25 + .5); f.s[c] = lerp(.36, 1.12, q); f.e[c] = lerp(1.75, .5, q); }
      else { g.to(f, 'u'); g.to(f, 's'); g.to(f, 'e'); }
      if (g) g.to(f, 'h', 1.25); const amp = [0, 16, 13, 9, 3.4, 1][Math.log2(512 / dx)], w = 1 / (dx * 2.6);
      for (let j = 0, c = 0; j < f.nz; j++) for (let i = 0; i < f.nx; i++, c++) {
        const x = x0 + i * dx, z = z0 + j * dx; if (z > -900 || this.mask(x, z) < .06 || W.wetD(x, z) < 25) { f.fix[c] = 1; f.h[c] = Math.max(5, W.low(x, z)); } else if (g) f.h[c] += N.n(x * w + 9, z * w) * amp; else f.h[c] = W.low(x, z) + (N.n(x / 1700, z / 1700) + 1) * 12;
      }
      const U = f.u.slice(); for (let c = 0; c < f.n; c++) f.u[c] *= k * this.UK; f.run(k, it); f.u = U; f.creep(dx > 64 ? .35 : .5, dx > 64 ? 1 : 2, dx * dx * 22); if (dx === 64) this.far = f; if (dx === 32) this.g2 = f; g = f; if (prog) await prog(dx);
    }
    this.g = g;
  }
};
