const $ = id => document.getElementById(id);
const store = { get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}} };
let custom = store.get("customTaals", []);
let taal, variant, cells = [], playing = false, timer, idx = 0, nextTime = 0, queue = [], wake;

const all = () => TAALS.concat(custom);
const label = cell => cell.split(".").map(b => b==="-" ? "ઽ" : (BOLS[b]?.[0] ?? b)).join("");

function fillTaals(sel=0) {
 $("taal").replaceChildren(...all().map((t,i) => new Option(`${t.name} (${count(t.variants[0].bol)} માત્રા)`, i)));
 $("taal").value = sel; pickTaal();
}
const count = bol => bol.split(/\s+/).filter(x => x && x!=="|").length;
function pickTaal() {
 taal = all()[+$("taal").value];
 $("variant").replaceChildren(...taal.variants.map((v,i) => new Option(v.name, i)));
 $("delTaal").hidden = +$("taal").value < TAALS.length;
 pickVariant();
}
function pickVariant() {
 variant = taal.variants[+$("variant").value];
 const marks = taal.marks.trim().split(/\s+/);
 cells = []; let n = 0;
 $("grid").replaceChildren(...variant.bol.split("|").map((part,v) => {
  const box = document.createElement("div"); box.className = "vibhag";
  const h = document.createElement("div"); h.className = "mark";
  const m = marks[v] ?? ""; h.textContent = m==="X" ? "X સમ" : m==="0" ? "૦ ખાલી" : "તાળી " + m;
  const row = document.createElement("div"); row.className = "row";
  part.trim().split(/\s+/).forEach(c => {
   const el = document.createElement("div"); el.className = "cell" + (n===0?" sam":"");
   const num = document.createElement("small"); num.textContent = n+1;
   const b = document.createElement("b"); b.textContent = label(c);
   el.append(num,b); row.append(el); cells.push({bols:c.split("."), el}); n++;
  });
  box.append(h,row); return box;
 }));
 const used = [...new Set(cells.flatMap(c => c.bols))].filter(b => BOLS[b]);
 $("info").textContent = `${n} માત્રા · ${variant.bol.split("|").length} વિભાગ · ${taal.use || "તમે બનાવેલો તાલ"}`;
 $("bolInfo").replaceChildren(...used.map(b => {
  const li = document.createElement("li"), s = document.createElement("strong");
  s.textContent = `${BOLS[b][0]} (${b}) `; li.append(s, BOLS[b][3]); li.onclick = () => { Sound.init(); Sound.bol(b, Sound.ctx.currentTime); };
  return li;
 }));
 idx = 0;
}

function schedule() {
 const ctx = Sound.ctx;
 while (nextTime < ctx.currentTime + .12) {
  const dur = 60 / +$("bpm").value, c = cells[idx], lay = +$("lay").value;
  // લયકારી: એક માત્રામાં ઠેકાની 1, 2 કે 4 માત્રા
  for (let k=0;k<lay;k++) {
   const j = (idx*lay + k) % cells.length, cell = cells[j], at = nextTime + dur*k/lay;
   const sub = dur/lay/cell.bols.length;
   cell.bols.forEach((b,i) => Sound.bol(b, at + sub*i, j===0 && i===0 ? +$("sam").value : i ? .8 : 1));
   queue.push({j, t:at});
  }
  idx = (idx+1) % cells.length; nextTime += dur;
 }
}
function draw() {
 if (!playing) return;
 while (queue.length && queue[0].t <= Sound.ctx.currentTime) {
  const {j} = queue.shift();
  cells.forEach((c,i) => c.el.classList.toggle("on", i===j));
  if (cells[j]) $("now").textContent = `${j+1} · ${label(cells[j].bols.join("."))}`;
 }
 requestAnimationFrame(draw);
}
async function start() {
 Sound.init(); applyVolumes(); playing = true; idx = 0; queue = []; nextTime = Sound.ctx.currentTime + .08;
 schedule(); timer = setInterval(schedule, 25); draw(); $("play").textContent = "■ બંધ કરો";
 try { wake = await navigator.wakeLock?.request("screen"); } catch {}
}
function stop() {
 playing = false; clearInterval(timer); cells.forEach(c => c.el.classList.remove("on"));
 $("play").textContent = "▶ તબલા શરૂ કરો"; $("now").textContent = ""; wake?.release().catch(()=>{});
}
const restart = () => { if (playing) { stop(); start(); } };
function applyVolumes() { Sound.volume("tabla", +$("tvol").value); Sound.volume("tan", +$("nvol").value); }
function setBpm(v) { $("bpm").value = Math.min(400, Math.max(20, v)); $("bpmOut").textContent = $("bpm").value; }

$("play").onclick = () => playing ? stop() : start();
$("taal").onchange = () => { pickTaal(); restart(); };
$("variant").onchange = () => { pickVariant(); restart(); };
$("bpm").oninput = e => setBpm(+e.target.value);
$("slower").onclick = () => setBpm(+$("bpm").value - 5);
$("faster").onclick = () => setBpm(+$("bpm").value + 5);
$("tvol").oninput = $("nvol").oninput = applyVolumes;
$("tan").onclick = () => { Sound.init(); applyVolumes(); Sound.tanOn ? Sound.tanStop() : Sound.tanStart(); $("tan").textContent = Sound.tanOn ? "■ તાનપુરો બંધ" : "▶ તાનપુરો શરૂ"; };
const NOTES = ["C (સફેદ ૧)","C# (કાળી ૧)","D (સફેદ ૨)","D# (કાળી ૨)","E (સફેદ ૩)","F (સફેદ ૪)","F# (કાળી ૩)","G (સફેદ ૫)","G# (કાળી ૪)","A (સફેદ ૬)","A# (કાળી ૫)","B (સફેદ ૭)"];
$("scale").replaceChildren(...NOTES.map((n,i) => new Option(n, 261.63*2**(i/12))));
$("scale").selectedIndex = 1;
$("scale").onchange = e => Sound.setScale(+e.target.value);
$("first").onchange = e => Sound.setFirst(+e.target.value);

// વગાડવાના પેડ: [બોલ, કીબોર્ડ કી]
const PADS = [["Dha","a"],["Dhin","s"],["Na","d"],["Ta","f"],["Tin","g"],["Tu","h"],["Din","j"],["Ti","k"],["Ra","l"],["Ge","z"],["Ke","x"],["Kat","c"]];
function strike(b, el) { Sound.init(); if (!padVol) applyVolumes(), padVol = true; Sound.bol(b, Sound.ctx.currentTime); el.classList.add("on"); setTimeout(() => el.classList.remove("on"), 100); }
let padVol = false;
const padEls = {};
$("pads").replaceChildren(...PADS.map(([b,key]) => {
 const el = document.createElement("button"); el.className = "pad" + (BOLS[b][1] && !BOLS[b][2] ? " bayan" : "");
 el.innerHTML = `<b>${BOLS[b][0]}</b><small>${key.toUpperCase()}</small>`;
 el.onpointerdown = e => { e.preventDefault(); strike(b, el); };
 el.onkeydown = e => { if ((e.key==="Enter"||e.key===" ") && !e.repeat) { e.preventDefault(); strike(b, el); } };
 padEls[key] = [b, el]; return el;
}));
addEventListener("keydown", e => {
 if (e.repeat || e.ctrlKey || e.metaKey || e.target.matches("input[type=text],textarea")) return;
 const p = padEls[e.key.toLowerCase()]; if (p) strike(...p);
});

$("addTaal").onclick = () => {
 const name = $("cName").value.trim(), bol = $("cBol").value.trim(), marks = $("cMarks").value.trim();
 const unknown = bol.split(/[\s.|]+/).filter(x => x && x!=="-" && !BOLS[x]);
 const err = !name || !bol ? "નામ અને બોલ લખો." : unknown.length ? "અજાણ્યા બોલ: " + unknown.join(", ") : bol.split("|").some(p => !p.trim()) ? "ખાલી વિભાગ છે." : "";
 $("cErr").textContent = err; if (err) return;
 custom.push({name, marks: marks || "X", variants:[{name:"મારો ઠેકો", bol}]}); store.set("customTaals", custom);
 stop(); fillTaals(all().length-1);
};
$("delTaal").onclick = () => { stop(); custom.splice(+$("taal").value - TAALS.length, 1); store.set("customTaals", custom); fillTaals(); };
const SETS = [...SOUND_SETS, {id:"synth", name:"કમ્પ્યુટરનો અવાજ"}];
const STROKES = {na:"ના", ta:"તા", tin:"તીં", tu:"તૂ", din:"દીં", ti:"તિ", ra:"ર", ge:"ગે", ke:"કે"};
$("soundset").replaceChildren(...SETS.map(s => new Option(s.name, s.id)));
function useSet(id) {
 $("soundset").value = id; if (!$("soundset").value) $("soundset").value = id = "set1";
 Sound.setSet(id); store.set("soundSet", id);
}
$("soundset").onchange = e => useSet(e.target.value);
$("library").replaceChildren(...SETS.map(s => {
 const box = document.createElement("div"), h = document.createElement("h3"), row = document.createElement("div");
 h.textContent = s.name; row.className = "row";
 row.append(...Object.entries(STROKES).map(([k,g]) => {
  const b = document.createElement("button"); b.textContent = "▶ " + g;
  b.onclick = () => { Sound.init(); applyVolumes(); Sound.preview(k, s.id); }; return b;
 }));
 box.append(h,row); return box;
}));
useSet(store.get("soundSet","set1"));
$("allBols").textContent = Object.keys(BOLS).join(", ");
fillTaals(); setBpm(+$("bpm").value);
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(()=>{});
