// Site-404: a containment facility nobody has heard of, far up in the north-west corner. It is on no map until someone lands there.
// The setting (SCP Foundation, Mobile Task Forces, object classes, emblem) comes from the SCP Wiki community, CC BY-SA 3.0, https://scp-wiki.wikidot.com
const SCPW = M(0x9a9c98, .92, 0, PAT.conc), SCPD = M(0x5d6164, .9, 0, PAT.conc), SCPS = M(0x3a3f43, .5, .7, PAT.metalplate), SCPL = M(0xff4a30, .4, 0, 0, 1.6);
// the emblem: a ring, an inner circle and three arrows pointing in. Drawn flat, face up
const scpMark = (b, x, y, z, r, m, rx = 0) => { b.push(x, y, z, 0, rx); b.disc(0, 0, 0, r, m, 48, r * .86); b.disc(0, 0, 0, r * .55, m, 36, r * .46); for (let i = 0; i < 3; i++) { b.push(0, 0, 0, i / 3 * TAU + PI); b.flat(0, .004, r * .69, r * .15, r * .5, m); b.flat(0, .004, r * 1.0, r * .34, r * .16, m); b.push(0, .008, r * .36, 0); b.quad([-r * .2, 0, r * .17], [r * .2, 0, r * .17], [r * .004, 0, -r * .15], [-r * .004, 0, -r * .15], m); b.pop(); b.pop(); } b.pop(); };
Sites.scp = function (s, r) {
  const b = s.B, D = s.D;
  Sites.apron(s, 0, 62, 176, 104, MAT.apron); Sites.apron(s, 0, -4, 26, 34, MAT.apron); s.pad('lz', -56, 48, 14); s.pad('lz', 56, 48, 14); s.pad('cargo', -34, 96, 7); s.pad('cargo', -62, 94, 7); s.pad('drop', 46, 96, 9); s.keep(0, 60, 60);
  scpMark(D, 0, .09, 56, 11, MAT.white);
  // the entrance: a sloped concrete block dug into the plateau, with one very large door
  const Z = -46; b.prof([[-31, 0], [-25, 12], [21, 12], [24, 9], [24, 0]].map(([z, y]) => [z, y]), 78, SCPW, { x: 0, y: 0, z: Z, bv: 0 }); for (const q of [-1, 1]) { b.box(q * 41, 0, Z - 2, 5, 13.4, 50, SCPD, { bv: .2 }); b.box(q * 17, 0, Z + 25, 4, 10.4, 5, SCPD, { bv: .15 }); b.box(q * 29, 6.6, Z + 24.1, 12, 1.1, .3, MAT.glass); }
  b.box(0, 9.2, Z + 25, 38, 1.8, 5, SCPD, { bv: .15 }); b.box(0, 0, Z + 24.3, 30, 9.2, .7, MAT.hazard); for (const q of [-1, 1]) { b.box(q * 6.6, 0, Z + 24.8, 13, 8.6, .7, SCPS, { bv: .06 }); for (let i = 0; i < 4; i++) D.box(q * 6.6, 1.1 + i * 2, Z + 25.2, 12.4, .3, .2, MAT.dsteel); D.box(q * 1.2, 3.4, Z + 25.3, 1.1, 1.8, .24, MAT.yellow); D.box(q * 14.2, 8.5, Z + 27.4, .5, .5, .4, SCPL); }
  scpMark(b, 0, 13.6, Z + 24.4, 3.4, MAT.white, PI / 2); b.box(0, 10.4, Z + 23.9, 9, 7, .8, SCPD, { bv: .1 }); s.col(0, Z - 2, 87, 52, 13);
  for (let i = 0; i < 5; i++) { b.cyl(-24 + i * 12, 12, Z - 14, 1.6, 2.2, MAT.galv, { s: 16 }); b.cyl(-24 + i * 12, 14.2, Z - 14, 2, .5, SCPS, { s: 16 }); }
  // containment silos, joined to the block by sealed passages
  for (const [x, z, n] of [[-78, -92, 1], [0, -128, 2], [78, -92, 3]]) { b.cyl(x, -.4, z, 17, 1.6, SCPD, { s: 36 }); b.cyl(x, 1, z, 15, 13, SCPW, { s: 36, r2: 14.4 }); b.cyl(x, 14, z, 14.8, 1, SCPS, { s: 36 }); b.sph(x, 14.8, z, 13.6, SCPW, { s: 28, t: 10, half: 1, sy: .28 }); for (const y of [4, 8.6]) b.tor(x, y, z, 15, .3, MAT.dsteel, { rx: PI / 2, s: 36 }); b.cyl(x, 11.4, z, 14.72, .9, MAT.hazard, { s: 36 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; D.box(x + Math.cos(a) * 14.6, 15, z + Math.sin(a) * 14.6, .5, .6, .5, SCPL); s.lamps.push(s.w(x + Math.cos(a) * 14.6, z + Math.sin(a) * 14.6, 15)); } for (let i = 0; i < n; i++) b.box(x - (n - 1) * .9 + i * 1.8, 8.9, z + 14.9, .7, 2.1, .4, MAT.white); s.col(x, z, 27, 27, 18); }
  for (const q of [-1, 1]) b.box(q * 55, 0, -78, 34, 4.6, 7, SCPD, { ry: q * .62, bv: .2 }); b.box(0, 0, -94, 8, 5, 40, SCPD, { bv: .2 });
  // surface buildings
  s.flats(112, -14, 34, 14, 3, PI / 2, tint(MAT.plaster, 0xa3a7a6)); s.shed(-116, 2, 34, 20, 7, PI / 2, { wall: MAT.corrG, roof: SCPS, doors: 3, doorM: SCPS }); s.shed(114, 46, 20, 14, 5, -PI / 2, { wall: SCPW, roof: SCPS, doors: 2, doorM: SCPS }); s.dome(-124, -52, 8, 5); s.mast(124, -62, 38, 3); s.mast(-104, -120, 24, 1);
  for (let i = 0; i < 3; i++) s.tank(-128 + i * 12, 46, 4.4, 6, 0xb9bcba); s.fuelPt = s.w(-104, 50); s.drum(-98, 58, 6, 0x33383c);
  for (let i = 0; i < 4; i++) s.veh(i % 2 ? 'truck6' : 'hmmwv', -98, -14 + i * 9, PI / 2, 0x26292c, { body: 'canvas', gun: 1 }); for (let i = 0; i < 2; i++) s.veh('van', 94, 26 + i * 7, -PI / 2, 0x1d2023); for (let i = 0; i < 5; i++) s.container(-14 + i * 7, 128, PI / 2, r.int(1, 2)); s.crateStack(74, 104); s.crateStack(-82, 108);
  // two fences, watchtowers, one gate with no road behind it
  s.ring(180, [PI / 2], 3.4); s.ring(168, [PI / 2], 3.4); for (let i = 0; i < 6; i++) { const a = PI / 6 + i / 6 * TAU; if (Math.abs(a - PI / 2) < .1) continue; s.tower(Math.cos(a) * 160, Math.sin(a) * 160, -a - PI / 2, 7); } s.gate(PI / 2, 174); for (const q of [-1, 1]) { s.jersey(q * 9, 152, .4 * q, 2); s.bunker(q * 26, 150, 0); }
  for (const [x, z, a] of [[-88, 20, .8], [88, 20, -.8], [-88, 108, 2.4], [88, 108, -2.4], [34, -14, 0], [-60, -66, 2.4], [60, -66, -2.4]]) s.flood(x, z, 14, a); s.windsock(86, 78); s.flag(-22, -8, 11);
  for (const p of [[-20, 0], [20, 0], [-90, 30], [92, 4], [-40, 74], [40, 74], [0, 110], [-70, -60], [70, -60], [14, 146], [-14, 146], [96, 60]]) s.post(...p);
};
