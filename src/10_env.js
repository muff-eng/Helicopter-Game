// Renderer, sky, time of day, weather
const Engine = {
  init(canvas) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.info.autoReset = false;
    this.scene = new T.Scene(); this.scene.fog = new T.FogExp2(0xa9bccb, 8e-5); this.cam = new T.PerspectiveCamera(62, 1, .5, 42000); U.noise.value = makeNoiseTex();
    const sun = this.sun = new T.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; this.scene.add(sun, sun.target); this.hemi = new T.HemisphereLight(0xffffff, 0x555544, .4); this.scene.add(this.hemi);
    this.spot = new T.SpotLight(0xfff2dc, 0, 420, .42, .55, 1.4); this.scene.add(this.spot, this.spot.target); this.pts = []; for (let i = 0; i < 4; i++) { const p = new T.PointLight(i === 3 ? 0xff9a4a : 0xffe2b8, 0, i === 3 ? 90 : 70, 1.6); this.scene.add(p); this.pts.push(p); }
    this.pm = new T.PMREMGenerator(r); this.composer(); this.applyQuality(); addEventListener('resize', () => this.resize());
  },
  composer() {
    const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, stencilBuffer: true, samples: settings.quality === 'low' ? 0 : 4 }); this.cmp = new T.EffectComposer(this.r, rt); this.rp = new T.RenderPass(this.scene, this.cam); this.cmp.addPass(this.rp); this.bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), .32, .55, .92); this.cmp.addPass(this.bloom); this.cmp.addPass(new T.OutputPass());
    this.fin = new T.ShaderPass({ uniforms: { tDiffuse: { value: null }, uNV: { value: 0 }, uT: U.time, uV: { value: .16 }, uD: { value: 0 }, uAsp: { value: 1.6 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform sampler2D tDiffuse; uniform float uNV,uT,uV,uD,uAsp; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
      void main(){ vec3 c=texture2D(tDiffuse,v).rgb; vec2 q=(v-.5); float vg=1.-uV*smoothstep(.15,.95,dot(q,q)*2.2); c*=vg; { float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.16); c*=vec3(1.015,1.,.975); } if(uNV>1.5){ float l=dot(c,vec3(.36,.5,.14)); l=pow(l,.8)*1.12; l+=(h(floor(v*vec2(960.,540.))+uT)-.5)*.07; l*=.96+.04*sin(v.y*900.); c=vec3(l,l*1.005,l*.985); } else if(uNV>.5){ float l=dot(c,vec3(.3,.6,.1)); l=pow(l,.42)*1.15; l+=(h(v*900.+uT)-.5)*.13; float cr=smoothstep(.62,.56,length(q*vec2(uAsp,1.))*.92); c=vec3(.25,1.,.55)*l*cr; } c=mix(c,vec3(.45,.05,.02)*.5,uD*smoothstep(.1,.6,dot(q,q)*1.6)); gl_FragColor=vec4(c,1.); }` }); this.cmp.addPass(this.fin);
  },
  applyQuality() { const q = Q(); this.sun.shadow.mapSize.set(q.shadow, q.shadow); if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } const e = q.shadow > 3000 ? 105 : q.shadow > 1500 ? 80 : 60; const c = this.sun.shadow.camera; c.left = c.bottom = -e; c.right = c.top = e; c.near = 10; c.far = 900; c.updateProjectionMatrix(); this.shE = e; this.bloom.enabled = q.bloom; this.resize(); },
  rs: 1, resize() { const w = innerWidth, h = innerHeight, p = this.rs * (Math.min(devicePixelRatio, 2) >= 1 ? Q().pr * (settings.quality === 'high' ? 1 : Math.min(1, devicePixelRatio)) : 1); this.r.setPixelRatio(p); this.r.setSize(w, h, false); this.cmp.setPixelRatio(p); this.cmp.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.fin.uniforms.uAsp.value = w / h; bus.emit('resize'); },
  setNear(n) { if (this.cam.near !== n) { this.cam.near = n; this.cam.updateProjectionMatrix(); } },
  // planes of the view and of the sun's shadow map, so things that show in neither can be left out
  aim() { const c = this.cam, s = this.sun; c.updateMatrixWorld(); (this.fv ||= new T.Frustum()).setFromProjectionMatrix((this.m4 ||= new T.Matrix4()).multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); s.updateMatrixWorld(); s.target.updateMatrixWorld(); s.shadow.updateMatrices(s); this.fs = s.shadow.getFrustum(); this.bs ||= new T.Sphere(); },
  sees(x, y, z, r) { const b = this.bs; b.center.set(x, y, z); b.radius = r; if (this.fv.intersectsSphere(b)) return 1; b.radius = r + 3; return this.fs.intersectsSphere(b) ? 2 : 0; },
  render() { this.r.info.reset(); this.cmp.render(); }
};

const Sky = {
  build(scene) {
    const mk = env => new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, depthTest: !env, fog: false, uniforms: this.u ||= { uZ: { value: new T.Color() }, uH: { value: new T.Color() }, uG: { value: new T.Color() }, uSun: U.sunDir, uSC: { value: new T.Color() }, uGlow: { value: new T.Color() }, uMoon: { value: V3(0, 1, 0) }, uStar: { value: 0 }, uCov: { value: .4 }, uCD: { value: new T.Color() }, uCL: { value: new T.Color() }, uNoise: U.noise, uTime: U.time, uOver: { value: 0 }, uW: U.windV, uFlash: { value: 0 } },
      vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 vD; uniform vec3 uZ,uH,uG,uSun,uSC,uGlow,uMoon,uCD,uCL; uniform float uStar,uCov,uTime,uOver,uFlash; uniform vec2 uW; uniform sampler2D uNoise;
       float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
       float cl(vec2 p){ vec2 w=uTime*uW*.00006+uTime*vec2(.0004,.0002); float a=texture2D(uNoise,p*.09+w).r; float b=texture2D(uNoise,p*.31+w*1.7).r; float c=texture2D(uNoise,p*1.07+w*2.3).r; return a*.6+b*.28+c*.14; }
       void main(){ vec3 d=normalize(vD); float y=d.y; float up=max(y,0.);
        vec3 c=mix(uH,uZ,pow(smoothstep(0.,.62,up),.62)); float s=max(dot(d,uSun),0.);
        c+=uGlow*(pow(s,5.)*.35+pow(s,48.)*.5)*(1.-uOver)*(1.-smoothstep(0.,.55,up)*.55);
        if(y<0.) c=mix(uH,uG,smoothstep(0.,-.12,y));
        ${env ? '' : `if(uStar>.01&&y>0.){ vec3 q=floor(d*230.); float h=h3(q); vec3 f=fract(d*230.)-.5; float st=step(.9965,h)*smoothstep(.32,.0,length(f)); c+=vec3(.8,.88,1.)*st*uStar*(h-.9965)*420.*(.6+.4*sin(uTime*3.+h*900.)); c+=vec3(.035,.04,.06)*uStar*smoothstep(.42,.8,texture2D(uNoise,d.xz/(.4+y)*.4).r)*smoothstep(.45,.0,abs(d.x*.7+d.z*.5-.1)); float m=dot(d,uMoon); c+=uStar*(vec3(.85,.88,.92)*smoothstep(.99965,.99978,m)*(.7+.5*texture2D(uNoise,d.xz*14.).r)+vec3(.12,.15,.2)*pow(max(m,0.),220.)); }
        c+=uSC*(smoothstep(.99955,.9998,s)*22.+pow(s,900.)*1.6)*(1.-uOver);`}
        if(y>.004){ vec2 p=d.xz/(y+.09)*1.25; float n=cl(p); float th=mix(.68,.33,uCov); float a=smoothstep(th,th+.17,n); float n2=cl(p+uSun.xz*.22*(1.-uSun.y*.5)); float sh=clamp((n-n2)*3.2+.5,0.,1.); vec3 cc=mix(uCD,uCL,sh*(1.-uOver*.55)); cc+=uGlow*pow(s,8.)*.5*(1.-uOver); cc+=uFlash*vec3(.8,.85,1.)*smoothstep(.45,.7,n); float hz=smoothstep(.004,.16,y); c=mix(c,cc,a*hz*mix(.88,.99,uOver)); }
        c+=uFlash*.05; ${env ? 'c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.62);' : ''} gl_FragColor=vec4(c,1.);
        ${env ? '' : '#include <tonemapping_fragment>\n#include <colorspace_fragment>'} }` });
    this.mesh = new T.Mesh(new T.SphereGeometry(1, 48, 32), mk(false)); this.mesh.frustumCulled = false; this.mesh.renderOrder = 20; /* after everything solid, so clouds are only worked out where the sky is open */ scene.add(this.mesh); this.envS = new T.Scene(); const em = new T.Mesh(new T.SphereGeometry(10, 32, 24), mk(true)); em.frustumCulled = false; this.envS.add(em); this.lastEnv = V3(9, 9, 9);
  }
};
const WX = {
  clear: { name: 'Clear', cov: .22, over: 0, fog: 6.5e-5, wind: [1, 4], gust: .15, rain: 0 }, scattered: { name: 'Scattered cloud', cov: .5, over: .05, fog: 8e-5, wind: [2, 6], gust: .25, rain: 0 },
  overcast: { name: 'Overcast', cov: .92, over: .8, fog: 1.35e-4, wind: [3, 8], gust: .3, rain: 0 }, rain: { name: 'Rain', cov: 1, over: .95, fog: 3.2e-4, wind: [5, 10], gust: .45, rain: .6 },
  storm: { name: 'Thunderstorm', cov: 1, over: 1, fog: 4.6e-4, wind: [9, 15], gust: .7, rain: 1 }, fog: { name: 'Fog', cov: .7, over: .75, fog: 1.45e-3, wind: [0, 2], gust: .1, rain: 0 }, wind: { name: 'High winds', cov: .45, over: .1, fog: 8e-5, wind: [10, 14], gust: .55, rain: 0 }
};
const Weather = {
  hour: 8.4, day: 1, type: 'clear', next: 300, cur: { cov: .22, over: 0, fog: 6.5e-5, wind: 3, dir: .8, gust: .15, rain: 0 }, tgt: null, g: V3(), flash: 0, bolt: 8,
  set(t, inst) { const w = WX[t]; this.type = t; this.tgt = { cov: w.cov, over: w.over, fog: w.fog, wind: rand.range(...w.wind), dir: this.cur.dir + rand.range(-.7, .7), gust: w.gust, rain: w.rain }; if (inst) Object.assign(this.cur, this.tgt); this.next = rand.range(240, 480); },
  pick() { const h = this.hour, a = [['clear', 30], ['scattered', 30], ['overcast', 16], ['rain', 10], ['storm', 3], ['fog', h > 4 && h < 9 ? 10 : 2], ['wind', 6]]; let s = rand() * a.reduce((x, y) => x + y[1], 0); for (const [k, w] of a) if ((s -= w) < 0) return k; return 'clear'; },
  // wind vector at a position; gusts vary over space and time, terrain shelters valleys slightly
  wind(p, t, out) { const c = this.cur, n = Noise.n(p.x / 260 + t * .11, p.z / 260 + t * .07), n2 = Noise.n(p.x / 60 + t * .5, t * .37 + p.z / 60), hgt = clamp((p.y - World.hAt(p.x, p.z)) / 50, 0, 1), s = c.wind * (.55 + .45 * hgt) * (1 + c.gust * (n * 1.1 + n2 * .6)), a = c.dir + n * .3; return out.set(Math.cos(a) * s, n2 * c.gust * c.wind * .16, Math.sin(a) * s); },
  desc() { const c = this.cur; return `${WX[this.type].name}, wind ${String(Math.round(((Math.atan2(-Math.cos(c.dir), Math.sin(c.dir)) / DEG) + 360) % 360)).padStart(3, '0')}° at ${Math.round(c.wind * MS2KT)} kt`; },
  clock() { const h = Math.floor(this.hour), m = Math.floor((this.hour - h) * 60); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); },
  advance(hours) { this.hour += hours; while (this.hour >= 24) { this.hour -= 24; this.day++; bus.emit('newday'); } },
  update(dt, focus, frozen) {
    if (!frozen) { this.advance(dt / 80 * settings.dayLen); this.next -= dt; if (this.next < 0) this.set(this.pick()); } const c = this.cur, t = this.tgt; if (t) for (const k in t) c[k] = damp(c[k], t[k], .035, dt);
    const A = (this.hour - 6) / 12 * PI, sd = V3(Math.cos(A), Math.sin(A) * .88, .42).normalize(), y = sd.y, u = Sky.u, C = (r, g, b) => new T.Color(r, g, b); const mix4 = (d, g, k, n) => { const a = d.clone(); a.lerp(g, 1 - sstep(.06, .34, y)); a.lerp(k, 1 - sstep(-.09, .06, y)); a.lerp(n, 1 - sstep(-.24, -.08, y)); return a; };
    const Z = mix4(C(.055, .19, .56), C(.09, .17, .42), C(.03, .045, .12), C(.0035, .006, .015)), H = mix4(C(.42, .62, .86), C(.95, .56, .3), C(.2, .125, .135), C(.011, .016, .028)); const lum = mix4(C(1, 1, 1), C(.62, .56, .52), C(.16, .15, .19), C(.018, .022, .034)); const o = c.over; Z.lerp(C(.36, .39, .42).multiply(lum), o * .92); H.lerp(C(.52, .55, .58).multiply(lum), o * .92); if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 5);
    if (c.rain > .85) { this.bolt -= dt; if (this.bolt < 0) { this.bolt = rand.range(5, 16); this.flash = 1; bus.emit('thunder', rand.range(.8, 4)); } } u.uFlash.value = this.flash * (this.flash > .5 || rand() < .6 ? 1 : .2);
    u.uZ.value.copy(Z); u.uH.value.copy(H); u.uG.value.copy(H).multiply(C(.34, .36, .27)); u.uCov.value = c.cov; u.uOver.value = o; u.uStar.value = sstep(-.04, -.2, y) * (1 - o); u.uMoon.value.set(-sd.x, Math.max(.35, -sd.y), .35).normalize(); u.uSC.value.copy(mix4(C(1, .95, .86), C(1, .62, .28), C(.8, .25, .08), C(0, 0, 0))); u.uGlow.value.copy(mix4(C(.5, .46, .36), C(1.1, .5, .16), C(.55, .16, .06), C(0, 0, 0))); u.uCL.value.copy(mix4(C(1.0, .98, .95), C(1.05, .68, .45), C(.3, .17, .18), C(.02, .025, .035))).lerp(C(.58, .6, .63).multiply(lum), o); u.uCD.value.copy(mix4(C(.5, .56, .64), C(.4, .32, .34), C(.09, .075, .11), C(.007, .009, .015))).lerp(C(.3, .32, .35).multiply(lum), o);
    const nite = y < -.05, sl = Engine.sun; U.sunDir.value.copy(y > -.05 ? sd : u.uMoon.value); const si = y > -.05 ? sstep(-.05, .12, y) * lerp(3.9, .55, o) : sstep(-.05, -.2, y) * lerp(.2, .04, o); sl.color.copy(y > -.05 ? mix4(C(1, .955, .88), C(1, .68, .4), C(1, .42, .2), C(.5, .6, .9)) : C(.55, .66, .95)); sl.intensity = si; U.sunCol.value.copy(sl.color).multiplyScalar(si * .95); U.night.value = damp(U.night.value, Math.max(sstep(.1, -.05, y), o * .35 * sstep(.45, .15, y)), 3, Math.min(dt, .1) + 1e-3); if (frozen) U.night.value = sstep(.1, -.05, y);
    U.ambCol.value.copy(H).lerp(Z, .45).multiplyScalar(1.5).add(C(.012, .014, .02)); Engine.hemi.color.copy(H).lerp(Z, .4); Engine.hemi.groundColor.copy(H).multiply(C(.38, .36, .27)); Engine.hemi.intensity = .35; Engine.scene.environmentIntensity = 1.05 + .7 * (1 - sstep(-.02, .25, y)) + 1.4 * sstep(-.05, -.2, y); const f = Engine.scene.fog; f.color.copy(H).multiplyScalar(lerp(.96, .9, o)); f.density = c.fog * (1 + .5 * sstep(.2, 0, y) * (1 - o)); if (this.flash > .4) f.color.addScalar(.12 * this.flash); U.wet.value = damp(U.wet.value, c.rain > .1 ? 1 : 0, c.rain > .1 ? .06 : .015, dt); const wv = this.wind(focus, U.time.value, this.g); U.windV.value.set(wv.x, wv.z);
    // stable shadow frustum around the focus
    const L = U.sunDir.value, E = Engine.shE, tx = E * 2 / sl.shadow.mapSize.x * 4; const fx = Math.round(focus.x / tx) * tx, fz = Math.round(focus.z / tx) * tx, fy = Math.round(focus.y / tx) * tx; sl.target.position.set(fx, fy, fz); sl.position.set(fx + L.x * 420, fy + Math.max(L.y, .06) * 420, fz + L.z * 420); void nite;
    Sky.mesh.position.copy(Engine.cam.position); const k = Sky.lastEnv; if (Math.abs(k.x - y) > .02 || Math.abs(k.y - o) > .06 || Math.abs(k.z - c.cov) > .15) { k.set(y, o, c.cov); const rt = Engine.pm.fromScene(Sky.envS, .02, .1, 100); if (this.rt) this.rt.dispose(); this.rt = rt; Engine.scene.environment = rt.texture; }
  }
};
