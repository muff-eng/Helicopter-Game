// Every small drone in the game, one model each: nose along -z, origin near the centre of gravity. The MQ-84K has its own file (09_xmq84.js)
const DRN = { hull: M(0x5f676b, .58, .12), dark: M(0x33393d, .62, .15), pale: M(0xb4babb, .5, .08), belly: M(0x8b9396, .55, .08), olive: M(0x4f563f, .68, .05), oliveD: M(0x343a2b, .7, .05), seam: M(0x23282b, .7, .2), comp: M(0x1b1e20, .42, .25), mark: M(0xd7dbd8, .55), red: M(0xff3a26, .4, 0, 0, 1.5), green: M(0x3dff7a, .4, 0, 0, 1.5) };
// turning propellers and rotors: see-through discs over the real blades. L = [[x, y, z, radius, 1 = lies flat]]
const propBlur = L => {
  const P = []; for (const [x, y, z, r, up] of L) for (let i = 0; i < 28; i++) { const p = a => up ? [x + Math.cos(a) * r, y, z - Math.sin(a) * r] : [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; P.push(x, y, z, ...p(i / 28 * TAU), ...p((i + 1) / 28 * TAU)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const m = new T.Mesh(g, propBlur.m ||= new T.MeshBasicMaterial({ color: 0x24282b, transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide })); m.name = 'blur'; return m;
};
// blades of a propeller facing backwards, or of a rotor lying flat
const propBlades = (b, x, y, z, r, n, m, up) => { b.push(x, y, z, 0, up ? -PI / 2 : 0); for (let i = 0; i < n; i++) { b.push(0, 0, 0, 0, 0, i / n * TAU + .4); b.wing(null, null, m, { s: 5, secs: [[.04, .05, .3], [.35, .11, .2], [.8, .085, .11], [1, .035, .05]].map(([k, c, t]) => ({ p: [r * k, 0, -r * c], c: r * c * 2, t: r * t * .1 })), xf: b.xf(0, 0, 0, 0, .5) }); b.pop(); } b.pop(); };
// stabilised camera ball: yoke, ball, two lenses
const eyeBall = (b, x, y, z, r, C) => { b.cyl(x, y + r * .75, z, r * .7, r * .5, DRN.seam, { s: 18 }); for (const q of [-1, 1]) b.box(x + q * r * .98, y, z, r * .16, r * 1.5, r * .6, C, { c: 1, bv: r * .06 }); b.sph(x, y, z, r * .92, DRN.dark, { s: 20, t: 14 }); b.cyl(x - r * .25, y - r * .1, z - r * .74, r * .42, r * .24, OPTIC, { rx: -PI / 2, s: 18 }); b.tor(x - r * .25, y - r * .1, z - r * .96, r * .43, r * .06, WEDGE, { s: 18 }); b.cyl(x + r * .45, y + r * .22, z - r * .72, r * .2, r * .14, MAT.glassC, { rx: -PI / 2, s: 12 }); };
const DRONES = {
  // one-way drone the player steers: blended body, cranked wings, camera ball, pusher propeller. 2.8 m across
  link(b) {
    const { hull: H, dark: K, seam: S, comp: C, belly: B } = DRN, ring = (z, w, yb, yt) => ({ z, w, yb, yt, nt: 2.6, nb: 3.4 });
    b.loft([ring(-1.16, .012, -.03, .0), ring(-1.1, .06, -.07, .05), ring(-.95, .115, -.105, .095), ring(-.65, .15, -.125, .135), ring(-.2, .165, -.13, .16), ring(.3, .15, -.12, .15), ring(.68, .115, -.085, .125), ring(.92, .075, -.05, .09)], 30, H); b.loft([ring(-.62, .09, -.142, -.1), ring(-.3, .125, -.158, -.1), ring(.3, .12, -.15, -.1), ring(.6, .07, -.11, -.08)], 20, B);
    b.loft([ring(-.12, .05, .12, .17), ring(.06, .085, .12, .235), ring(.45, .08, .11, .215), ring(.82, .05, .06, .12)], 18, K); b.box(0, .178, -.105, .12, .045, .03, BORE, { c: 1 });
    eyeBall(b, 0, -.125, -.82, .075, H); b.cyl(0, .005, -1.13, .02, .08, C, { rx: -PI / 2, s: 10 });
    for (const q of [-1, 1]) {
      b.wing(null, null, H, { s: 12, secs: [[.09, .03, -.42, .74, .085], [.3, .035, -.2, .46, .06], [1.28, .075, .2, .23, .026]].map(([x, y, z, c, t]) => ({ p: [q * x, y, z], c, t })) }); b.wing({ p: [q * 1.27, .06, .2], c: .22, t: .02 }, { p: [q * 1.36, .22, .36], c: .1, t: .012 }, K);
      b.box(q * .72, .063, .245, .72, .008, .008, S, { c: 1, ry: -q * .19, rz: q * .045 }); b.box(q * .4, .058, .02, .012, .008, .36, S, { c: 1 }); b.sph(q * 1.3, .085, .2, .013, q < 0 ? DRN.red : DRN.green, { s: 8 });
      b.wing({ p: [q * .05, .06, .56], c: .3, t: .03 }, { p: [q * .4, .4, .82], c: .16, t: .014 }, H); b.box(q * .165, .02, -.3, .006, .05, .22, DRN.mark, { c: 1 }); b.box(q * .162, .03, -.48, .006, .11, .025, MAT.yellow, { c: 1 }); b.box(q * .155, .03, .22, .012, .05, .13, BORE, { c: 1 });
    }
    for (const z of [-.66, .1, .5]) b.box(0, z > .3 ? .2 : z > 0 ? .23 : .137, z, z > 0 ? .13 : .22, .005, .01, S, { c: 1 }); b.pipe([0, .15, -.36], [0, .29, -.3], .007, C, { s: 6 }); b.disc(0, .162, -.25, .035, DRN.mark, 14);
    b.cyl(0, .02, .92, .055, .05, WEDGE, { rx: PI / 2, s: 16 }); b.cyl(0, .02, .97, .042, .11, C, { rx: PI / 2, s: 16, r2: .008 }); propBlades(b, 0, .02, 1.0, .3, 3, C);
  },
  // loitering munition: square-shouldered tube, two pairs of swing-out wings, glass seeker. 1.2 m across
  loit(b) {
    const { olive: O, oliveD: K, seam: S, comp: C } = DRN; b.lathe([[.001, -.56], [.05, -.555], [.062, -.5], [.074, -.4], [.074, .34], [.062, .46], [.04, .53], [.001, .53]], O, { rx: PI / 2, s: 26 }); b.sph(0, 0, -.545, .052, MAT.glassC, { s: 18, t: 12 }); b.tor(0, 0, -.53, .054, .009, WEDGE, { s: 22 }); b.cyl(0, -.004, -.578, .018, .02, OPTIC, { rx: -PI / 2, s: 12 });
    zt(b, 0, 0, -.36, -.385, .0755, MAT.yellow, { s: 26 }); zt(b, 0, 0, -.41, -.418, .0755, S, { s: 26 }); zt(b, 0, 0, .1, .09, .0755, S, { s: 26 }); zt(b, 0, 0, .35, .325, .0755, S, { s: 26 }); b.box(0, .066, -.02, .06, .03, .62, K, { bv: .01 }); b.box(0, -.09, .02, .05, .025, .4, K, { bv: .008 });
    for (const q of [-1, 1]) { b.cyl(q * .03, .086, -.16, .034, .022, WEDGE, { s: 14 }); b.wing({ p: [q * .03, .1, -.21], c: .115, t: .016 }, { p: [q * .62, .1, -.15], c: .085, t: .009 }, K); b.box(q * .4, .103, -.095, .3, .004, .006, S, { c: 1, ry: -q * .07 }); b.wing({ p: [q * .03, .08, .29], c: .1, t: .014 }, { p: [q * .37, .08, .33], c: .07, t: .008 }, K); b.box(q * .6, .1, -.11, .025, .012, .09, DRN.mark, { c: 1 }); b.wing({ p: [q * .035, .05, .36], c: .11, t: .012 }, { p: [q * .11, .2, .4], c: .07, t: .007 }, K); b.box(q * .0745, .0, -.12, .004, .04, .2, DRN.mark, { c: 1 }); }
    b.cyl(0, 0, .53, .03, .03, WEDGE, { rx: PI / 2, s: 14 }); b.cyl(0, 0, .555, .02, .05, C, { rx: PI / 2, s: 12, r2: .004 }); propBlades(b, 0, 0, .57, .18, 2, C);
  },
  // high-flying recon drone: bulbous satellite nose, long thin wings, V-tail, camera ball. 14.8 m across
  recon(b) {
    const { pale: H, belly: B, seam: S, dark: K, comp: C } = DRN, r = (z, w, yb, yt, nt = 2.3) => ({ z, w, yb, yt, nt });
    b.loft([r(-4.3, .03, .02, .1), r(-4.15, .2, -.14, .3), r(-3.7, .4, -.27, .55), r(-3.1, .5, -.33, .72), r(-2.4, .5, -.36, .68), r(-1.4, .44, -.38, .48, 2.8), r(.6, .41, -.36, .42, 3), r(2.2, .36, -.28, .42, 3), r(3.2, .28, -.14, .36), r(3.75, .16, -.04, .2)], 36, H); b.loft([r(-3.0, .2, -.36, -.28), r(-1.8, .36, -.42, -.3, 3), r(1.4, .34, -.4, -.28, 3), r(2.4, .16, -.3, -.2)], 22, B);
    b.loft([r(.7, .12, .36, .46), r(1.0, .24, .36, .7, 3), r(2.0, .23, .34, .66, 3), r(3.0, .13, .28, .42)], 20, H); b.box(0, .57, .84, .36, .16, .1, BORE, { c: 1 });
    eyeBall(b, 0, -.52, -3.05, .27, H); b.pipe([0, .04, -4.28], [0, .04, -4.8], .018, MAT.steel, { s: 8 });
    for (const q of [-1, 1]) {
      b.wing(null, null, H, { s: 14, secs: [[.2, .1, -.55, 1.35, .2], [1.6, .15, -.3, 1.0, .13], [6.6, .34, .05, .62, .06], [7.35, .4, .2, .4, .035]].map(([x, y, z, c, t]) => ({ p: [q * x, y, z], c, t })) }); b.wing({ p: [q * 7.33, .39, .2], c: .4, t: .03 }, { p: [q * 7.5, .8, .5], c: .2, t: .02 }, K); b.wing({ p: [q * .14, .14, 2.65], c: 1.05, t: .11 }, { p: [q * 1.85, 1.5, 3.2], c: .58, t: .05 }, H);
      for (const [x0, x1] of [[1.8, 3.9], [4.1, 6.5]]) { const x = (x0 + x1) / 2; b.box(q * x, .3 + (x - 4) * .038, .55 + (x - 4) * .012, x1 - x0, .012, .02, S, { c: 1, rz: q * .038 }); b.box(q * x1, .24 + (x1 - 4) * .038, .62, .02, .06, .26, S, { c: 1 }); } b.sph(q * 7.4, .42, .22, .045, q < 0 ? DRN.red : DRN.green, { s: 8 }); b.box(q * .425, .12, -1.0, .02, .22, .9, DRN.mark, { c: 1 }); b.box(q * .5, .2, -2.7, .015, .3, .03, S, { c: 1 });
      // a slim pod on a pylon under each wing, wheels folded away behind small doors
      b.box(q * 2.4, -.02, .1, .06, .24, .5, H, { c: 1, bv: .015 }); b.lathe([[.001, -.8], [.07, -.72], [.11, -.45], [.11, .5], [.05, .75], [.001, .76]], B, { x: q * 2.4, y: -.2, z: .1, rx: PI / 2, s: 18 }); b.box(q * .2, -.4, .5, .24, .012, .9, S, { c: 1 }); b.box(q * 1.0, .85, 3.25, .5, .012, .02, S, { c: 1, rz: q * .67 });
    }
    b.wing({ p: [0, -.12, 2.9], c: .75, t: .08 }, { p: [0, -.85, 3.3], c: .4, t: .04 }, H); for (const z of [-2.2, -.7, 2.1]) b.box(0, z > 2 ? .655 : z < -2 ? .665 : .425, z, z > 2 ? .24 : .5, .012, .025, S, { c: 1 }); for (const z of [-1.1, .1]) b.pipe([0, .4, z], [0, .68, z + .12], .02, C, { s: 6 }); b.sph(0, -.43, 1.6, .05, DRN.red, { s: 8 });
    b.cyl(0, .08, 3.74, .15, .16, WEDGE, { rx: PI / 2, s: 20 }); b.cyl(0, .08, 3.9, .12, .34, K, { rx: PI / 2, s: 20, r2: .02 }); propBlades(b, 0, .08, 3.98, 1.15, 4, C);
  },
  // attack drone: carbon X-frame, armoured shell, camera, a warhead slung underneath. 4.2 m corner to corner
  quad(b) {
    const { hull: H, dark: K, comp: C, seam: S } = DRN, r = (z, w, yb, yt) => ({ z, w, yb, yt, nt: 3, nb: 3.4 }); b.loft([r(-.92, .1, -.02, .1), r(-.78, .27, -.1, .2), r(-.35, .4, -.15, .31), r(.35, .4, -.15, .33), r(.72, .27, -.1, .24), r(.86, .14, -.04, .12)], 28, K); b.loft([r(-.5, .14, .24, .33), r(-.25, .27, .24, .4), r(.35, .26, .24, .42), r(.62, .12, .2, .3)], 20, H);
    b.box(0, -.2, 0, .74, .1, 1.05, C, { c: 1, bv: .03 }); for (const z of [-.12, 0, .12]) b.box(0, .415, z, .3, .02, .05, S, { c: 1 }); b.pipe([.16, .38, .4], [.16, .78, .46], .012, C, { s: 6 }); b.cyl(-.14, .4, .36, .07, .07, DRN.mark, { s: 16 });
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = x * 1.28, Z = z * 1.28; b.pipe([x * .3, .02, z * .34], [X, .12, Z], .055, C, { s: 12 }); b.pipe([x * .3, -.1, z * .34], [x * .82, .05, z * .84], .028, C, { s: 8 }); b.box(x * .36, -.05, z * .4, .2, .17, .2, H, { bv: .04, ry: PI / 4 }); b.cyl(X, .02, Z, .13, .1, K, { s: 20, r2: .15 }); b.cyl(X, .12, Z, .15, .13, WEDGE, { s: 20 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.box(X + Math.cos(a) * .15, .14, Z + Math.sin(a) * .15, .02, .09, .02, S); } b.cyl(X, .25, Z, .05, .08, C, { s: 14, r2: .02 }); propBlades(b, X, .28, Z, .84, 2, C, 1); b.sph(X, -.0, Z, .04, z < 0 ? DRN.red : DRN.green, { s: 8 }); }
    for (const q of [-1, 1]) { b.path([[q * .3, -.16, -.3], [q * .5, -.56, -.36]], .024, C, 8); b.path([[q * .3, -.16, .3], [q * .5, -.56, .36]], .024, C, 8); b.pipe([q * .5, -.57, -.62], [q * .5, -.57, .62], .028, C, { s: 8 }); b.box(q * .402, .02, 0, .012, .1, .5, MAT.orange, { c: 1 }); }
    eyeBall(b, 0, -.13, -.84, .12, H); b.lathe([[.001, -.66], [.05, -.62], [.13, -.4], [.15, -.15], [.15, .3], [.08, .55], [.001, .56]], DRN.olive, { y: -.42, z: -.02, rx: PI / 2, s: 24 }); zt(b, 0, -.42, -.2, -.25, .153, MAT.yellow, { s: 24 }); for (const z of [-.12, .22]) b.tor(0, -.42, z, .155, .014, WEDGE, { s: 24 }); for (let i = 0; i < 4; i++) { b.push(0, -.42, .5, 0, 0, i / 4 * TAU + PI / 4); b.box(0, .06, 0, .012, .15, .2, DRN.oliveD); b.pop(); }
  },
  // the same strike drone with its wings folded along its back, for racks and rails. Light on detail: there are dozens in one bay
  folded(b, k = 1) { const { hull: H, dark: K, comp: C } = DRN; b.push(0, 0, 0, 0, 0, 0, k); b.loft([[-1.16, .02, -.03, 0], [-.95, .115, -.105, .095], [-.5, .155, -.13, .145], [.3, .15, -.12, .15], [.92, .075, -.05, .09]].map(([z, w, yb, yt]) => ({ z, w, yb, yt, nt: 2.6 })), 14, H); for (const q of [-1, 1]) { b.box(q * .085, .165, .16, .13, .025, 1.3, K, { bv: .008, rz: -q * .18 }); b.box(q * .1, .16, .7, .02, .16, .22, H, { rz: -q * .6 }); } b.sph(0, -.12, -.82, .075, OPTIC, { s: 10 }); b.box(0, .03, -.48, .325, .1, .03, MAT.yellow, { c: 1 }); b.cyl(0, .02, .92, .045, .12, C, { rx: PI / 2, s: 10, r2: .01 }); b.box(0, .02, 1.0, .5, .04, .015, C, { c: 1 }); b.pop(); }
};
// a whole flying drone: the model plus its turning propellers
const PROPS = { link: [[0, .02, 1.0, .3]], loit: [[0, 0, .57, .18]], recon: [[0, .08, 3.98, 1.15]], quad: [-1, 1].flatMap(x => [-1, 1].map(z => [x * 1.28, .3, z * 1.28, .86, 1])) };
const droneMesh = k => { const m = new T.Mesh((droneMesh[k] ||= mkMesh(DRONES[k])).geometry, uberMat); m.castShadow = m.receiveShadow = true; m.add(propBlur(PROPS[k])); return m; };
