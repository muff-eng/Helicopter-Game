'use strict';
const T = THREE;
const PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const approach = (a, b, d) => a < b ? Math.min(b, a + d) : Math.max(b, a - d);
const wrapA = a => { a = (a + PI) % TAU; return a < 0 ? a + PI : a - PI; };
const hyp = Math.hypot;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = v => (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US');
const MS2KT = 1.94384, M2FT = 3.28084, KG2LB = 2.20462;
const GRAV = 9.81;

function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f(); f.int = (a, b) => Math.floor(f.range(a, b + 1)); f.pick = arr => arr[Math.floor(f() * arr.length)];
  return f;
}
const rand = rng((Date.now() ^ 0x5bf03635) >>> 0);
const hash2 = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

// ---------- noise ----------
const Noise = (() => {
  const p = new Uint8Array(512), r = rng(90210), base = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  const gx = new Float32Array(256), gy = new Float32Array(256);
  for (let i = 0; i < 256; i++) { gx[i] = Math.cos(i / 256 * TAU); gy[i] = Math.sin(i / 256 * TAU); }
  // gradient noise, optional integer period (tileable), returns ~-1..1
  function n(x, y, per = 256) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    let x0 = xi & 255, y0 = yi & 255, x1 = x0 + 1 & 255, y1 = y0 + 1 & 255; if (per !== 256) { x0 = ((xi % per) + per) % per & 255; y0 = ((yi % per) + per) % per & 255; x1 = (x0 + 1) % per & 255; y1 = (y0 + 1) % per & 255; }
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const a = p[p[x0] + y0], b = p[p[x1] + y0], c = p[p[x0] + y1], d = p[p[x1] + y1];
    const l0 = gx[a] * xf + gy[a] * yf, l1 = gx[b] * (xf - 1) + gy[b] * yf, l2 = gx[c] * xf + gy[c] * (yf - 1), l3 = gx[d] * (xf - 1) + gy[d] * (yf - 1);
    const t0 = l0 + (l1 - l0) * u, t1 = l2 + (l3 - l2) * u;
    return (t0 + (t1 - t0) * v) * 1.5;
  }
  const fbm = (x, y, o, per) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * n(x * f + i * 17, y * f + i * 31, per ? per * f : 256); a *= .5; f *= 2; } return s; };
  const ridged = (x, y, o) => { let s = 0, a = .5, f = 1, w = 1; for (let i = 0; i < o; i++) { let v = 1 - Math.abs(n(x * f + i * 13.7, y * f + i * 5.3)); v *= v; v *= w; w = sat(v * 1.6); s += v * a; a *= .5; f *= 2.03; } return s; };
  return { n, fbm, ridged };
})();

// ---------- settings ----------
const SETTINGS_KEY = 'longline_settings_v1', SAVE_KEY = 'longline_save_v1';
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch { } }
};
const BIND_DEF = {
  pitchF: ['KeyW', 'Cyclic forward'], pitchB: ['KeyS', 'Cyclic back'], rollL: ['KeyA', 'Cyclic left'], rollR: ['KeyD', 'Cyclic right'],
  yawL: ['KeyQ', 'Pedal left'], yawR: ['KeyE', 'Pedal right'], collUp: ['Space', 'Collective up'], collDn: ['ShiftLeft', 'Collective down'],
  engine: ['KeyI', 'Engines start / stop'], hover: ['KeyH', 'Hover hold'], hookDn: ['KeyF', 'Lower hook'], hookUp: ['KeyR', 'Raise hook'],
  cargo: ['KeyG', 'Attach / release sling load'], load: ['KeyL', 'Load / unload cabin or vehicle'], services: ['KeyB', 'Ground services'], use: ['KeyX', 'Leave / enter vehicle'],
  camera: ['KeyC', 'Next camera'], look: ['KeyV', 'Centre view'], mouseFly: ['KeyM', 'Mouse flying on / off'], lights: ['KeyT', 'Landing light'], nvg: ['KeyN', 'Night vision'],
  fire: ['KeyK', 'Fire weapon (or left click)'], weapon: ['KeyZ', 'Next weapon, then none'], gunner: ['KeyY', 'Man the guns while the AI flies, or take the controls back'], support: ['KeyP', 'Request fire support'], jato: ['KeyO', 'JATO boost (CH-180L, C-130J)'], flare: ['Digit1', 'Release flares'], chaff: ['Digit2', 'Release chaff'], apilot: ['Digit5', 'Autopilot: fly to the tracked contract or home (upgrade)'], army: ['Digit4', 'Orders for ground units: attack, follow or hold'], ewm: ['Digit3', 'Jammer mode: Blanket or Focus (EC-130)'], sys: ['KeyU', 'Mission system: jammer, jamming pods, sonobuoys, linked drones, cruise missile, 155 mm gun'], tablet: ['Tab', 'Operations tablet'], track: ['KeyJ', 'Track next contract'], jettison: ['Backspace', 'Emergency jettison']
};
const settings = Object.assign({ quality: 'medium', assist: 'assisted', sens: 1, mouse: 1, invert: false, master: .7, engineVol: .8, ambVol: .7, musicVol: .5, units: 'aviation', hints: true, shake: true, dayLen: 1, binds: {}, jdz: .06, jcv: 1.4 }, store.get(SETTINGS_KEY) || {});
const bind = a => settings.binds[a] || BIND_DEF[a][0];
const keyName = c => ({ Space: 'Space', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', Backspace: 'Backspace', Tab: 'Tab', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }[c] || c.replace(/^Key|^Digit/, ''));
const saveSettings = () => store.set(SETTINGS_KEY, settings);
const Q = () => ({
  low: { pr: .8, shadow: 1024, treeR: 180, treeFar: 3200, grass: 0, bloom: false, terr: .75, parts: .5 },
  medium: { pr: 1, shadow: 2048, treeR: 260, treeFar: 5200, grass: 5000, bloom: true, terr: 1, parts: .8 },
  high: { pr: Math.min(devicePixelRatio, 1.6), shadow: 4096, treeR: 380, treeFar: 7500, grass: 9000, bloom: true, terr: 1.35, parts: 1 }
}[settings.quality]);

// ---------- shared shader uniforms ----------
const U = {
  time: { value: 0 }, night: { value: 0 }, noise: { value: null }, sunDir: { value: V3(0, 1, 0) }, sunCol: { value: new T.Color(1, 1, 1) }, ambCol: { value: new T.Color(.4, .45, .5) }, gndCol: { value: new T.Color(.2, .2, .15) },
  wet: { value: 0 }, wash: { value: new T.Vector4(0, -999, 0, 0) }, windV: { value: new T.Vector2(1, 0) }, snowLine: { value: 520 }
};
// true-distance fog with gentle height falloff, for every built-in material
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vFogV;\n#endif';
T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vFogV = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying vec3 vFogV;\n #ifdef FOG_EXP2\n uniform float fogDensity;\n #else\n uniform float fogNear; uniform float fogFar;\n #endif\n#endif';
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
 float fD = length(vFogV); float fH = exp(-max(0., cameraPosition.y + vFogV.y*.5) * .0011);
 #ifdef FOG_EXP2
 float fogFactor = 1. - exp(-pow(fD*fogDensity*(.35+.65*fH), 1.35));
 #else
 float fogFactor = smoothstep(fogNear, fogFar, fD);
 #endif
 gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
#endif`;

// ---------- pub/sub ----------
const bus = { h: {}, on(e, f) { (this.h[e] ||= []).push(f); }, emit(e, ...a) { (this.h[e] || []).forEach(f => f(...a)); } };
