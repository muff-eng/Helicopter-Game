// Small fittings on every airframe: swept blade antennas, satnav domes, formation light strips, static wicks, wipers, pitot tubes, grab handles,
// filler caps, tie-down rings, drain masts and static ports. Each is dropped onto the real skin by casting a line at it, so nothing floats or sinks in.
// Numbers are metres in the model: z aft of the centre of gravity, y above the ground, x to the right
const DRESS = {
  uh60: { e: [[5.85, 1.6, .5], [9.55, 3.3, .42], [-3.75, 1.02, .34]], d: [[5.35, 0, .1], [-1.15, .34, .08]], w: [[1.5, 1.5], [1.85, 1.5], [2.15, 1.5], [0, 2.3], [0, 2.8], [0, 3.3]], wp: [[.66, 1.62, .4, 2.0]], h: [[-3.22, 1.32, .3, 1], [-1.95, 1.62, .34, 1]], c: [[2.55, 1.62, .075]], r: [[-2.45, .66], [2.35, .68]], k: [[1.1, .32], [2.75, -.3], [3.05, .22]], s: [[-3.35, 1.55]], soot: [3.1, 2.3, 3.4, .5] },
  ch47: { e: [[-5.15, 2.72, .5], [6.15, 2.5, .5], [6.6, 4.62, .5]], d: [[-.35, .3, .12], [3.0, 0, .12]], w: [[0, 3.75], [0, 4.2], [0, 4.7]], h: [[-5.72, 1.95, .5, 1], [-5.3, 1.35, .3, 1]], c: [[-1.2, 1.2, .08]], r: [[-5.0, .72], [3.9, .75]], k: [[-4.1, .5], [.9, -.45], [2.6, .4], [3.4, -.3]], s: [[-6.0, 1.5]], soot: [6.9, 4.0, 1.4, .5] },
  ch53: { e: [[-5.3, 1.5, .5], [8.4, 2.82, .45], [11.9, 4.1, .5]], d: [[6.2, 0, .12]], w: [[0, 4.0], [0, 4.5], [0, 5.0], [0, 5.5]], h: [[-4.55, 2.0, .5, 1], [-2.62, 2.0, .5, 1]], c: [[2.4, 1.15, .08]], r: [[-5.4, .72], [3.9, .75]], k: [[-2.2, .5], [.9, -.45], [2.2, .4]], s: [[-6.2, 1.55]], soot: [1.6, 3.15, 3.6, .55] },
  v22: { e: [[-5.75, 1.42, .4], [6.3, 2.62, .5], [9.25, 3.35, .45]], d: [[-2.2, .3, .11], [6.7, 0, .1]], ws: [[9.2, 2.4], [9.2, 3.2], [9.2, 4.1]], h: [[-4.86, 1.9, .5, 1], [-3.2, 1.9, .5, 1]], c: [[-1.6, 1.05, .08]], r: [[-5.1, .7], [2.7, .75]], k: [[-1.2, .4], [.8, -.4], [2.9, .3]], s: [[-6.9, 1.5]] },
  mh6: { e: [[2.48, 1.62, .2], [4.0, 1.68, .2]], d: [[.9, 0, .06]], w: [[0, 2.0], [0, 2.4]], h: [[.86, 1.72, .22, 0], [1.2, .92, .2, 1]], c: [[1.52, 1.52, .05]], k: [[.55, .16], [.95, -.12]], p: [[-1.72, .66, .26]], s: [[-1.1, .66, .6]], soot: [1.75, 1.42, 1.6, .22] },
  oh58: { e: [[2.35, 1.62, .26], [4.45, 1.66, .2]], d: [[2.9, 0, .06]], w: [[0, 1.95], [0, 2.35]], wp: [[.5, 1.62, .26, 1.98]], h: [[.12, 1.45, .3, 1], [-1.12, 1.05, .22, 0]], c: [[.92, 1.0, .05]], k: [[.5, .2], [.85, -.16]], s: [[-1.86, 1.32, .6]], soot: [1.35, 2.1, 1.5, .28] },
  ah64: { d: [[4.3, 0, .08]], w: [[1.0, 1.42], [1.45, 1.42], [0, 2.4], [0, 2.9], [0, 3.3]], h: [[-1.02, 2.3, .26, 1]], c: [[2.0, 1.78, .07]], r: [[2.35, 1.2]], k: [[1.6, .22], [2.0, -.18]], s: [[-3.4, 1.4]], soot: [2.7, 2.25, 2.6, .4] },
  // nothing sticks out of a Comanche: stub probes and a flush filler cap only
  rah66: { p: [[-4.55, 1.42, .16]], c: [[3.0, 1.72, .06]] },
  ch180: { e: [[-10.3, 1.75, .8], [9.9, 4.25, .8], [13.4, 6.2, .8]], d: [[-1.2, 0, .18], [6.0, .5, .14]], w: [[1.4, 4.7], [2.6, 4.7]], ws: [[14.2, 4.4], [14.2, 5.3], [14.2, 6.3]], h: [[-9.55, 2.4, .8, 1], [-8.0, 2.4, .8, 1]], c: [[-6.0, 1.9, .1], [5.3, 1.9, .1]], r: [[-9.4, .95], [5.9, .95]], k: [[-8.2, .8], [2.1, -.9], [3.0, .7], [5.2, -.6]], p: [[-12.6, 1.85, .4]], s: [[-11.7, 1.5]] },
  c130: { e: [[-6.6, 2.1, .6], [8.3, 4.15, .8]], d: [[-7.2, 0, .16], [6.6, 0, .14]], h: [[-8.42, 2.0, .5, 1], [-7.2, 2.0, .5, 1]], c: [[-2.2, 1.15, .09]], r: [[-9.2, .95], [4.6, .95]], k: [[-6.2, .6], [-3.1, -.5], [4.4, .5]], s: [[-10.2, 1.7]] },
  c17: { e: [[-15.6, 3.2, .9], [12.6, 5.4, 1.0]], d: [[-12.4, 0, .22], [10.6, 0, .18]], h: [[-17.6, 2.7, .7, 1], [-15.7, 2.7, .7, 1]], c: [[-8.4, 2.0, .12]], r: [[-20.2, 1.3], [-10.4, 1.05]], k: [[-15.4, .9], [-9.2, -.8], [4.6, .8]], s: [[-20.6, 2.6]] }
};
DRESS.mh60r = { ...DRESS.uh60, e: [[6.35, 1.42, .4], ...DRESS.uh60.e.slice(1)], d: [[-1.15, .34, .08]], w: [[1.5, 1.5], [1.85, 1.5], [2.15, 1.5], [0, 2.3], [0, 2.8], [0, 3.3]] };
const ELS = M(0xb4c987, .55, 0, 0, .22);
const Dress = {
  // nearest skin along an axis (0 x, 1 y, 2 z) seen from its s = +1 or -1 end, at a on the lower and b on the higher of the other two axes. F: flat list, k floats a corner, I: optional indices
  hit(F, k, n, I, ax, s, a, b, R) {
    const p = ax === 0 ? 1 : 0, q = ax === 2 ? 1 : 2; for (let i = 0; i + 2 < n; i += 3) {
      const A = (I ? I[i] : i) * k, B = (I ? I[i + 1] : i + 1) * k, C = (I ? I[i + 2] : i + 2) * k, ax0 = F[A + p] - a, bx = F[B + p] - a, cx = F[C + p] - a; if (ax0 > 0 && bx > 0 && cx > 0 || ax0 < 0 && bx < 0 && cx < 0) continue; const ay = F[A + q] - b, by = F[B + q] - b, cy = F[C + q] - b; if (ay > 0 && by > 0 && cy > 0 || ay < 0 && by < 0 && cy < 0) continue;
      const u = bx * cy - by * cx, v = cx * ay - cy * ax0, w = ax0 * by - ay * bx, d = u + v + w; if (Math.abs(d) < 1e-9 || u / d < 0 || v / d < 0 || w / d < 0) continue; const t = (u * F[A + ax] + v * F[B + ax] + w * F[C + ax]) / d; if (R && (t - R.t) * s <= 0) continue;
      const e = [0, 1, 2].map(j => F[B + j] - F[A + j]), f = [0, 1, 2].map(j => F[C + j] - F[A + j]), N = V3(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]).normalize(); if (N.getComponent(ax) * s < 0) N.negate(); R = { t, N };
    } return R;
  },
  // blade antenna, base at the skin: d = 1 up, -1 down
  fin(b, x, y, z, h, l, mat, d = 1) { b.prof([[-l * .5, -.05 * d], [l * .02, h * d], [l * .42, h * d], [l * .5, -.05 * d]], .034, mat, { x, y, z, bv: .006 }); b.box(x, y - (d > 0 ? .015 : .012), z, .1, .027, l * 1.25, mat, { bv: .01 }); },
  build(m, type, S, B, ODd) {
    const D = DRESS[type], miss = this.miss = [], SK = [S.P, 3, S.P.length / 3, null], BK = [B.F, 15, B.I.length, B.I], on = (ax, s, a, b) => this.hit(...SK, ax, s, a, b), any = (ax, s, a, b) => this.hit(...BK, ax, s, a, b, on(ax, s, a, b)); const F = []; const jobs = []; // cast everything first: building grows the list being searched
    for (const [x, z, h, l, d = 1] of m.ant) { const r = on(1, d, x, z); r ? jobs.push(() => this.fin(B, x, r.t, z, h, l, ODd, d)) : miss.push(['ant', x, z]); } if (!D) return;
    // a part lying on the side: local x out of the skin, z aft
    const side = (r, q, y, z, f) => { const N = r.N; jobs.push(() => { B.push(r.t, y, z, Math.atan2(-N.z, N.x * q) * q + (q < 0 ? PI : 0), 0, Math.asin(clamp(N.y, -1, 1))); f(q); B.pop(); }); }, both = (n, y, z, f) => { for (const q of [-1, 1]) { const r = on(0, q, y, z); r ? side(r, q, y, z, f) : miss.push([n, y, z]); } };
    for (const [z, y, l] of D.e || []) both('e', y, z, () => { B.box(0, -.045, 0, .026, .09, l + .05, ODd, { bv: .006 }); B.box(.006, -.028, 0, .026, .056, l, ELS, { bv: .006 }); });
    for (const [z, y, l, v] of D.h || []) both('h', y, z, () => { const a = v ? [0, -l / 2, 0] : [0, 0, -l / 2], b = v ? [0, l / 2, 0] : [0, 0, l / 2], o = p => [.055, p[1], p[2]]; B.pipe([-.02, a[1], a[2]], o(a), .011, ODd); B.pipe(o(a), o(b), .011, ODd); B.pipe([-.02, b[1], b[2]], o(b), .011, ODd); });
    for (const [z, y, R] of D.c || []) { const r = on(0, 1, y, z); r ? side(r, 1, y, z, () => { B.cyl(-.01, 0, 0, R * 1.35, .018, ODd, { rz: -PI / 2, s: 20 }); B.cyl(0, 0, 0, R, .018, MAT.dsteel, { rz: -PI / 2, s: 20 }); B.box(.016, -.012, 0, .012, .024, R * 1.5, MAT.red, { bv: .004 }); }) : miss.push(['c', y, z]); }
    for (const [z, y] of D.r || []) both('r', y, z, () => { B.box(-.01, -.05, 0, .03, .1, .1, ODd, { bv: .008 }); B.tor(.03, -.02, 0, .042, .011, MAT.yellow, { s: 12 }); });
    for (const [z, y, k = 1] of D.s || []) both('s', y, z, () => { B.cyl(-.006, 0, 0, .055 * k, .012, MAT.alu, { rz: -PI / 2, s: 16 }); for (let i = 0; i < 4; i++) B.cyl(.003, Math.cos(i * PI / 2) * .022 * k, Math.sin(i * PI / 2) * .022 * k, .006 * k, .006, MAT.black, { rz: -PI / 2, s: 6 }); });
    for (const [z, y, l] of D.p || []) both('p', y, z, () => { B.pipe([-.03, 0, 0], [.09, 0, -.03], .014, ODd, { r2: .011 }); B.pipe([.09, 0, -.02], [.09, 0, -.03 - l], .011, MAT.steel, { r2: .007 }); });
    for (const [z, x] of D.k || []) { const r = on(1, -1, x, z); r ? jobs.push(() => { B.pipe([x, r.t + .03, z], [x, r.t - .07, z + .05], .012, MAT.gun); B.pipe([x + .05, r.t + .03, z], [x + .05, r.t - .05, z + .04], .009, MAT.alu); }) : miss.push(['k', x, z]); }
    for (const [z, x, R] of D.d || []) { const r = on(1, 1, x, z); r ? jobs.push(() => { B.cyl(x, r.t - .02, z, R * 1.15, .032, ODd, { s: 20 }); B.sph(x, r.t + .008, z, R, M(0xc9cabf, .6), { s: 18, t: 10, sy: .42 }); }) : miss.push(['d', x, z]); }
    const wick = (x, y) => { const r = any(2, 1, x, y); r ? jobs.push(() => { B.pipe([x, y, r.t - .03], [x, y, r.t + .05], .008, MAT.alu); B.pipe([x, y, r.t + .04], [x, y - .012, r.t + .2], .0045, MAT.black, { s: 4 }); }) : miss.push(['w', x, y]); };
    for (const [x, y] of D.w || []) for (const q of x ? [-1, 1] : [1]) wick(x * q, y); for (const [z, y] of D.ws || []) for (const q of [-1, 1]) { const r = any(0, q, y, z); r ? wick(r.t - q * .05, y) : miss.push(['ws', y, z]); }
    for (const [x0, y0, x1, y1] of D.wp || []) for (const q of [-1, 1]) { const P = [0, .45, 1].map(t => { const x = lerp(x0, x1, t) * q, y = lerp(y0, y1, t), r = on(2, -1, x, y); return r && V3(x, y, r.t).addScaledVector(r.N, .035).toArray(); }); P.every(Boolean) ? jobs.push(() => { const [a, b, c] = P; B.sph(...a, .035, MAT.gun, { s: 10 }); B.pipe(a, b, .011, MAT.gun); B.pipe(b, c, .008, MAT.gun); const n = V3(...c).sub(V3(...b)).multiplyScalar(.95); const p = V3(...b).lerp(V3(...c), .45); B.pipe(p.clone().sub(n).toArray(), p.clone().add(n).toArray(), .009, MAT.rubber, { s: 5 }); }) : miss.push(['wp', x0, y0]); }
    for (const f of jobs) f();
  },
  // exhaust stain down the side behind the jet pipes
  soot(p, type, S0, wear) { const s = DRESS[type]?.soot; if (!s) return; const [z, y, l, h] = s, x0 = z + S0; p.sides(g => { g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 26; i++) { const f = (i * .618) % 1, o = (f - .5) * h, L = l * (.45 + .55 * ((i * .377) % 1)), a = (.05 + wear * .09) * (1 - Math.abs(f - .5) * 1.3), q = g.createLinearGradient(x0, 0, x0 + L, 0); q.addColorStop(0, 'rgba(14,12,9,0)'); q.addColorStop(.12, `rgba(14,12,9,${a})`); q.addColorStop(1, 'rgba(14,12,9,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x0 + L / 2, y + o - .03 * l * f, L / 2, h * .2, -.02, 0, TAU); g.fill(); } }, 0); }
};
