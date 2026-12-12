// તબલા: sounds.js ની રેકોર્ડિંગ અથવા કોડથી બનેલો અવાજ. તાનપુરો: કોડથી.
const Sound = (() => {
 let ctx, ready, tablaBus, tanBus, buffers = {}, samples = {}, sa = 277.18;
 const NAMES = ["na","ta","tin","tu","din","ti","ra","ge","ke"];
 // [આવૃત્તિ ગુણક, જોર, decay સેકન્ડ]
 const DAYAN = {
  na:  [[1,.12,.25],[2,.55,.7],[3,1,.9],[4,.35,.4],[5,.25,.25]],
  ta:  [[1,.08,.2],[2,.5,.45],[3,.8,.6],[4,.6,.35],[5,.4,.25],[6,.2,.15]],
  tin: [[1,.5,.8],[2,1,1.1],[3,.35,.6],[4,.12,.3]],
  tu:  [[1,1,1.3],[2,.25,.7],[3,.1,.4]],
  din: [[1,1,.9],[2,.55,.7],[3,.3,.5],[4,.1,.3]],
  ti:  [[1.5,.5,.05],[2.9,.6,.04],[4.3,.4,.03]],
  ra:  [[1.3,.5,.045],[2.6,.5,.035],[3.8,.3,.025]]
 };
 function render(dur, fn) {
  const sr = ctx.sampleRate, b = ctx.createBuffer(1, Math.ceil(sr*dur), sr), d = b.getChannelData(0);
  fn(d, sr);
  let p = 0; for (const v of d) p = Math.max(p, Math.abs(v));
  const fade = sr*.02;
  for (let i=0;i<d.length;i++) d[i] *= (.8/(p||1)) * Math.min(1,(d.length-i)/fade);
  return b;
 }
 function noise(d, sr, amp, decay, smooth) {
  let l = 0;
  for (let i=0;i<d.length && i<sr*.1;i++) { l += (Math.random()*2-1-l)*smooth; d[i] += l*amp*Math.exp(-i/sr/decay); }
 }
 function partial(d, sr, f, a, dec) {
  let ph = 0;
  for (let i=0;i<d.length;i++) { const t=i/sr; ph += 2*Math.PI*f/sr; d[i] += a*Math.sin(ph)*Math.exp(-t*4/dec)*Math.min(1,t/.0015); }
 }
 function build() {
  for (const [n, parts] of Object.entries(DAYAN)) {
   const closed = n==="ti"||n==="ra";
   buffers[n] = render(closed?.15:1.5, (d,sr) => {
    for (const [r,a,dec] of parts) { partial(d,sr,sa*r,a,dec); if(!closed) partial(d,sr,sa*r*1.004,a*.3,dec*.8); }
    noise(d,sr, closed?1.4:.7, closed?.008:.004, closed?.45:.8);
   });
  }
  // બાયાં: નીચો સ્વર, જે હથેળીના દબાણની જેમ ઉપર ચઢે છે
  const base = sa/4 < 65 ? sa/2 : sa/4;
  buffers.ge = render(1.4, (d,sr) => {
   let ph = 0;
   for (let i=0;i<d.length;i++) {
    const t=i/sr, f = base*(1 + .38*(1-Math.exp(-t/.16)));
    ph += 2*Math.PI*f/sr;
    d[i] = (Math.sin(ph) + .35*Math.sin(2*ph)*Math.exp(-t*5) + .12*Math.sin(3.01*ph)*Math.exp(-t*9)) * Math.exp(-t*3) * Math.min(1,t/.004);
   }
   noise(d,sr,.5,.006,.15);
  });
  buffers.ke = render(.18, (d,sr) => { noise(d,sr,2,.018,.12); partial(d,sr,base*1.3,.5,.08); });
 }
 // રેકોર્ડ કરેલા સેટ (sounds.js)
 let set = "synth";
 async function loadSets() {
  for (const S of SOUND_SETS) {
   const out = {};
   for (const [k, b64] of Object.entries(S.data)) out[k] = await ctx.decodeAudioData(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer);
   samples[S.id] = out;
  }
 }
 function init() {
  if (ctx) { if (ctx.state !== "running") ctx.resume(); return ctx; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
  // રૂમનો રણકાર (reverb)
  const ir = ctx.createBuffer(2, ctx.sampleRate*1.6, ctx.sampleRate);
  for (let c=0;c<2;c++) { const d=ir.getChannelData(c); for (let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.5); }
  const rev = ctx.createConvolver(); rev.buffer = ir;
  const wet = ctx.createGain(); wet.gain.value = .16; rev.connect(wet); wet.connect(comp);
  tablaBus = ctx.createGain(); tanBus = ctx.createGain();
  for (const bus of [tablaBus, tanBus]) { bus.connect(comp); bus.connect(rev); }
  build(); ready = loadSets();
  return ctx;
 }
 function hit(name, when, gain, from = set) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), real = samples[from]?.[name];
  s.buffer = real || buffers[name];
  g.gain.value = gain * (.94 + Math.random()*.12);
  // જમણા તબલાના ગુંજતા અવાજને પસંદ કરેલા સા સાથે મેળવો
  let rate = 1;
  if (real && ["na","ta","tin","tu","din"].includes(name)) {
   rate = sa / SOUND_SETS.find(x => x.id === from).sa;
   while (rate > 1.42) rate /= 2; while (rate < .71) rate *= 2;
  }
  s.playbackRate.value = rate * (1 + (Math.random()-.5)*.004);
  s.connect(g); g.connect(tablaBus); s.start(when);
 }
 function bol(name, when, gain=1) {
  const b = BOLS[name]; if (!b) return;
  if (b[1]) hit(b[1], when, gain*(b[2]?.75:.9));
  if (b[2]) hit(b[2], when, gain*(b[1]?.7:.85));
 }
 // તાનપુરો: જવારીની અસર માટે ઊંચા harmonics ધીમે ધીમે ખીલે છે
 let tanTimer = null, tanBufs = [], tanSources = [], step = 0, next = 0, first = 1.5;
 function string(f) {
  return render(5, (d,sr) => {
   for (let h=1;h<=24 && f*h<6000;h++) {
    const amp = 1/Math.pow(h,.85), bloom = .03 + h*.035, w = 2*Math.PI*f*h/sr, shimmer = Math.random()*6;
    for (let i=0;i<d.length;i++) {
     const t=i/sr;
     d[i] += amp*Math.sin(w*i)*Math.exp(-t*(.55+h*.025))*Math.min(1,t/bloom)*(1+.35*Math.sin(2*Math.PI*(.4+h*.11)*t+shimmer));
    }
   }
  });
 }
 function tanStart() {
  init(); tanStop();
  const low = sa/2;
  const pa = string(low*first/ (first>1.8?2:1)), mid = string(low*2), mid2 = string(low*2.003), base = string(low);
  tanBufs = [pa, mid, mid2, base]; step = 0; next = ctx.currentTime + .05;
  const tick = () => {
   while (next < ctx.currentTime + 1.2) {
    const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = .32;
    s.buffer = tanBufs[step%4]; s.connect(g); g.connect(tanBus); s.start(next);
    tanSources.push(s); s.onended = () => tanSources.splice(tanSources.indexOf(s),1);
    next += step%4===3 ? 1.7 : 1.05; step++;
   }
  };
  tick(); tanTimer = setInterval(tick, 300);
 }
 function tanStop() { clearInterval(tanTimer); tanTimer = null; tanSources.forEach(s => { try { s.stop(); } catch {} }); }
 return {
  init, bol, tanStart, tanStop,
  setSet(id) { set = id; },
  async preview(name, id) { init(); await ready; hit(name, ctx.currentTime, .9, id); },
  get tanOn() { return !!tanTimer; },
  get ctx() { return ctx; },
  setScale(f) { sa = f; if (ctx) { build(); if (tanTimer) tanStart(); } },
  setFirst(r) { first = r; if (tanTimer) tanStart(); },
  volume(which, v) { init(); (which==="tabla"?tablaBus:tanBus).gain.value = v*v*1.5; }
 };
})();
