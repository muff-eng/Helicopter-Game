// Procedural textures. One tileable RGBA noise texture drives most surface detail in the shaders.
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function canvasTex(c, srgb = true, rep = false) { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }

function makeNoiseTex() {
  const N = 512, d = new Uint8Array(N * N * 4), r = rng(77), cells = 24, px = [], py = [];
  for (let i = 0; i < cells * cells; i++) { px.push(r()); py.push(r()); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, i = (y * N + x) * 4;
    d[i] = sat(Noise.fbm(u * 8, v * 8, 5, 8) * .85 + .5) * 255;
    d[i + 1] = sat(Noise.fbm(u * 64, v * 64, 2, 64) * .9 + .5 + (r() - .5) * .22) * 255;
    let m = 9; const cx = u * cells, cy = v * cells, ix = cx | 0, iy = cy | 0;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = ((iy + a + cells) % cells) * cells + (ix + b + cells) % cells, dx = ix + b + px[k] - cx, dy = iy + a + py[k] - cy; m = Math.min(m, dx * dx + dy * dy); }
    d[i + 2] = sat(Math.sqrt(m)) * 255;
    d[i + 3] = sat(1 - Math.abs(Noise.fbm(u * 16 + 5, v * 16, 4, 16)) * 2.4) * 255;
  }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}
// foliage atlas: [conifer bough | leaf cluster | grass tuft | dead/shrub]
function makeFoliageTex() {
  const S = 512, c = mkCanvas(S * 4, S), g = c.getContext('2d'), r = rng(5);
  // conifer bough: root bottom-centre, tip at top
  g.save(); g.translate(S / 2, S); g.lineCap = 'round';
  for (let k = 0; k < 2; k++) for (let i = 0; i < 46; i++) {
    const t = i / 46, y = -t * S * .95, w = (1 - t) * S * .43 * (.75 + r() * .35) + 12;
    for (const s of [-1, 1]) {
      const l = 40 + r() * 40, G = l * .9; g.strokeStyle = `rgb(${l * .55 | 0},${G | 0},${l * .42 | 0})`; g.lineWidth = 5 + r() * 5;
      g.beginPath(); g.moveTo(0, y); const ex = s * w, ey = y - w * .42 + 14; g.quadraticCurveTo(ex * .5, y - w * .12, ex, ey); g.stroke();
      for (let j = 3; j < 14; j++) { const q = j / 14, x = ex * q, yy = lerp(y, ey, q * q * .6 + q * .4), n = 15 + r() * 14, L = 46 + r() * 62; g.strokeStyle = `rgb(${L * .52 | 0},${L | 0},${L * .4 | 0})`; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + s * n * .7, yy + n); g.moveTo(x, yy); g.lineTo(x + s * n, yy - n * .5); g.stroke(); }
    }
  }
  g.restore();
  // leaf cluster
  g.save(); g.translate(S * 1.5, S / 2);
  for (let i = 0; i < 620; i++) { const a = r() * TAU, d = Math.pow(r(), .6) * S * .44, x = Math.cos(a) * d, y = Math.sin(a) * d * .92, L = 62 + r() * 74 - (y / S) * 60, s = 9 + r() * 13; g.fillStyle = `rgb(${L * .72 | 0},${L | 0},${L * .34 | 0})`; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.beginPath(); g.ellipse(0, 0, s, s * .52, 0, 0, TAU); g.fill(); g.restore(); }
  g.restore();
  // grass
  g.save(); g.translate(S * 2.5, S); g.lineCap = 'round';
  for (let i = 0; i < 120; i++) { const x = (r() - .5) * S * .8, h = S * (.35 + r() * .55), b = (r() - .5) * 150, L = 88 + r() * 70; g.strokeStyle = `rgb(${L * .86 | 0},${L | 0},${L * .42 | 0})`; g.lineWidth = 4 + r() * 4; g.beginPath(); g.moveTo(x, 4); g.quadraticCurveTo(x + b * .15, -h * .6, x + b, -h); g.stroke(); }
  g.restore();
  // shrub
  g.save(); g.translate(S * 3.5, S * .55);
  for (let i = 0; i < 420; i++) { const a = r() * TAU, d = Math.sqrt(r()) * S * .42, x = Math.cos(a) * d, y = Math.sin(a) * d * .85, L = 60 + r() * 60 - (y / S) * 60, s = 7 + r() * 10; g.fillStyle = `rgb(${L * .9 | 0},${L | 0},${L * .46 | 0})`; g.beginPath(); g.ellipse(x, y, s, s * .5, r() * PI, 0, TAU); g.fill(); }
  g.restore();
  // bleed average colour under transparent texels so mipmaps do not darken the edges
  const im = g.getImageData(0, 0, S * 4, S), D = im.data; for (let k = 0; k < 4; k++) { let R = 0, G = 0, B = 0, n = 0; for (let y = 0; y < S; y += 3) for (let x = k * S; x < k * S + S; x += 3) { const i = (y * S * 4 + x) * 4; if (D[i + 3] > 200) { R += D[i]; G += D[i + 1]; B += D[i + 2]; n++; } } R /= n; G /= n; B /= n; for (let y = 0; y < S; y++) for (let x = k * S; x < k * S + S; x++) { const i = (y * S * 4 + x) * 4; if (D[i + 3] < 110) { D[i] = R; D[i + 1] = G; D[i + 2] = B; } } }
  const o = new Uint8Array(D.length), rw = S * 16; for (let y = 0; y < S; y++) o.set(D.subarray(y * rw, y * rw + rw), (S - 1 - y) * rw);
  const t = new T.DataTexture(o, S * 4, S, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// particle atlas 4x1: soft puff, wispy smoke, spark/glow, ring/splash
function makeParticleTex() {
  const S = 256, c = mkCanvas(S * 4, S), g = c.getContext('2d'), r = rng(3);
  const puff = (ox, n, sp, al) => { for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * sp, x = ox + S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, R = (S * .46 - d) * (.4 + r() * .6); const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(255,255,255,${al})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(ox, 0, S, S); } };
  puff(0, 26, S * .2, .11); puff(S, 60, S * .3, .1);
  let gr = g.createRadialGradient(S * 2.5, S / 2, 0, S * 2.5, S / 2, S / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.2, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(S * 2, 0, S, S);
  g.save(); g.translate(S * 3.5, S / 2); for (let i = 0; i < 90; i++) { const a = r() * TAU, d = S * (.12 + r() * .32); g.fillStyle = `rgba(255,255,255,${.2 + r() * .5})`; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, 2 + r() * 6, 0, TAU); g.fill(); } g.restore();
  const t = canvasTex(c); return t;
}
