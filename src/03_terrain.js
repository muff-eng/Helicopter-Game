// Terrain mesh (chunked LOD), water, trees, grass
const GLSL_COMMON = `
uniform sampler2D uNoise; uniform float uTime, uNight, uWet; 
float hash12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 bumpN(vec3 N, vec3 vp, float h, float face){ vec3 sx=dFdx(vp), sy=dFdy(vp); vec3 r1=cross(sy,N), r2=cross(N,sx); float det=dot(sx,r1)*face; vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*N-g); }`;
const baseU = s => { s.uniforms.uNoise = U.noise; s.uniforms.uTime = U.time; s.uniforms.uNight = U.night; s.uniforms.uWet = U.wet; };

const Terrain = {
  group: new T.Group(), chunks: [], CH: 512, trees: [], nearTrees: null,
  makeMat(outside) {
    const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0 });
    m.onBeforeCompile = s => {
      baseU(s); s.uniforms.uA = { value: World.ctlA }; s.uniforms.uB = { value: World.ctlB }; s.uniforms.uSnow = U.snowLine;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz; vWN=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec3 vWN; uniform sampler2D uA,uB; uniform float uSnow; float tRough; float tBump;\n${GLSL_COMMON}`)
        .replace('#include <map_fragment>', `
        vec2 P=vW.xz; vec4 c=${outside ? 'vec4(1.,1.,.35,0.)' : `texture2D(uA,P/${(WH * 2).toFixed(1)}+.5)`}; vec4 b=${outside ? 'vec4(0.,1.,0.,1.)' : `texture2D(uB,P/${(WH * 2).toFixed(1)}+.5)`};
        vec4 nF=texture2D(uNoise,P/3.1), nM=texture2D(uNoise,P/23.), nL=texture2D(uNoise,P/210.), nX=texture2D(uNoise,P/1450.);
        float dist=length(vViewPosition), near=1.-smoothstep(60.,420.,dist); float sl=1.-normalize(vWN).y;
        // meadow
        float dry=smoothstep(.35,.7,nX.r*.6+nL.r*.4);
        vec3 grass=mix(vec3(.052,.083,.018),vec3(.145,.142,.047),dry); grass*=.72+.55*nM.r; grass=mix(grass,grass*1.35+vec3(.012,.008,0.),smoothstep(.55,.8,nL.g)*.5); grass*=mix(1.,.55+.9*nF.g,near);
        // farmland: rotated parcels with crop rows and hedge lines
        float fa=.35; vec2 fp=mat2(cos(fa),sin(fa),-sin(fa),cos(fa))*(P+(textureLod(uNoise,P/5200.,5.).rg-.5)*500.); vec2 cs=vec2(210.,140.); fp.x+=floor(fp.y/cs.y)*73.; vec2 fi=floor(fp/cs), ff=fract(fp/cs)*cs; float fh=hash12(fi), fh2=hash12(fi+91.);
        vec3 crop=fh<.24?vec3(.17,.135,.042):fh<.44?vec3(.062,.108,.02):fh<.62?vec3(.105,.07,.038):fh<.82?vec3(.10,.135,.03):vec3(.205,.175,.06);
        float row=fh2<.5?ff.x:ff.y; float rows=.5+.5*sin(row*2.1); crop*=mix(1.,.72+.42*rows,(1.-smoothstep(120.,900.,dist))*.8)*(.8+.4*nM.r); 
        float hed=min(min(ff.x,cs.x-ff.x),min(ff.y,cs.y-ff.y)); crop=mix(vec3(.028,.043,.012)*(.6+nM.g),crop,smoothstep(1.6,3.4,hed+nM.g*1.6-.8));
        vec3 col=mix(grass,crop,smoothstep(.35,.6,c.a));
        // forest floor
        vec3 ff2=mix(mix(vec3(.026,.043,.012),vec3(.05,.046,.022),nM.b*near),vec3(.03,.05,.014)*(.6+.8*nM.b),1.-near)*(.65+.7*nF.g); col=mix(col,ff2,smoothstep(.12,.55,c.b)*mix(.95,.8,near));
        // rock on steep ground
        float sd=smoothstep(.16,.5,sl); vec4 rA=mix(texture2D(uNoise,P/41.),texture2D(uNoise,vec2(P.x+P.y,vW.y*1.5)/43.),sd), rB=mix(texture2D(uNoise,P/9.7),texture2D(uNoise,vec2(P.x-P.y,vW.y*1.2)/11.),sd);
        vec3 rock=mix(vec3(.085,.08,.073),vec3(.21,.195,.175),rA.r*.65+rB.r*.35); rock*=.55+.6*rA.a; float alt=smoothstep(250.,560.,vW.y);
        float rk=smoothstep(.19,.33,sl+(nM.r-.5)*.14+alt*.12); col=mix(col,rock,rk);
        // scree + alpine grass
        col=mix(col,mix(vec3(.12,.115,.095),vec3(.19,.18,.16),nM.g),alt*(1.-rk)*.8);
        // snow
        float sn=smoothstep(uSnow-60.,uSnow+70.,vW.y+(nL.r-.5)*170.+(nM.r-.5)*40.)*(1.-smoothstep(.27,.46,sl+(rA.r-.5)*.25)); vec3 snow=vec3(.76,.8,.86)*(.86+.18*nM.r); col=mix(col,snow,sn);
        // shoreline
        float sand=1.-smoothstep(1.2,3.6,vW.y+(nM.r-.5)*2.); col=mix(col,mix(vec3(.2,.17,.115),vec3(.26,.23,.17),nF.g),sand*(1.-rk)); col*=1.-.45*(1.-smoothstep(-.4,.9,vW.y));
        // yard gravel
        float gv=smoothstep(.3,.62,b.r+(nM.r-.5)*.5); vec3 grav=mix(vec3(.142,.117,.083),vec3(.225,.193,.146),nF.b*.6+nM.r*.4); col=mix(col,grav,gv*.92);
        // roads from distance field
        float dirt=b.b, ru=c.r*24., rd=abs(c.g*24.-12.); rd=max(rd,ru-5.); float aa=max(fwidth(rd),.02); float hw=mix(3.7,2.7,dirt); tRough=.96; tBump=0.;
        float sh=1.-smoothstep(hw+.4,hw+2.6+nM.g,rd); col=mix(col,mix(vec3(.16,.145,.115),vec3(.2,.175,.13),nF.g),sh*.8);
        float on=1.-smoothstep(hw-aa,hw+aa,rd+(nF.g-.5)*mix(.12,.9,dirt)); vec3 asp=vec3(.052,.053,.056)*(.75+.5*nF.g)*(.85+.3*nM.r); vec3 trk=mix(vec3(.17,.14,.1),vec3(.24,.205,.15),nM.r)*(.75+.35*smoothstep(.2,.9,abs(rd-1.15)));
        float ln=(1.-smoothstep(.09,.09+aa,abs(rd-hw+.42)))+(1.-smoothstep(.08,.08+aa,rd-.02)); asp=mix(asp,vec3(.5,.48,.4),sat3(ln)*.75/(1.+aa*3.)); col=mix(col,mix(asp,trk,dirt),on);
        tRough=mix(tRough,.82,on*(1.-dirt)); tRough=mix(tRough,.62,sn);
        float wet=uWet*(1.-sn); col*=1.-.38*wet; tRough=mix(tRough,mix(.55,.22,on*(1.-dirt)),wet);
        float rS=mix(texture2D(uNoise,P/41.,2.2).a,texture2D(uNoise,vec2(P.x+P.y,vW.y*1.5)/43.,2.2).a,sd), px=length(fwidth(vW)); tBump=(nF.g*.05*(1.-.6*sn)+texture2D(uNoise,P/23.,1.5).r*.2*(1.-on)+rS*rk*1.2*(1.-.7*sn))*near/(1.+px*px*9.); tBump*=1.-on*.8;
        diffuseColor.rgb=col;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=tRough;')
        .replace('#include <normal_fragment_maps>', 'normal=bumpN(normal,-vViewPosition,tBump,faceDirection);')
        .replace('void main() {', 'float sat3(float v){return clamp(v,0.,1.);}\nvoid main() {');
    };
    return m;
  },
  build() {
    this.mat = this.makeMat(false); const N = WH * 2 / this.CH;
    this.idx = [64, 32, 16, 8].map(n => this.index(n));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x0 = -WH + i * this.CH, z0 = -WH + j * this.CH; const m = new T.Mesh(this.geo(x0, z0, 3), this.mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.lod = 3;
      const c = { m, x0, z0, g: [null, null, null, m.geometry], lod: 3 }; this.chunks.push(c); this.group.add(m);
    }
    this.buildFar();
  },
  index(n) {
    const I = [], w = n + 1; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; if ((i + j) & 1) I.push(a, c, b, b, c, d); else I.push(a, c, d, a, d, b); }
    let s = w * w; const edge = (f, flip) => { for (let i = 0; i <= n; i++) { if (i < n) { const a = f(i), b = f(i + 1), c = s + i, d = s + i + 1; flip ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); } } s += w; };
    edge(i => i, false); edge(i => n * w + i, true); edge(i => i * w, true); edge(i => i * w + n, false);
    return new T.BufferAttribute(new Uint16Array(I), 1);
  },
  geo(x0, z0, lod) {
    const n = 64 >> lod, st = 1 << lod, w = n + 1, H = World.H, gi = (x0 + WH) / CELL, gj = (z0 + WH) / CELL, cnt = w * w + 4 * w, P = new Float32Array(cnt * 3), Nn = new Float32Array(cnt * 3);
    const put = (k, i, j, dy) => {
      const a = gi + i * st, b = gj + j * st, q = b * GN + a, h = H[q]; P[k * 3] = x0 + i * st * CELL; P[k * 3 + 1] = h - dy; P[k * 3 + 2] = z0 + j * st * CELL;
      const hx = H[a > 0 ? q - 1 : q] - H[a < GN - 1 ? q + 1 : q], hz = H[b > 0 ? q - GN : q] - H[b < GN - 1 ? q + GN : q], l = 1 / Math.sqrt(hx * hx + hz * hz + 256); Nn[k * 3] = hx * l; Nn[k * 3 + 1] = 16 * l; Nn[k * 3 + 2] = hz * l;
    };
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(j * w + i, i, j, 0);
    let s = w * w; const sk = 4 << lod; for (let i = 0; i < w; i++) { put(s + i, i, 0, sk); put(s + w + i, i, n, sk); put(s + 2 * w + i, 0, i, sk); put(s + 3 * w + i, n, i, sk); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 3)); g.setIndex(this.idx[lod]); g.computeBoundingSphere(); return g;
  },
  buildFar() { // low-poly surroundings so the world does not end at the map edge
    const S = 512, R = 16384, n = R * 2 / S, P = [], I = [], id = (i, j) => j * (n + 1) + i;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i * S - R, z = j * S - R, ins = Math.max(Math.abs(x), Math.abs(z)) < WH; P.push(x, ins ? World.hAt(x, z) - 60 : World.raw(x, z) - (Math.max(Math.abs(x), Math.abs(z)) === WH ? 1 : 0), z); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) * S - R, z = (j + .5) * S - R; if (Math.max(Math.abs(x), Math.abs(z)) < WH) continue; I.push(id(i, j), id(i, j + 1), id(i + 1, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, this.makeMat(true)); m.receiveShadow = false; this.group.add(m);
  },
  update(cam) {
    const k = Q().terr; let built = 0;
    for (const c of this.chunks) {
      const dx = Math.max(0, Math.abs(cam.x - c.x0 - 256) - 256), dz = Math.max(0, Math.abs(cam.z - c.z0 - 256) - 256), d = hyp(dx, dz) / k; const want = d < 420 ? 0 : d < 1500 ? 1 : d < 3800 ? 2 : 3;
      if (want !== c.lod) { if (!c.g[want]) { if (built > 2 && Math.abs(want - c.lod) < 3) continue; c.g[want] = this.geo(c.x0, c.z0, want); built++; } if (c.lod === 0 && want > 1) { c.g[0].dispose(); c.g[0] = null; } c.lod = want; c.m.geometry = c.g[want]; }
    }
  }
};

// ---------- water ----------
const Water = {
  build() {
    const g = new T.PlaneGeometry(33000, 33000, 60, 60); g.rotateX(-PI / 2);
    this.mat = new T.MeshStandardMaterial({ color: 0x0a1a1c, roughness: .08, metalness: 0, transparent: true });
    this.mat.onBeforeCompile = s => {
      baseU(s); s.uniforms.uB = { value: World.ctlB }; s.uniforms.uWash = U.wash; s.uniforms.uWindV = U.windV;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform sampler2D uB; uniform vec4 uWash; uniform vec2 uWindV;\n${GLSL_COMMON}`)
        .replace('#include <map_fragment>', `vec2 P=vW.xz; vec2 uv=P/${(WH * 2).toFixed(1)}+.5; float dep=1.; if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.) dep=clamp((12.-texture2D(uB,uv).g*24.)/7.,0.,1.); 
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
    for (let t = 0; t < 4; t++) { const im = new T.InstancedMesh(this.geos[t], this.mat, 2600); im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(2600 * 3).fill(1), 3); im.count = 0; im.castShadow = true; im.receiveShadow = true; im.customDepthMaterial = this.depthMat; im.frustumCulled = false; this.near.push(im); this.group.add(im); }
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
  scatter() {
    const S = 19, n = WH * 2 / S | 0, CS = this.CS, r = rng(1234), quad = new T.BufferGeometry(); quad.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); quad.setIndex([0, 1, 2, 0, 2, 3]);
    let tot = 0; const main = new Map(), sub = new Map(); const push = (M, x, y, z, w) => { const k = Math.floor((x + WH) / CS) + Math.floor((z + WH) / CS) * 64; let a = M.get(k); if (!a) M.set(k, a = []); a.push(x, y, z, w); tot++; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = -WH + (i + r()) * S, z = -WH + (j + r()) * S, f = World.ctl(x, z, 2), q = r(); let dens = f; const fld = World.ctl(x, z, 3), rd = World.ctl(x, z, 0);
      if (dens < .05) { if (rd < .4 || World.hAt(x, z) < 3) continue; const h = World.hAt(x, z); dens = h < 420 && this.clear(x, z) ? (fld > .4 ? .02 : .045) : rd > .42 && rd >= .3 ? this.yard(x, z) : 0; }
      if (q > dens) continue; const h = World.hAt(x, z), con = h > 130 || x < -3300 || Noise.n(x / 500, z / 500) > .18, cnt = f > .3 ? 3 : 1 + (q < dens * .4 ? 1 : 0);
      for (let k = 0; k < cnt; k++) { const a = r() * TAU, d = k ? r.range(5, 10) : 0, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (k && (World.ctl(X, Z, 0) < .42 || World.hAt(X, Z) < 2.5 || !this.clear(X, Z))) continue; const t = con ? (r() < .7 ? 0 : 1) : (r() < .62 ? 2 : r() < .75 ? 3 : 0), s = r.range(.78, 1.5) * (h > 330 ? .72 : 1); push(k ? sub : main, X, World.hAt(X, Z) - .25, Z, t + clamp(s / 2, .02, .98)); }
    }
    for (const [k, a] of main) {
      const b = sub.get(k) || [], arr = new Float32Array(a.length + b.length); arr.set(a); arr.set(b, a.length); const g = new T.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('inst', new T.InstancedBufferAttribute(arr, 4)); g.instanceCount = arr.length / 4;
      let y0 = 1e9, y1 = -1e9; for (let i = 1; i < arr.length; i += 4) { y0 = Math.min(y0, arr[i]); y1 = Math.max(y1, arr[i]); } const cx = (k % 64 + .5) * CS - WH, cz = ((k / 64 | 0) + .5) * CS - WH; g.boundingSphere = new T.Sphere(V3(cx, (y0 + y1) / 2 + 8, cz), hyp(CS * .72, (y1 - y0) / 2 + 20));
      const m = new T.Mesh(g, this.bmat); m.matrixAutoUpdate = false; m.onBeforeRender = () => { const u = this.bmat.uniforms.uFar, v = this.cells.get(k).far ? 1.4 : 1; if (u.value !== v) { u.value = v; this.bmat.uniformsNeedUpdate = true; } }; this.group.add(m); const c = { m, arr, n: arr.length / 4, n0: a.length / 4, cx, cz, grid: null }; this.cells.set(k, c);
    }
    this.total = tot;
    // near lookup grid (32m bins) for 3D swap-in and collisions
    this.bin = new Map(); for (const c of this.cells.values()) for (let i = 0; i < c.n; i++) { const x = c.arr[i * 4], z = c.arr[i * 4 + 2], k = (Math.floor((x + WH) / 32)) * 1000 + Math.floor((z + WH) / 32); let b = this.bin.get(k); if (!b) this.bin.set(k, b = []); b.push(c, i); }
  },
  clear(x, z) { for (const l of LOCS) if (Math.abs(x - l.x) < 900 && Math.abs(z - l.z) < 900 && World.siteD(l, x, z) < (l.kind === 'wild' ? 6 : 16)) return false; return true; },
  yard(x, z) { for (const l of LOCS) if ((l.kind === 'town' || l.kind === 'village' || l.kind === 'home') && hyp(x - l.x, z - l.z) < l.r - 8) { const s = Sites.map[l.id], dx = x - l.x, dz = z - l.z, u = dx * s.c - dz * s.s, v = dx * s.s + dz * s.c; for (const [a, b, r] of s.res) if (hyp(u - a, v - b) < r + 26) return 0; if (Col.hit(x, l.e + 1, z, 5) || Sites.paved(x, z)) return 0; return l.kind === 'town' ? .2 : .09; } return 0; },
  forNear(x, z, R, f) { const a0 = Math.floor((x - R + WH) / 32), a1 = Math.floor((x + R + WH) / 32), b0 = Math.floor((z - R + WH) / 32), b1 = Math.floor((z + R + WH) / 32); for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const l = this.bin.get(a * 1000 + b); if (l) for (let i = 0; i < l.length; i += 2) f(l[i].arr, l[i + 1] * 4); } },
  update(cam) {
    const q = Q(), R = q.treeR; for (const c of this.cells.values()) { const d = Math.max(0, hyp(cam.x - c.cx, cam.z - c.cz) - 724); c.m.visible = d < q.treeFar; if (c.m.visible) { const far = d > 1900; c.m.geometry.instanceCount = far ? c.n0 : c.n; c.far = far; } }
    if (hyp(cam.x - this.lastX, cam.z - this.lastZ) < 14 && this.lastR === R) return; this.lastX = cam.x; this.lastZ = cam.z; this.lastR = R; this.bmat.uniforms.uR.value = R; const n = [0, 0, 0, 0], M = new T.Matrix4(), qn = new T.Quaternion(), Y = V3(0, 1, 0), p = V3(), s3 = V3(), col = new T.Color();
    this.forNear(cam.x, cam.z, R + 20, (a, o) => { const x = a[o], z = a[o + 2]; if (hyp(x - cam.x, z - cam.z) > R + 16) return; const t = a[o + 3] | 0, s = (a[o + 3] - t) * 2; if (n[t] >= 2600) return; const j = (x * .37 + z * .73) % 1, jj = j < 0 ? j + 1 : j; qn.setFromAxisAngle(Y, jj * TAU); M.compose(p.set(x, a[o + 1], z), qn, s3.set(s, s, s)); const im = this.near[t]; im.setMatrixAt(n[t], M); im.setColorAt(n[t]++, col.setRGB(lerp(.82, 1.12, jj), lerp(.9, 1.02, jj), lerp(.75, .86, jj))); });
    for (let t = 0; t < 4; t++) { const im = this.near[t]; im.count = n[t]; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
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
