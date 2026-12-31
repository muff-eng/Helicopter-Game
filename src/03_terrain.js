// Terrain mesh (chunked LOD), water, trees, grass
const GLSL_COMMON = `
uniform sampler2D uNoise; uniform float uTime, uNight, uWet; 
float hash12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 bumpN(vec3 N, vec3 vp, float h, float face){ vec3 sx=dFdx(vp), sy=dFdy(vp); vec3 r1=cross(sy,N), r2=cross(N,sx); float det=dot(sx,r1)*face; vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*N-g); }`;
const baseU = s => { s.uniforms.uNoise = U.noise; s.uniforms.uTime = U.time; s.uniforms.uNight = U.night; s.uniforms.uWet = U.wet; };

const FAR = 36864; // half the width of the backdrop
const Terrain = {
  group: new T.Group(), roots: [], shown: [], NC: 64, CAP: 700,
  // z: 0 the fine middle of the map, 1 the rest of the map, 2 the backdrop
  makeMat(z) {
    const outside = z === 2, P = World.ctlP[z] || World.ctlP[1], S2 = (P.W * 2).toFixed(1), K = P.K.toFixed(1);
    const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 6 }); m.customProgramCacheKey = () => 'terr' + z;
    m.onBeforeCompile = s => {
      baseU(s); s.uniforms.uA = { value: P.tA }; s.uniforms.uB = { value: P.tB }; s.uniforms.uC = { value: outside ? this.farTex : P.tC }; s.uniforms.uSnow = U.snowLine;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz; vWN=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec3 vWN; uniform sampler2D uA,uB,uC; uniform float uSnow; float tRough; float tBump; vec3 tN;\n${GLSL_COMMON}`)
        .replace('#include <map_fragment>', `
        vec2 P=vW.xz; vec4 c=${outside ? 'vec4(1.,1.,.0,0.)' : `texture2D(uA,P/${S2}+.5)`}; vec4 b=${outside ? 'vec4(0.,1.,0.,1.)' : `texture2D(uB,P/${S2}+.5)`};
        vec4 nF=texture2D(uNoise,P/3.1), nM=texture2D(uNoise,P/23.), nL=texture2D(uNoise,P/210.), nX=texture2D(uNoise,P/1450.);
        float dist=length(vViewPosition), near=1.-smoothstep(60.,420.,dist);
        // shape of the ground from the full-detail map, whatever the mesh is doing: q.b = hollow to ridge, q.a = how much water drains through here
        vec4 q=${outside ? `texture2D(uC,(P+${FAR.toFixed(1)})/${(FAR * 2).toFixed(1)})` : `texture2D(uC,P/${S2}+.5)`}; vec2 qn=q.rg*2.-1.; qn*=abs(qn); tN=vec3(qn.x,sqrt(max(1.-dot(qn,qn),.02)),qn.y);${outside ? ' if(P.y>380.){ tN=normalize(vWN); q=vec4(.5,.5,.5,0.); }' : ''}
        float sl=1.-tN.y, hol=smoothstep(.5,.24,q.b), rid=smoothstep(.52,.76,q.b), gul=smoothstep(.42,.72,q.a);${outside ? ' c.b=smoothstep(.38,.6,nX.r*.55+nL.r*.45)*(1.-smoothstep(380.,560.,vW.y+(nM.r-.5)*120.))*.8*(1.-smoothstep(.3,.6,sl));' : ''}
        // meadow
        float dry=smoothstep(.35,.7,nX.r*.6+nL.r*.4);
        vec3 grass=mix(vec3(.052,.083,.018),vec3(.145,.142,.047),dry); grass*=.72+.55*nM.r; grass=mix(grass,grass*1.35+vec3(.012,.008,0.),smoothstep(.55,.8,nL.g)*.5); grass*=mix(1.,.55+.9*nF.g,near);
        // hostile territory is dry, stony and burnt
        float bad=1.-b.a; if(bad>0.){ vec3 bl=mix(vec3(.105,.083,.044),vec3(.215,.17,.1),smoothstep(.25,.75,nL.r*.6+nM.r*.4)); bl=mix(bl,vec3(.042,.036,.03),smoothstep(.55,.95,nX.g*.5+nL.a*.55)*.45); ${z === 1 ? 'if(vW.x<-7000.&&vW.z>3000.) bl=mix(vec3(.2,.135,.07),vec3(.31,.215,.115),smoothstep(.3,.72,nL.r*.6+nM.r*.4))*(.8+.35*nX.g);' : ''} grass=mix(grass,bl*mix(1.,.6+.8*nF.g,near),bad*.88); }
        // farmland: rotated parcels with crop rows and hedge lines
        float fa=.35; vec2 fp=mat2(cos(fa),sin(fa),-sin(fa),cos(fa))*(P+(textureLod(uNoise,P/5200.,5.).rg-.5)*500.); vec2 cs=vec2(210.,140.); fp.x+=floor(fp.y/cs.y)*73.; vec2 fi=floor(fp/cs), ff=fract(fp/cs)*cs; float fh=hash12(fi), fh2=hash12(fi+91.);
        vec3 crop=fh<.24?vec3(.17,.135,.042):fh<.44?vec3(.062,.108,.02):fh<.62?vec3(.105,.07,.038):fh<.82?vec3(.10,.135,.03):vec3(.205,.175,.06);
        float row=fh2<.5?ff.x:ff.y; float rows=.5+.5*sin(row*2.1); crop*=mix(1.,.72+.42*rows,(1.-smoothstep(120.,900.,dist))*.8)*(.8+.4*nM.r); 
        float hed=min(min(ff.x,cs.x-ff.x),min(ff.y,cs.y-ff.y)); crop=mix(vec3(.028,.043,.012)*(.6+nM.g),crop,smoothstep(1.6,3.4,hed+nM.g*1.6-.8));
        vec3 col=mix(grass,crop,smoothstep(.35,.6,c.a));
        // forest floor
        vec3 ff2=mix(mix(vec3(.026,.043,.012),vec3(.05,.046,.022),nM.b*near),vec3(.03,.05,.014)*(.6+.8*nM.b),1.-near)*(.65+.7*nF.g); col=mix(col,ff2,smoothstep(.12,.55,c.b)*mix(.95,.8,near));
        // bare rock: beds of alternating hard and soft stone, darker in the gullies, pale and broken on the ridges
        float sd=smoothstep(.12,.42,sl), alt=smoothstep(230.,540.,vW.y); vec2 wa=abs(tN.x)>abs(tN.z)?vec2(P.y,vW.y):vec2(P.x,vW.y); vec4 rA=mix(texture2D(uNoise,P/47.),texture2D(uNoise,wa/vec2(61.,38.)),sd), rB=mix(texture2D(uNoise,P/9.7),texture2D(uNoise,wa/vec2(12.,7.5)),sd);
        float bed=(vW.y+P.x*.17-P.y*.11+(nL.r-.5)*46.+(rA.r-.5)*13.); float b1=texture2D(uNoise,vec2(bed/173.,.37)).r, b2=texture2D(uNoise,vec2(bed/41.,.71)).g; vec3 rock=mix(vec3(.082,.077,.071),vec3(.215,.198,.176),clamp(b1*.75+rA.r*.4+rB.r*.25-.18,0.,1.)); rock=mix(rock,vec3(.17,.128,.094),smoothstep(.56,.74,b1+(nX.g-.5)*.5)*.55); rock*=.62+.38*b2+.22*(rA.a-.5); ${z === 1 ? 'if(vW.x<-7000.&&vW.z>3000.) rock=mix(rock,mix(vec3(.24,.105,.05),vec3(.4,.235,.125),clamp(b2*.8+b1*.5-.15,0.,1.))*(.75+.4*rB.r),bad);' : ''} rock*=mix(1.,.62,hol)*mix(1.,1.16,rid)*mix(1.,.8,gul*sd);
        float rk=smoothstep(.17,.3,sl+(nM.r-.5)*.12+(rA.r-.5)*.1+alt*.07+rid*alt*.06-hol*.035);
        // meadows thin out into stony alpine ground, fans of broken rock gather below the cliffs
        vec3 scr=mix(vec3(.135,.127,.113),vec3(.215,.2,.178),nM.g*.6+nF.g*.4*near+.2*rB.r)*(.8+.3*b1); col=mix(col,mix(vec3(.105,.104,.062),scr,smoothstep(.35,.65,nL.r+alt*.3)),alt*(1.-rk)*.85);
        float fan=smoothstep(.05,.12,sl)*(1.-smoothstep(.17,.27,sl))*smoothstep(150.,330.,vW.y)*max(hol,.35*alt); col=mix(col,scr*.95,fan*.8); col=mix(col,rock,rk); col*=mix(1.,.74,hol*smoothstep(60.,200.,vW.y))*(1.-.16*gul*sd);
        // snow: held by hollows and gullies, blown off ridges, shed by cliffs
        float hi=smoothstep(uSnow+60.,uSnow+620.,vW.y); float sn=smoothstep(uSnow-70.,uSnow+80.,vW.y+(nL.r-.5)*190.+(nM.r-.5)*46.+hol*150.-rid*85.+gul*60.-tN.z*70.)*(1.-smoothstep(.2+.16*hi,.4+.2*hi,sl+(rA.r-.5)*.24-hol*.05+(b2-.5)*.1)); vec3 snow=vec3(.74,.785,.85)*(.84+.18*nM.r)*(1.-.12*hol); col=mix(col,snow,sn);
        // shoreline
        float sand=1.-smoothstep(1.2,3.6,vW.y+(nM.r-.5)*2.); col=mix(col,mix(vec3(.2,.17,.115),vec3(.26,.23,.17),nF.g),sand*(1.-rk)); col*=1.-.45*(1.-smoothstep(-.4,.9,vW.y));
        // yard gravel
        float gv=smoothstep(.3,.62,b.r+(nM.r-.5)*.5); vec3 grav=mix(vec3(.142,.117,.083),vec3(.225,.193,.146),nF.b*.6+nM.r*.4); col=mix(col,grav,gv*.92);
        // roads from distance field
        float dirt=b.b, ru=c.r*${K}, rd=abs(c.g*${K}-${(P.K / 2).toFixed(1)}); rd=max(rd,ru-5.); float aa=max(fwidth(rd),.02); float hw=mix(3.7,2.7,dirt); tRough=.96; tBump=0.;
        float sh=1.-smoothstep(hw+.4,hw+2.6+nM.g,rd); col=mix(col,mix(vec3(.16,.145,.115),vec3(.2,.175,.13),nF.g),sh*.8);
        float on=1.-smoothstep(hw-aa,hw+aa,rd+(nF.g-.5)*mix(.12,.9,dirt)); vec3 asp=vec3(.052,.053,.056)*(.75+.5*nF.g)*(.85+.3*nM.r); vec3 trk=mix(vec3(.17,.14,.1),vec3(.24,.205,.15),nM.r)*(.75+.35*smoothstep(.2,.9,abs(rd-1.15)));
        float ln=(1.-smoothstep(.09,.09+aa,abs(rd-hw+.42)))+(1.-smoothstep(.08,.08+aa,rd-.02)); asp=mix(asp,vec3(.5,.48,.4),sat3(ln)*.75/(1.+aa*3.)); col=mix(col,mix(asp,trk,dirt),on);
        tRough=mix(tRough,.82,on*(1.-dirt)); tRough=mix(tRough,.62,sn);
        float wet=uWet*(1.-sn); col*=1.-.38*wet; tRough=mix(tRough,mix(.55,.22,on*(1.-dirt)),wet);
        float rS=mix(texture2D(uNoise,P/41.,2.2).a,texture2D(uNoise,vec2(P.x+P.y,vW.y*1.5)/43.,2.2).a,sd), px=length(fwidth(vW)); tBump=(nF.g*.05*(1.-.6*sn)+texture2D(uNoise,P/23.,1.5).r*.2*(1.-on)+rS*rk*1.2*(1.-.7*sn))*near/(1.+px*px*9.); tBump*=1.-on*.8; tBump+=mix(texture2D(uNoise,P/47.,2.4).r,texture2D(uNoise,wa/vec2(61.,38.),2.4).r,sd)*2.6*rk*(1.-.75*sn)*(1.-smoothstep(300.,1500.,dist))/(1.+px*px*3.);
        diffuseColor.rgb=col;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=tRough;')
        .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(tN,0.)).xyz); normal=bumpN(normal,-vViewPosition,tBump,faceDirection);')
        .replace('void main() {', 'float sat3(float v){return clamp(v,0.,1.);}\nvoid main() {');
    };
    return m;
  },
  // Quadtree of 64 x 64 meshes. A tile is split where the coarse mesh would be visibly wrong, not simply where it is close.
  build() {
    this.farMap(); this.idx = [1, 2, 4, 8, 16].map(s => this.index(this.NC, s)); this.F = World.fields().map((f, i) => ({ ...f, ch: this.NC * f.c, mat: this.makeMat(i), E: null })); for (const f of this.F) this.err(f);
    for (const [f, L] of [[this.F[0], 3], [this.F[1], 2]]) { const S = f.ch << L, n = f.W * 2 / S; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -f.W + i * S, z = -f.W + j * S; if (f.o && Math.abs(x + S / 2) < CW && Math.abs(z + S / 2) < CW) continue; const r = this.node(f, L, x, z); r.root = 1; this.mesh(r); this.roots.push(r); } }
    this.buildFar();
  },
  node(f, L, x0, z0) { const s = f.ch << L, i = (x0 + f.W) / s, j = (z0 + f.W) / s, e = f.E[L], n = f.W * 2 / s, k = (j * n + i) * 3; return { f, L, x0, z0, s, err: e[k], y0: e[k + 1], y1: e[k + 2], m: null, kids: null, t: 0 }; },
  // largest height error of each tile at each level, and its height range
  err(F) {
    const H = F.H; F.E = []; for (let L = 0; L < (F.o ? 3 : 4); L++) {
      const n = F.W * 2 / (F.ch << L), e = new Float32Array(n * n * 3); F.E.push(e); const st = 1 << L, h = st >> 1;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const k = (j * n + i) * 3; if (!L) { let a = 1e9, b = -1e9; for (let y = 0; y <= 64; y += 4) for (let x = 0; x <= 64; x += 4) { const v = H[(j * 64 + y) * GN + i * 64 + x]; if (v < a) a = v; if (v > b) b = v; } e[k + 1] = a; e[k + 2] = b; continue; }
        const c = F.E[L - 1], q = [0, 3, n * 6, n * 6 + 3].map(o => (j * 2 * n * 2 + i * 2) * 3 + o); let m = 0; const X = i * 64 * st, Y = j * 64 * st;
        for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const o = (Y + y * st) * GN + X + x * st, a = H[o], b = H[o + st], g = H[o + st * GN], d = Math.abs(H[o + h] - (a + b) / 2), f = Math.abs(H[o + h * GN] - (a + g) / 2), w = Math.abs(H[o + h * GN + h] - (b + g) / 2) * .7; if (d > m) m = d; if (f > m) m = f; if (w > m) m = w; }
        e[k] = Math.max(m, ...q.map(o => c[o] * .9)) + 0; e[k + 1] = Math.min(...q.map(o => c[o + 1])); e[k + 2] = Math.max(...q.map(o => c[o + 2]));
      }
    }
  },
  index(n, q) { // q: use every q-th vertex
    const I = [], w = n + 1; for (let j = 0; j < n; j += q) for (let i = 0; i < n; i += q) { const a = j * w + i, b = a + q, c = a + w * q, d = c + q; if ((i + j) / q & 1) I.push(a, c, b, b, c, d); else I.push(a, c, d, a, d, b); }
    let s = w * w; const edge = (f, flip) => { for (let i = 0; i < n; i += q) { { const a = f(i), b = f(i + q), c = s + i, d = s + i + q; flip ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); } } s += w; };
    edge(i => i, false); edge(i => n * w + i, true); edge(i => i * w, true); edge(i => i * w + n, false);
    return new T.BufferAttribute(new Uint16Array(I), 1);
  },
  // how far the ground would move if a tile were drawn with every 2nd, 4th, 8th or 16th vertex. Its shading comes from textures, so below a fraction of a pixel nothing changes on screen
  slack(P) {
    const n = this.NC, w = n + 1, out = [0]; for (const s of [2, 4, 8, 16]) { let m = 0; for (let j = 0; j < n; j += s) for (let i = 0; i < n; i += s) { const o = j * w + i, a = P[o * 3 + 1], b = P[(o + s) * 3 + 1], c = P[(o + w * s) * 3 + 1], d = P[(o + w * s + s) * 3 + 1], odd = (i + j) / s & 1; for (let v = 0; v <= s; v++) for (let u = 0; u <= s; u++) { const x = u / s, y = v / s, h = odd ? x + y <= 1 ? a + (b - a) * x + (c - a) * y : d + (c - d) * (1 - x) + (b - d) * (1 - y) : y >= x ? a + (c - a) * y + (d - c) * x : a + (b - a) * x + (d - b) * y, e = Math.abs(P[(o + v * w + u) * 3 + 1] - h); if (e > m) m = e; } } out.push(Math.max(m, out[out.length - 1])); } return out;
  },
  mesh(o) {
    const n = this.NC, st = 1 << o.L, w = n + 1, { H, c: CL, W, mat } = o.f, gi = (o.x0 + W) / CL, gj = (o.z0 + W) / CL, cnt = w * w + 4 * w, P = new Float32Array(cnt * 3), Nn = new Int8Array(cnt * 4), sp = st * 2 * CL;
    const put = (k, i, j, dy) => {
      const a = gi + i * st, b = gj + j * st, q = b * GN + a; P[k * 3] = o.x0 + i * st * CL; P[k * 3 + 1] = H[q] - dy; P[k * 3 + 2] = o.z0 + j * st * CL;
      const hx = H[a >= st ? q - st : q] - H[a < GN - st ? q + st : q], hz = H[b >= st ? q - st * GN : q] - H[b < GN - st ? q + st * GN : q], l = 127 / Math.sqrt(hx * hx + hz * hz + sp * sp); Nn[k * 4] = hx * l; Nn[k * 4 + 1] = sp * l; Nn[k * 4 + 2] = hz * l;
    };
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(j * w + i, i, j, 0);
    let s = w * w; const sk = 5 + (o.f.o ? 4 : 0) + o.err * 2.2 + (o.L ? 3 << o.L : 0); for (let i = 0; i < w; i++) { put(s + i, i, 0, sk); put(s + w + i, i, n, sk); put(s + 2 * w + i, 0, i, sk); put(s + 3 * w + i, n, i, sk); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 4, true)); g.setIndex(this.idx[0]); o.sl = this.slack(P); o.q = 0; g.boundingSphere = new T.Sphere(V3(o.x0 + o.s / 2, (o.y0 + o.y1) / 2, o.z0 + o.s / 2), hyp(o.s * .7072, (o.y1 - o.y0) / 2 + sk));
    const m = o.m = new T.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.visible = false; this.group.add(m); this.live = (this.live || 0) + 1;
  },
  // ground beyond the edge of the map: the same mountains, coarser, so the world does not stop at the border
  farMap() {
    const f = Relief.far, n = FAR * 2 / 64, d = new Uint8Array(n * n * 4), G = f.nx, enc = v => 127.5 + 127.5 * Math.sign(v) * Math.sqrt(Math.abs(v)), h = f.h, w = 6; const Z = Math.min(n, f.nz - 1);
    for (let j = 0; j < Z; j++) for (let i = 0; i < n; i++) { const o = j * G + i, a = h[o], b = h[o + 1], c = h[o + G], e = h[o + G + 1], dx = (a + c - b - e) / 128, dz = (a + b - c - e) / 128, L = 1 / Math.sqrt(1 + dx * dx + dz * dz), k = (j * n + i) * 4; const i0 = Math.max(0, i - w), i1 = Math.min(G - 1, i + w), j0 = Math.max(0, j - w) * G, j1 = Math.min(f.nz - 1, j + w) * G; d[k] = enc(dx * L); d[k + 1] = enc(dz * L); d[k + 2] = sat(.5 + (a - (h[j * G + i0] + h[j * G + i1] + h[j0 + i] + h[j1 + i]) / 4) / 260) * 255; d[k + 3] = sat(Math.log2(f.a[o] / 4096) / 11) * 255; }
    const t = this.farTex = new T.DataTexture(d, n, n, T.RGBAFormat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  },
  buildFar() {
    const S = 128, C = 32, mat = this.makeMat(2), n = FAR * 2 / (S * C), g = Relief.g2, B = 512, idx = []; for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { const a = j * (C + 1) + i, b = a + 1, c = a + C + 1, d = c + 1; (i + j) & 1 ? idx.push(a, c, b, b, c, d) : idx.push(a, c, d, a, d, b); } const ix = new T.BufferAttribute(new Uint16Array(idx), 1);
    const ht = (x, z) => { const m = Math.max(Math.abs(x), Math.abs(z)); if (m <= WH) return World.hAt(x, z) - 1; const far = z > 0 ? World.low(x, z) : World.raw(x, z); if (m >= WH + B - 40 || z > -900) return lerp(World.hAt(clamp(x, -WH, WH), clamp(z, -WH, WH)), far, sstep(0, 1, (m - WH) / 500)); return lerp(World.raw(x, z, g), far, sstep(0, 1, (m - WH) / (B - 40))); };
    for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) {
      const x0 = u * S * C - FAR, z0 = v * S * C - FAR; if (Math.max(Math.abs(x0 + S * C / 2), Math.abs(z0 + S * C / 2)) < WH) continue; const P = new Float32Array((C + 1) * (C + 1) * 3); let k = 0, top = -1e9;
      for (let j = 0; j <= C; j++) for (let i = 0; i <= C; i++) { const x = x0 + i * S, z = z0 + j * S, h = ht(x, z) * (1 - .92 * sstep(FAR - 2600, FAR - 200, Math.max(Math.abs(x), Math.abs(z)))); top = Math.max(top, h); P[k++] = x; P[k++] = h; P[k++] = z; } if (top < -6) continue;
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(P, 3)); q.setIndex(ix); q.computeVertexNormals(); q.computeBoundingSphere(); const m = new T.Mesh(q, mat); m.matrixAutoUpdate = false; m.receiveShadow = false; m.renderOrder = 15; this.group.add(m);
    }
    Relief.g = Relief.g2 = Relief.far = null;
  },
  update(cam) {
    const q = Q().terr, tau = .0021 / q, now = this.tk = (this.tk || 0) + 1, jump = !this.last || hyp(cam.x - this.last.x, cam.z - this.last.z) > 700, t0 = performance.now(), lim = jump ? 1e9 : 3.5; (this.last ||= V3()).copy(cam); const show = []; let built = 0;
    const dist = o => { const dx = Math.max(0, Math.abs(cam.x - o.x0 - o.s / 2) - o.s / 2), dz = Math.max(0, Math.abs(cam.z - o.z0 - o.s / 2) - o.s / 2), dy = Math.max(0, cam.y - o.y1); return hyp(dx, dz, dy * .8); };
    const visit = o => {
      o.t = now; if (o.L) { const d = dist(o); if (d < (o.f.o ? 520 : 330) * q * (o.L > 1 ? 1.5 : 1) || o.err > d * tau) {
        o.kids ||= [0, 1, 2, 3].map(k => this.node(o.f, o.L - 1, o.x0 + (k & 1) * o.s / 2, o.z0 + (k >> 1) * o.s / 2)); let ok = 1;
        for (const k of o.kids) if (!k.m) { if (built && performance.now() - t0 > lim) { ok = 0; break; } this.mesh(k); built++; } if (ok) { for (const k of o.kids) visit(k); return; }
      } } show.push(o);
    };
    for (const r of this.roots) visit(r);
    for (const o of this.shown) if (o.m) o.m.visible = false; // drawn last and nearest first, so the costly ground shader only runs where the ground is really seen
    const z = Math.tan(Engine.cam.fov * DEG / 2) / .6 * 4e-4; for (const o of show) { o.d = dist(o); const e = Math.max(.012, o.d * z); let q = 0; while (q < 4 && o.sl[q + 1] < e) q++; if (q !== o.q) o.m.geometry.setIndex(this.idx[o.q = q]); o.m.visible = true; } show.sort((a, b) => a.d - b.d); show.forEach((o, i) => o.m.renderOrder = 10 + i * .001); this.shown = show;
    if (this.live > this.CAP && now % 30 === 0) { const l = []; const walk = o => { if (o.kids) { for (const k of o.kids) walk(k); if (o.L < 4) for (const k of o.kids) if (k.m && now - k.t > 240) l.push(k); } }; for (const r of this.roots) walk(r); l.sort((a, b) => a.t - b.t); for (const o of l.slice(0, this.live - this.CAP + 40)) { o.m.geometry.setIndex(null); o.m.geometry.dispose(); o.m.removeFromParent(); o.m = null; this.live--; } }
  }
};

// ---------- water ----------
const Water = {
  build() {
    const g = new T.PlaneGeometry(FAR * 2 + 4000, FAR * 2 + 4000, 90, 90); g.rotateX(-PI / 2);
    this.mat = new T.MeshStandardMaterial({ color: 0x0a1a1c, roughness: .08, metalness: 0, transparent: true });
    this.mat.onBeforeCompile = s => {
      baseU(s); s.uniforms.uB = { value: World.ctlP[0].tB }; s.uniforms.uB2 = { value: World.ctlP[1].tB }; s.uniforms.uWash = U.wash; s.uniforms.uWindV = U.windV;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform sampler2D uB,uB2; uniform vec4 uWash; uniform vec2 uWindV;\n${GLSL_COMMON}`)
        .replace('#include <map_fragment>', `vec2 P=vW.xz; vec2 uv=P/${(CW * 2).toFixed(1)}+.5, u2=P/${(WH * 2).toFixed(1)}+.5; float g1=texture2D(uB,uv).g, g2=texture2D(uB2,u2).g, dep=1.; if(max(abs(uv.x-.5),abs(uv.y-.5))<.5) dep=clamp((12.-g1*24.)/7.,0.,1.); else if(max(abs(u2.x-.5),abs(u2.y-.5))<.5) dep=clamp((12.-g2*24.)/7.,0.,1.); 
         vec3 deep=vec3(.006,.022,.026), shal=vec3(.045,.085,.066); diffuseColor.rgb=mix(shal,deep,smoothstep(0.,.8,dep)); diffuseColor.a=mix(.55,.97,smoothstep(0.,.5,dep));
         float foam=(1.-smoothstep(.02,.16,dep))*smoothstep(.5,.75,texture2D(uNoise,P/19.+uTime*.012).r+.15*sin(uTime*.9+dep*40.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55),foam*.55);`)
        .replace('#include <normal_fragment_maps>', `
         vec2 w=normalize(uWindV+vec2(.01)); float ws=.4+min(length(uWindV)*.07,1.1); float fade=1./(1.+length(vViewPosition)*.0016);
         vec2 a=vec2(0.); for(int i=0;i<3;i++){ float f=i==0?46.:i==1?15.:5.3; vec2 o=w*uTime*(i==0?.9:i==1?.6:.45)/f+float(i)*.37; float e=.012; float h0=texture2D(uNoise,P/f+o).r,h1=texture2D(uNoise,P/f+o+vec2(e,0.)).r,h2=texture2D(uNoise,P/f+o+vec2(0.,e)).r; a+=vec2(h1-h0,h2-h0)/e*(i==0?.05:i==1?.055:.05); }
         float wd=distance(P,uWash.xy); float wr=uWash.w*exp(-wd*wd/700.); a+=normalize(P-uWash.xy+.01)*sin(wd*2.2-uTime*16.)*wr*.5;
         vec3 wn=normalize(vec3(-a.x*ws*fade,1.,-a.y*ws*fade)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
        .replace('#include <opaque_fragment>', 'outgoingLight=min(outgoingLight,vec3(1.35));\n#include <opaque_fragment>');
    };
    this.mesh = new T.Mesh(g, this.mat); this.mesh.position.y = SEA; this.mesh.receiveShadow = true; this.mesh.renderOrder = 2; return this.mesh;
  }
};

// ---------- trees ----------
const TREE_TYPES = 4; // 0 spruce, 1 pine(tall), 2 broadleaf, 3 birch/round small
const Trees = {
  group: new T.Group(), cells: new Map(), CS: 1024, near: [], lastX: 1e9, lastZ: 1e9,
  makeGeo(type) {
    const P = [], N = [], UV = [], C = [], I = [], r = rng(40 + type); const AT = [0, 0, 1, 1][type];
    const quad = (o, x, y, u0, u1, n, shade) => { const b = P.length / 3; for (const [a, c, u, v] of [[-1, 0, u0, 0], [1, 0, u1, 0], [1, 1, u1, 1], [-1, 1, u0, 1]]) { P.push(o.x + x.x * a + y.x * c, o.y + x.y * a + y.y * c, o.z + x.z * a + y.z * c); const nn = n(P[P.length - 3], P[P.length - 2], P[P.length - 1]); N.push(nn.x, nn.y, nn.z); UV.push((u + AT) / 4 * .998 + .001, v); const s = shade(c); C.push(s, s, s); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const trunk = (h, rb, rt, col, lean = 0) => { const b = P.length / 3, S = 6; for (let j = 0; j < 2; j++) for (let i = 0; i <= S; i++) { const a = i / S * TAU, R = j ? rt : rb; P.push(Math.cos(a) * R + j * lean, j * h, Math.sin(a) * R); N.push(Math.cos(a), .1, Math.sin(a)); UV.push(-1, 0); C.push(...col); } for (let i = 0; i < S; i++) I.push(b + i, b + S + 1 + i, b + i + 1, b + i + 1, b + S + 1 + i, b + S + 2 + i); };
    if (type < 2) {
      const H = type ? 17 : 14, y0 = type ? 5.2 : 1.3, W = type ? 3.1 : 3.6, T_ = type ? 7 : 9; trunk(H * .96, type ? .3 : .28, .04, type ? [.16, .09, .055] : [.1, .075, .055]);
      for (let t = 0; t < T_; t++) { const f = t / (T_ - 1), y = lerp(y0, H * .9, f), L = W * Math.pow(1 - f * .86, type ? .7 : .95) * r.range(.88, 1.12), n = t > T_ - 3 ? 4 : 6; for (let i = 0; i < n; i++) { const a = (i + r() * .5 + t * .43) / n * TAU, dr = type ? .15 : .42; const d = V3(Math.cos(a), 0, Math.sin(a)), up = V3(d.x * L, -L * dr + (type ? r.range(-.2, .5) : 0), d.z * L), sd = V3(-d.z, 0, d.x).multiplyScalar(L * .52); quad(V3(0, y + L * dr * .75, 0), sd, up, 0, 1, (x, yy, z) => V3(x, W * .55 + (yy - y) * .4, z).normalize(), c => lerp(.38, 1.05, c) * lerp(.8, 1.12, f)); } }
      for (let i = 0; i < 2; i++) { const a = i * PI / 2 + .3; quad(V3(0, H * .8, 0), V3(Math.cos(a) * .55, 0, Math.sin(a) * .55), V3(0, H * .24, 0), 0, 1, (x, y, z) => V3(x, .8, z).normalize(), () => 1.05); }
    } else {
      const H = type === 2 ? 11.5 : 8.6, R = type === 2 ? 4.1 : 2.5, cy = H * .63; trunk(H * .62, type === 2 ? .34 : .15, .1, type === 2 ? [.11, .085, .06] : [.42, .4, .36]);
      const n = type === 2 ? 30 : 18; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 1.75, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - y * y)), d = V3(Math.cos(a) * q, y, Math.sin(a) * q), rr = R * r.range(.42, .82), c = V3(d.x * rr, cy + d.y * R * r.range(.55, .95), d.z * rr), s = R * r.range(.42, .66); const x = V3(r() - .5, (r() - .5) * .5, r() - .5).normalize(), yv = V3().crossVectors(x, V3(d.x + r() * .6, d.y * .3 + .2, d.z + r() * .6).normalize()).normalize(); quad(c.clone().addScaledVector(yv, -s), x.multiplyScalar(s), yv.multiplyScalar(s * 2), 0, 1, (px, py, pz) => V3(px, (py - cy) * 1.1 + R * .35, pz).normalize(), () => lerp(.5, 1.12, sat((c.y - cy) / R * .5 + .5)) * r.range(.88, 1.1)); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere(); return g;
  },
  build(renderer) {
    this.tex = makeFoliageTex(); this.geos = [0, 1, 2, 3].map(t => this.makeGeo(t));
    const patch = m => { m.onBeforeCompile = s => { baseU(s); s.uniforms.uWash = U.wash; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec4 uWash; varying float vTrunk;').replace('#include <begin_vertex>', `#include <begin_vertex>\n vTrunk=uv.x<0.?1.:0.;
        #ifdef USE_INSTANCING
        vec3 ip=instanceMatrix[3].xyz; float ph=ip.x*.13+ip.z*.17; float hh=position.y*.012; float wsh=uWash.w*exp(-dot(ip.xz-uWash.xy,ip.xz-uWash.xy)/1100.); transformed.x+=sin(uTime*1.3+ph+position.y*.2)*hh*position.y*.06+sin(uTime*13.+position.y*2.+ph)*wsh*.35*step(0.,uv.x); transformed.z+=cos(uTime*1.1+ph)*hh*position.y*.05+cos(uTime*11.+position.x*3.)*wsh*.3*step(0.,uv.x);
        #endif`);
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTrunk;').replace('#include <map_fragment>', 'if(vTrunk<.5){ vec4 t=texture2D(map,vMapUv); diffuseColor*=t; } '); s.uniforms.uAmbL = U.ambCol; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAmbL;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*uAmbL*.3;'); }; return m; };
    this.mat = patch(new T.MeshLambertMaterial({ map: this.tex, color: new T.Color(.74, .64, .8), vertexColors: true, alphaTest: .4, side: T.DoubleSide }));
    this.depthMat = patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: this.tex, alphaTest: .4, side: T.DoubleSide }));
    for (let t = 0; t < 4; t++) { const im = new T.InstancedMesh(this.geos[t], this.mat, 2600); im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(2600 * 3).fill(1), 3); im.count = 0; im.castShadow = true; im.receiveShadow = true; im.customDepthMaterial = this.depthMat; im.frustumCulled = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.instanceColor.setUsage(T.DynamicDrawUsage); (this.all ||= []).push(new Float32Array(2600 * 20)); this.near.push(im); this.group.add(im); }
    this.bakeImpostors(renderer); this.scatter();
  },
  bakeImpostors(renderer) {
    const W = 1024, H = 512, rt = new T.WebGLRenderTarget(W, H, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); const sc = new T.Scene(), cam = new T.OrthographicCamera(-5, 5, 20, 0, -30, 30);
    const m = new T.MeshBasicMaterial({ map: this.tex, vertexColors: true, alphaTest: .35, side: T.DoubleSide }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if(vMapUv.x>=0.){ vec4 t=texture2D(map,vMapUv); diffuseColor*=t; }').replace('#include <colorspace_fragment>', ''); };
    const old = renderer.getRenderTarget(), oc = renderer.getClearColor(new T.Color()), oa = renderer.getClearAlpha(); renderer.setRenderTarget(rt); renderer.setClearColor(0x0c1408, 0); renderer.clear(); renderer.autoClear = false;
    for (let t = 0; t < 4; t++) { const me = new T.Mesh(this.geos[t], m); sc.add(me); rt.viewport.set(t * 256, 0, 256, 512); renderer.setRenderTarget(rt); renderer.render(sc, cam); sc.remove(me); }
    renderer.autoClear = true; renderer.setRenderTarget(old); renderer.setClearColor(oc, oa); this.imp = rt.texture; this.imp.anisotropy = 4;
    this.bmat = new T.ShaderMaterial({
      uniforms: { map: { value: this.imp }, uR: { value: 260 }, uFar: { value: 1 }, uSun: U.sunDir, uSC: U.sunCol, uAC: U.ambCol, uSnow: U.snowLine, fogColor: { value: new T.Color() }, fogDensity: { value: 0 } }, fog: true, side: T.DoubleSide,
      vertexShader: `attribute vec4 inst; uniform float uR,uFar; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; varying float vH; varying float vTint; varying float vY;
       #include <common>
       #include <fog_pars_vertex>
       void main(){ float ty=floor(inst.w); float s=fract(inst.w)*2.; vec3 b=inst.xyz; vec2 tc=cameraPosition.xz-b.xz; float d=length(tc); vec2 f=tc/max(d,.01); vec3 rt=vec3(f.y,0.,-f.x); s*=uFar; float vis=step(uR,d); vec3 p=b+(rt*position.x*10.+vec3(0.,position.y*20.,0.))*s*vis; float jit=fract(b.x*.37+b.z*.73); float flip=jit>.5?1.:-1.; vUv=vec2((ty+.5+position.x*flip*.985)/4.,position.y); vN=normalize(rt*position.x*1.6+vec3(f.x,.0,f.y)*.7+vec3(0.,.25+position.y*.5,0.)); vH=position.y; vTint=jit; vY=b.y; vec4 mvPosition=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mvPosition;
       #include <fog_vertex>
       }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 uSun,uSC,uAC; uniform float uSnow; varying vec2 vUv; varying vec3 vN; varying float vH; varying float vTint; varying float vY;
       #include <common>
       #include <fog_pars_fragment>
       void main(){ vec4 t=texture2D(map,vUv); if(t.a<.3) discard; vec3 c=vec3(.84,.74,.9)*t.rgb/max(t.a,.5)*mix(vec3(.82,.9,.75),vec3(1.12,1.02,.86),vTint); c=mix(c,vec3(.6,.64,.68),smoothstep(uSnow-160.,uSnow+30.,vY)*smoothstep(.2,.9,vH)*.6); float nl=dot(normalize(vN),uSun); vec3 l=uAC*(.35+.65*vH)*1.0+uSC*(max(nl,0.)*.75+.12)*(.45+.55*vH); gl_FragColor=vec4(c*l*.62,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #include <fog_fragment>
       }`
    });
  },
  // The forest is far too big to plant at once: each kilometre square is planted the first time something needs it, always the same way
  scatter() { const q = this.quad = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); this.NG = WH * 2 / this.CS; },
  cell(i, j) {
    const k = i + j * 64, old = this.cells.get(k); if (old) { old.t = this.tk || 0; return old; }
    const CS = this.CS, n = 54, S = CS / n, r = rng(1234 + k * 7919), x0 = i * CS - WH, z0 = j * CS - WH, x1 = x0 + CS - .01, z1 = z0 + CS - .01, main = [], sub = [], L = LOCS.filter(l => { const R = (l.rx ? hyp(l.rx, l.rz) : l.r) + 30; return l.x > x0 - R && l.x < x1 + R && l.z > z0 - R && l.z < z1 + R; });
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
      const x = x0 + (a + r()) * S, z = z0 + (b + r()) * S, f = World.ctl(x, z, 2), q = r(); let dens = f; const fld = World.ctl(x, z, 3);
      if (dens < .05) { if (q > .25) continue; const rd = World.ctl(x, z, 0), h = World.hAt(x, z); if (rd < .4 || h < 3) continue; dens = h < 420 && this.clear(x, z, L) ? (fld > .4 ? .02 : .045) * (x < -9000 && z > 6000 ? 1 - .8 * World.arid(x, z) : 1) : rd > .42 ? this.yard(x, z, L) : 0; }
      if (q > dens) continue; const h = World.hAt(x, z), con = h > 130 && z < 6000 || x < -3300 && z < 5000 || Noise.n(x / 500, z / 500) > .18, cnt = f > .3 ? 3 : 1 + (q < dens * .4 ? 1 : 0);
      for (let c = 0; c < cnt; c++) { const a = r() * TAU, d = c ? r.range(5, 10) : 0, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (c && (X < x0 || X > x1 || Z < z0 || Z > z1 || World.ctl(X, Z, 0) < .42 || World.hAt(X, Z) < 2.5 || !this.clear(X, Z, L))) continue; const t = con ? (r() < .7 ? 0 : 1) : (r() < .62 ? 2 : r() < .75 ? 3 : 0), s = r.range(.78, 1.5) * (h > 330 ? .72 : 1); (c ? sub : main).push(X, World.hAt(X, Z) - .25, Z, t + clamp(s / 2, .02, .98)); }
    }
    const arr = new Float32Array(main.length + sub.length); arr.set(main); arr.set(sub, main.length); const m = arr.length / 4, St = new Uint16Array(1025), key = o => clamp((arr[o] - x0) >> 5, 0, 31) * 32 + clamp((arr[o + 2] - z0) >> 5, 0, 31);
    for (let q = 0; q < m; q++) St[key(q * 4) + 1]++; for (let q = 0; q < 1024; q++) St[q + 1] += St[q]; const at = St.slice(), bi = new Uint16Array(m); for (let q = 0; q < m; q++) bi[at[key(q * 4)]++] = q;
    let y0 = 1e9, y1 = -1e9; for (let q = 1; q < arr.length; q += 4) { y0 = Math.min(y0, arr[q]); y1 = Math.max(y1, arr[q]); } const c = { m: null, arr, n: m, n0: main.length / 4, cx: x0 + CS / 2, cz: z0 + CS / 2, y0, y1, St, bi, t: this.tk || 0, k }; this.cells.set(k, c); return c;
  },
  show(c) {
    const g = new T.InstancedBufferGeometry(); g.index = this.quad.index; g.setAttribute('position', this.quad.attributes.position); g.setAttribute('inst', new T.InstancedBufferAttribute(c.arr, 4)); g.instanceCount = c.n; g.boundingSphere = new T.Sphere(V3(c.cx, (c.y0 + c.y1) / 2 + 8, c.cz), hyp(this.CS * .72, (c.y1 - c.y0) / 2 + 20));
    const m = c.m = new T.Mesh(g, this.bmat); m.matrixAutoUpdate = false; m.onBeforeRender = () => { const u = this.bmat.uniforms.uFar, v = c.far ? 1.4 : 1; if (u.value !== v) { u.value = v; this.bmat.uniformsNeedUpdate = true; } }; this.group.add(m);
  },
  clear(x, z, S = LOCS) { for (const l of S) { const R = l.rx ? l.rx + 100 : 400; if (Math.abs(x - l.x) < R && Math.abs(z - l.z) < R && World.siteD(l, x, z) < (l.kind === 'wild' ? 6 : 16)) return false; } return true; },
  yard(x, z, S = LOCS) { for (const l of S) if ((l.kind === 'town' || l.kind === 'village' || l.kind === 'home') && hyp(x - l.x, z - l.z) < l.r - 8) { const s = Sites.map[l.id], dx = x - l.x, dz = z - l.z, u = dx * s.c - dz * s.s, v = dx * s.s + dz * s.c; for (const [a, b, r] of s.res) if (hyp(u - a, v - b) < r + 26) return 0; if (Col.hit(x, l.e + 1, z, 5) || Sites.paved(x, z)) return 0; return l.kind === 'town' ? .2 : .09; } return 0; },
  forNear(x, z, R, f) {
    const CS = this.CS, C = v => clamp(Math.floor((v + WH) / CS), 0, this.NG - 1); for (let j = C(z - R), j1 = C(z + R); j <= j1; j++) for (let i = C(x - R), i1 = C(x + R); i <= i1; i++) {
      const c = this.cell(i, j), x0 = i * CS - WH, z0 = j * CS - WH, B = (v, o) => clamp((v - o) >> 5, 0, 31), a1 = B(x + R, x0), b0 = B(z - R, z0), b1 = B(z + R, z0); for (let a = B(x - R, x0); a <= a1; a++) for (let q = c.St[a * 32 + b0], e = c.St[a * 32 + b1 + 1]; q < e; q++) f(c.arr, c.bi[q] * 4);
    }
  },
  update(cam) {
    const q = Q(), R = q.treeR, CS = this.CS, F = q.treeFar, now = this.tk = (this.tk || 0) + 1, jump = !this.lc || hyp(cam.x - this.lc.x, cam.z - this.lc.z) > 1500, t0 = performance.now(); (this.lc ||= V3()).copy(cam);
    const w = Math.ceil((F + 724) / CS), ci = Math.floor((cam.x + WH) / CS), cj = Math.floor((cam.z + WH) / CS), todo = []; for (const c of this.cells.values()) if (c.m) c.m.visible = false;
    for (let j = Math.max(0, cj - w); j <= Math.min(this.NG - 1, cj + w); j++) for (let i = Math.max(0, ci - w); i <= Math.min(this.NG - 1, ci + w); i++) { const d = Math.max(0, hyp(cam.x - (i + .5) * CS + WH, cam.z - (j + .5) * CS + WH) - 724); if (d >= F) continue; const c = this.cells.get(i + j * 64); if (!c || !c.m && c.n) { todo.push([d, i, j]); continue; } c.t = now; if (!c.m) continue; c.m.visible = true; const far = d > 1900; c.m.geometry.instanceCount = far ? c.n0 : c.n; c.far = far; }
    if (todo.length) { todo.sort((a, b) => a[0] - b[0]); for (const [d, i, j] of todo) { if (performance.now() - t0 > (jump ? d < 1600 ? 1e9 : 60 : 3)) break; const c = this.cell(i, j); if (c.n && !c.m) { this.show(c); c.far = d > 1900; c.m.geometry.instanceCount = c.far ? c.n0 : c.n; } } }
    if (now % 120 === 0 && this.cells.size > 420) { const L = [...this.cells.values()].filter(c => now - c.t > 900).sort((a, b) => a.t - b.t); for (const c of L.slice(0, this.cells.size - 360)) { if (c.m) { c.m.removeFromParent(); c.m.geometry.setIndex(null); c.m.geometry.deleteAttribute('position'); c.m.geometry.dispose(); } this.cells.delete(c.k); } }
    if (hyp(cam.x - this.lastX, cam.z - this.lastZ) < 14 && this.lastR === R) return this.pick(); this.lastX = cam.x; this.lastZ = cam.z; this.lastR = R; this.bmat.uniforms.uR.value = R; const n = [0, 0, 0, 0], M = new T.Matrix4(), qn = new T.Quaternion(), Y = V3(0, 1, 0), p = V3(), s3 = V3(), col = new T.Color();
    this.forNear(cam.x, cam.z, R + 20, (a, o) => { const x = a[o], z = a[o + 2]; if (hyp(x - cam.x, z - cam.z) > R + 16) return; const t = a[o + 3] | 0, s = (a[o + 3] - t) * 2; if (n[t] >= 2600) return; const j = (x * .37 + z * .73) % 1, jj = j < 0 ? j + 1 : j; qn.setFromAxisAngle(Y, jj * TAU); M.compose(p.set(x, a[o + 1], z), qn, s3.set(s, s, s)); M.toArray(this.all[t], n[t] * 20); col.setRGB(lerp(.82, 1.12, jj), lerp(.9, 1.02, jj), lerp(.75, .86, jj)).toArray(this.all[t], n[t] * 20 + 16); this.all[t][n[t]++ * 20 + 19] = s; });
    this.cnt = n; this.pick();
  },
  pick() {
    for (let t = 0; t < 4; t++) { const im = this.near[t], A = this.all[t], M = im.instanceMatrix, C = im.instanceColor; let k = 0; for (let i = 0; i < this.cnt[t]; i++) { const o = i * 20, s = A[o + 19]; if (!Engine.sees(A[o + 12], A[o + 13] + 9 * s, A[o + 14], 12.5 * s)) continue; for (let j = 0; j < 16; j++) M.array[k * 16 + j] = A[o + j]; for (let j = 0; j < 3; j++) C.array[k * 3 + j] = A[o + 16 + j]; k++; } im.count = k; im.visible = k > 0; if (k) for (const [a, m] of [[M, 16], [C, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, k * m); a.needsUpdate = true; } }
  }
};

// ---------- grass ----------
const Grass = {
  build(tex) {
    const P = [], N = [], UV = [], I = []; for (let k = 0; k < 2; k++) { const a = k * PI / 2 + .4, c = Math.cos(a) * .55, s = Math.sin(a) * .55, b = P.length / 3; P.push(-c, 0, -s, c, 0, s, c, .62, s, -c, .62, -s); for (let i = 0; i < 4; i++) N.push(0, 1, 0); UV.push(.503, 0, .747, 0, .747, 1, .503, 1); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I);
    const m = new T.MeshLambertMaterial({ map: tex, alphaTest: .42, side: T.DoubleSide, color: 0xa3a088 }); m.onBeforeCompile = s => { baseU(s); s.uniforms.uWash = U.wash; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec4 uWash;').replace('#include <begin_vertex>', `#include <begin_vertex>\n vec3 ip=instanceMatrix[3].xyz; vec2 dv=ip.xz-uWash.xy; float d2=dot(dv,dv); float w=uWash.w*exp(-d2/520.); vec2 dir=dv/max(sqrt(d2),.5); float k=position.y; mat3 gIm=mat3(instanceMatrix); vec3 bend=vec3(sin(uTime*1.7+ip.x*.3)*.07,0.,cos(uTime*1.4+ip.z*.3)*.07)+vec3(dir.x,-.55,dir.y)*w*(.75+.3*sin(uTime*24.+ip.x*4.)); transformed+=(bend*gIm)*k;`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); s.uniforms.uAmbL = U.ambCol; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAmbL;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*uAmbL*.42;'); };
    this.max = 9000; this.m = new T.InstancedMesh(g, m, this.max); this.m.count = 0; this.m.frustumCulled = false; this.m.receiveShadow = true; this.lx = 1e9; return this.m;
  },
  update(p, agl) {
    const n = Math.min(this.max, Q().grass); this.m.visible = n > 0 && agl < 90; if (!this.m.visible) return; if (hyp(p.x - this.lx, p.z - this.lz) < 6 && this.ln === n) return; this.lx = p.x; this.lz = p.z; this.ln = n;
    const R = 62, st = R * 2 / Math.sqrt(n), M = new T.Matrix4(), qn = new T.Quaternion(), Y = V3(0, 1, 0), v = V3(), s3 = V3(); let c = 0; const i0 = Math.floor((p.x - R) / st), j0 = Math.floor((p.z - R) / st), w = Math.ceil(R * 2 / st);
    for (let j = j0; j < j0 + w; j++) for (let i = i0; i < i0 + w; i++) { const a = hash2(i, j), b = hash2(i + 7777, j), x = (i + a) * st, z = (j + b) * st, d = hyp(x - p.x, z - p.z); if (d > R) continue; if (World.ctl(x, z, 0) < .32 || World.ctl(x, z, 3) > .5 || World.gravel(x, z) > .24 + b * .24) continue; const h = World.hAt(x, z); if (h < 2.5 || h > 430 || Sites.paved(x, z)) continue; if (World.slope(x, z) > .5) continue; const s = (.55 + a * .8) * (1 - sstep(R * .6, R, d)); qn.setFromAxisAngle(Y, b * TAU); M.compose(v.set(x, h - .04, z), qn, s3.set(s * 1.3, s, s * 1.3)); if (c < this.max) this.m.setMatrixAt(c++, M); }
    this.m.count = c; this.m.instanceMatrix.needsUpdate = true;
  }
};
