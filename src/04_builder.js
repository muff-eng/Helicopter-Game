// Geometry builder + one "uber" PBR material: everything static merges into a few draw calls.
// aMat = (roughness, metalness, emissive, pattern id)
const PAT = { plain: 0, corr: 1, brick: 2, conc: 3, plank: 4, shingle: 5, facade: 6, canvas: 7, tarmac: 8, hesco: 9, camo: 10, glass: 11, contr: 12, hazard: 13, lattice: 14, tread: 15, skin: 16, metalplate: 17, deck: 18, sand: 19 };
const M = (c, r = .8, m = 0, p = 0, e = 0) => ({ c, r, m, p, e });
const MAT = {
  conc: M(0x9b988f, .92, 0, PAT.conc), concD: M(0x6f6d67, .92, 0, PAT.conc), tarmac: M(0x3d3e40, .93, 0, PAT.tarmac), apron: M(0x85837c, .9, 0, PAT.tarmac), white: M(0xd9d8d2, .7), yellow: M(0xd8a31c, .65), red: M(0xb03226, .6), black: M(0x17181a, .7), rubber: M(0x141414, .95, 0, PAT.tread),
  steel: M(0x8d9296, .42, .85, PAT.metalplate), dsteel: M(0x4a4e52, .5, .8, PAT.metalplate), galv: M(0xa9adae, .45, .7), chrome: M(0xd5d8da, .16, 1), alu: M(0xb9bcbe, .35, .9), gun: M(0x25272a, .42, .75), rust: M(0x71452c, .9, .2, PAT.metalplate),
  od: M(0x474a35, .82, 0, PAT.plain), odD: M(0x34372a, .85, 0), tan: M(0x9d8a66, .88), camo: M(0x565b3e, .9, 0, PAT.camo), canvas: M(0x6d6a4c, .97, 0, PAT.canvas), canvasT: M(0xa39672, .97, 0, PAT.canvas), hesco: M(0x9c8d6c, .98, 0, PAT.hesco), sand: M(0xa7976f, .98, 0, PAT.sand),
  glass: M(0x1b2a31, .1, .2, PAT.glass), glassC: M(0x24343a, .06, .4), wood: M(0x7d6242, .9, 0, PAT.plank), woodD: M(0x4e3b28, .92, 0, PAT.plank), brick: M(0x8b4a38, .93, 0, PAT.brick), stone: M(0x8a867c, .95, 0, PAT.brick), plaster: M(0xc9c0ab, .94, 0, PAT.plain), corr: M(0xa3aaac, .55, .45, PAT.corr), corrG: M(0x5d6d62, .6, .35, PAT.corr), corrB: M(0x4c6273, .6, .35, PAT.corr), corrR: M(0x7c3d30, .65, .3, PAT.corr), tile: M(0x7c4331, .9, 0, PAT.shingle), slate: M(0x474c52, .85, 0, PAT.shingle),
  lampW: M(0xffe8c4, .4, 0, 0, .9), lampR: M(0xff2a18, .4, 0, 0, .9), screen: M(0x9fd8c8, .3, 0, 0, 1.6), hazard: M(0xd8a31c, .7, 0, PAT.hazard), orange: M(0xd9541e, .6)
};
const tint = (m, c) => ({ ...m, c });

const uberU = { uDark: { value: 0 } };
function patchUber(m, opts = {}) {
  m.onBeforeCompile = s => {
    baseU(s); if (opts.uniforms) Object.assign(s.uniforms, opts.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aMat; attribute vec2 uvm; varying vec4 vM; varying vec2 vU; varying vec3 vLP;${opts.vpars || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvM=aMat; vU=uvm; vLP=position;${opts.vert || ''}`);
    if (opts.vnorm) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + opts.vnorm);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vM; varying vec2 vU; varying vec3 vLP; float uR,uM,uE,uB;\n${GLSL_COMMON}${opts.fpars || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 c=diffuseColor.rgb; vec2 q=vU; float p=floor(vM.w+.5); uR=vM.x; uM=vM.y; uE=vM.z; uB=0.; float fw=max(length(dFdx(q)),length(dFdy(q)))+1e-4;
        vec4 n0=texture2D(uNoise,q*.11), n1=texture2D(uNoise,q*.83+.3); float near=1.-smoothstep(.02,.12,fw);
        #define FADE(s) (1.-smoothstep(.12,.55,fw/(s)))
        if(p<.5||p>19.5){ c*=.88+.24*n0.r; uR=clamp(uR+(n1.r-.5)*.2,.04,1.); }
        else if(p<1.5){ float w=fract(q.x/.32); float r=smoothstep(.0,.18,w)*(1.-smoothstep(.5,.68,w)); uB=r*.035*FADE(.32); c*=mix(.93,.8+.26*r,FADE(.32)); float ru=smoothstep(.62,.85,n0.r+n1.g*.25-.05); c=mix(c,vec3(.13,.055,.025),ru*.6); uR=mix(uR,.95,ru); uM*=1.-ru; c*=.82+.3*n0.b*FADE(3.); c*=1.-.45*step(.985,fract(q.y/3.1))*FADE(.4); }
        else if(p<2.5){ vec2 b=q/vec2(.44,.15); float ro=floor(b.y); b.x+=mod(ro,2.)*.5; vec2 f=fract(b), id=floor(b); float mo=smoothstep(.0,.06,f.x)*smoothstep(0.,.14,f.y); float k=FADE(.2); c=mix(c*.95,mix(vec3(.3,.28,.25),c*(.72+.5*hash12(id)),mo),k); uB=mo*.012*k; c*=.8+.38*n0.r; }
        else if(p<3.5){ vec2 g=abs(fract(q/vec2(3.,2.6)-.5)-.5)*vec2(3.,2.6); float se=smoothstep(.0,.03+fw,min(g.x,g.y)-.015); c*=mix(1.,.62+.38*se,FADE(.4)); c*=.74+.42*n0.r+.1*(n1.g-.5); float st=smoothstep(.6,.95,texture2D(uNoise,vec2(q.x*.4,q.y*.025)).r+.12); c*=1.-.3*st; uB=se*.012*FADE(.3)+n1.g*.004*near; }
        else if(p<4.5){ float b=q.y/.19; float id=floor(b), f=fract(b); float g=smoothstep(0.,.09,f)*smoothstep(1.,.93,f); vec4 gr=texture2D(uNoise,vec2(q.x*.12+id*.37,q.y*2.6)); c*=mix(.9,(.62+.5*hash12(vec2(id,3.)))*(.78+.42*gr.a)*(.4+.6*g),FADE(.19)); uB=g*.014*FADE(.19); }
        else if(p<5.5){ vec2 b=q/vec2(.3,.34); float ro=floor(b.y); b.x+=mod(ro,2.)*.5; vec2 f=fract(b); float k=FADE(.3); float e=smoothstep(0.,.08,f.x)*smoothstep(1.,.92,f.x); c*=mix(.86,(.66+.5*hash12(floor(b)))*(.45+.55*e)*(.55+.45*smoothstep(0.,.25,f.y)),k); c=mix(c,vec3(.07,.085,.03),smoothstep(.6,.85,n0.r)*.45); uB=(1.-f.y)*.035*k; }
        else if(p<6.5){ vec2 b=q/vec2(2.6,3.2); vec2 f=fract(b), id=floor(b); float wx=smoothstep(.15,.17,f.x)*smoothstep(.85,.83,f.x), wy=smoothstep(.26,.28,f.y)*smoothstep(.84,.82,f.y); float w=wx*wy; float mu=max(smoothstep(.012+fw*.4,.0,abs(f.x-.5)-.008),smoothstep(.012+fw*.3,.0,abs(f.y-.62)-.006))*w; c*=.8+.35*n0.r; c=mix(c,c*.55,(smoothstep(.115,.14,f.x)*smoothstep(.885,.86,f.x)*smoothstep(.2,.235,f.y)*smoothstep(.885,.86,f.y))*(1.-w)); float h=hash12(id+floor(vLP.xz*.02)); c=mix(c,mix(vec3(.018,.028,.036),vec3(.05,.065,.075),h),w*(1.-mu)); uR=mix(uR,.12,w*(1.-mu)); uB=-w*.05*FADE(1.); if(h>.52&&w>.5&&mu<.5){ uE=.55; c=mix(c,mix(vec3(1.,.72,.38),vec3(.8,.88,1.),step(.86,h)),uNight*.8);} }
        else if(p<7.5){ c*=.7+.5*n0.r; vec2 w=sin(q*vec2(7.,3.)+n0.rg*9.); uB=(n0.a*.05+n0.r*.06); c*=.92+.16*n1.g; }
        else if(p<8.5){ c*=.82+.24*n0.r+.18*(n1.g-.5); float cr=smoothstep(.965,.985,texture2D(uNoise,q*.09).a)*smoothstep(.5,.62,n0.b); c*=1.-.3*cr*near; vec2 g=abs(fract(q/6.)-.5)*6.; float se=smoothstep(.03,.05+fw,3.-max(g.x,g.y)); c*=mix(1.,.72+.28*se,FADE(1.)); float ol=smoothstep(.7,.9,texture2D(uNoise,q*.06+.4).r); c*=1.-.16*ol; uR=mix(uR,.55,ol*.6); uR=mix(uR,.16,uWet*(.5+.5*smoothstep(.4,.65,n0.r))); c*=1.-.35*uWet; }
        else if(p<9.5){ vec2 g=abs(fract(q/.076)-.5); float w=smoothstep(.42,.48,max(g.x,g.y)); c*=.66+.5*n1.r+.2*n0.r; c=mix(c,vec3(.24,.24,.23),w*.55*FADE(.06)); vec2 s=abs(fract(q/1.07)-.5); float sm=smoothstep(.45,.5,max(s.x,s.y)); c*=1.-.45*sm; uB=(1.-sm)*.09+n1.r*.03; }
        else if(p<10.5){ float a=texture2D(uNoise,q*.055).r, b=texture2D(uNoise,q*.05+.5).r; c=mix(c,vec3(.032,.036,.024),smoothstep(.53,.55,a)); c=mix(c,vec3(.115,.082,.05),smoothstep(.57,.59,b)); c*=.8+.35*n0.g; }
        else if(p<11.5){ float h=hash12(floor(q*.7)+floor(vLP.xz*.3)); c=mix(c,c*1.6,n0.r*.6); if(h>.45){ uE=.5; c=mix(c,vec3(1.,.7,.36),uNight*.75);} }
        else if(p<12.5){ float w=fract(q.x/.28); float r=smoothstep(0.,.2,w)*(1.-smoothstep(.45,.65,w)); uB=r*.04*FADE(.28); c*=mix(.94,.78+.28*r,FADE(.28)); float ru=smoothstep(.66,.8,n0.r+.12*n1.g); c=mix(c,vec3(.14,.06,.03),ru*.75); uR=mix(uR,.95,ru); }
        else if(p<13.5){ float s=step(.5,fract((q.x+q.y)/.5)); c=mix(vec3(.02),c,s); c*=.8+.3*n0.r; }
        else if(p<14.5){ vec2 f=abs(fract(q/1.2)-.5); float d=min(abs(f.x-f.y),abs(f.x+f.y-.5)); if(d>.09&&max(f.x,f.y)<.44&&fw<.6) discard; c*=.85+.25*n0.r; }
        else if(p<15.5){ float t=step(.35,fract(q.y/.09)); uB=t*.02*FADE(.09); c*=mix(1.,.65+.4*t,FADE(.09)); }
        else if(p<16.5){ c*=.9+.2*n1.r; }
        else if(p<17.5){ c*=.8+.34*n0.r; float ru=smoothstep(.7,.92,n0.r+.2*n1.b); c=mix(c,vec3(.12,.055,.028),ru*.5); uR=clamp(uR+(n1.r-.5)*.25+ru*.3,.05,1.); uM*=1.-ru*.7; }
        else if(p<18.5){ vec2 g=abs(fract(q/.12)-.5); float d=1.-smoothstep(.1,.2,abs(g.x-g.y)); uB=d*.004*FADE(.1); c*=.75+.35*n0.r; }
        else { vec2 b=q/vec2(.5,.17); float ro=floor(b.y); b.x+=mod(ro,2.)*.5; vec2 f=fract(b)-.5; float k=1.-smoothstep(.25,.5,length(f*vec2(1.,.9))); c*=mix(.9,.5+.62*k,FADE(.17))*(.8+.35*hash12(floor(b))); uB=k*.06*FADE(.17); }
        ${opts.frag || ''}
        diffuseColor.rgb=c; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(uR,uR*.45,uWet*step(.3,normalize(cross(dFdx(vLP),dFdy(vLP))).y));')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=uM;')
      .replace('#include <normal_fragment_maps>', 'if(uB!=0.) normal=bumpN(normal,-vViewPosition,uB,faceDirection);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+= uE>1.?diffuseColor.rgb*(uE-1.)*1.6:diffuseColor.rgb*uE*uNight*4.;');
  };
  m.customProgramCacheKey = () => 'uber' + (opts.key || '');
  return m;
}
const uberMat = patchUber(new T.MeshStandardMaterial({ vertexColors: true, side: T.FrontSide }));
const uberMat2 = patchUber(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }), { key: 'ds' });

class Builder {
  constructor() { this.n = 0; this.cap = 2048; this.F = new Float32Array(this.cap * 15); this.I = []; this.m = new T.Matrix4(); this.st = []; this._c = {}; }
  grow(k) { if (this.n + k > this.cap) { while (this.n + k > this.cap) this.cap *= 2; const f = new Float32Array(this.cap * 15); f.set(this.F); this.F = f; } }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { this.st.push(this.m.clone()); this.m.multiply(new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V3(s, s, s))); return this; }
  pop() { this.m = this.st.pop(); return this; }
  col(c) { return this._c[c] ||= new T.Color(c); }
  // position list (local), normals, indices, uv metres
  mesh(P, N, UV, I, mat, xf) {
    const n = P.length / 3; this.grow(n); const F = this.F, c = this.col(mat.c), m = xf ? new T.Matrix4().multiplyMatrices(this.m, xf) : this.m, e = m.elements, nm = new T.Matrix3().getNormalMatrix(m).elements; let o = this.n * 15;
    for (let i = 0; i < n; i++, o += 15) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 3], b = N[i * 3 + 1], d = N[i * 3 + 2];
      F[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; F[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; F[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const u = nm[0] * a + nm[3] * b + nm[6] * d, v = nm[1] * a + nm[4] * b + nm[7] * d, w = nm[2] * a + nm[5] * b + nm[8] * d, l = 1 / (Math.sqrt(u * u + v * v + w * w) || 1);
      F[o + 3] = u * l; F[o + 4] = v * l; F[o + 5] = w * l; F[o + 6] = c.r; F[o + 7] = c.g; F[o + 8] = c.b; F[o + 9] = mat.r; F[o + 10] = mat.m; F[o + 11] = mat.e; F[o + 12] = mat.p;
      if (UV) { F[o + 13] = UV[i * 2]; F[o + 14] = UV[i * 2 + 1]; } else { const A = Math.abs(a), B = Math.abs(b), D = Math.abs(d); if (B > A && B > D) { F[o + 13] = x; F[o + 14] = z; } else if (A > D) { F[o + 13] = z; F[o + 14] = y; } else { F[o + 13] = x; F[o + 14] = y; } }
    }
    for (let i = 0; i < I.length; i++) this.I.push(I[i] + this.n); this.n += n; return this;
  }
  geo(g, mat, xf, flat) { if (flat && g.index) g = g.toNonIndexed(); if (flat) g.computeVertexNormals(); const p = g.attributes.position.array, n = g.attributes.normal.array; let I = g.index ? g.index.array : null; if (!I) { I = []; for (let i = 0; i < p.length / 3; i++) I.push(i); } return this.mesh(p, n, null, I, mat, xf); }
  xf(x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) { return new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V3(sx, sy, sz)); }
  // ready-made vertices with their own colours and roughness
  raw(P, N, C, R, I, p = 0) { const n = P.length / 3; this.grow(n); const F = this.F, e = this.m.elements, nm = new T.Matrix3().getNormalMatrix(this.m).elements; let o = this.n * 15; for (let i = 0; i < n; i++, o += 15) { const j = i * 3, x = P[j], y = P[j + 1], z = P[j + 2], a = N[j], b = N[j + 1], d = N[j + 2], u = nm[0] * a + nm[3] * b + nm[6] * d, v = nm[1] * a + nm[4] * b + nm[7] * d, w = nm[2] * a + nm[5] * b + nm[8] * d, l = 1 / (Math.sqrt(u * u + v * v + w * w) || 1); F[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; F[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; F[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; F[o + 3] = u * l; F[o + 4] = v * l; F[o + 5] = w * l; F[o + 6] = C[j]; F[o + 7] = C[j + 1]; F[o + 8] = C[j + 2]; F[o + 9] = R[i]; F[o + 10] = F[o + 11] = 0; F[o + 12] = p; F[o + 13] = x; F[o + 14] = y; } for (const i of I) this.I.push(i + this.n); this.n += n; return this; }
  // box centred on x,z with base at y. bv = chamfer
  box(x, y, z, w, h, d, mat, o = {}) {
    const W = w / 2, D = d / 2, b = Math.min(o.bv ?? 0, W * .95, D * .95, h * .475), P = [], N = [], I = []; const X = [W - b, D - b], H = h / 2, Y = H - b;
    const q = (a, c, e, f) => { const u = V3(...c).sub(V3(...a)), v = V3(...f).sub(V3(...a)), n = u.cross(v).normalize(), k = P.length / 3; for (const p of [a, c, e, f]) { P.push(...p); N.push(n.x, n.y, n.z); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const [A, C] = X;
    q([-A, -Y, D], [A, -Y, D], [A, Y, D], [-A, Y, D]); q([A, -Y, -D], [-A, -Y, -D], [-A, Y, -D], [A, Y, -D]); q([W, -Y, C], [W, -Y, -C], [W, Y, -C], [W, Y, C]); q([-W, -Y, -C], [-W, -Y, C], [-W, Y, C], [-W, Y, -C]); q([-A, H, C], [A, H, C], [A, H, -C], [-A, H, -C]); if (!o.nb) q([-A, -H, -C], [A, -H, -C], [A, -H, C], [-A, -H, C]);
    if (b > 0) {
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const f = sx * sz > 0; const a = [sx * A, -Y, sz * D], c = [sx * W, -Y, sz * C], e = [sx * W, Y, sz * C], g = [sx * A, Y, sz * D]; f ? q(a, c, e, g) : q(c, a, g, e);
        for (const s of [1, -1]) { const t = [sx * A, s * Y, sz * D], u = [sx * W, s * Y, sz * C], v = [sx * A, s * H, sz * C], k = P.length / 3, n = V3(sx, s, sz).normalize(); for (const p of [t, u, v]) { P.push(...p); N.push(n.x, n.y, n.z); } (f === (s > 0)) ? I.push(k, k + 1, k + 2) : I.push(k, k + 2, k + 1); } }
      for (const s of [1, -1]) { const a = [-A, s * Y, D], c = [A, s * Y, D], e = [A, s * H, C], g = [-A, s * H, C]; s > 0 ? q(a, c, e, g) : q(c, a, g, e); const a2 = [A, s * Y, -D], c2 = [-A, s * Y, -D], e2 = [-A, s * H, -C], g2 = [A, s * H, -C]; s > 0 ? q(a2, c2, e2, g2) : q(c2, a2, g2, e2); const a3 = [W, s * Y, C], c3 = [W, s * Y, -C], e3 = [A, s * H, -C], g3 = [A, s * H, C]; s > 0 ? q(a3, c3, e3, g3) : q(c3, a3, g3, e3); const a4 = [-W, s * Y, -C], c4 = [-W, s * Y, C], e4 = [-A, s * H, C], g4 = [-A, s * H, -C]; s > 0 ? q(a4, c4, e4, g4) : q(c4, a4, g4, e4); }
    }
    return this.mesh(P, N, null, I, mat, this.xf(x, y + (o.c ? 0 : H), z, o.ry, o.rx, o.rz));
  }
  // vertical cylinder/cone, base at y; use o.rx/rz to lay down (rotates about base centre)
  cyl(x, y, z, r, h, mat, o = {}) {
    const S = o.s || 12, r2 = o.r2 ?? r, P = [], N = [], UV = [], I = [], sl = (r - r2) / h; for (let j = 0; j < 2; j++) for (let i = 0; i <= S; i++) { const a = i / S * TAU, R = j ? r2 : r, c = Math.cos(a), s = Math.sin(a), l = 1 / Math.sqrt(1 + sl * sl); P.push(c * R, j * h, s * R); N.push(c * l, sl * l, s * l); UV.push(a * Math.max(r, r2), j * h); } for (let i = 0; i < S; i++) I.push(i, i + S + 1, i + 1, i + 1, i + S + 1, i + S + 2);
    if (!o.open) for (const j of [0, 1]) { const R = j ? r2 : r; if (R < .001) continue; const b = P.length / 3; P.push(0, j * h, 0); N.push(0, j ? 1 : -1, 0); UV.push(0, 0); for (let i = 0; i <= S; i++) { const a = i / S * TAU; P.push(Math.cos(a) * R, j * h, Math.sin(a) * R); N.push(0, j ? 1 : -1, 0); UV.push(Math.cos(a) * R, Math.sin(a) * R); } for (let i = 1; i <= S; i++) j ? I.push(b, b + i + 1, b + i) : I.push(b, b + i, b + i + 1); }
    return this.mesh(P, N, UV, I, mat, this.xf(x, y, z, o.ry, o.rx, o.rz));
  }
  pipe(a, b, r, mat, o = {}) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), L = d.length(); const q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()); this.st.push(this.m.clone()); this.m.multiply(new T.Matrix4().compose(A, q, V3(1, 1, 1))); this.cyl(0, 0, 0, r, L, mat, { s: o.s || 6, r2: o.r2, open: o.open }); return this.pop(); }
  path(pts, r, mat, s = 6) { for (let i = 0; i < pts.length - 1; i++) this.pipe(pts[i], pts[i + 1], r, mat, { s, open: 1 }); return this; }
  sph(x, y, z, r, mat, o = {}) { const g = new T.SphereGeometry(1, o.s || 12, o.t || 8, 0, TAU, 0, o.half ? PI / 2 : PI); return this.geo(g, mat, this.xf(x, y, z, o.ry, o.rx, o.rz, r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1))); }
  tor(x, y, z, R, r, mat, o = {}) { return this.geo(new T.TorusGeometry(R, r, o.t || 6, o.s || 20, o.arc || TAU), mat, this.xf(x, y, z, o.ry, o.rx, o.rz)); }
  lathe(prof, mat, o = {}) { const g = new T.LatheGeometry(prof.map(p => new T.Vector2(p[0], p[1])), o.s || 16); return this.geo(g, mat, this.xf(o.x || 0, o.y || 0, o.z || 0, o.ry, o.rx, o.rz)); }
  // side profile [[z,y],...] extruded across x
  prof(pts, w, mat, o = {}) { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), b = o.bv ?? .03; if (o.holes) for (const h of o.holes) s.holes.push(new T.Path(h.map(p => new T.Vector2(p[0], p[1])))); const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, w - 2 * b), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 1, bevelOffset: -b, curveSegments: 4 }); g.translate(0, 0, -(w - 2 * b) / 2); g.rotateY(-PI / 2); return this.geo(g, mat, this.xf(o.x || 0, o.y || 0, o.z || 0, o.ry, o.rx, o.rz)); }
  // plan or front outline [[x,y],...] extruded along z (front view shapes such as gables)
  extr(pts, d, mat, o = {}) { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), b = o.bv ?? 0; if (o.holes) for (const h of o.holes) s.holes.push(new T.Path(h.map(p => new T.Vector2(p[0], p[1])))); const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * b), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 1, bevelOffset: -b, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * b) / 2); return this.geo(g, mat, this.xf(o.x || 0, o.y || 0, o.z || 0, o.ry, o.rx, o.rz)); }
  quad(a, b, c, d, mat, uv) { const n = V3(...b).sub(V3(...a)).cross(V3(...d).sub(V3(...a))).normalize(), L = hyp(b[0] - a[0], b[1] - a[1], b[2] - a[2]), H = hyp(d[0] - a[0], d[1] - a[1], d[2] - a[2]); return this.mesh([...a, ...b, ...c, ...d], [n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z], uv || [0, 0, L, 0, L, H, 0, H], [0, 1, 2, 0, 2, 3], mat); }
  disc(x, y, z, r, mat, s = 32, r0 = 0) { const P = [], N = [], I = []; for (let i = 0; i <= s; i++) { const a = i / s * TAU, c = Math.cos(a), q = Math.sin(a); P.push(c * r0, 0, q * r0, c * r, 0, q * r); N.push(0, 1, 0, 0, 1, 0); } for (let i = 0; i < s; i++) { const k = i * 2; I.push(k, k + 3, k + 1, k, k + 2, k + 3); } return this.mesh(P, N, null, I, mat, this.xf(x, y, z)); }
  flat(x, y, z, w, d, mat, ry = 0) { const W = w / 2, D = d / 2; return this.mesh([-W, 0, D, W, 0, D, W, 0, -D, -W, 0, -D], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], null, [0, 1, 2, 0, 2, 3], mat, this.xf(x, y, z, ry)); }
  // body of superellipse sections: st = [{z,x,yb,yt,w,yc,nt,nb}], smooth normals
  loft(st, S, mat, o = {}) {
    const P = [], N = [], UV = [], I = [], w = S + 1; for (const s of st) for (let i = 0; i <= S; i++) { const a = i / S * TAU, c = Math.cos(a), q = Math.sin(a), n = q > 0 ? s.nt || 2 : s.nb || s.nt || 2, yc = s.yc ?? (s.yb + s.yt) / 2; P.push((s.x || 0) + s.w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), yc + (q > 0 ? s.yt - yc : yc - s.yb) * Math.sign(q) * Math.pow(Math.abs(q), 2 / n), s.z); UV.push(a * (s.w + s.yt - s.yb) * .5, s.z); }
    for (let j = 0; j < st.length - 1; j++) for (let i = 0; i < S; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; I.push(a, b, c, b, d, c); }
    if (!o.nocap) for (const e of [0, st.length - 1]) { const s = st[e], b = P.length / 3; P.push(s.x || 0, (s.yb + s.yt) / 2, s.z); UV.push(0, 0); for (let i = 0; i <= S; i++) { P.push(P[(e * w + i) * 3], P[(e * w + i) * 3 + 1], s.z); UV.push(P[(e * w + i) * 3], P[(e * w + i) * 3 + 1]); } for (let i = 1; i <= S; i++) e ? I.push(b, b + i, b + i + 1) : I.push(b, b + i + 1, b + i); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const nn = g.attributes.normal.array; for (let j = 0; j < st.length; j++) { const a = j * w * 3, b = (j * w + S) * 3; for (let k = 0; k < 3; k++) { const v = nn[a + k] + nn[b + k]; nn[a + k] = nn[b + k] = v; } } // weld seam
    return this.mesh(P, nn, UV, I, mat, o.xf);
  }
  // aerofoil-section slab between two spans: root/tip = {p:[x,y,z], c:chord, t:thickness, tw:twist}, chord runs along +z
  wing(root, tip, mat, o = {}) {
    const S = o.s || 10, P = [], I = [], secs = o.secs || [root, tip]; const axis = V3(...secs[secs.length - 1].p).sub(V3(...secs[0].p)).normalize(), chord = V3(0, 0, 1), up = V3().crossVectors(chord, axis).normalize();
    for (const s of secs) for (let i = 0; i < S * 2; i++) { const top = i < S, t = top ? i / S : 2 - i / S, u = top ? .5 - .5 * Math.cos(t * PI) : .5 - .5 * Math.cos(t * PI), th = s.t * (1.48 * Math.sqrt(u) - .63 * u - 1.76 * u * u + 1.42 * u * u * u - .51 * u * u * u * u) * (top ? 1 : -1), tw = s.tw || 0, a = (u - .3) * s.c, b = th; const cz = a * Math.cos(tw) - b * Math.sin(tw), cy = a * Math.sin(tw) + b * Math.cos(tw); P.push(s.p[0] + up.x * cy, s.p[1] + up.y * cy, s.p[2] + s.c * .3 + cz + up.z * cy); }
    const w = S * 2; for (let j = 0; j < secs.length - 1; j++) for (let i = 0; i < w; i++) { const a = j * w + i, b = j * w + (i + 1) % w, c = a + w, d = b + w; I.push(a, b, c, b, d, c); }
    for (const e of [0, secs.length - 1]) { const b = e * w; for (let i = 1; i < w - 1; i++) e ? I.push(b, b + i, b + i + 1) : I.push(b, b + i + 1, b + i); }
    let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return this.geo(g, mat, o.xf);
  }
  build(mat = uberMat, keep) {
    const n = this.n, F = this.F, g = new T.BufferGeometry(); const mk = (o, k) => { const a = new Float32Array(n * k); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) a[i * k + j] = F[i * 15 + o + j]; return new T.BufferAttribute(a, k); };
    g.setAttribute('position', mk(0, 3)); g.setAttribute('normal', mk(3, 3)); g.setAttribute('color', mk(6, 3)); g.setAttribute('aMat', mk(9, 4)); g.setAttribute('uvm', mk(13, 2)); g.setIndex(n > 65535 ? new T.BufferAttribute(new Uint32Array(this.I), 1) : new T.BufferAttribute(new Uint16Array(this.I), 1)); if (n) g.computeBoundingSphere();
    this.F = null; this.I = []; const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
  }
}
// rotating barrel clusters drawn inside f become children of the mesh, so they can spin (userData.spin)
const mkMesh = (f, mat) => { const b = new Builder(); b.sp = []; b.hd = []; f(b); const o = b.build(mat); for (const [m4, F] of b.hd) { const c = new Builder(); F(c); const g = new T.Group(), q = c.build(mat), t = new T.Group(); m4.decompose(g.position, g.quaternion, g.scale); g.add(t); t.add(q); q.castShadow = true; t.position.y = .62; q.position.y = -.62; o.add(g); (o.userData.heads ||= []).push(t); } for (const [m4, p] of b.sp) { const c = new Builder(); rotBarrels(c, { ...p, x: 0, y: 0 }); const q = c.build(mat), g = new T.Group(); m4.decompose(g.position, g.quaternion, g.scale); q.position.set(p.x || 0, p.y || 0, 0); g.add(q); o.add(g); (o.userData.spin ||= []).push(q); } return o; };

// ---------- static collision ----------
const Col = {
  grid: new Map(), all: [], add(c) { c.cs = Math.cos(c.yaw || 0); c.sn = Math.sin(c.yaw || 0); const R = hyp(c.hw, c.hd); c.R = R; for (let a = Math.floor((c.x - R) / 40); a <= Math.floor((c.x + R) / 40); a++) for (let b = Math.floor((c.z - R) / 40); b <= Math.floor((c.z + R) / 40); b++) { const k = a * 10007 + b; let l = this.grid.get(k); if (!l) this.grid.set(k, l = []); l.push(c); } this.all.push(c); return c; },
  at(x, z) { return this.grid.get(Math.floor(x / 40) * 10007 + Math.floor(z / 40)); },
  // local coords inside box footprint
  hit(x, y, z, r = 0) { const l = this.at(x, z); if (l) for (const c of l) { if (y > c.y1 + r || y < c.y0 - r) continue; const dx = x - c.x, dz = z - c.z, u = dx * c.cs - dz * c.sn, v = dx * c.sn + dz * c.cs; if (Math.abs(u) < c.hw + r && Math.abs(v) < c.hd + r) return c; } return null; },
  // penetration vector out of the nearest face
  push(c, x, y, z, out) { const dx = x - c.x, dz = z - c.z, u = dx * c.cs - dz * c.sn, v = dx * c.sn + dz * c.cs, pu = c.hw - Math.abs(u), pv = c.hd - Math.abs(v), pt = c.y1 - y, pb = c.y0 > World.hAt(x, z) + 1 ? y - c.y0 : 1e9; const m = Math.min(pu, pv, pt, pb); if (m === pt) return out.set(0, pt, 0); if (m === pb) return out.set(0, -pb, 0); if (m === pu) { const s = Math.sign(u) * pu; return out.set(s * c.cs, 0, -s * c.sn); } const s = Math.sign(v) * pv; return out.set(s * c.sn, 0, s * c.cs); },
  floor(x, z, y) { let h = World.hAt(x, z); const l = this.at(x, z); if (l) for (const c of l) { if (c.y1 > y + .9 || c.y1 < h) continue; const dx = x - c.x, dz = z - c.z, u = dx * c.cs - dz * c.sn, v = dx * c.sn + dz * c.cs; if (Math.abs(u) < c.hw && Math.abs(v) < c.hd) h = c.y1; } return h; }
};
