"use strict";
const STORE_KEY = "workoutTrackerData_v1";
const DRAFT_KEY = "workoutTrackerDraft_v1";
const UI_KEY = "workoutTrackerUI_v1";
const REST_KEY = "workoutTrackerRestTimer_v1";
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);

// Cores de anilha: cada treino ganha uma e é reconhecido por ela em todo o app
const PLATES = ['#F2605C','#4A9BF0','#F5C842','#46B97A','#E9E7DF','#F28C3A','#A78BFA','#3CC6D6'];
const INK = '#15212B';

const WEEKDAY_NAMES = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const WEEKDAY_SHORT = ['D','S','T','Q','Q','S','S'];
const WEEKDAY_ABBR = ['dom','seg','ter','qua','qui','sex','sáb'];
const MONTH_NAMES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const MONTH_ABBR = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];

const $ = sel => document.querySelector(sel);
const el = (tag, cls, html) => { const e = document.createElement(tag); if(cls) e.className = cls; if(html!==undefined) e.innerHTML = html; return e; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

// ---------- ÍCONES (traço, 24x24) ----------
const ICONS = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
  route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>',
  pause: '<path d="M8 5.5v13M16 5.5v13"/>',
  folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  scale: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 9.5a4 4 0 0 1 8 0"/><path d="M12 9.5l1.8-1.6"/>',
  history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5v4.2h4.2"/><path d="M12 7.5V12l3 2"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 3h5"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  star: '<path d="M12 3.4l2.7 5.5 6 .9-4.4 4.2 1 6L12 17.2 6.7 20l1-6L3.3 9.8l6-.9L12 3.4z"/>',
  play: '<path d="M8 5.5v13l11-6.5z"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  flat: '<path d="M4 9h16M4 15h16"/>',
  arrowUp: '<path d="M12 19V6M6.5 11.5L12 6l5.5 5.5"/>',
  arrowDown: '<path d="M12 5v13M6.5 12.5L12 18l5.5-5.5"/>'
};
const FILLED_ICONS = { star:1, play:1, stop:1 };
function icon(name, size, cls){
  const filled = FILLED_ICONS[name];
  return `<svg class="ic${cls ? ' '+cls : ''}" viewBox="0 0 24 24" width="${size||22}" height="${size||22}" fill="${filled ? 'currentColor' : 'none'}" stroke="${filled ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||''}</svg>`;
}

// ---------- DADOS ----------
function defaultData(){
  return { days: [], sessions: [], schedule:[null,null,null,null,null,null,null], scheduleMode:'weekday', sequence:[], defaultRestSeconds: 90, bodyWeights: [], weighInEveryDays: 7, lockScreenTimer: true, cardio: [], plans: [], activePlanId: null };
}
function load(){
  let d, changed = false;
  try{
    const raw = localStorage.getItem(STORE_KEY);
    d = raw ? JSON.parse(raw) : defaultData();
  }catch(e){ d = defaultData(); }
  if(!d || typeof d !== 'object') d = defaultData();
  if(!Array.isArray(d.days)) d.days = [];
  if(!Array.isArray(d.sessions)) d.sessions = [];
  if(!d.schedule) d.schedule = [null,null,null,null,null,null,null]; // dom..sab
  if(!d.scheduleMode) d.scheduleMode = 'weekday'; // 'weekday' | 'sequential'
  if(!d.sequence) d.sequence = []; // array of dayId|null, na ordem da rotação
  if(!d.defaultRestSeconds) d.defaultRestSeconds = 90;
  if(!Array.isArray(d.bodyWeights)) d.bodyWeights = [];   // [{id, date(ISO), kg}]
  d.bodyWeights = d.bodyWeights.filter(b => b && isFinite(parseFloat(b.kg)) && b.date);
  if(typeof d.weighInEveryDays !== 'number') d.weighInEveryDays = 7; // 0 = sem lembrete
  if(typeof d.lockScreenTimer !== 'boolean') d.lockScreenTimer = true;
  if(!Array.isArray(d.cardio)) d.cardio = [];
  d.cardio = d.cardio.filter(c => c && c.date && c.distanceKm > 0 && c.durationSeconds > 0);

  // ---- modelos de treino (pastas): migra quem só tinha dias soltos ----
  if(!Array.isArray(d.plans)) d.plans = [];
  d.plans = d.plans.filter(p => p && p.id);
  if(d.plans.length === 0 && d.days.length > 0){
    d.plans.push({ id: 'plan' + Math.random().toString(36).slice(2, 9), name: 'Meu treino', start: null, end: null, status: 'open', finishedAt: null,
      schedule: d.schedule, sequence: d.sequence, scheduleMode: d.scheduleMode });
    d.activePlanId = d.plans[0].id; changed = true;
  }
  d.plans.forEach(p => {
    if(!Array.isArray(p.schedule) || p.schedule.length !== 7) p.schedule = [null,null,null,null,null,null,null];
    if(!Array.isArray(p.sequence)) p.sequence = [];
    if(p.scheduleMode !== 'sequential') p.scheduleMode = 'weekday';
    if(p.status !== 'finished') p.status = 'open';
  });
  d.days.forEach(day => { if(!d.plans.some(p => p.id === day.planId) && d.plans.length){ day.planId = (d.plans.find(p => p.id === d.activePlanId) || d.plans[0]).id; changed = true; } });
  if(!d.plans.some(p => p.id === d.activePlanId)){
    const first = d.plans.find(p => p.status !== 'finished');
    d.activePlanId = first ? first.id : null;
  }
  // a agenda do modelo ativo fica espelhada em schedule/sequence/scheduleMode
  const ap = d.plans.find(p => p.id === d.activePlanId);
  if(ap){ d.schedule = ap.schedule; d.sequence = ap.sequence; d.scheduleMode = ap.scheduleMode; }
  else { d.schedule = [null,null,null,null,null,null,null]; d.sequence = []; d.scheduleMode = 'weekday'; }

  // cada dia de treino ganha uma cor de anilha estável (só uma vez)
  const used = new Set(d.days.filter(x => typeof x.plate === 'number').map(x => x.plate % PLATES.length));
  d.days.forEach((day, i) => {
    if(!Array.isArray(day.exercises)) day.exercises = [];
    if(typeof day.plate !== 'number'){
      let p = 0;
      while(used.has(p) && p < PLATES.length) p++;
      if(p >= PLATES.length) p = i % PLATES.length;
      day.plate = p; used.add(p); changed = true;
    }
  });
  if(changed){ try{ localStorage.setItem(STORE_KEY, JSON.stringify(d)); }catch(e){} }
  return d;
}
function activePlan(){ return data.plans.find(p => p.id === data.activePlanId) || null; }
function activeDays(){ const p = activePlan(); return p ? data.days.filter(d => d.planId === p.id) : []; }
function planDays(planId){ return data.days.filter(d => d.planId === planId); }
function syncActivePlan(){
  const p = activePlan();
  if(p){ p.schedule = data.schedule; p.sequence = data.sequence; p.scheduleMode = data.scheduleMode; }
}
function save(){ syncActivePlan(); localStorage.setItem(STORE_KEY, JSON.stringify(data)); }
function setActivePlan(id){
  syncActivePlan();
  data.activePlanId = id;
  const p = activePlan();
  data.schedule = p ? p.schedule : [null,null,null,null,null,null,null];
  data.sequence = p ? p.sequence : [];
  data.scheduleMode = p ? p.scheduleMode : 'weekday';
  save();
}
function nextPlateIndex(planId){
  const used = new Set((planId ? planDays(planId) : data.days).map(d => d.plate));
  for(let p = 0; p < PLATES.length; p++) if(!used.has(p)) return p;
  return data.days.length % PLATES.length;
}

let data = load();
let currentNav = "home";
let logState = null; // { dayId, startedAt, entries: [{exerciseId, sets:[{weight,reps}]}] }
let calState = { year: new Date().getFullYear(), month: new Date().getMonth() };

let ui = { exId: null, metric: 'load', period: 90, view: 'lifts', cardioMode: 'treadmill', cardioSpeed: 8, cardioWake: true };
try{ Object.assign(ui, JSON.parse(localStorage.getItem(UI_KEY) || '{}')); }catch(e){}
function saveUI(){ try{ localStorage.setItem(UI_KEY, JSON.stringify(ui)); }catch(e){} }

// ---------- NOMES E ANILHAS ----------
function splitName(name){
  const parts = String(name || '').split(/\s+[-–—]\s+/);
  return { main: (parts[0] || '').trim() || 'Treino', sub: parts.slice(1).join(' – ').trim() };
}
function plateLabel(name){
  const m = /(?:treino|dia|day)\s+([A-Za-z0-9]{1,2})\b/i.exec(name || '');
  if(m) return m[1].toUpperCase();
  const c = String(name || '').replace(/^[^A-Za-zÀ-ÿ0-9]+/, '')[0];
  return c ? c.toUpperCase() : '?';
}
function plateColor(day){ return PLATES[((day && day.plate) || 0) % PLATES.length]; }
function dayById(id){ return data.days.find(d => d.id === id); }

function plateSVG(day, size){
  const col = plateColor(day);
  return `<span class="plate" style="--p:${col};width:${size}px;height:${size}px"><svg viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="24" fill="${col}"/>
    <circle cx="24" cy="24" r="19.5" fill="none" stroke="${INK}" stroke-opacity=".22" stroke-width="1.6"/>
    <circle cx="24" cy="24" r="13" fill="${INK}" fill-opacity=".13"/>
    <text x="24" y="25" text-anchor="middle" dominant-baseline="central">${esc(plateLabel(day.name))}</text>
  </svg></span>`;
}
function heroPlateSVG(day){
  const col = plateColor(day);
  return `<svg class="hero-plate" viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="100" r="100" fill="${col}"/>
    <circle cx="100" cy="100" r="82" fill="none" stroke="${INK}" stroke-opacity=".28" stroke-width="5"/>
    <circle cx="100" cy="100" r="56" fill="none" stroke="${INK}" stroke-opacity=".22" stroke-width="3"/>
    <circle cx="100" cy="100" r="22" fill="#1C2B38"/>
  </svg>`;
}

// ---------- FORMATOS ----------
function pluralize(n, one, many){ return n === 1 ? one : many; }
function fmtClock(totalSeconds){
  const s = Math.max(0, Math.round(totalSeconds));
  const mm = String(Math.floor(s/60)).padStart(2,'0');
  const ss = String(s%60).padStart(2,'0');
  return `${mm}:${ss}`;
}
// relógio do treino: h:mm:ss quando passa de 1h
function fmtElapsed(totalSeconds){
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s/3600);
  const rest = s % 3600;
  const mm = String(Math.floor(rest/60)).padStart(2,'0');
  const ss = String(rest%60).padStart(2,'0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
// duração em texto curto: 45min, 1h, 1h05
function fmtDurationText(totalSeconds){
  const m = Math.round(totalSeconds/60);
  const h = Math.floor(m/60), mm = m%60;
  if(h === 0) return `${mm}min`;
  return mm === 0 ? `${h}h` : `${h}h${String(mm).padStart(2,'0')}`;
}
function fmtNum(n){
  if(n == null || isNaN(n)) return '–';
  return (Math.round(n*10)/10).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
}
function fmtVolume(kg){
  if(!kg) return '0 kg';
  return kg >= 10000 ? `${(kg/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})} t` : `${Math.round(kg).toLocaleString('pt-BR')} kg`;
}
function fmtDate(dateIso){
  const d = new Date(dateIso);
  return d.toLocaleDateString('pt-BR', { day:'2-digit', month:'2-digit', year:'2-digit' });
}
function fmtDayShort(dateIso){
  const d = new Date(dateIso);
  return `${d.getDate()} ${MONTH_ABBR[d.getMonth()]}`;
}
function fmtDayLong(dateIso){
  const d = new Date(dateIso);
  return `${WEEKDAY_ABBR[d.getDay()]}, ${d.getDate()} ${MONTH_ABBR[d.getMonth()]}`;
}
function fmtTimeOfDay(ms){
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}
function fmtSets(sets){
  return sets.map(s => {
    const w = parseFloat(String(s.weight).replace(',', '.'));
    return `${s.weight !== '' && !isNaN(w) ? fmtNum(w) : '–'}×${s.reps !== '' && s.reps != null ? s.reps : '–'}`;
  }).join('  ');
}

function daysSince(dateIso){
  const d1 = new Date(dateIso); const d2 = new Date();
  d1.setHours(0,0,0,0); d2.setHours(0,0,0,0);
  return Math.round((d2 - d1) / 86400000);
}
function sameDay(a,b){ return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); }
function isoDateOnly(d){
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
function sessionsOnDate(dateObj){
  const target = isoDateOnly(dateObj);
  return data.sessions.filter(s => isoDateOnly(new Date(s.date)) === target);
}
function lastSessionForDay(dayId){
  const sess = data.sessions.filter(s => s.dayId === dayId).sort((a,b)=> new Date(b.date)-new Date(a.date));
  return sess[0] || null;
}
function lastEntryForExercise(exerciseId){
  const sess = data.sessions
    .filter(s => s.entries.some(e => e.exerciseId === exerciseId))
    .sort((a,b)=> new Date(b.date)-new Date(a.date));
  for(const s of sess){
    const entry = s.entries.find(e => e.exerciseId === exerciseId);
    if(entry) return { session: s, entry };
  }
  return null;
}

function lastDoneText(exerciseId){
  const info = lastEntryForExercise(exerciseId);
  if(!info) return null;
  const ds = daysSince(info.session.date);
  const when = ds === 0 ? 'hoje' : ds === 1 ? 'ontem' : `há ${ds} dias`;
  return { when, ds, date: info.session.date, text: `Última vez: ${when} (${fmtDayShort(info.session.date)})` };
}

// ---------- DATAS DOS MODELOS (AAAA-MM-DD) ----------
function ymd(d){ return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function parseYMD(s){
  if(!s || typeof s !== 'string') return null;
  const [y, m, d] = s.split('-').map(Number);
  if(!y || !m || !d) return null;
  const x = new Date(y, m - 1, d); x.setHours(0, 0, 0, 0);
  return x;
}
function fmtYMD(s){ const d = parseYMD(s); return d ? `${d.getDate()} ${MONTH_ABBR[d.getMonth()]} ${d.getFullYear()}` : ''; }

// ---------- CONTADOR DE VEZES ----------
function timesDone(dayId){ return data.sessions.filter(s => s.dayId === dayId).length; }
function timesText(n){ return n === 0 ? 'ainda não feito' : n === 1 ? 'feito 1 vez' : `feito ${n} vezes`; }
function sessionOrdinals(){
  const m = {}, cnt = {};
  [...data.sessions].sort((a, b) => new Date(a.date) - new Date(b.date)).forEach(s => { cnt[s.dayId] = (cnt[s.dayId] || 0) + 1; m[s.id] = cnt[s.dayId]; });
  return m;
}

// ---------- PESO CORPORAL ----------
function bodyWeightsSorted(){ return [...data.bodyWeights].sort((a, b) => new Date(a.date) - new Date(b.date)); }
function lastBodyWeight(){ const l = bodyWeightsSorted(); return l.length ? l[l.length - 1] : null; }
// null = sem lembrete; senão { never, days, last }
function weighInDue(){
  const every = data.weighInEveryDays;
  if(!every) return null;
  const last = lastBodyWeight();
  if(!last) return { never: true, days: null, last: null };
  const ds = daysSince(last.date);
  return ds >= every ? { never: false, days: ds, last } : null;
}

// ---------- RASCUNHO ----------
function saveDraft(){ if(logState) localStorage.setItem(DRAFT_KEY, JSON.stringify(logState)); }
function clearDraft(){ localStorage.removeItem(DRAFT_KEY); }
function loadDraft(){
  try{
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  }catch(e){ return null; }
}
// Série com carga sugerida (auto) e sem repetições ainda não conta como feita.
// Em exercício por tempo, vale a série com segundos registrados.
function hasSecs(s){ return s.secs !== '' && s.secs != null && num(s.secs) > 0; }
function setIsFilled(s){
  const t = hasSecs(s);
  if(s.auto && (s.reps === '' || s.reps == null) && !t) return false;
  return s.weight !== '' || s.reps !== '' || t;
}
function suggestedWeight(exerciseId, idx, sets){
  const prev = lastEntryForExercise(exerciseId);
  const prevSets = prev ? prev.entry.sets : [];
  const rng = rangeOf(exerciseById(exerciseId));
  // a carga da última vez, já ajustada pela faixa de repetições (passou do máximo: sobe; ficou abaixo do mínimo: desce)
  const pw = (i) => {
    const s = prevSets[i];
    if(!(s && s.weight !== '' && s.weight != null && !isNaN(parseFloat(s.weight)))) return '';
    const a = rangeAdjust(s.weight, s.reps, rng);
    return a ? String(a.w) : String(s.weight);
  };
  const last = sets && sets.length ? sets[sets.length - 1] : null;
  // a série que você acabou de fazer saiu da faixa: a próxima já vem com a carga ajustada
  if(rng && last && !last.auto){ const a = rangeAdjust(last.weight, last.reps, rng); if(a) return String(a.w); }
  // pirâmide: a carga de cada série parte da primeira série de hoje (se você a mudou em relação à última vez)
  const tch = techOf(exerciseById(exerciseId));
  if(tch && tch.kind === 'pyr' && idx > 0 && sets && sets[0] && !sets[0].auto && num(sets[0].weight) > 0 && num(sets[0].weight) !== num(pw(0))){
    const f = 1 + (tch.dir === 'down' ? -1 : 1) * (tch.p || 10) / 100 * idx;
    return String(Math.max(2.5, Math.round(num(sets[0].weight) * f / 2.5) * 2.5));
  }
  // se você mudou a carga hoje em relação à última vez, as próximas séries seguem a de hoje
  if(last && !last.auto && last.weight !== '' && last.weight !== pw(idx - 1)) return String(last.weight);
  return pw(idx) || pw(prevSets.length - 1) || (last && last.weight !== '' ? String(last.weight) : '');
}
function newSet(exerciseId, idx, sets){
  const ex = exerciseById(exerciseId);
  if(ex && ex.mode === 'time') return { weight: '', reps: '', secs: '' };
  const w = suggestedWeight(exerciseId, idx, sets);
  return w ? { weight: w, reps: '', auto: true } : { weight: '', reps: '' };
}
// cronômetro de um exercício por tempo que ficou rodando: fecha com o tempo decorrido
function stopRunning(s){
  if(!s.t0) return;
  s.secs = String(Math.max(1, Math.round((Date.now() - s.t0) / 1000)));
  delete s.t0;
}
function getCleanEntries(){
  logState.entries.forEach(e => e.sets.forEach(stopRunning));
  return logState.entries
    .map(e => ({ exerciseId: e.exerciseId, sets: e.sets.filter(setIsFilled).map(s => {
      const o = { weight: s.weight, reps: s.reps };
      if(hasSecs(s)) o.secs = String(s.secs);
      const t = techOf(exerciseById(e.exerciseId)), xs = Array.isArray(s.ext) ? s.ext.filter(extIsFilled) : [];
      if(t && (t.kind === 'drop' || t.kind === 'rp') && xs.length){
        o.tech = t.kind;
        o.ext = xs.map(x => t.kind === 'rp' ? { reps: String(x.reps) } : { weight: x.weight == null ? '' : String(x.weight), reps: String(x.reps) });
      }
      return o;
    }) }))
    .filter(e => e.sets.length > 0);
}

// ---------- tipos de exercício e combinados (bi-set) ----------
// ex.mode === 'time' → exercício medido por tempo (prancha, isometria); ex.target = meta em segundos (opcional).
// ex.link === true → feito junto com o exercício de cima, sem descanso entre eles (bi-set, tri-set, série gigante).
function exerciseById(id){
  for(const d of data.days){ const e = d.exercises.find(x => x.id === id); if(e) return e; }
  return null;
}
function fmtSecs(v){
  const s = Math.max(0, Math.round(num(v)));
  if(isNaN(s)) return '–';
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
// texto curto de uma série já salva (pílulas do histórico)
function setPillText(s){
  if(hasSecs(s)) return fmtSecs(s.secs);
  const main = `${fmtW(s.weight)}×${s.reps !== '' && s.reps != null ? s.reps : '–'}`;
  if(!Array.isArray(s.ext) || !s.ext.length) return main;
  return main + s.ext.map(x => s.tech === 'rp' ? ` +${x.reps}` : ` ↓${fmtW(x.weight)}×${x.reps}`).join('');
}
// ex.tech = { kind:'drop'|'rp'|'pyr', n, p, dir }
//   drop: n quedas de carga, p% a menos em cada uma | rp (rest-pause): n mini-séries, p segundos de pausa
//   pyr: carga muda p% a cada série, dir 'up' (crescente) ou 'down' (decrescente)
// set.ext = [{weight?, reps}] guarda as quedas (drop) ou mini-séries (rest-pause) feitas logo depois da série.
const TECH_DEF = { drop: { n: 2, p: 20 }, rp: { n: 2, p: 20 }, pyr: { p: 10, dir: 'up' } };
function techOf(ex){ return ex && ex.mode !== 'time' && ex.tech && TECH_DEF[ex.tech.kind] ? ex.tech : null; }
function techLabel(ex){
  const t = techOf(ex);
  if(!t) return '';
  return t.kind === 'drop' ? `Drop-set ×${t.n}` : t.kind === 'rp' ? `Rest-pause ×${t.n}` : `Pirâmide ${t.dir === 'down' ? '↓' : '↑'}`;
}
function techNote(ex){
  const t = techOf(ex);
  if(!t) return '';
  return t.kind === 'drop' ? `Drop-set: ${t.n} ${pluralize(t.n, 'queda', 'quedas')} de ${t.p}% a menos`
    : t.kind === 'rp' ? `Rest-pause: ${t.n} ${pluralize(t.n, 'mini-série', 'mini-séries')}, pausa de ${fmtSecs(t.p)}`
    : `Pirâmide ${t.dir === 'down' ? 'decrescente' : 'crescente'}: ${t.dir === 'down' ? '−' : '+'}${t.p}% de carga por série`;
}
// ex.range = { min, max, step }: faixa de repetições aceitável. Abaixo do mínimo, o app orienta reduzir a carga;
// acima do máximo, aumentar (em passos de 'step' kg). Não vale para pirâmide (a carga varia de propósito).
function rangeOf(ex){
  if(!ex || ex.mode === 'time' || !ex.range) return null;
  const t = techOf(ex);
  if(t && t.kind === 'pyr') return null;
  const r = ex.range;
  return r.min > 0 && r.max >= r.min ? { min: r.min, max: r.max, step: r.step > 0 ? r.step : 2.5 } : null;
}
function rangeAdjust(w, reps, rng){
  w = num(w); reps = num(reps);
  if(!rng || !(w > 0) || !(reps > 0)) return null;
  if(reps > rng.max) return { dir: 'up', w: w + rng.step };
  if(reps < rng.min) return { dir: 'down', w: Math.max(rng.step, w - rng.step) };
  return null;
}
function rangeVerdict(sets, rng){
  let over = 0, under = 0;
  sets.forEach(s => { const a = rangeAdjust(s.weight, s.reps, rng); if(a){ if(a.dir === 'up') over++; else under++; } });
  return { over, under, v: under > 0 && under >= over ? 'down' : over > 0 ? 'up' : 'ok' };
}
function rangeNote(ex){
  const rng = rangeOf(ex);
  if(!rng) return '';
  const head = `Faixa: ${rng.min} a ${rng.max} reps`;
  const prev = lastEntryForExercise(ex.id);
  if(!prev) return head;
  const v = rangeVerdict(prev.entry.sets, rng).v;
  return v === 'up' ? `${head}. Na última vez passou de ${rng.max}: suba a carga hoje`
    : v === 'down' ? `${head}. Na última vez ficou abaixo de ${rng.min}: reduza a carga hoje` : head;
}
function extIsFilled(e){ return e.reps !== '' && e.reps != null; }
function groupLabel(n){ return n <= 2 ? 'Bi-set' : n === 3 ? 'Tri-set' : 'Série gigante'; }
// blocos do treino: exercícios ligados (link) formam um combinado; os demais ficam sozinhos
function dayBlocks(day){
  const out = [];
  day.exercises.forEach((ex, i) => {
    if(i > 0 && ex.link) out[out.length - 1].exs.push(ex); else out.push({ exs: [ex] });
  });
  out.forEach(b => { b.group = b.exs.length > 1; });
  return out;
}
function groupsOfDay(dayId){ const d = dayById(dayId); return d ? dayBlocks(d).filter(b => b.group).map(b => b.exs.map(e => e.id)) : []; }
function sessionGroupOf(sess, exId){ const g = (sess.groups || []).find(a => a.includes(exId)); return g ? g.length : 0; }

// ---------- exercícios feitos x previstos ----------
// Cada sessão guarda os exercícios previstos no treino (plannedIds) no momento em que foi salva.
// Sessões antigas não têm esse dado e ficam de fora das contas de aderência.
function plannedIdsFor(dayId){ const d = dayById(dayId); return d ? d.exercises.map(e => e.id) : []; }
function sessionPlan(sess){
  if(!sess.plannedIds || !sess.plannedIds.length) return null;
  const doneIds = new Set(sess.entries.map(e => e.exerciseId));
  const missed = sess.plannedIds.filter(id => !doneIds.has(id));
  return { planned: sess.plannedIds.length, done: sess.plannedIds.length - missed.length, missed };
}
function adherenceOf(sessions){
  let planned = 0, done = 0, n = 0;
  sessions.forEach(s => { const sp = sessionPlan(s); if(sp){ planned += sp.planned; done += sp.done; n++; } });
  return n ? { planned, done, sessions: n, pct: Math.round(done / planned * 100) } : null;
}
function exerciseNameById(id){
  for(const d of data.days){ const e = d.exercises.find(x => x.id === id); if(e) return e.name; }
  return '(exercício removido)';
}
// descanso padrão do exercício (ou o geral, se ele não tiver um próprio)
function restFor(ex){ return ex && ex.rest > 0 ? ex.rest : (data.defaultRestSeconds || 90); }

// ---------- AGENDA ----------
// Retorna o dayId previsto pra uma data (ou null), dependendo do modo de agenda ativo.
// Semanal: fixo por dia da semana. Sequência: só prevê hoje e o futuro, a partir da última sessão real.
function getScheduledDayId(dateObj){
  const today = new Date(); today.setHours(0,0,0,0);
  const d = new Date(dateObj); d.setHours(0,0,0,0);
  const plan = activePlan();
  if(!plan) return null;
  const ps = parseYMD(plan.start), pe = parseYMD(plan.end);
  if((ps && d < ps) || (pe && d > pe)) return null; // fora do período de validade do modelo

  if(data.scheduleMode === 'sequential'){
    if(data.sequence.length === 0) return null;
    if(d.getTime() < today.getTime()) return null; // não retroage no modo sequência
    const mine = new Set(activeDays().map(x => x.id));
    const lastSession = [...data.sessions].filter(s => mine.has(s.dayId)).sort((a,b)=> new Date(b.date)-new Date(a.date))[0];
    let startIdx = 0;
    if(lastSession){
      const pos = data.sequence.findIndex(id => id === lastSession.dayId);
      startIdx = pos === -1 ? 0 : (pos + 1) % data.sequence.length;
    }
    // o "próximo treino" (startIdx) cai hoje; se hoje já tem treino feito, ele cai amanhã
    const doneToday = sessionsOnDate(today).some(s => mine.has(s.dayId));
    if(doneToday && d.getTime() === today.getTime()) return lastSession ? lastSession.dayId : null;
    const first = new Date(today); if(doneToday) first.setDate(first.getDate() + 1);
    const offsetDays = Math.round((d - first) / 86400000);
    const idx = (startIdx + offsetDays) % data.sequence.length;
    return data.sequence[idx];
  }
  return data.schedule[d.getDay()] || null;
}
function hasAnySchedule(){
  return data.scheduleMode === 'sequential' ? data.sequence.length > 0 : data.schedule.some(v => v);
}

// ---------- AVISOS (toast) ----------
let toastTimer = null;
function toast(msg, opts){
  const t = $('#toast');
  t.innerHTML = '';
  t.appendChild(el('span', null, esc(msg)));
  if(opts && opts.action){
    const b = el('button', 'toast-action', esc(opts.action.label));
    b.onclick = () => { t.classList.remove('show'); opts.action.fn(); };
    t.appendChild(b);
  }
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), (opts && opts.duration) || (opts && opts.action ? 5500 : 1900));
}

// ---------- PAINEL (bottom sheet) ----------
let modalLocked = false; // painel "travado" não fecha ao tocar fora
function showModal(html, onMount, opts){
  modalLocked = !!(opts && opts.lock);
  $('#sheet').classList.toggle('locked', modalLocked);
  $('#modalContent').innerHTML = html;
  $('#modalBg').classList.add('show');
  document.body.classList.add('sheet-open');
  if(onMount) onMount($('#modalContent'));
}
function closeModal(){
  modalLocked = false;
  $('#modalBg').classList.remove('show');
  document.body.classList.remove('sheet-open');
}
function initSheet(){
  $('#modalBg').addEventListener('click', e => { if(e.target.id === 'modalBg' && !modalLocked) closeModal(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && !modalLocked && $('#modalBg').classList.contains('show')) closeModal(); });

  // arrastar a alça pra baixo fecha o painel
  const grip = $('#sheetGrip'), sheet = $('#sheet');
  let drag = null;
  grip.addEventListener('pointerdown', e => {
    if(modalLocked) return;
    drag = { y: e.clientY, dy: 0 };
    try{ grip.setPointerCapture(e.pointerId); }catch(err){}
    sheet.style.transition = 'none';
  });
  grip.addEventListener('pointermove', e => {
    if(!drag) return;
    drag.dy = Math.max(0, e.clientY - drag.y);
    sheet.style.transform = `translateY(${drag.dy}px)`;
  });
  const end = () => {
    if(!drag) return;
    const dy = drag.dy; drag = null;
    sheet.style.transition = ''; sheet.style.transform = '';
    if(dy > 90) closeModal();
  };
  grip.addEventListener('pointerup', end);
  grip.addEventListener('pointercancel', end);
}

// ---------- DESCANSO E DURAÇÃO DO TREINO ----------
let restTimer = { endTime: null, duration: 90, running: false };
const REST_C = 2 * Math.PI * 19; // circunferência do anel do timer

function saveRestTimer(){ localStorage.setItem(REST_KEY, JSON.stringify(restTimer)); }
function clearRestTimerState(){ localStorage.removeItem(REST_KEY); }

function ensureNotificationPermission(){
  if('Notification' in window && Notification.permission === 'default'){
    Notification.requestPermission();
  }
}

// Com a tela bloqueada o Chrome congela a página. Dois reforços:
// 1) o service worker guarda o horário de término e dispara a notificação por conta própria;
// 2) um áudio inaudível em repetição mantém a página viva enquanto o descanso corre.
function swPost(msg){
  if(!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready.then(reg => { if(reg.active) reg.active.postMessage(msg); }).catch(() => {});
}
function syncRestToSW(){
  if(restTimer.running) swPost({ type: 'rest-schedule', endTime: restTimer.endTime });
  else swPost({ type: 'rest-cancel' });
}
let keepAudio = null, keepUntil = 0, lastMediaKey = '', keepStatus = 'parado';
function keepAliveUrl(){
  const rate = 8000, n = rate * 30, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const wr = (o, s) => { for(let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  wr(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  wr(36, 'data'); v.setUint32(40, n * 2, true);
  for(let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(Math.sin(2 * Math.PI * 40 * i / rate) * 70), true); // ~-53 dB, 40 Hz: inaudível
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}
// o áudio fica ligado durante o descanso e, se a opção estiver ativa, durante todo o treino
function keepAliveWanted(){
  return !!(restTimer.running || Date.now() < keepUntil || ((logState || cardio) && data.lockScreenTimer !== false));
}
function startKeepAlive(){
  try{
    if(!keepAudio){
      keepAudio = new Audio(keepAliveUrl()); keepAudio.loop = true; keepAudio.preload = 'auto';
      keepAudio.setAttribute('playsinline', ''); keepAudio.style.display = 'none';
      try{ document.body.appendChild(keepAudio); }catch(e){}
      // se o sistema pausar (outro app tocou áudio, por exemplo), retoma enquanto o treino durar
      keepAudio.addEventListener('pause', () => { if(keepAliveWanted()) setTimeout(() => { if(keepAudio.paused && keepAliveWanted()) startKeepAlive(); }, 400); });
      if('mediaSession' in navigator){
        // tocar/pausar no controle da tela de bloqueio não derruba o cronômetro
        ['play', 'pause'].forEach(a => { try{ navigator.mediaSession.setActionHandler(a, () => { try{ keepAudio.play(); }catch(e){} }); }catch(e){} });
      }
    }
    if(keepAudio.paused){
      const p = keepAudio.play();
      if(p && p.then) p.then(() => { keepStatus = 'tocando'; updateLockScreen(true); }).catch(err => { keepStatus = 'bloqueado (' + (err && err.name || 'erro') + ')'; });
    }
  }catch(e){}
}
function stopKeepAlive(){
  if(!keepAudio || (keepAudio.paused && !lastMediaKey)) return;
  try{
    if(keepAudio && !keepAudio.paused) keepAudio.pause();
    if('mediaSession' in navigator){ navigator.mediaSession.metadata = null; }
    lastMediaKey = ''; keepStatus = 'parado';
  }catch(e){}
}
function keepAliveStatus(){ return keepStatus; }
function syncKeepAlive(){ if(keepAliveWanted()) startKeepAlive(); else stopKeepAlive(); }

// texto do controle de mídia na tela de bloqueio (só atualiza com a tela apagada/app em segundo plano)
function updateLockScreen(force){
  try{
    if(!('mediaSession' in navigator) || !window.MediaMetadata || !keepAudio || keepAudio.paused) return;
    if(!document.hidden && !force) return;
    const day = logState ? dayById(logState.dayId) : null;
    let title, artist;
    if(cardio){
      const sec = cardioElapsed(), km = cardio.distM / 1000;
      title = (cardio.mode === 'outdoor' ? 'Corrida ' : 'Esteira ') + fmtElapsed(sec) + (cardio.runSince ? '' : ' (pausado)');
      artist = `${fmtKm(km)} km · ${fmtPace(cardioPace(sec, km))} min/km`;
    } else if(restTimer.running){
      title = 'Descanso ' + fmtClock(Math.max(0, (restTimer.endTime - Date.now()) / 1000));
      artist = day && logState.startedAt ? `${splitName(day.name).main} · treino ${fmtElapsed((Date.now() - logState.startedAt) / 1000)}` : 'Registro de Treino';
    } else if(logState && logState.startedAt){
      title = 'Treino ' + fmtElapsed((Date.now() - logState.startedAt) / 1000);
      artist = day ? day.name : 'Registro de Treino';
    } else if(Date.now() < keepUntil){
      title = 'Teste do cronômetro'; artist = 'Registro de Treino';
    } else return;
    const key = title + '|' + artist;
    if(key === lastMediaKey) return;
    lastMediaKey = key;
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist, album: 'Registro de Treino', artwork: [{ src: './icon-192.png', sizes: '192x192', type: 'image/png' }, { src: './icon-512.png', sizes: '512x512', type: 'image/png' }] });
    navigator.mediaSession.playbackState = 'playing';
    // posição = tempo de treino; o Android avança sozinho, mesmo com o JavaScript pausado
    if(logState && logState.startedAt && navigator.mediaSession.setPositionState){
      const el = Math.max(0, (Date.now() - logState.startedAt) / 1000);
      try{ navigator.mediaSession.setPositionState({ duration: Math.max(4 * 3600, el + 3600), position: el, playbackRate: 1 }); }catch(e){}
    }
  }catch(e){}
}
// o navegador só libera o áudio depois de um toque na página
['click', 'pointerup', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, () => { syncKeepAlive(); }, { passive: true }));

function startRestTimer(seconds){
  ensureNotificationPermission();
  restTimer = { endTime: Date.now() + seconds*1000, duration: seconds, running: true };
  saveRestTimer();
  renderRestBar();
  syncKeepAlive();
  syncRestToSW();
}

function playBeep(){
  try{
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    [0, 0.5, 1.0].forEach(offset => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, now+offset);
      gain.gain.exponentialRampToValueAtTime(0.35, now+offset+0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now+offset+0.42);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now+offset); osc.stop(now+offset+0.45);
    });
  }catch(e){}
}

function showEndNotification(){
  if(!('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body: 'Hora da próxima série.', icon: './icon-192.png', vibrate: [700,200,700,200,700], tag: 'rest-timer', renotify: true };
  if('serviceWorker' in navigator){
    navigator.serviceWorker.getRegistration().then(async reg => {
      if(reg){
        // se o service worker já avisou (tela bloqueada), não toca de novo
        try{ if((await reg.getNotifications({ tag: 'rest-timer' })).length) return; }catch(e){}
        reg.showNotification('Descanso acabou', opts);
      }
      else { try{ new Notification('Descanso acabou', opts); }catch(e){} }
    }).catch(()=>{ try{ new Notification('Descanso acabou', opts); }catch(e){} });
  } else {
    try{ new Notification('Descanso acabou', opts); }catch(e){}
  }
}

function onRestTimerEnd(){
  swPost({ type: 'rest-cancel' }); // a página assumiu o aviso
  restTimer.running = false;
  clearRestTimerState();
  keepUntil = Date.now() + 3000; // deixa o bipe tocar antes de soltar o áudio
  if(navigator.vibrate) navigator.vibrate([700,200,700,200,700]);
  playBeep();
  showEndNotification();
  toast('Descanso acabou. Hora da próxima série.');
  renderRestBar();
}

function renderRestBar(){
  const bar = $('#restTimerBar');
  if(!bar) return;
  document.body.classList.toggle('has-rest', !!restTimer.running);
  if(!restTimer.running){ bar.classList.remove('show', 'ending'); return; }
  const remain = (restTimer.endTime - Date.now()) / 1000;
  const total = Math.max(restTimer.duration || 1, remain);
  bar.classList.add('show');
  bar.classList.toggle('ending', remain <= 5);
  $('#restTime').textContent = fmtClock(remain);
  $('#restRing').style.strokeDashoffset = String(REST_C * (1 - Math.max(0, remain) / total));
}

function initRestBar(){
  const ring = $('#restRing');
  ring.style.strokeDasharray = String(REST_C);
  $('#rtMinus').onclick = () => { if(!restTimer.running) return; restTimer.endTime -= 15000; restTimer.duration = Math.max(5, (restTimer.duration||0) - 15); saveRestTimer(); renderRestBar(); syncRestToSW(); };
  $('#rtPlus').onclick = () => { if(!restTimer.running) return; restTimer.endTime += 15000; restTimer.duration = (restTimer.duration||0) + 15; saveRestTimer(); renderRestBar(); syncRestToSW(); };
  $('#rtSkip').onclick = () => { restTimer.running = false; clearRestTimerState(); renderRestBar(); syncKeepAlive(); syncRestToSW(); };
}

function renderWorkoutTimer(){
  const pill = $('#workoutTimerDisplay');
  if(!pill) return;
  if(currentNav === 'log' && logState && logState.startedAt){
    $('#workoutTimerText').textContent = fmtElapsed((Date.now() - logState.startedAt) / 1000);
    pill.hidden = false;
  } else {
    pill.hidden = true;
  }
}

setInterval(() => {
  if(restTimer.running){
    if(Date.now() >= restTimer.endTime) onRestTimerEnd();
    else renderRestBar();
  }
  renderWorkoutTimer();
  if(cardio) updateCardioLive();
  syncKeepAlive();
  updateLockScreen();
  checkStaleWorkout();
}, 1000);

let cardioHiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if(document.hidden){
    if(cardio && cardio.mode === 'outdoor' && cardio.runSince) cardioHiddenAt = Date.now();
    updateLockScreen(true); return;
  }
  if(cardio){
    if(cardioHiddenAt && cardio.mode === 'outdoor' && cardio.runSince){
      const away = (Date.now() - cardioHiddenAt) / 1000;
      if(away > 15){
        cardio.bgSec = (cardio.bgSec || 0) + away; saveCardioActive();
        stopGeo(); startGeo(); // o Chrome pode ter pausado o GPS com a tela apagada
        toast('O GPS pausa com a tela apagada: o trecho sem sinal foi estimado em linha reta.', { duration: 6000 });
      }
    }
    cardioHiddenAt = 0;
    requestWake(); updateCardioLive(true);
  }
  if(restTimer.running && Date.now() >= restTimer.endTime) onRestTimerEnd();
  checkStaleWorkout();
});

// ---------- AUTO-ENCERRAMENTO (treino aberto há mais de 3h) ----------
const STALE_MS = 3 * 60 * 60 * 1000;   // depois disso o app pergunta se já finalizou
const SNOOZE_MS = 60 * 60 * 1000;      // "ainda estou treinando" → pergunta de novo em 1h
let stalePromptOpen = false;

function checkStaleWorkout(){
  if(stalePromptOpen || !logState || !logState.startedAt) return;
  if($('#modalBg').classList.contains('show')) return; // não atropela outro painel aberto
  const now = Date.now();
  if(logState.snoozeUntil && now < logState.snoozeUntil) return;
  if(now - logState.startedAt < STALE_MS) return;
  askStaleWorkout();
}

function askStaleWorkout(){
  stalePromptOpen = true;
  const day = dayById(logState.dayId);
  const elapsed = (Date.now() - logState.startedAt) / 1000;
  showModal(`
    <h3>Esse treino ainda está aberto</h3>
    <p class="sheet-text"><b>${esc(day ? day.name : 'Treino')}</b> está ativo há ${fmtDurationText(elapsed)}. Você já finalizou?</p>
    <button class="btn primary block" id="staleYes">Sim, já finalizei</button>
    <button class="btn ghost block" id="staleNo">Ainda estou treinando</button>
  `, (m) => {
    m.querySelector('#staleYes').onclick = askStaleDetails;
    m.querySelector('#staleNo').onclick = () => {
      logState.snoozeUntil = Date.now() + SNOOZE_MS;
      saveDraft();
      stalePromptOpen = false;
      closeModal();
    };
  }, { lock: true });
}

function askStaleDetails(){
  const day = dayById(logState.dayId);

  if(getCleanEntries().length === 0){
    showModal(`
      <h3>Nenhuma série registrada</h3>
      <p class="sheet-text">Você não preencheu nenhuma série neste treino, então não há o que salvar.</p>
      <button class="btn primary block" id="staleBack">Voltar e preencher</button>
      <button class="btn ghost danger block" id="staleDiscard">Descartar este treino</button>
    `, (m) => {
      m.querySelector('#staleBack').onclick = () => {
        logState.snoozeUntil = Date.now() + SNOOZE_MS;
        saveDraft();
        stalePromptOpen = false;
        closeModal();
        setNav('log', { back:true, title: day ? day.name : 'Treino', sub: 'Continuando sessão em andamento' });
      };
      m.querySelector('#staleDiscard').onclick = () => {
        clearDraft();
        logState = null;
        stalePromptOpen = false;
        closeModal();
        setNav('home');
        toast('Treino descartado');
      };
    }, { lock: true });
    return;
  }

  const started = new Date(logState.startedAt);
  showModal(`
    <h3>Dados do treino</h3>
    <div class="lbl">Quanto tempo durou?</div>
    <div class="time-row">
      <input class="field" type="number" id="staleH" inputmode="numeric" min="0" max="12" placeholder="0" aria-label="Horas">
      <span>h</span>
      <input class="field" type="number" id="staleM" inputmode="numeric" min="0" max="59" placeholder="60" aria-label="Minutos">
      <span>min</span>
    </div>
    <div class="lbl">Em que dia foi?</div>
    <input class="field" type="date" id="staleDate" value="${isoDateOnly(started)}" max="${isoDateOnly(new Date())}">
    <div class="form-err" id="staleErr" role="alert"></div>
    <button class="btn primary block" id="staleSave">Salvar treino</button>
    <button class="btn ghost block" id="staleCancel">Voltar</button>
  `, (m) => {
    const err = m.querySelector('#staleErr');
    m.querySelector('#staleCancel').onclick = askStaleWorkout;
    m.querySelector('#staleSave').onclick = () => {
      const h = parseInt(m.querySelector('#staleH').value, 10) || 0;
      const mi = parseInt(m.querySelector('#staleM').value, 10) || 0;
      const totalMin = h * 60 + mi;
      const dateVal = m.querySelector('#staleDate').value;
      if(totalMin <= 0){ err.textContent = 'Informe quanto tempo durou o treino.'; return; }
      if(totalMin > 24 * 60){ err.textContent = 'A duração não pode passar de 24h.'; return; }
      if(!dateVal){ err.textContent = 'Informe o dia do treino.'; return; }

      const [y, mo, d] = dateVal.split('-').map(Number);
      const chosen = new Date(y, mo - 1, d, 12, 0, 0);
      const endOfToday = new Date(); endOfToday.setHours(23, 59, 59, 999);
      if(chosen.getTime() > endOfToday.getTime()){ err.textContent = 'O dia não pode ser no futuro.'; return; }

      // mesmo dia em que o treino foi aberto → usa o horário real de início; senão, meio-dia do dia escolhido
      const when = isoDateOnly(chosen) === isoDateOnly(started) ? started : chosen;
      data.sessions.push({
        id: uid(), dayId: logState.dayId, date: when.toISOString(),
        durationSeconds: totalMin * 60, entries: getCleanEntries(), plannedIds: plannedIdsFor(logState.dayId), ...(groupsOfDay(logState.dayId).length ? { groups: groupsOfDay(logState.dayId) } : {})
      });
      save();
      clearDraft();
      logState = null;
      stalePromptOpen = false;
      closeModal();
      toast('Treino salvo');
      setNav('home');
    };
  }, { lock: true });
}

// ---------- NAVEGAÇÃO ----------
const NAV_ORDER = ['home','calendar','cardio','progress','history','config'];
const NAV_TITLES = { home:'Meus treinos', calendar:'Calendário', cardio:'Cardio', progress:'Evolução', history:'Histórico', config:'Ajustes' };

function enterAnim(node, dir){
  if(!node || !node.animate || reducedMotion()) return;
  const dx = dir > 0 ? 28 : dir < 0 ? -28 : 0;
  node.animate(
    [{ opacity: 0, transform: `translate3d(${dx}px,${dx === 0 ? 10 : 0}px,0)` }, { opacity: 1, transform: 'none' }],
    { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' }
  );
}

function setNav(name, opts){
  opts = opts || {};
  const prev = currentNav;
  currentNav = name;
  if(name !== 'log'){ const jb = document.getElementById('jumpNow'); if(jb) jb.hidden = true; if(jumpObserver){ jumpObserver.disconnect(); jumpObserver = null; } }
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const screen = $(`#screen-${name}`);
  screen.classList.add('active');

  const tabName = name === 'log' ? 'home' : name; // o registro é uma extensão do Início
  document.querySelectorAll('.tab').forEach(b => {
    const on = b.dataset.nav === tabName;
    b.classList.toggle('active', on);
    b.setAttribute('aria-current', on ? 'page' : 'false');
  });
  $('#tabbar').style.setProperty('--i', String(Math.max(0, NAV_ORDER.indexOf(tabName))));

  $('#backBtn').hidden = !opts.back;
  const topPlate = $('#topPlate');
  topPlate.hidden = true; topPlate.innerHTML = '';
  $('#app').style.setProperty('--p', '');

  let title = NAV_TITLES[name] || '', sub = '';
  if(name === 'log'){
    const day = logState && dayById(logState.dayId);
    const nm = splitName(day ? day.name : (opts.title || 'Treino'));
    title = nm.main;
    sub = nm.sub || opts.sub || 'Registrar sessão';
    if(day){
      sub += ` · ${timesDone(day.id) + 1}ª vez`;
      topPlate.innerHTML = plateSVG(day, 42);
      topPlate.hidden = false;
      $('#app').style.setProperty('--p', plateColor(day));
    }
  }
  $('#screenTitle').textContent = title;
  $('#screenSub').textContent = sub;

  if(name === 'log') renderLog();
  else if(name === 'home') renderHome();
  else if(name === 'calendar') renderCalendar();
  else if(name === 'cardio') renderCardio();
  else if(name === 'progress') renderProgress();
  else if(name === 'history') renderHistory();
  else if(name === 'config') renderConfig();
  renderWorkoutTimer();

  if(prev !== name){
    try{ window.scrollTo(0, 0); }catch(e){}
    const order = n => n === 'log' ? 0.5 : NAV_ORDER.indexOf(n);
    enterAnim(screen, Math.sign(order(name) - order(prev)));
  }
}

function initNav(){
  document.querySelectorAll('.tab').forEach(btn => {
    btn.querySelector('.tab-ic').innerHTML = icon(btn.dataset.icon, 24);
    btn.addEventListener('click', () => setNav(btn.dataset.nav));
  });
  $('#backBtn').innerHTML = icon('back', 22);
  $('#workoutTimerDisplay').insertAdjacentHTML('afterbegin', icon('timer', 16));
  $('#backBtn').addEventListener('click', () => setNav('home'));
}

// ---------- CONTROLE SEGMENTADO ----------
// options: [[valor, rótulo], ...]. Atualiza o indicador sem recriar o elemento (transição suave).
function segmented(options, value, onChange, label){
  const wrap = el('div', 'seg');
  wrap.setAttribute('role', 'tablist');
  if(label) wrap.setAttribute('aria-label', label);
  wrap.style.setProperty('--n', String(options.length));
  const setIdx = v => wrap.style.setProperty('--i', String(Math.max(0, options.findIndex(o => o[0] === v))));
  setIdx(value);
  wrap.appendChild(el('span', 'seg-ind'));
  options.forEach(([val, text]) => {
    const b = el('button', null, esc(text));
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', val === value ? 'true' : 'false');
    b.onclick = () => {
      wrap.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
      setIdx(val);
      onChange(val);
    };
    wrap.appendChild(b);
  });
  return wrap;
}

// ---------- COMPONENTES COMUNS ----------
function emptyState(title, text, btnLabel, onClick){
  const d = el('div', 'empty');
  d.innerHTML = `<svg class="empty-plate" viewBox="0 0 96 96" aria-hidden="true">
      <circle cx="48" cy="48" r="44" fill="none" stroke="currentColor" stroke-width="3"/>
      <circle cx="48" cy="48" r="32" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>
      <circle cx="48" cy="48" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
    </svg>
    <h2>${esc(title)}</h2><p>${esc(text)}</p>`;
  if(btnLabel){
    const b = el('button', 'btn primary', esc(btnLabel));
    b.onclick = onClick;
    d.appendChild(b);
  }
  return d;
}
function fmtW(weight){
  const w = num(weight);
  return isNaN(w) ? '–' : fmtNum(w);
}

// ---------- INÍCIO ----------
function startLog(dayId){
  const day = dayById(dayId);
  if(!day) return;
  if(logState && logState.dayId !== dayId){
    if(!confirm('Você tem um treino em andamento. Começar outro descarta o que já foi preenchido. Continuar?')) return;
    logState = null; clearDraft();
  }
  if(!logState){
    logState = {
      dayId,
      startedAt: Date.now(),
      entries: day.exercises.map(ex => ({ exerciseId: ex.id, sets: [newSet(ex.id, 0, [])] }))
    };
    saveDraft();
  }
  syncKeepAlive();
  setNav('log', { back:true, title: day.name, sub: 'Registrar sessão de hoje' });
}

function renderHome(){
  const root = $('#screen-home');
  root.innerHTML = '';
  if(data.days.length === 0 && data.plans.length === 0){
    root.appendChild(emptyState(
      'Monte seu primeiro modelo de treino',
      'Crie um modelo, como ABC, com um treino para cada dia e os exercícios dentro. Depois é só registrar cada série.',
      'Criar modelo',
      () => setNav('config')
    ));
    return;
  }
  const plan = activePlan();
  if(!plan){
    root.appendChild(emptyState('Nenhum modelo em execução',
      'Escolha um modelo para usar na tela inicial e no calendário, ou crie um novo em Ajustes.',
      'Escolher modelo', () => data.plans.length ? openPlanPicker() : setNav('config')));
    return;
  }
  const pst = planStatus(plan);
  const chip = el('button', 'plan-chip');
  chip.type = 'button';
  chip.setAttribute('aria-label', 'Trocar o modelo em execução');
  chip.innerHTML = `<span class="pick-ic">${icon('folder', 20)}</span>
    <span class="row-main"><span class="row-t">${esc(plan.name)}</span><span class="row-s ${pst.tone}">${esc(pst.text)}</span></span>
    ${data.plans.length > 1 ? `<span class="pick-sw">Trocar</span>` : ''}
    ${pst.pct !== null && pst.tone === 'ok' ? `<i class="plan-bar"><b style="width:${Math.round(pst.pct * 100)}%"></b></i>` : ''}`;
  chip.onclick = openPlanPicker;
  root.appendChild(chip);
  if(pst.expired){
    const ex = el('button', 'nudge');
    ex.type = 'button';
    ex.innerHTML = `<span class="ins-ic">${icon('calendar', 22)}</span>
      <span class="row-main"><span class="row-t">O período deste modelo terminou</span><span class="row-s">Finalize para ver o relatório de progresso do ciclo.</span></span>
      <span class="nudge-go">${icon('check', 18)}</span>`;
    ex.onclick = () => askFinishPlan(plan);
    root.appendChild(ex);
  }
  if(activeDays().length === 0){
    root.appendChild(emptyState('Este modelo ainda não tem treinos', 'Adicione os treinos e os exercícios em Ajustes.', 'Abrir ajustes', () => setNav('config')));
    return;
  }

  const today = new Date(); today.setHours(0,0,0,0);
  const rows = activeDays().map(day => {
    const last = lastSessionForDay(day.id);
    return { day, ds: last ? daysSince(last.date) : null };
  }).sort((a, b) => {
    if(a.ds === null && b.ds === null) return 0;
    if(a.ds === null) return -1;
    if(b.ds === null) return 1;
    return b.ds - a.ds;
  });

  // treino em destaque: em andamento > feito hoje > programado > o mais atrasado
  let heroDay = null, kind = null, status = '', doneSession = null;
  if(logState && dayById(logState.dayId)){
    kind = 'progress'; heroDay = dayById(logState.dayId);
    status = `Em andamento desde ${fmtTimeOfDay(logState.startedAt)}`;
  } else {
    const done = sessionsOnDate(today).filter(s => dayById(s.dayId));
    if(done.length){
      doneSession = done[done.length - 1];
      kind = 'done'; heroDay = dayById(doneSession.dayId);
      status = 'Concluído hoje';
    } else {
      const sid = hasAnySchedule() ? getScheduledDayId(today) : null;
      const sd = sid ? dayById(sid) : null;
      if(sd){
        kind = 'next'; heroDay = sd; status = 'Programado para hoje';
      } else if(rows.length){
        kind = 'next'; heroDay = rows[0].day;
        const ds = rows[0].ds;
        status = ds === null ? 'Você ainda não registrou este treino' : `Faz ${ds} ${pluralize(ds, 'dia', 'dias')} que você não faz este treino`;
      }
    }
  }

  if(heroDay){
    const nm = splitName(heroDay.name);
    const names = heroDay.exercises.map(e => e.name);
    const preview = names.length
      ? names.slice(0, 3).join(', ') + (names.length > 3 ? ` +${names.length - 3}` : '')
      : 'Sem exercícios ainda. Adicione em Ajustes.';
    const hero = el('section', 'hero');
    hero.style.setProperty('--p', plateColor(heroDay));
    let inner = `${heroPlateSVG(heroDay)}
      <div class="hero-top"><h2 class="hero-title">${esc(nm.main)}</h2><div class="hero-sub">${esc([nm.sub, kind === 'done' ? `${timesDone(heroDay.id)}ª vez` : timesText(timesDone(heroDay.id))].filter(Boolean).join(' · '))}</div></div>
      <p class="hero-status">${esc(status)}</p>`;
    if(kind === 'done'){
      const sets = doneSession.entries.reduce((n, e) => n + e.sets.length, 0);
      const stats = [];
      if(doneSession.durationSeconds) stats.push([fmtDurationText(doneSession.durationSeconds), 'duração']);
      stats.push([String(sets), pluralize(sets, 'série', 'séries')]);
      stats.push([fmtVolume(sessionVolume(doneSession)), 'volume']);
      const hsp = sessionPlan(doneSession);
      if(hsp) stats.unshift([`${hsp.done}/${hsp.planned}`, 'exercícios']);
      inner += `<div class="hero-stats" style="--n:${stats.length}">${stats.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>`;
    } else {
      inner += `<p class="hero-ex">${esc(preview)}</p>
        <button class="btn primary block" id="heroStart">${icon('play', 18)}${kind === 'progress' ? 'Continuar treino' : 'Iniciar treino'}</button>`;
    }
    hero.innerHTML = inner;
    root.appendChild(hero);
    const startBtn = hero.querySelector('#heroStart');
    if(startBtn) startBtn.onclick = () => startLog(heroDay.id);
  }

  if(cardio){
    const cn = el('button', 'nudge');
    cn.type = 'button';
    const ck = cardio.distM / 1000;
    cn.innerHTML = `<span class="ins-ic">${icon('pulse', 22)}</span>
      <span class="row-main"><span class="row-t">${esc(cardioModeName(cardio.mode))} em andamento</span>
      <span class="row-s">${esc(fmtElapsed(cardioElapsed()))} · ${esc(fmtKm(ck))} km</span></span>
      <span class="nudge-go">${icon('play', 18)}</span>`;
    cn.onclick = () => setNav('cardio');
    root.appendChild(cn);
  }

  const due = weighInDue();
  if(due){
    const nudge = el('button', 'nudge');
    nudge.type = 'button';
    nudge.innerHTML = `<span class="ins-ic">${icon('scale', 22)}</span>
      <span class="row-main"><span class="row-t">${due.never ? 'Registre seu peso corporal' : 'Hora de se pesar'}</span>
      <span class="row-s">${due.never ? 'Assim você acompanha a evolução junto com as cargas.' : `Último registro: ${esc(fmtNum(parseFloat(due.last.kg)))} kg, ${due.days === 1 ? 'ontem' : 'há ' + due.days + ' dias'}.`}</span></span>
      <span class="nudge-go">${icon('plus', 18)}</span>`;
    nudge.onclick = () => openWeightSheet();
    root.appendChild(nudge);
  }

  const others = rows.filter(r => !heroDay || r.day.id !== heroDay.id);
  if(others.length){
    root.appendChild(el('h2', 'section-title', heroDay ? 'Outros treinos' : 'Treinos'));
    const list = el('div', 'rows');
    others.forEach(({ day, ds }) => {
      const nm = splitName(day.name);
      const b = el('button', 'row');
      b.type = 'button';
      b.style.setProperty('--p', plateColor(day));
      const since = ds === null ? '<span class="u">novo</span>'
        : ds === 0 ? '<span class="u">hoje</span>'
        : `<span class="n">${ds}</span><span class="u">${pluralize(ds, 'dia', 'dias')}</span>`;
      b.innerHTML = `${plateSVG(day, 46)}
        <span class="row-main"><span class="row-t">${esc(nm.main)}</span><span class="row-s">${esc((nm.sub || `${day.exercises.length} ${pluralize(day.exercises.length, 'exercício', 'exercícios')}`) + ' · ' + timesText(timesDone(day.id)))}</span></span>
        <span class="since${ds !== null && ds >= 7 ? ' late' : ''}">${since}</span>`;
      b.onclick = () => startLog(day.id);
      list.appendChild(b);
    });
    root.appendChild(list);
  }
}

// ---------- REGISTRO DO TREINO ----------
function syncLogEntries(day){
  day.exercises.forEach(ex => {
    if(!logState.entries.some(e => e.exerciseId === ex.id)) logState.entries.push({ exerciseId: ex.id, sets: [newSet(ex.id, 0, [])] });
  });
  logState.entries = logState.entries.filter(e => day.exercises.some(ex => ex.id === e.exerciseId));
}

// Ao tocar num campo de carga/repetição, o valor antigo some (fica de dica cinza) para já digitar o novo.
// Se sair sem digitar nada, o valor anterior volta.
function clearOnFocus(inp){
  let typed = false, original = '', ph = '';
  inp.addEventListener('focus', () => {
    typed = false; original = inp.value; ph = inp.placeholder;
    if(original !== ''){ inp.placeholder = original; inp.value = ''; }
  });
  inp.addEventListener('input', () => { typed = true; });
  inp.addEventListener('blur', () => {
    if(!typed && inp.value === '' && original !== '') inp.value = original;
    inp.placeholder = ph;
    original = '';
  });
}

// botão flutuante "Série atual", visível só quando a série em destaque está fora da tela
let jumpObserver = null;
function ensureJumpButton(){
  let b = document.getElementById('jumpNow');
  if(!b){
    b = document.createElement('button');
    b.id = 'jumpNow'; b.type = 'button'; b.className = 'jump-now'; b.hidden = true;
    (document.getElementById('app') || document.body).appendChild(b);
  }
  return b;
}

// cronômetro dos exercícios por tempo: um relógio só atualiza todas as séries em andamento
let tickTimer = null;
function ensureTicker(){
  if(tickTimer) return;
  tickTimer = setInterval(() => {
    const rows = document.querySelectorAll('#screen-log .set.running');
    if(!rows.length){ clearInterval(tickTimer); tickTimer = null; return; }
    rows.forEach(r => { if(r._tick) r._tick(); });
  }, 250);
}

// descanso próprio de um exercício
function openRestSheet(ex, onDone, title){
  const def = data.defaultRestSeconds || 90;
  let v = restFor(ex);
  showModal(`
    <h3>${esc(title || 'Descanso: ' + ex.name)}</h3>
    <p class="sheet-text">${esc(title ? 'Tempo de descanso depois de cada rodada, quando você terminou o último exercício do combinado.' : 'Tempo de descanso deste exercício. O cronômetro usa esse valor depois de cada série dele.')}</p>
    <div class="rest-step">
      <button type="button" class="btn ghost" data-d="-15">−15</button>
      <button type="button" class="btn ghost" data-d="-5">−5</button>
      <b id="rsV"></b>
      <button type="button" class="btn ghost" data-d="5">+5</button>
      <button type="button" class="btn ghost" data-d="15">+15</button>
    </div>
    <button class="btn primary block" id="rsSave">Salvar</button>
    <button class="btn ghost block" id="rsDef">Usar o padrão geral (${esc(fmtElapsed(def))})</button>
  `, (m) => {
    const out = m.querySelector('#rsV');
    const paint = () => { out.textContent = fmtElapsed(v); };
    paint();
    m.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { v = Math.max(10, Math.min(1200, v + parseInt(b.dataset.d, 10))); paint(); }; });
    m.querySelector('#rsSave').onclick = () => {
      if(v === def) delete ex.rest; else ex.rest = v;
      save(); closeModal(); if(onDone) onDone();
    };
    m.querySelector('#rsDef').onclick = () => { delete ex.rest; save(); closeModal(); if(onDone) onDone(); };
  });
}

// linha com − valor + (ajuste de um número)
function stepRow(label, value, min, max, step, fmt, onChange){
  let v = value;
  const w = el('div', 'step-row', `<span class="step-l">${esc(label)}</span><div class="step-c"><button type="button" class="btn ghost" aria-label="Diminuir ${esc(label)}">−</button><b></b><button type="button" class="btn ghost" aria-label="Aumentar ${esc(label)}">+</button></div>`);
  const [dec, inc] = w.querySelectorAll('button'), out = w.querySelector('b');
  const paint = () => { out.textContent = fmt(v); };
  dec.onclick = () => { v = Math.max(min, v - step); paint(); onChange(v); };
  inc.onclick = () => { v = Math.min(max, v + step); paint(); onChange(v); };
  paint();
  return w;
}

// tipo e técnica do exercício: carga e reps (normal, drop-set, rest-pause, pirâmide) ou tempo (prancha etc.)
function openTypeSheet(ex, onDone){
  let mode = ex.mode === 'time' ? 'time' : 'load', tgt = ex.target > 0 ? ex.target : 0;
  const t0 = techOf(ex);
  let kind = t0 ? t0.kind : 'none';
  let tn = t0 && t0.n ? t0.n : 2, tp = t0 && t0.p ? t0.p : 20, td = t0 && t0.dir === 'down' ? 'down' : 'up';
  const oldTech = JSON.stringify(ex.tech || null);
  const rg0 = ex.range && ex.range.min > 0 ? ex.range : null;
  let rOn = !!rg0, rMin = rg0 ? rg0.min : 8, rMax = rg0 ? rg0.max : 12, rStep = rg0 && rg0.step > 0 ? rg0.step : 2.5;
  const TECH_TEXT = {
    none: 'Séries comuns: carga e repetições.',
    drop: 'Drop-set: ao chegar na falha, você reduz a carga e continua na hora, sem descanso. Cada queda vira uma linha embaixo da série, com a carga já sugerida.',
    rp: 'Rest-pause: na falha, você descansa poucos segundos e faz mais repetições com a mesma carga. Cada mini-série vira uma linha embaixo da série, com botão para a pausa.',
    pyr: 'Pirâmide: a carga muda a cada série. Crescente sobe a carga e costuma reduzir as repetições; decrescente faz o contrário. O app sugere a carga de cada série a partir da primeira.'
  };
  showModal(`
    <h3>Tipo: ${esc(ex.name)}</h3>
    <p class="sheet-text">Mudar o tipo ou a técnica não apaga o histórico.</p>
    <div id="tpSeg"></div>
    <div id="tpTime">
      <p class="sheet-text">Prancha e outras isometrias se medem por tempo. Meta por série (opcional): o app vibra e apita quando você chega nela.</p>
      <div class="rest-step">
        <button type="button" class="btn ghost" data-d="-15">−15</button>
        <button type="button" class="btn ghost" data-d="-5">−5</button>
        <b id="tpV"></b>
        <button type="button" class="btn ghost" data-d="5">+5</button>
        <button type="button" class="btn ghost" data-d="15">+15</button>
      </div>
    </div>
    <div id="tpLoad">
      <p class="sheet-text strong">Técnica</p>
      <div id="tcSeg"></div>
      <p class="sheet-text" id="tcText"></p>
      <div id="tcSteps"></div>
      <div id="rgBox">
        <p class="sheet-text strong">Faixa de repetições</p>
        <div id="rgSeg"></div>
        <div id="rgSteps"></div>
        <p class="sheet-text" id="rgText"></p>
      </div>
    </div>
    <button class="btn primary block" id="tpSave">Salvar</button>
  `, (m) => {
    const boxT = m.querySelector('#tpTime'), boxL = m.querySelector('#tpLoad'), out = m.querySelector('#tpV');
    const steps = m.querySelector('#tcSteps'), txt = m.querySelector('#tcText');
    const paintSteps = () => {
      steps.innerHTML = '';
      txt.textContent = TECH_TEXT[kind];
      if(kind === 'drop'){
        steps.appendChild(stepRow('Quedas de carga', tn, 1, 4, 1, v => String(v), v => { tn = v; }));
        steps.appendChild(stepRow('Redução por queda', tp, 10, 50, 5, v => v + '%', v => { tp = v; }));
      } else if(kind === 'rp'){
        steps.appendChild(stepRow('Mini-séries', tn, 1, 4, 1, v => String(v), v => { tn = v; }));
        steps.appendChild(stepRow('Pausa entre elas', tp, 5, 60, 5, v => v + ' s', v => { tp = v; }));
      } else if(kind === 'pyr'){
        steps.appendChild(segmented([['up', 'Crescente'], ['down', 'Decrescente']], td, v => { td = v; }, 'Direção da pirâmide'));
        steps.appendChild(stepRow('Variação por série', tp, 5, 25, 5, v => v + '%', v => { tp = v; }));
      }
    };
    const rgBox = m.querySelector('#rgBox'), rgSteps = m.querySelector('#rgSteps'), rgText = m.querySelector('#rgText');
    const paintRange = () => {
      rgBox.hidden = kind === 'pyr';
      rgSteps.innerHTML = '';
      rgText.textContent = rOn
        ? `Fez menos de ${rMin} repetições: o app orienta reduzir a carga em ${fmtNum(rStep)} kg. Fez mais de ${rMax}: orienta aumentar. A carga sugerida da série seguinte e da próxima vez já vem ajustada.`
        : 'Sem faixa. Defina um mínimo e um máximo de repetições para o app dizer quando reduzir ou aumentar a carga.';
      if(!rOn) return;
      rgSteps.appendChild(stepRow('Mínimo', rMin, 1, 40, 1, v => String(v), v => { rMin = v; if(rMax < rMin) rMax = rMin; paintRange(); }));
      rgSteps.appendChild(stepRow('Máximo', rMax, rMin, 60, 1, v => String(v), v => { rMax = v; }));
      rgSteps.appendChild(stepRow('Ajuste de carga', rStep, 0.5, 10, 0.5, v => fmtNum(v) + ' kg', v => { rStep = v; paintRange(); }));
    };
    m.querySelector('#rgSeg').appendChild(segmented([[false, 'Sem faixa'], [true, 'Definir faixa']], rOn, v => { rOn = v; paintRange(); }, 'Faixa de repetições'));
    const paint = () => {
      boxT.hidden = mode !== 'time'; boxL.hidden = mode !== 'load';
      out.textContent = tgt > 0 ? fmtSecs(tgt) : 'sem meta'; out.classList.toggle('dim', !(tgt > 0));
    };
    const defaults = k => { const d = TECH_DEF[k] || {}; tn = d.n || 2; tp = d.p || 20; td = d.dir || 'up'; };
    m.querySelector('#tpSeg').appendChild(segmented([['load', 'Carga e reps'], ['time', 'Tempo']], mode, v => { mode = v; paint(); }, 'Tipo do exercício'));
    m.querySelector('#tcSeg').appendChild(segmented([['none', 'Normal'], ['drop', 'Drop-set'], ['rp', 'Rest-pause'], ['pyr', 'Pirâmide']], kind, v => { kind = v; defaults(v); paintSteps(); paintRange(); }, 'Técnica'));
    m.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { tgt = Math.max(0, Math.min(1800, tgt + parseInt(b.dataset.d, 10))); paint(); }; });
    paint(); paintSteps(); paintRange();
    m.querySelector('#tpSave').onclick = () => {
      if(mode === 'time'){ ex.mode = 'time'; if(tgt > 0) ex.target = tgt; else delete ex.target; delete ex.tech; delete ex.range; }
      else {
        delete ex.mode; delete ex.target;
        if(kind === 'none') delete ex.tech;
        else ex.tech = kind === 'pyr' ? { kind, p: tp, dir: td } : { kind, n: tn, p: tp };
        if(rOn && kind !== 'pyr') ex.range = { min: rMin, max: rMax, step: rStep }; else delete ex.range;
      }
      save(); closeModal();
      if(logState){
        const e = logState.entries.find(x => x.exerciseId === ex.id);
        if(e){
          // séries ainda vazias passam a usar o tipo novo; linhas extras de outra técnica são refeitas
          e.sets = e.sets.map(st => setIsFilled(st) ? st : newSet(ex.id, 0, []));
          if(JSON.stringify(ex.tech || null) !== oldTech) e.sets.forEach(st => { delete st.ext; });
        }
        saveDraft();
      }
      if(onDone) onDone();
    };
  });
}

function renderLog(){
  const root = $('#screen-log');
  root.innerHTML = '';
  if(!logState){
    root.appendChild(emptyState('Nenhum treino aberto', 'Escolha um treino na tela inicial para começar a registrar.', 'Ir para o início', () => setNav('home')));
    return;
  }
  const day = dayById(logState.dayId);
  if(!day) return;
  syncLogEntries(day);

  const prog = el('div', 'log-progress', '<div class="bar"><i></i></div><span></span>');
  root.appendChild(prog);

  // série atual: a primeira ainda sem preenchimento, em todo o treino
  let nextRow = null;
  const jump = ensureJumpButton();
  const watchNext = () => {
    if(jumpObserver){ jumpObserver.disconnect(); jumpObserver = null; }
    jump.hidden = true;
    if(!nextRow || typeof IntersectionObserver === 'undefined') return;
    jumpObserver = new IntersectionObserver(entries => {
      const en = entries[entries.length - 1];
      if(currentNav !== 'log' || en.isIntersecting){ jump.hidden = true; return; }
      const above = en.boundingClientRect.top < 0;
      jump.innerHTML = `${icon(above ? 'up' : 'down', 18)}Série atual`;
      jump.hidden = false;
    }, { threshold: 0.6 });
    jumpObserver.observe(nextRow);
  };
  jump.onclick = () => { if(nextRow && nextRow.isConnected) nextRow.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' }); };
  const markNext = () => {
    // quedas / mini-séries só entram na vez enquanto ainda são da última série feita
    const all = [...root.querySelectorAll('.set')];
    let lastMain = -1;
    all.forEach((r, i) => { if(r._set && setIsFilled(r._set)) lastMain = i; });
    const first = all.find((r, i) => (r._set && !setIsFilled(r._set)) || (r._ext && !extIsFilled(r._ext) && i > lastMain)) || null;
    if(first === nextRow && (!nextRow || nextRow.isConnected)) return;
    if(nextRow){ nextRow.classList.remove('is-next'); const ob = nextRow.closest('.ex'); if(ob) ob.classList.remove('has-next'); }
    nextRow = first;
    if(nextRow){ nextRow.classList.add('is-next'); const nb = nextRow.closest('.ex'); if(nb) nb.classList.add('has-next'); }
    watchNext();
  };
  const updateProgress = () => {
    markNext();
    const total = day.exercises.length;
    const filled = logState.entries.filter(e => e.sets.some(setIsFilled)).length;
    prog.querySelector('i').style.width = total ? `${Math.round(filled / total * 100)}%` : '0%';
    prog.querySelector('span').textContent = total ? `${filled} de ${total} ${pluralize(total, 'exercício', 'exercícios')}` : 'Sem exercícios';
  };

  if(day.exercises.length === 0){
    root.appendChild(emptyState('Este treino ainda não tem exercícios', 'Adicione os exercícios em Ajustes para registrar as séries.', 'Abrir ajustes', () => setNav('config')));
  }

  const LETTERS = 'ABCDEFGH';
  const exInfo = (ex) => {
    const entry = logState.entries.find(e => e.exerciseId === ex.id);
    const prevInfo = lastEntryForExercise(ex.id);
    const series = exerciseSeries(ex.id);
    const isTime = ex.mode === 'time';
    return {
      entry, isTime, series,
      prevSets: prevInfo ? prevInfo.entry.sets : [],
      prBase: series.reduce((m, p) => isNaN(p.e1rm) ? m : Math.max(m, p.e1rm), 0),
      bestSecs: series.reduce((m, p) => p.isTime ? Math.max(m, p.topSecs || 0) : m, 0),
      bestLoad: series.reduce((m, p) => isNaN(p.topW) ? m : Math.max(m, p.topW), 0)
    };
  };
  const bestText = (info) => info.isTime
    ? (info.bestSecs ? `Melhor: ${fmtSecs(info.bestSecs)}` : (info.series.length ? '' : 'Primeira vez'))
    : (info.bestLoad ? `Melhor: ${fmtNum(info.bestLoad)} kg` : (info.series.length ? '' : 'Primeira vez'));

  // queda de carga (drop-set) ou mini-série (rest-pause), logo abaixo da série
  function buildSubRow(ex, tch, set, j, prevSet, o){
    const e = set.ext[j], isDrop = tch.kind === 'drop';
    const row = el('div', 'set sub');
    row._ext = e;
    const pe = prevSet && Array.isArray(prevSet.ext) ? prevSet.ext[j] : null;
    const peOk = !!pe && num(pe.reps) > 0;
    const lead = `<div class="idx sub-idx"><span class="idx-n">${isDrop ? icon('down', 16) : '+'}</span></div>`;
    const rm = `<button type="button" class="rm" aria-label="Remover ${isDrop ? 'queda' : 'mini-série'} ${j + 1}">${icon('close', 18)}</button>`;
    const repPh = peOk ? esc(pe.reps) : (o.hints ? 'reps' : '');
    if(isDrop){
      row.innerHTML = `${lead}<span class="sub-prev">${peOk ? `${esc(fmtW(pe.weight))}×${esc(pe.reps)}` : 'queda ' + (j + 1)}</span>
        <input type="number" inputmode="decimal" step="any" class="${e.auto ? 'is-auto' : ''}" placeholder="kg" value="${esc(e.weight)}" aria-label="Carga da queda ${j + 1}, em kg">
        <input type="number" inputmode="numeric" step="1" placeholder="${repPh}" value="${esc(e.reps)}" aria-label="Repetições da queda ${j + 1}">
        ${rm}`;
      const [wi, ri] = row.querySelectorAll('input');
      clearOnFocus(wi); clearOnFocus(ri);
      row._wIn = wi;
      wi.oninput = () => { e.weight = wi.value; delete e.auto; wi.classList.remove('is-auto'); saveDraft(); };
      ri.oninput = () => { e.reps = ri.value; saveDraft(); updateProgress(); };
    } else {
      row.innerHTML = `${lead}<button type="button" class="prev pause" aria-label="Iniciar pausa de ${esc(fmtSecs(tch.p))}">${icon('timer', 16)}${esc(fmtSecs(tch.p))}</button>
        <span class="sub-prev">mesmo kg</span>
        <input type="number" inputmode="numeric" step="1" placeholder="${repPh}" value="${esc(e.reps)}" aria-label="Repetições da mini-série ${j + 1}">
        ${rm}`;
      const ri = row.querySelector('input');
      clearOnFocus(ri);
      ri.oninput = () => { e.reps = ri.value; saveDraft(); updateProgress(); };
      row.querySelector('.pause').onclick = () => startRestTimer(tch.p);
    }
    row.querySelector('.rm').onclick = () => {
      set.ext.splice(j, 1);
      if(o.rerender) o.rerender();
      saveDraft(); updateProgress();
    };
    return row;
  }

  // uma linha de série (carga × repetições, ou tempo com cronômetro)
  function buildSetRow(ex, info, idx, o){
    o = o || {};
    const set = info.entry.sets[idx];
    const prevSets = info.prevSets;
    const prevSet = prevSets[idx] || prevSets[prevSets.length - 1] || null;
    const row = el('div', 'set' + (info.isTime ? ' is-time' : ''));
    row._set = set;
    const idxCell = `<div class="idx"><span class="idx-n">${esc(String(o.letter || (idx + 1)))}</span><span class="idx-star">${icon('star', 20)}</span></div>`;
    const rmCell = o.showRm === false ? '<span></span>' : `<button type="button" class="rm" aria-label="${esc(o.rmLabel || 'Remover série ' + (idx + 1))}">${icon('close', 18)}</button>`;
    const isPR = () => {
      if(set.auto) return false;
      if(info.isTime) return info.bestSecs > 0 && num(set.secs) > info.bestSecs;
      const w = num(set.weight), r = num(set.reps);
      if(!(w > 0) || !info.prBase) return false;
      return epley(w, r) > info.prBase + 0.01;
    };
    const refresh = () => {
      const pr = isPR();
      if(pr && !row.classList.contains('is-pr') && navigator.vibrate) navigator.vibrate(18);
      row.classList.toggle('is-pr', pr);
      if(row._tip) row._tip();
      updateProgress();
    };
    const confirmSet = () => { if(set.auto){ delete set.auto; const w = row.querySelector('input.is-auto'); if(w) w.classList.remove('is-auto'); } };

    if(info.isTime){
      const prevOk = !!prevSet && num(prevSet.secs) > 0;
      row.innerHTML = `${idxCell}
        <button type="button" class="prev"${prevOk ? '' : ' disabled'} aria-label="Usar o tempo da última vez">${prevOk ? esc(fmtSecs(prevSet.secs)) : '–'}</button>
        <div class="tcell"><input type="number" inputmode="numeric" step="1" min="0" placeholder="${prevOk ? esc(String(prevSet.secs)) : (o.hints ? 'seg' : '')}" value="${esc(set.secs == null ? '' : set.secs)}" aria-label="Tempo em segundos, série ${idx + 1}"><button type="button" class="t-go"></button></div>
        ${rmCell}`;
      const tIn = row.querySelector('.tcell input'), go = row.querySelector('.t-go');
      clearOnFocus(tIn);
      row._alerted = !!(set.t0 && ex.target > 0 && (Date.now() - set.t0) / 1000 >= ex.target);
      row._tick = () => {
        if(!set.t0) return;
        const sec = Math.floor((Date.now() - set.t0) / 1000);
        tIn.value = String(sec);
        if(ex.target > 0 && sec >= ex.target){
          row.classList.add('hit');
          if(!row._alerted){
            row._alerted = true;
            try{ if(navigator.vibrate) navigator.vibrate([250, 120, 250]); }catch(e){}
            try{ playBeep(); }catch(e){}
          }
        }
      };
      const paintRun = () => {
        const run = !!set.t0;
        row.classList.toggle('running', run);
        tIn.readOnly = run;
        go.classList.toggle('on', run);
        go.innerHTML = icon(run ? 'stop' : 'play', 20);
        go.setAttribute('aria-label', run ? 'Parar o cronômetro' : 'Iniciar o cronômetro');
        if(run) row._tick();
      };
      go.onclick = () => {
        if(set.t0){
          stopRunning(set); tIn.value = set.secs; confirmSet();
          saveDraft(); paintRun(); refresh();
          if(navigator.vibrate) navigator.vibrate(30);
        } else {
          set.t0 = Date.now(); set.secs = ''; delete set.auto;
          row._alerted = false; row.classList.remove('hit');
          saveDraft(); paintRun(); ensureTicker();
        }
      };
      tIn.oninput = () => { set.secs = tIn.value; confirmSet(); saveDraft(); refresh(); };
      row.querySelector('.prev').onclick = () => {
        if(!prevOk) return;
        set.secs = String(prevSet.secs); tIn.value = set.secs; confirmSet();
        saveDraft(); refresh();
      };
      paintRun();
      if(set.t0){ if(ex.target > 0 && row._alerted) row.classList.add('hit'); ensureTicker(); }
    } else {
      row.innerHTML = `${idxCell}
        <button type="button" class="prev"${prevSet ? '' : ' disabled'} aria-label="Usar os valores da última vez">${prevSet ? `${fmtW(prevSet.weight)}×${prevSet.reps !== '' && prevSet.reps != null ? esc(prevSet.reps) : '–'}` : '–'}</button>
        <input type="number" inputmode="decimal" step="any" class="${set.auto ? 'is-auto' : ''}" placeholder="${prevSet ? esc(fmtW(prevSet.weight) === '–' ? '' : prevSet.weight) : (o.hints ? 'kg' : '')}" value="${esc(set.weight)}" aria-label="Carga em kg, série ${idx + 1}">
        <input type="number" inputmode="numeric" step="1" placeholder="${prevSet && prevSet.reps !== '' && prevSet.reps != null ? esc(prevSet.reps) : (o.hints ? 'reps' : '')}" value="${esc(set.reps)}" aria-label="Repetições, série ${idx + 1}">
        ${rmCell}<div class="range-tip" hidden></div>`;
      // faixa de repetições: avisa na hora se a série saiu da faixa
      const rng = rangeOf(ex), tipEl = row.querySelector('.range-tip');
      row._tip = () => {
        const a = rng ? rangeAdjust(set.weight, set.reps, rng) : null;
        tipEl.hidden = !a;
        row.classList.toggle('r-low', !!a && a.dir === 'down');
        row.classList.toggle('r-high', !!a && a.dir === 'up');
        if(a) tipEl.textContent = a.dir === 'up' ? `Acima de ${rng.max} reps: aumente a carga (sugestão ${fmtNum(a.w)} kg)` : `Abaixo de ${rng.min} reps: reduza a carga (sugestão ${fmtNum(a.w)} kg)`;
      };
      row._tip();
      const [wIn, rIn] = row.querySelectorAll('input');
      clearOnFocus(wIn); clearOnFocus(rIn);
      // drop-set / rest-pause: linhas extras logo abaixo da série
      const tch = techOf(ex);
      const hasExt = !!tch && (tch.kind === 'drop' || tch.kind === 'rp');
      if(hasExt && !Array.isArray(set.ext)){
        set.ext = Array.from({ length: tch.n || 2 }, () => tch.kind === 'drop' ? { weight: '', reps: '', auto: true } : { reps: '' });
      }
      row._subs = hasExt ? set.ext.map((x, j) => buildSubRow(ex, tch, set, j, prevSet, o)) : [];
      // a carga sugerida de cada queda acompanha a carga da série (até você digitar a sua)
      const syncDrops = () => {
        if(!hasExt || tch.kind !== 'drop') return;
        const base = num(set.weight);
        if(!(base > 0)) return;
        row._subs.forEach((sr, j) => {
          const x = set.ext[j];
          if(x && x.auto){ x.weight = String(Math.round(base * Math.pow(1 - (tch.p || 20) / 100, j + 1) * 2) / 2); if(sr._wIn) sr._wIn.value = x.weight; }
        });
      };
      syncDrops();
      wIn.oninput = () => { set.weight = wIn.value; confirmSet(); syncDrops(); saveDraft(); refresh(); };
      rIn.oninput = () => { set.reps = rIn.value; confirmSet(); saveDraft(); refresh(); };
      row.querySelector('.prev').onclick = () => {
        if(!prevSet) return;
        set.weight = prevSet.weight; set.reps = prevSet.reps; confirmSet();
        wIn.value = set.weight; rIn.value = set.reps;
        syncDrops(); saveDraft(); refresh();
      };
    }
    const rm = row.querySelector('.rm');
    if(rm) rm.onclick = () => { if(o.onRemove) o.onRemove(); };
    if(isPR()) row.classList.add('is-pr');
    return row;
  }

  const headHTML = (isTime) => `<div class="sets-head${isTime ? ' is-time' : ''}">${isTime ? '<span>Série</span><span>Anterior</span><span>Tempo (s)</span><span></span>' : '<span>Série</span><span>Anterior</span><span>kg</span><span>Reps</span><span></span>'}</div>`;

  // exercício sozinho
  const buildSingle = (ex) => {
    const info = exInfo(ex), entry = info.entry;
    const block = el('section', 'ex');
    const ld = lastDoneText(ex.id);
    const extra = [ld ? ld.text : '', info.isTime && ex.target > 0 ? `Meta: ${fmtSecs(ex.target)} por série` : '', techNote(ex), rangeNote(ex)].filter(Boolean);
    block.innerHTML = `<div class="ex-head"><h3 class="ex-name">${esc(ex.name)}</h3>
      <span class="ex-best">${esc(bestText(info))}</span></div>
      ${extra.length ? `<div class="ex-last">${esc(extra.join(' · '))}</div>` : ''}
      ${headHTML(info.isTime)}`;

    const setsWrap = el('div', 'sets');
    block.appendChild(setsWrap);
    function renderSets(animateLast){
      setsWrap.innerHTML = '';
      entry.sets.forEach((set, idx) => {
        const row = buildSetRow(ex, info, idx, { rerender: () => renderSets(), onRemove: () => {
          entry.sets.splice(idx, 1);
          if(entry.sets.length === 0) entry.sets.push(newSet(ex.id, 0, []));
          renderSets();
          saveDraft(); updateProgress();
        } });
        setsWrap.appendChild(row);
        (row._subs || []).forEach(sr => setsWrap.appendChild(sr));
        if(animateLast && idx === entry.sets.length - 1) enterAnim(row, 0);
      });
    }
    renderSets();

    const addBtn = el('button', 'btn quiet grow', `${icon('plus', 18)}Adicionar série`);
    addBtn.type = 'button';
    addBtn.onclick = () => {
      entry.sets.push(newSet(ex.id, entry.sets.length, entry.sets));
      renderSets(true);
      saveDraft(); updateProgress();
      startRestTimer(restFor(ex));
    };
    const restBtn = el('button', 'btn quiet', '');
    restBtn.type = 'button';
    const paintRest = () => { restBtn.innerHTML = `${icon('timer', 18)}${esc(fmtElapsed(restFor(ex)))}`; restBtn.setAttribute('aria-label', `Iniciar descanso de ${fmtElapsed(restFor(ex))}`); };
    paintRest();
    restBtn.onclick = () => startRestTimer(restFor(ex));
    const restEdit = el('button', 'btn quiet icon-only', icon('settings', 18));
    restEdit.type = 'button';
    restEdit.setAttribute('aria-label', `Mudar o descanso de ${ex.name}`);
    restEdit.onclick = () => openRestSheet(ex, paintRest);

    const actions = el('div', 'ex-actions');
    actions.appendChild(addBtn);
    actions.appendChild(restBtn);
    actions.appendChild(restEdit);
    block.appendChild(actions);
    return block;
  };

  // bi-set / tri-set / série gigante: uma série de cada exercício, em ordem, e o descanso só depois da rodada
  const buildGroup = (b) => {
    const infos = b.exs.map(exInfo);
    const lastEx = b.exs[b.exs.length - 1];
    const block = el('section', 'ex grp');
    block.innerHTML = `<div class="grp-head"><span class="grp-tag">${esc(groupLabel(b.exs.length))}</span>
      <span class="grp-names">${b.exs.map(e => esc(e.name)).join(' + ')}</span></div>
      <p class="grp-hint">Uma série de cada exercício, em ordem, sem descansar entre eles. O descanso vem depois da rodada.</p>`;
    const sameMode = infos.every(i => i.isTime === infos[0].isTime);
    if(sameMode) block.insertAdjacentHTML('beforeend', headHTML(infos[0].isTime));

    const rounds = el('div', 'rounds');
    block.appendChild(rounds);
    function renderRounds(animateLast){
      rounds.innerHTML = '';
      const len = Math.max(...infos.map(i => i.entry.sets.length));
      infos.forEach((inf, i) => { while(inf.entry.sets.length < len) inf.entry.sets.push(newSet(b.exs[i].id, inf.entry.sets.length, inf.entry.sets)); });
      for(let r = 0; r < len; r++){
        const rd = el('div', 'rnd');
        rd.appendChild(el('div', 'rnd-h', `Rodada ${r + 1}`));
        b.exs.forEach((ex, i) => {
          const bt = r === 0 ? bestText(infos[i]) : '';
          rd.appendChild(el('div', 'set-lbl', `<span class="set-lbl-n">${LETTERS[i] || i + 1}</span><span class="set-lbl-t">${esc(ex.name)}</span>${bt ? `<span class="set-lbl-b">${esc(bt)}</span>` : ''}`));
          const srow = buildSetRow(ex, infos[i], r, {
            letter: LETTERS[i] || String(i + 1), showRm: i === 0, rmLabel: `Remover rodada ${r + 1}`, hints: true, rerender: () => renderRounds(),
            onRemove: () => {
              infos.forEach((inf, k) => { inf.entry.sets.splice(r, 1); if(inf.entry.sets.length === 0) inf.entry.sets.push(newSet(b.exs[k].id, 0, [])); });
              renderRounds();
              saveDraft(); updateProgress();
            }
          });
          rd.appendChild(srow);
          (srow._subs || []).forEach(sr => rd.appendChild(sr));
        });
        rounds.appendChild(rd);
        if(animateLast && r === len - 1) enterAnim(rd, 0);
      }
    }
    renderRounds();

    const addBtn = el('button', 'btn quiet grow', `${icon('plus', 18)}Nova rodada`);
    addBtn.type = 'button';
    addBtn.onclick = () => {
      infos.forEach((inf, i) => inf.entry.sets.push(newSet(b.exs[i].id, inf.entry.sets.length, inf.entry.sets)));
      renderRounds(true);
      saveDraft(); updateProgress();
      startRestTimer(restFor(lastEx));
    };
    const restBtn = el('button', 'btn quiet', '');
    restBtn.type = 'button';
    const paintRest = () => { restBtn.innerHTML = `${icon('timer', 18)}${esc(fmtElapsed(restFor(lastEx)))}`; restBtn.setAttribute('aria-label', `Iniciar descanso de ${fmtElapsed(restFor(lastEx))}`); };
    paintRest();
    restBtn.onclick = () => startRestTimer(restFor(lastEx));
    const restEdit = el('button', 'btn quiet icon-only', icon('settings', 18));
    restEdit.type = 'button';
    restEdit.setAttribute('aria-label', 'Mudar o descanso da rodada');
    restEdit.onclick = () => openRestSheet(lastEx, paintRest, `Descanso da rodada (${groupLabel(b.exs.length)})`);
    const actions = el('div', 'ex-actions');
    actions.appendChild(addBtn); actions.appendChild(restBtn); actions.appendChild(restEdit);
    block.appendChild(actions);
    return block;
  };

  dayBlocks(day).forEach(b => root.appendChild(b.group ? buildGroup(b) : buildSingle(b.exs[0])));

  nextRow = null; markNext();
  // ao reabrir um treino em andamento, leva até a série em que você parou
  if(nextRow && logState.entries.some(e => e.sets.some(setIsFilled))){
    const target = nextRow;
    setTimeout(() => { if(target.isConnected && currentNav === 'log' && target.scrollIntoView) target.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' }); }, 450);
  }

  const saveBtn = el('button', 'btn primary block save', 'Salvar treino');
  saveBtn.onclick = saveLog;
  root.appendChild(saveBtn);

  const discardBtn = el('button', 'btn quiet-danger block', 'Descartar rascunho');
  discardBtn.onclick = () => {
    if(confirm('Descartar tudo que foi preenchido nesta sessão?')){
      clearDraft();
      logState = null;
      setNav('home');
    }
  };
  root.appendChild(discardBtn);
}

function saveLog(){
  if(!logState) return;
  const cleanEntries = getCleanEntries();
  if(cleanEntries.length === 0){ toast('Preencha ao menos uma série'); return; }
  const records = countNewRecords(cleanEntries); // antes de gravar, pra comparar com o histórico
  const session = { id: uid(), dayId: logState.dayId, date: new Date().toISOString(), entries: cleanEntries, plannedIds: plannedIdsFor(logState.dayId) };
  const grp = groupsOfDay(logState.dayId); if(grp.length) session.groups = grp;
  if(logState.startedAt) session.durationSeconds = Math.round((Date.now() - logState.startedAt) / 1000);
  data.sessions.push(session);
  save();
  clearDraft();
  const sp = sessionPlan(session);
  const partial = sp && sp.done < sp.planned ? ` (${sp.done} de ${sp.planned} exercícios)` : '';
  toast((records ? `Treino salvo, com ${records} ${pluralize(records, 'recorde novo', 'recordes novos')}` : 'Treino salvo') + partial);
  logState = null;
  setNav('home');
}

// ---------- PESO CORPORAL: registrar / editar ----------
function rerenderCurrent(){
  const f = { home: renderHome, calendar: renderCalendar, progress: renderProgress, history: renderHistory, config: renderConfig }[currentNav];
  if(f) f();
}
function openWeightSheet(entry){
  const last = lastBodyWeight();
  const today = isoDateOnly(new Date());
  const dateVal = entry ? isoDateOnly(new Date(entry.date)) : today;
  const kgVal = entry ? String(entry.kg) : (last ? String(last.kg) : '');
  showModal(`
    <h3>${entry ? 'Editar peso' : 'Registrar peso'}</h3>
    <div class="lbl">Peso (kg)</div>
    <input class="field" type="number" id="bwKg" inputmode="decimal" step="0.1" placeholder="Ex.: 78,4" value="${esc(kgVal)}" aria-label="Peso em quilos">
    <div class="lbl">Em que dia?</div>
    <input class="field" type="date" id="bwDate" value="${dateVal}" max="${today}">
    <div class="form-err" id="bwErr" role="alert"></div>
    <button class="btn primary block" id="bwSave">Salvar</button>
    ${entry ? '<button class="btn ghost danger block" id="bwDel">Excluir registro</button>' : ''}
    <button class="btn ghost block" id="bwCancel">Cancelar</button>
  `, (m) => {
    const err = m.querySelector('#bwErr');
    const kgIn = m.querySelector('#bwKg');
    setTimeout(() => { try{ kgIn.focus(); kgIn.select(); }catch(e){} }, 250);
    m.querySelector('#bwCancel').onclick = closeModal;
    if(entry) m.querySelector('#bwDel').onclick = () => {
      data.bodyWeights = data.bodyWeights.filter(b => b.id !== entry.id);
      save(); closeModal(); rerenderCurrent(); toast('Registro excluído');
    };
    m.querySelector('#bwSave').onclick = () => {
      const kg = num(kgIn.value);
      const dv = m.querySelector('#bwDate').value;
      if(!(kg >= 20 && kg <= 400)){ err.textContent = 'Informe um peso entre 20 e 400 kg.'; return; }
      if(!dv){ err.textContent = 'Informe o dia.'; return; }
      if(dv > today){ err.textContent = 'O dia não pode ser no futuro.'; return; }
      const [y, mo, d] = dv.split('-').map(Number);
      const when = dv === today ? new Date() : new Date(y, mo - 1, d, 12, 0, 0);
      const kgR = Math.round(kg * 10) / 10;
      // um registro por dia: salvar de novo no mesmo dia substitui
      const clash = data.bodyWeights.find(b => isoDateOnly(new Date(b.date)) === dv && (!entry || b.id !== entry.id));
      if(clash) data.bodyWeights = data.bodyWeights.filter(b => b.id !== clash.id);
      if(entry){
        const e = data.bodyWeights.find(b => b.id === entry.id);
        if(e){ e.kg = kgR; e.date = when.toISOString(); }
      } else {
        data.bodyWeights.push({ id: uid(), date: when.toISOString(), kg: kgR });
      }
      save(); closeModal(); rerenderCurrent();
      toast(clash ? 'Peso atualizado para este dia' : 'Peso registrado');
    };
  });
}

// ---------- HISTÓRICO ----------
// linhas de exercícios de uma sessão salva (histórico e detalhe do dia)
function sessionExLines(sess, day){
  return sess.entries.map(entry => {
    const ex = day ? day.exercises.find(e => e.id === entry.exerciseId) : null;
    const gn = sessionGroupOf(sess, entry.exerciseId);
    return `<div class="ex-line"><span class="ex-line-name">${esc(ex ? ex.name : '(exercício removido)')}${gn ? `<span class="grp-chip">${esc(groupLabel(gn))}</span>` : ''}</span>
      <span class="pills">${entry.sets.map(s => `<span class="pill">${esc(setPillText(s))}</span>`).join('')}</span></div>`;
  }).join('');
}
function renderHistory(){
  const root = $('#screen-history');
  root.innerHTML = '';
  const sessions = [...data.sessions].sort((a, b) => new Date(b.date) - new Date(a.date));
  if(sessions.length === 0){
    root.appendChild(emptyState('Sem histórico ainda', 'Os treinos que você salvar aparecem aqui, do mais recente ao mais antigo.'));
    return;
  }

  let currentKey = null, list = null;
  const nowYear = new Date().getFullYear();
  const ords = sessionOrdinals();
  sessions.forEach(sess => {
    const d = new Date(sess.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if(key !== currentKey){
      currentKey = key;
      root.appendChild(el('h2', 'group-title', `${MONTH_NAMES[d.getMonth()]}${d.getFullYear() !== nowYear ? ' ' + d.getFullYear() : ''}`));
      list = el('div', 'rows');
      root.appendChild(list);
    }

    const day = dayById(sess.dayId);
    const nm = splitName(day ? day.name : '(treino removido)');
    const sets = sess.entries.reduce((n, e) => n + e.sets.length, 0);
    const item = el('div', 'sess');
    item.style.setProperty('--p', day ? plateColor(day) : 'var(--faint)');

    const sp = sessionPlan(sess);
    const metaParts = [sp && sp.done < sp.planned ? `${sp.done} de ${sp.planned} exercícios` : `${sess.entries.length} ${pluralize(sess.entries.length, 'exercício', 'exercícios')}`, `${sets} ${pluralize(sets, 'série', 'séries')}`];
    if(sess.durationSeconds) metaParts.push(fmtDurationText(sess.durationSeconds));
    if(ords[sess.id]) metaParts.push(`${ords[sess.id]}ª vez`);

    const head = el('button', 'sess-head');
    head.type = 'button';
    head.setAttribute('aria-expanded', 'false');
    head.innerHTML = `${day ? plateSVG(day, 44) : '<span class="plate ghost"></span>'}
      <span class="row-main"><span class="row-t">${esc(nm.main)}</span><span class="row-s meta">${metaParts.map(p => `<span>${esc(p)}</span>`).join('')}</span></span>
      <span class="sess-date"><span>${esc(fmtDayLong(sess.date))}</span>${icon('chevron', 18, 'chev')}</span>`;

    const exLines = sessionExLines(sess, day);

    const body = el('div', 'sess-body');
    const missedTxt = sp && sp.missed.length ? `<div class="ex-missed">Ficaram de fora: ${sp.missed.map(id => esc(exerciseNameById(id))).join(', ')}</div>` : '';
    body.innerHTML = `<div class="sess-inner">${exLines}${missedTxt}<button type="button" class="btn quiet-danger del">${icon('trash', 18)}Excluir sessão</button></div>`;

    head.onclick = () => {
      const open = item.classList.toggle('open');
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    body.querySelector('.del').onclick = () => {
      const removed = sess;
      data.sessions = data.sessions.filter(s => s.id !== sess.id);
      save(); renderHistory();
      toast('Sessão excluída', { action: { label: 'Desfazer', fn: () => { data.sessions.push(removed); save(); if(currentNav === 'history') renderHistory(); } } });
    };

    item.appendChild(head);
    item.appendChild(body);
    list.appendChild(item);
  });
}

// ---------- CALENDÁRIO ----------
function renderCalendar(dir){
  const root = $('#screen-calendar');
  root.innerHTML = '';

  const header = el('div', 'cal-header');
  const prevBtn = el('button', 'round', icon('back', 20));
  const nextBtn = el('button', 'round flip', icon('back', 20));
  prevBtn.type = 'button'; nextBtn.type = 'button';
  prevBtn.setAttribute('aria-label', 'Mês anterior'); nextBtn.setAttribute('aria-label', 'Próximo mês');
  const label = el('h2', 'cal-month', `${MONTH_NAMES[calState.month]} <span>${calState.year}</span>`);
  prevBtn.onclick = () => { calState.month--; if(calState.month < 0){ calState.month = 11; calState.year--; } renderCalendar(-1); };
  nextBtn.onclick = () => { calState.month++; if(calState.month > 11){ calState.month = 0; calState.year++; } renderCalendar(1); };
  header.appendChild(prevBtn); header.appendChild(label); header.appendChild(nextBtn);
  root.appendChild(header);

  const hasSchedule = hasAnySchedule();
  const wrap = el('div', 'cal-wrap');
  const grid = el('div', 'cal-grid');
  WEEKDAY_SHORT.forEach(w => grid.appendChild(el('div', 'cal-wd', w)));

  const startOffset = new Date(calState.year, calState.month, 1).getDay();
  const daysInMonth = new Date(calState.year, calState.month + 1, 0).getDate();
  const today = new Date(); today.setHours(0,0,0,0);

  for(let i = 0; i < startOffset; i++) grid.appendChild(el('div', 'cal-cell empty'));

  for(let d = 1; d <= daysInMonth; d++){
    const dateObj = new Date(calState.year, calState.month, d);
    dateObj.setHours(0,0,0,0);
    const scheduledDayId = getScheduledDayId(dateObj);
    const scheduledDay = scheduledDayId ? dayById(scheduledDayId) : null;
    const sessions = sessionsOnDate(dateObj);
    const isToday = dateObj.getTime() === today.getTime();
    const isFuture = dateObj.getTime() > today.getTime();

    const cell = el('button', 'cal-cell');
    cell.type = 'button';
    let state = 'Sem treino';
    if(isToday) cell.classList.add('today');
    if(sessions.length > 0){
      const sd = dayById(sessions[0].dayId);
      cell.classList.add('done');
      cell.style.setProperty('--p', sd ? plateColor(sd) : 'var(--dim)');
      state = 'Treino feito';
    } else if(scheduledDay && (isFuture || isToday)){
      cell.classList.add('planned');
      cell.style.setProperty('--p', plateColor(scheduledDay));
      state = 'Treino planejado';
    } else if(scheduledDay){
      cell.classList.add('missed');
      state = 'Faltou';
    } else if(hasSchedule){
      cell.classList.add('rest');
      state = 'Descanso';
    }
    cell.innerHTML = `<span>${d}</span>${cell.classList.contains('planned') ? '<i class="dot"></i>' : ''}`;
    cell.setAttribute('aria-label', `${d} de ${MONTH_NAMES[calState.month]}, ${state}`);
    cell.onclick = () => openDayDetail(dateObj, scheduledDay, sessions, isFuture, isToday);
    grid.appendChild(cell);
  }
  wrap.appendChild(grid);
  root.appendChild(wrap);
  if(dir) enterAnim(wrap, dir);

  // legenda: a cor identifica o treino
  const legend = el('div', 'cal-legend');
  activeDays().forEach(day => {
    const s = el('span', null, `<i style="--p:${plateColor(day)}"></i>${esc(splitName(day.name).main)}`);
    legend.appendChild(s);
  });
  if(hasSchedule){
    legend.appendChild(el('span', null, '<i class="ring"></i>Faltou'));
    legend.appendChild(el('span', null, '<i class="dotmark"></i>Planejado'));
  }
  if(activeDays().length) root.appendChild(legend);

  if(!hasSchedule){
    root.appendChild(el('p', 'hint', 'Defina sua agenda em Ajustes para o calendário marcar também os dias em que você faltou e liberar o botão de iniciar o treino do dia.'));
  }
}

function openDayDetail(dateObj, scheduledDay, sessions, isFuture, isToday){
  const dateLabel = dateObj.toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long' });
  let body = '';
  if(sessions.length > 0){
    body = sessions.map(sess => {
      const day = dayById(sess.dayId);
      const nm = splitName(day ? day.name : '(treino removido)');
      const lines = sessionExLines(sess, day);
      const sp = sessionPlan(sess);
      const sub = [sess.durationSeconds ? fmtDurationText(sess.durationSeconds) : 'Treino feito', sp ? `${sp.done} de ${sp.planned} exercícios` : ''].filter(Boolean).join(' · ');
      const missedTxt = sp && sp.missed.length ? `<div class="ex-missed">Ficaram de fora: ${sp.missed.map(id => esc(exerciseNameById(id))).join(', ')}</div>` : '';
      return `<div class="day-detail">
        <div class="day-detail-head">${day ? plateSVG(day, 40) : ''}<div><div class="row-t">${esc(nm.main)}</div>
        <div class="row-s">${esc(sub)}</div></div></div>${lines}${missedTxt}</div>`;
    }).join('');
  } else if((isFuture || isToday) && scheduledDay){
    body = `<p class="sheet-text">Planejado: <b>${esc(scheduledDay.name)}</b></p>`;
  } else if(isFuture){
    body = '<p class="sheet-text">Dia de descanso. Nenhum treino planejado.</p>';
  } else if(scheduledDay){
    body = `<p class="sheet-text"><b class="late-text">Faltou.</b> Estava planejado: ${esc(scheduledDay.name)}.</p>`;
  } else {
    body = '<p class="sheet-text">Nenhum treino planejado ou feito neste dia.</p>';
  }

  let footer = '';
  if(isToday && scheduledDay && sessions.length === 0){
    footer = `<button class="btn primary block" id="playBtn">${icon('play', 18)}Iniciar ${esc(splitName(scheduledDay.name).main)}</button>`;
  } else if(isToday && sessions.length === 0){
    footer = '<button class="btn ghost block" id="playBtnFree">Escolher um treino para hoje</button>';
  }

  showModal(`<h3>${esc(dateLabel)}</h3>${body}${footer}`, (m) => {
    const pb = m.querySelector('#playBtn');
    if(pb) pb.onclick = () => { closeModal(); startLog(scheduledDay.id); };
    const pbf = m.querySelector('#playBtnFree');
    if(pbf) pbf.onclick = () => { closeModal(); setNav('home'); };
  });
}

// ---------- AJUSTES ----------
function cfgSection(title, desc){
  const s = el('section', 'cfg-section');
  s.appendChild(el('h2', 'section-title', esc(title)));
  if(desc) s.appendChild(el('p', 'section-desc', esc(desc)));
  return s;
}
function dayOptions(selected, emptyLabel){
  return `<option value="">${esc(emptyLabel)}</option>` + activeDays().map(d => `<option value="${esc(d.id)}"${d.id === selected ? ' selected' : ''}>${esc(d.name)}</option>`).join('');
}

// Renomear exercício: pergunta se o histórico deve ser zerado.
function exerciseHistoryCount(exId){
  return data.sessions.reduce((n, s) => n + (s.entries.some(e => e.exerciseId === exId) ? 1 : 0), 0);
}
function askRenameHistory(day, ex, oldName){
  const n = exerciseHistoryCount(ex.id);
  if(n === 0){ save(); renderConfig(); return; } // sem histórico: só renomeia
  showModal(`
    <h3>Você renomeou o exercício</h3>
    <p class="sheet-text"><b>${esc(oldName)}</b> → <b>${esc(ex.name)}</b></p>
    <p class="sheet-text">Existem registros anteriores em ${n} ${pluralize(n, 'treino', 'treinos')}. Se for só uma correção de nome, mantenha o histórico. Se for outro exercício, zere o histórico para as cargas e os gráficos começarem do zero.</p>
    <button class="btn primary block" id="rnKeep">Manter histórico</button>
    <button class="btn ghost danger block" id="rnReset">Zerar histórico</button>
    <button class="btn ghost block" id="rnUndo">Voltar ao nome anterior</button>
  `, (m) => {
    m.querySelector('#rnKeep').onclick = () => { save(); closeModal(); renderConfig(); toast('Nome alterado, histórico mantido'); };
    m.querySelector('#rnUndo').onclick = () => { ex.name = oldName; save(); closeModal(); renderConfig(); };
    m.querySelector('#rnReset').onclick = () => {
      const backup = JSON.stringify(data.sessions);
      data.sessions.forEach(s => { s.entries = s.entries.filter(e => e.exerciseId !== ex.id); });
      if(logState){ const le = logState.entries.find(e => e.exerciseId === ex.id); if(le){ le.sets = [newSet(ex.id, 0, [])]; saveDraft(); } }
      save(); closeModal(); renderConfig();
      toast('Histórico zerado', { duration: 9000, action: { label: 'Desfazer', fn: () => { data.sessions = JSON.parse(backup); save(); renderConfig(); toast('Histórico restaurado'); } } });
    };
  }, { lock: true });
}

function renderConfig(){
  const root = $('#screen-config');
  root.innerHTML = '';

  // --- Modelos (pastas) → treinos (subpastas) → exercícios ---
  const buildDay = (day, container) => {
    const g = el('div', 'cfg-day');
    g.style.setProperty('--p', plateColor(day));

    const head = el('div', 'cfg-day-head');
    const plateBtn = el('button', 'plate-btn', plateSVG(day, 46));
    plateBtn.type = 'button';
    plateBtn.setAttribute('aria-label', 'Trocar a cor deste treino');
    plateBtn.onclick = () => { day.plate = (day.plate + 1) % PLATES.length; save(); renderConfig(); };
    head.appendChild(plateBtn);

    const nameInput = el('input', 'cfg-name');
    nameInput.value = day.name;
    nameInput.setAttribute('aria-label', 'Nome do treino');
    nameInput.oninput = () => { day.name = nameInput.value; save(); };
    head.appendChild(nameInput);

    const delDayBtn = el('button', 'icon-btn danger', icon('trash', 20));
    delDayBtn.type = 'button';
    delDayBtn.setAttribute('aria-label', 'Excluir treino');
    delDayBtn.onclick = () => {
      if(confirm(`Excluir "${day.name}" e todo o histórico associado a ele?`)){
        removeDayFromSchedules(day);
        data.days = data.days.filter(d => d.id !== day.id);
        data.sessions = data.sessions.filter(s => s.dayId !== day.id);
        if(logState && logState.dayId === day.id){ logState = null; clearDraft(); }
        save(); renderConfig();
      }
    };
    head.appendChild(delDayBtn);
    g.appendChild(head);

    const gsize = {};
    dayBlocks(day).forEach(b => b.exs.forEach(e => { gsize[e.id] = b.exs.length; }));
    day.exercises.forEach((ex, exIdx) => {
      const wrapEx = el('div', 'cfg-ex-wrap');
      const row = el('div', 'cfg-ex');
      const input = el('input');
      input.type = 'text';
      input.value = ex.name;
      input.setAttribute('aria-label', 'Nome do exercício');
      let committed = ex.name; // nome salvo; serve para detectar renomeação
      input.oninput = () => { ex.name = input.value; };
      input.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); input.blur(); } });
      input.onblur = () => {
        if(ex.name.trim() === '') ex.name = 'Exercício';
        ex.name = ex.name.trim();
        if(ex.name !== committed) askRenameHistory(day, ex, committed);
        else { save(); }
      };
      row.appendChild(input);
      const mv = (dir) => {
        const j = exIdx + dir;
        if(j < 0 || j >= day.exercises.length) return;
        // o desenho dos combinados fica nas posições: só os exercícios trocam de lugar
        const arr = day.exercises, lx = !!arr[exIdx].link, lj = !!arr[j].link;
        [arr[exIdx], arr[j]] = [arr[j], arr[exIdx]];
        if(lx) arr[exIdx].link = true; else delete arr[exIdx].link;
        if(lj) arr[j].link = true; else delete arr[j].link;
        save(); renderConfig();
        // anima o item que acabou de mudar de lugar
        const moved = document.querySelectorAll(`#screen-config [data-ex="${ex.id}"]`)[0];
        if(moved && moved.animate && !reducedMotion()) moved.animate([{ transform: `translateY(${-dir * 44}px)`, opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
      };
      const upB = el('button', 'icon-btn', icon('up', 18)); upB.type = 'button'; upB.disabled = exIdx === 0;
      upB.setAttribute('aria-label', 'Mover para cima'); upB.onclick = () => mv(-1);
      const dnB = el('button', 'icon-btn', icon('down', 18)); dnB.type = 'button'; dnB.disabled = exIdx === day.exercises.length - 1;
      dnB.setAttribute('aria-label', 'Mover para baixo'); dnB.onclick = () => mv(1);
      row.appendChild(upB); row.appendChild(dnB);
      wrapEx.dataset.ex = ex.id;
      const rm = el('button', 'icon-btn', icon('close', 18));
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Remover exercício');
      rm.onclick = () => {
        // se ele abria um combinado, o próximo vira o início (não pode colar no exercício de cima)
        const nx = day.exercises[exIdx + 1];
        if(nx && nx.link && !ex.link) nx.link = false;
        day.exercises = day.exercises.filter(e => e.id !== ex.id); save(); renderConfig();
      };
      row.appendChild(rm);
      wrapEx.appendChild(row);
      if(gsize[ex.id] > 1) wrapEx.classList.add('in-grp');
      const ld = lastDoneText(ex.id);
      const lastRow = el('div', 'cfg-ex-last');
      lastRow.appendChild(el('span', 'cfg-last-txt', ld ? esc(ld.text) : 'Ainda não registrado'));
      const chipsBox = el('div', 'cfg-chips');
      const tb = el('button', 'rest-chip' + (ex.mode === 'time' || techOf(ex) || rangeOf(ex) ? ' on' : ''), `${icon('pulse', 14)}${ex.mode === 'time' ? 'Tempo' + (ex.target > 0 ? ' · ' + esc(fmtSecs(ex.target)) : '') : (techOf(ex) ? esc(techLabel(ex)) : 'Carga e reps') + (rangeOf(ex) ? ` · ${rangeOf(ex).min}–${rangeOf(ex).max}` : '')}`);
      tb.type = 'button';
      tb.setAttribute('aria-label', `Tipo de ${ex.name}`);
      tb.onclick = () => openTypeSheet(ex, () => renderConfig());
      chipsBox.appendChild(tb);
      const rb = el('button', 'rest-chip', `${icon('timer', 14)}${ex.rest > 0 ? esc(fmtElapsed(ex.rest)) : 'padrão ' + esc(fmtElapsed(data.defaultRestSeconds || 90))}`);
      rb.type = 'button';
      rb.setAttribute('aria-label', `Descanso de ${ex.name}`);
      rb.onclick = () => openRestSheet(ex, () => renderConfig());
      chipsBox.appendChild(rb);
      lastRow.appendChild(chipsBox);
      wrapEx.appendChild(lastRow);
      g.appendChild(wrapEx);
      // liga este exercício ao próximo: feitos em sequência, sem descanso entre eles
      const nextEx = day.exercises[exIdx + 1];
      if(nextEx){
        const linked = !!nextEx.link, size = gsize[ex.id];
        const lk = el('button', 'link-btn' + (linked ? ' on' : ''), `${icon('link', 16)}${linked ? `${esc(groupLabel(size))}: feitos juntos. Toque para separar` : 'Juntar com o próximo (bi-set)'}`);
        lk.type = 'button';
        lk.setAttribute('aria-label', linked ? `Separar ${ex.name} de ${nextEx.name}` : `Juntar ${ex.name} com ${nextEx.name} em bi-set`);
        lk.onclick = () => { nextEx.link = !nextEx.link; save(); renderConfig(); };
        g.appendChild(lk);
      }
    });

    const addRow = el('div', 'cfg-add');
    addRow.innerHTML = `<input type="text" placeholder="Novo exercício" aria-label="Nome do novo exercício"><button type="button" class="icon-btn solid" aria-label="Adicionar exercício">${icon('plus', 20)}</button>`;
    const input = addRow.querySelector('input');
    const addFn = () => {
      const v = input.value.trim();
      if(!v) return;
      day.exercises.push({ id: uid(), name: v });
      save(); renderConfig();
    };
    addRow.querySelector('button').onclick = addFn;
    input.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); addFn(); }});
    g.appendChild(addRow);
    container.appendChild(g);
  };

  const buildPlanCard = (plan) => {
    const isActive = plan.id === data.activePlanId;
    const expanded = plan.open === undefined ? isActive : plan.open;
    const nd = planDays(plan.id).length, st = planStatus(plan);
    const card = el('div', 'plan-card' + (isActive ? ' active' : '') + (plan.status === 'finished' ? ' finished' : ''));
    const head = el('button', 'plan-head');
    head.type = 'button';
    head.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    head.innerHTML = `<span class="pick-ic">${icon('folder', 22)}</span>
      <span class="row-main"><span class="row-t">${esc(plan.name)}</span>
      <span class="row-s">${nd} ${pluralize(nd, 'treino', 'treinos')} · ${esc(st.text)}</span></span>
      ${isActive ? '<span class="badge">Em execução</span>' : plan.status === 'finished' ? '<span class="badge dim">Finalizado</span>' : ''}
      <span class="plan-chev${expanded ? ' open' : ''}">${icon('chevron', 18)}</span>`;
    head.onclick = () => { plan.open = !expanded; save(); renderConfig(); };
    card.appendChild(head);
    if(!expanded) return card;

    const body = el('div', 'plan-body');
    const nameIn = el('input', 'cfg-name plan-name');
    nameIn.value = plan.name; nameIn.setAttribute('aria-label', 'Nome do modelo');
    nameIn.oninput = () => { plan.name = nameIn.value; save(); };
    nameIn.onblur = () => { if(!plan.name.trim()){ plan.name = 'Modelo'; save(); renderConfig(); } };
    body.appendChild(nameIn);

    const dates = el('div', 'date-pair');
    dates.innerHTML = `<label><span>Início da validade</span><input class="field compact" type="date" value="${esc(plan.start || '')}" data-k="start"></label>
      <label><span>Fim da validade</span><input class="field compact" type="date" value="${esc(plan.end || '')}" data-k="end"></label>`;
    dates.querySelectorAll('input').forEach(inp => {
      inp.onchange = () => {
        const k = inp.dataset.k, prev = plan[k];
        plan[k] = inp.value || null;
        if(plan.start && plan.end && plan.end < plan.start){ plan[k] = prev; toast('A data final precisa ser depois da inicial'); }
        save(); renderConfig();
      };
    });
    body.appendChild(dates);

    const acts = el('div', 'plan-acts');
    const mkBtn = (label, cls, fn) => { const b = el('button', 'btn ' + cls, label); b.type = 'button'; b.onclick = fn; acts.appendChild(b); };
    if(plan.status !== 'finished' && !isActive) mkBtn('Usar este modelo', 'primary', () => { setActivePlan(plan.id); toast('Modelo em execução alterado'); renderConfig(); });
    if(plan.status !== 'finished') mkBtn('Finalizar', 'ghost', () => askFinishPlan(plan));
    else mkBtn('Ver relatório', 'primary', () => { ui.view = 'plans'; ui.planId = plan.id; saveUI(); setNav('progress'); });
    if(plan.status === 'finished') mkBtn('Reabrir', 'ghost', () => { plan.status = 'open'; plan.finishedAt = null; save(); renderConfig(); });
    mkBtn('Duplicar', 'ghost', () => { const c = duplicatePlan(plan); save(); toast('Cópia criada'); renderConfig(); });
    mkBtn('Excluir', 'quiet-danger', () => {
      const ids = new Set(planDays(plan.id).map(d => d.id));
      const n = data.sessions.filter(s => ids.has(s.dayId)).length;
      if(confirm(`Excluir o modelo "${plan.name}", seus treinos e ${n} ${pluralize(n, 'registro', 'registros')} de histórico?`)){ deletePlan(plan); renderConfig(); toast('Modelo excluído'); }
    });
    body.appendChild(acts);

    const dsub = el('h3', 'plan-sub', 'Treinos deste modelo');
    body.appendChild(dsub);
    if(nd) body.appendChild(el('p', 'section-desc', 'Toque na anilha para trocar a cor do treino.'));
    planDays(plan.id).forEach(day => buildDay(day, body));

    const addDayBtn = el('button', 'btn ghost block', `${icon('plus', 18)}Novo treino neste modelo`);
    addDayBtn.type = 'button';
    addDayBtn.onclick = () => {
      showModal(`
        <h3>Novo treino em ${esc(plan.name)}</h3>
        <input class="field" type="text" id="newDayName" placeholder="Ex: Treino A - Costas" aria-label="Nome do treino">
        <button class="btn primary block" id="confirmNewDay">Criar treino</button>
      `, (m) => {
        const inp = m.querySelector('#newDayName');
        setTimeout(() => inp.focus(), 60);
        const create = () => {
          const v = inp.value.trim();
          if(!v) return;
          plan.open = true;
          data.days.push({ id: uid(), name: v, exercises: [], plate: nextPlateIndex(plan.id), planId: plan.id });
          save(); closeModal(); renderConfig();
        };
        m.querySelector('#confirmNewDay').onclick = create;
        inp.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); create(); }});
      });
    };
    body.appendChild(addDayBtn);
    card.appendChild(body);
    return card;
  };

  const daysSec = cfgSection('Modelos de treino', 'Cada modelo é uma pasta (por exemplo ABC) com os treinos dentro, e cada treino com seus exercícios. O modelo em execução aparece na tela inicial e no calendário.');
  data.plans.forEach(p => daysSec.appendChild(buildPlanCard(p)));
  const newPlanBtn = el('button', 'btn ghost block', `${icon('plus', 18)}Novo modelo`);
  newPlanBtn.type = 'button';
  newPlanBtn.onclick = openNewPlanSheet;
  daysSec.appendChild(newPlanBtn);
  root.appendChild(daysSec);

  if(data.days.length > 0 || data.plans.length > 0){
    // --- Agenda ---
    if(activeDays().length){
    const agenda = cfgSection(`Agenda · ${activePlan().name}`, 'Opcional. Define o treino previsto de cada dia, para o calendário mostrar quando você faltou e liberar o botão de iniciar.');
    const body = el('div', 'agenda-body');
    const renderAgendaBody = () => {
      body.innerHTML = '';
      if(data.scheduleMode === 'weekday'){
        WEEKDAY_NAMES.forEach((wname, idx) => {
          const row = el('div', 'schedule-row');
          row.appendChild(el('label', null, esc(wname)));
          const sel = el('select', 'field compact');
          sel.setAttribute('aria-label', `Treino de ${wname}`);
          sel.innerHTML = dayOptions(data.schedule[idx], 'Descanso');
          sel.onchange = () => { data.schedule[idx] = sel.value || null; save(); };
          row.appendChild(sel);
          body.appendChild(row);
        });
      } else {
        body.appendChild(el('p', 'section-desc', 'Defina a ordem em que os treinos se repetem. O próximo treino é sempre calculado a partir do que você fez por último.'));
        data.sequence.forEach((slotId, idx) => {
          const slotDay = slotId ? dayById(slotId) : null;
          const row = el('div', 'seq-row');
          row.style.setProperty('--p', slotDay ? plateColor(slotDay) : 'var(--faint)');
          row.innerHTML = `<span class="seq-n">${idx + 1}</span><span class="seq-name">${esc(slotDay ? slotDay.name : 'Descanso')}</span>`;
          const mk = (ic, label, disabled, fn) => {
            const b = el('button', 'icon-btn', icon(ic, 18));
            b.type = 'button'; b.setAttribute('aria-label', label); b.disabled = disabled; b.onclick = fn;
            return b;
          };
          row.appendChild(mk('up', 'Subir', idx === 0, () => { [data.sequence[idx-1], data.sequence[idx]] = [data.sequence[idx], data.sequence[idx-1]]; save(); renderAgendaBody(); }));
          row.appendChild(mk('down', 'Descer', idx === data.sequence.length - 1, () => { [data.sequence[idx+1], data.sequence[idx]] = [data.sequence[idx], data.sequence[idx+1]]; save(); renderAgendaBody(); }));
          row.appendChild(mk('close', 'Remover', false, () => { data.sequence.splice(idx, 1); save(); renderAgendaBody(); }));
          body.appendChild(row);
        });
        const addRow = el('div', 'cfg-add');
        const sel = el('select', 'field compact');
        sel.setAttribute('aria-label', 'Próximo treino da sequência');
        sel.innerHTML = dayOptions('', 'Descanso');
        const addBtn = el('button', 'icon-btn solid', icon('plus', 20));
        addBtn.type = 'button'; addBtn.setAttribute('aria-label', 'Adicionar à sequência');
        addBtn.onclick = () => { data.sequence.push(sel.value || null); save(); renderAgendaBody(); };
        addRow.appendChild(sel); addRow.appendChild(addBtn);
        body.appendChild(addRow);
      }
    };
    agenda.appendChild(segmented([['weekday', 'Dias fixos'], ['sequential', 'Sequência rotativa']], data.scheduleMode, v => {
      data.scheduleMode = v; save(); renderAgendaBody();
    }, 'Tipo de agenda'));
    agenda.appendChild(body);
    renderAgendaBody();
    root.appendChild(agenda);
    }

    // --- Descanso ---
    const rest = cfgSection('Cronômetro de descanso', 'Tempo padrão entre as séries, usado nos exercícios sem descanso próprio (ajuste cada exercício abaixo, no botão do relógio). Funciona melhor com o app aberto; a tela pode ficar bloqueada.');
    const stepper = el('div', 'stepper');
    const dec = el('button', 'icon-btn solid', icon('minus', 20));
    const inc = el('button', 'icon-btn solid', icon('plus', 20));
    dec.type = 'button'; inc.type = 'button';
    dec.setAttribute('aria-label', 'Diminuir 5 segundos'); inc.setAttribute('aria-label', 'Aumentar 5 segundos');
    const restInput = el('input');
    restInput.type = 'number'; restInput.min = '10'; restInput.step = '5'; restInput.inputMode = 'numeric';
    restInput.value = data.defaultRestSeconds;
    restInput.setAttribute('aria-label', 'Segundos de descanso');
    const setRest = v => { data.defaultRestSeconds = Math.max(10, v); restInput.value = data.defaultRestSeconds; save(); };
    restInput.oninput = () => { const v = parseInt(restInput.value, 10); if(v > 0){ data.defaultRestSeconds = v; save(); } };
    restInput.onblur = () => setRest(parseInt(restInput.value, 10) || 90);
    dec.onclick = () => setRest((data.defaultRestSeconds || 90) - 5);
    inc.onclick = () => setRest((data.defaultRestSeconds || 90) + 5);
    stepper.appendChild(dec); stepper.appendChild(restInput); stepper.appendChild(el('span', 'unit', 'segundos')); stepper.appendChild(inc);
    rest.appendChild(stepper);
    const granted = 'Notification' in window && Notification.permission === 'granted';
    rest.appendChild(el('p', 'notif-note' + (granted ? ' ok' : ''), granted ? 'Notificações permitidas.' : 'As notificações serão pedidas na primeira vez que você usar o timer.'));
    root.appendChild(rest);

    // --- Tela bloqueada ---
    const lock = cfgSection('Tela bloqueada', 'Mostra o cronômetro do treino e do descanso no controle de mídia da tela de bloqueio. Usa um áudio inaudível durante o treino, o que gasta um pouco mais de bateria.');
    lock.appendChild(segmented([[true, 'Ligado'], [false, 'Desligado']], data.lockScreenTimer !== false, v => { data.lockScreenTimer = v; save(); syncKeepAlive(); }, 'Cronômetro na tela de bloqueio'));
    const stat = el('p', 'notif-note', '');
    const testBtn = el('button', 'btn ghost block', 'Testar agora');
    testBtn.type = 'button';
    testBtn.onclick = () => {
      startKeepAlive(); // dentro do toque, o navegador libera o áudio
      setTimeout(() => {
        updateLockScreen(true);
        stat.textContent = keepAliveStatus() === 'tocando'
          ? 'Áudio ativo. Bloqueie a tela: o controle de mídia com o cronômetro deve aparecer em alguns segundos.'
          : 'Áudio: ' + keepAliveStatus() + '. Toque em "Testar agora" de novo.';
        // fora de um treino, para o teste depois de 40 s
        setTimeout(() => { if(!keepAliveWanted()) stopKeepAlive(); }, 40000);
      }, 700);
      keepUntil = Date.now() + 40000;
    };
    stat.textContent = 'Toque em "Testar agora" e bloqueie a tela para conferir.';
    lock.appendChild(testBtn); lock.appendChild(stat);
    root.appendChild(lock);

    // --- Peso corporal ---
    const bw = cfgSection('Peso corporal', 'Com que frequência o app lembra você de se pesar. O lembrete aparece na tela inicial.');
    bw.appendChild(segmented([[0, 'Desligado'], [1, 'Todo dia'], [7, 'Semanal'], [14, 'Quinzenal']], data.weighInEveryDays, v => { data.weighInEveryDays = v; save(); }, 'Frequência do lembrete de peso'));
    root.appendChild(bw);

    // --- Dados ---
    const dados = cfgSection('Dados', 'Tudo fica salvo só neste aparelho. Faça um backup de vez em quando.');
    const exportBtn = el('button', 'btn ghost block', 'Exportar backup (copiar dados)');
    exportBtn.type = 'button';
    exportBtn.onclick = () => {
      const str = JSON.stringify(data);
      navigator.clipboard?.writeText(str).then(() => toast('Backup copiado')).catch(() => {
        prompt('Copie manualmente:', str);
      });
    };
    dados.appendChild(exportBtn);
    const wipeBtn = el('button', 'btn quiet-danger block', 'Apagar todos os dados');
    wipeBtn.type = 'button';
    wipeBtn.onclick = () => {
      if(confirm('Isso vai apagar todos os treinos e o histórico permanentemente. Continuar?')){
        data = defaultData();
        logState = null; clearDraft();
        save(); renderConfig();
        toast('Dados apagados');
      }
    };
    dados.appendChild(wipeBtn);
    root.appendChild(dados);
  }
  root.appendChild(el('p', 'version', `Versão ${esc(APP_VERSION)}`));
}

// ---------- MODELOS DE TREINO (PASTAS) ----------
// Modelo (pasta, ex.: ABC) → treinos (subpastas, ex.: Costas) → exercícios.

function planStatus(p){
  if(p.status === 'finished'){
    return { text: `Finalizado em ${fmtYMD(ymd(new Date(p.finishedAt || Date.now())))}`, tone: 'done', pct: 1 };
  }
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const s = parseYMD(p.start), e = parseYMD(p.end), DAY = 86400000;
  if(s && e){
    const total = Math.round((e - s) / DAY) + 1;
    if(today < s){ const n = Math.round((s - today) / DAY); return { text: `Começa em ${n} ${pluralize(n, 'dia', 'dias')}`, tone: 'soon', pct: 0 }; }
    if(today > e){ const n = Math.round((today - e) / DAY); return { text: `Venceu há ${n} ${pluralize(n, 'dia', 'dias')}`, tone: 'expired', pct: 1, expired: true }; }
    const cur = Math.round((today - s) / DAY) + 1, rem = total - cur;
    return { text: `Dia ${cur} de ${total} · ${rem === 0 ? 'último dia' : `faltam ${rem} ${pluralize(rem, 'dia', 'dias')}`}`, tone: 'ok', pct: cur / total };
  }
  if(e){
    if(today > e){ const n = Math.round((today - e) / DAY); return { text: `Venceu há ${n} ${pluralize(n, 'dia', 'dias')}`, tone: 'expired', pct: 1, expired: true }; }
    return { text: `Válido até ${fmtYMD(p.end)}`, tone: 'ok', pct: null };
  }
  if(s) return { text: today < s ? `Começa em ${fmtYMD(p.start)}` : `Desde ${fmtYMD(p.start)}`, tone: 'ok', pct: null };
  return { text: 'Sem período definido', tone: 'none', pct: null };
}
function planPeriodText(p){
  const s = p.start ? fmtYMD(p.start) : '', e = p.end ? fmtYMD(p.end) : '';
  return s && e ? `${s} → ${e}` : s ? `desde ${s}` : e ? `até ${e}` : '';
}

// ---------- criar / duplicar / excluir / finalizar ----------
function createPlan(name, start, end, template){
  const p = { id: uid(), name, start: start || null, end: end || null, status: 'open', finishedAt: null,
    schedule: [null,null,null,null,null,null,null], sequence: [], scheduleMode: 'weekday', open: true };
  data.plans.push(p);
  const letters = (template || '').split('');
  letters.forEach((L, i) => data.days.push({ id: uid(), name: `Treino ${L}`, exercises: [], plate: i % PLATES.length, planId: p.id }));
  return p;
}
function duplicatePlan(src){
  syncActivePlan();
  const p = { id: uid(), name: `${src.name} (cópia)`, start: null, end: null, status: 'open', finishedAt: null,
    schedule: [null,null,null,null,null,null,null], sequence: [], scheduleMode: src.scheduleMode, open: true };
  const map = {};
  planDays(src.id).forEach(d => {
    const nd = { id: uid(), name: d.name, plate: d.plate, planId: p.id, exercises: d.exercises.map(e => { const c = { id: uid(), name: e.name }; if(e.rest > 0) c.rest = e.rest; if(e.mode) c.mode = e.mode; if(e.target > 0) c.target = e.target; if(e.tech) c.tech = { ...e.tech }; if(e.range) c.range = { ...e.range }; if(e.link) c.link = true; return c; }) };
    map[d.id] = nd.id; data.days.push(nd);
  });
  p.schedule = src.schedule.map(id => id ? (map[id] || null) : null);
  p.sequence = src.sequence.map(id => id ? (map[id] || null) : null);
  data.plans.push(p);
  return p;
}
function deletePlan(plan){
  const ids = new Set(planDays(plan.id).map(d => d.id));
  data.days = data.days.filter(d => !ids.has(d.id));
  data.sessions = data.sessions.filter(s => !ids.has(s.dayId));
  if(logState && ids.has(logState.dayId)){ logState = null; clearDraft(); }
  const wasActive = plan.id === data.activePlanId;
  data.plans = data.plans.filter(p => p.id !== plan.id);
  if(wasActive){
    const next = data.plans.find(p => p.status !== 'finished');
    data.activePlanId = null;
    setActivePlan(next ? next.id : null);
  } else save();
}
function removeDayFromSchedules(day){
  syncActivePlan();
  const pl = data.plans.find(p => p.id === day.planId);
  if(!pl) return;
  pl.schedule = pl.schedule.map(id => id === day.id ? null : id);
  pl.sequence = pl.sequence.filter(id => id !== day.id);
  if(pl.id === data.activePlanId){ data.schedule = pl.schedule; data.sequence = pl.sequence; }
}

function askFinishPlan(plan, after){
  const n = planDays(plan.id).reduce((t, d) => t + data.sessions.filter(s => s.dayId === d.id).length, 0);
  showModal(`
    <h3>Finalizar o modelo?</h3>
    <p class="sheet-text"><b>${esc(plan.name)}</b> será encerrado e o relatório de progresso do período (${n} ${pluralize(n, 'treino', 'treinos')} registrados) fica disponível na aba Evolução.</p>
    <p class="sheet-text">Seu histórico não muda. Você pode reabrir o modelo depois.</p>
    <button class="btn primary block" id="pfGo">Finalizar e ver o relatório</button>
    <button class="btn ghost block" id="pfNo">Agora não</button>
  `, (m) => {
    m.querySelector('#pfNo').onclick = closeModal;
    m.querySelector('#pfGo').onclick = () => {
      plan.status = 'finished'; plan.finishedAt = new Date().toISOString();
      if(plan.id === data.activePlanId){
        const next = data.plans.find(p => p.id !== plan.id && p.status !== 'finished');
        setActivePlan(next ? next.id : null);
      } else save();
      closeModal();
      ui.view = 'plans'; ui.planId = plan.id; saveUI();
      setNav('progress');
      toast('Modelo finalizado');
      if(after) after();
    };
  });
}

// seletor do modelo em execução (tela inicial)
function openPlanPicker(){
  syncActivePlan();
  const open = data.plans.filter(p => p.status !== 'finished'), done = data.plans.filter(p => p.status === 'finished');
  const row = (p) => {
    const st = planStatus(p), nd = planDays(p.id).length, on = p.id === data.activePlanId;
    return `<button type="button" class="pick-row${on ? ' on' : ''}" data-id="${esc(p.id)}">
      <span class="pick-ic">${icon('folder', 22)}</span>
      <span class="row-main"><span class="row-t">${esc(p.name)}</span><span class="row-s">${nd} ${pluralize(nd, 'treino', 'treinos')} · ${esc(st.text)}</span></span>
      ${on ? `<span class="pick-ok">${icon('check', 18)}</span>` : ''}</button>`;
  };
  showModal(`
    <h3>Modelo em execução</h3>
    <p class="sheet-text">A tela inicial, o calendário e a agenda seguem o modelo escolhido.</p>
    <div class="pick-list">${open.map(row).join('') || '<p class="hint">Nenhum modelo em aberto.</p>'}</div>
    ${done.length ? `<div class="lbl">Finalizados</div><div class="pick-list">${done.map(p => `<button type="button" class="pick-row" data-rep="${esc(p.id)}"><span class="pick-ic">${icon('trend', 22)}</span><span class="row-main"><span class="row-t">${esc(p.name)}</span><span class="row-s">Ver relatório do período</span></span></button>`).join('')}</div>` : ''}
    <button class="btn ghost block" id="pkManage">Gerenciar modelos</button>
  `, (m) => {
    m.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
      setActivePlan(b.dataset.id); closeModal(); renderHome(); toast('Modelo em execução alterado');
    });
    m.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => { closeModal(); ui.view = 'plans'; ui.planId = b.dataset.rep; saveUI(); setNav('progress'); });
    m.querySelector('#pkManage').onclick = () => { closeModal(); setNav('config'); };
  });
}

function openNewPlanSheet(){
  const today = ymd(new Date());
  showModal(`
    <h3>Novo modelo de treino</h3>
    <div class="lbl">Nome</div>
    <input class="field" type="text" id="npName" placeholder="Ex.: Hipertrofia ABC" aria-label="Nome do modelo">
    <div class="lbl">Treinos iniciais</div>
    <select class="field" id="npTpl" aria-label="Treinos iniciais">
      <option value="ABC">A, B e C</option><option value="AB">A e B</option><option value="ABCD">A, B, C e D</option>
      <option value="ABCDE">A a E</option><option value="">Vazio (eu crio)</option>
    </select>
    <div class="lbl">Validade (opcional)</div>
    <div class="date-pair"><label><span>Início</span><input class="field" type="date" id="npStart" value="${today}"></label>
    <label><span>Fim</span><input class="field" type="date" id="npEnd"></label></div>
    <label class="cv-wake"><input type="checkbox" id="npAct" checked> Usar este modelo agora</label>
    <div class="form-err" id="npErr" role="alert"></div>
    <button class="btn primary block" id="npGo">Criar modelo</button>
  `, (m) => {
    const name = m.querySelector('#npName');
    setTimeout(() => name.focus(), 80);
    m.querySelector('#npGo').onclick = () => {
      const v = name.value.trim(), s = m.querySelector('#npStart').value, e = m.querySelector('#npEnd').value;
      if(!v){ m.querySelector('#npErr').textContent = 'Dê um nome ao modelo.'; return; }
      if(s && e && e < s){ m.querySelector('#npErr').textContent = 'A data final precisa ser depois da inicial.'; return; }
      const p = createPlan(v, s, e, m.querySelector('#npTpl').value);
      if(m.querySelector('#npAct').checked || !activePlan()) setActivePlan(p.id); else save();
      closeModal(); renderConfig(); toast('Modelo criado');
    };
  });
}

// ---------- relatório de um modelo finalizado ----------
function plannedPerWeekOf(p){
  if(p.scheduleMode === 'sequential'){
    const len = p.sequence.length;
    return len ? 7 * p.sequence.filter(Boolean).length / len : 0;
  }
  return p.schedule.filter(Boolean).length;
}
function planReport(p){
  const DAY = 86400000;
  const days = planDays(p.id), ids = new Set(days.map(d => d.id));
  const all = data.sessions.filter(s => ids.has(s.dayId)).sort((a, b) => new Date(a.date) - new Date(b.date));
  const sod = (v) => { const d = new Date(v); d.setHours(0, 0, 0, 0); return d; };
  let s = parseYMD(p.start) || (all.length ? sod(all[0].date) : sod(Date.now()));
  let e = parseYMD(p.end);
  const fin = p.finishedAt ? sod(p.finishedAt) : null;
  if(fin && (!e || fin < e)) e = fin;
  if(!e) e = sod(Date.now());
  if(e < s) e = s;
  const lo = s.getTime(), hi = e.getTime() + DAY - 1;
  const sess = all.filter(x => { const t = new Date(x.date).getTime(); return t >= lo && t <= hi; });
  const nDays = Math.round((e - s) / DAY) + 1;
  const ppw = plannedPerWeekOf(p);
  const planned = ppw > 0 ? Math.max(1, Math.round(ppw * nDays / 7)) : 0;
  const volume = sess.reduce((t, x) => t + sessionVolume(x), 0);
  const time = sess.reduce((t, x) => t + (x.durationSeconds || 0), 0);
  const exs = [];
  let prs = 0;
  days.forEach(d => d.exercises.forEach(ex => {
    const inRange = exerciseSeries(ex.id).filter(pt => pt.ms >= lo && pt.ms <= hi);
    if(!inRange.length) return;
    prs += inRange.filter(pt => pt.pr).length;
    const series = inRange.filter(pt => !pt.isTime), tseries = inRange.filter(pt => pt.isTime);
    if(tseries.length){
      const f = tseries[0].topSecs, b = tseries.reduce((m, pt) => Math.max(m, pt.topSecs), 0);
      exs.push({ ex, day: d, n: tseries.length, isTime: true, first: f, best: b, last: tseries[tseries.length - 1].topSecs,
        delta: f > 0 ? (b - f) / f * 100 : NaN, e1a: NaN, e1b: NaN });
    }
    if(!series.length) return;
    const first = series[0], best = series.reduce((m, pt) => pt.topW > m.topW ? pt : m, series[0]);
    const e1a = series.find(pt => !isNaN(pt.e1rm)), e1b = series.reduce((m, pt) => !isNaN(pt.e1rm) && (!m || pt.e1rm > m.e1rm) ? pt : m, null);
    exs.push({ ex, day: d, n: series.length, first: first.topW, best: best.topW, last: series[series.length - 1].topW,
      delta: first.topW > 0 ? (best.topW - first.topW) / first.topW * 100 : NaN, e1a: e1a ? e1a.e1rm : NaN, e1b: e1b ? e1b.e1rm : NaN });
  }));
  exs.sort((a, b) => (isNaN(b.delta) ? -1e9 : b.delta) - (isNaN(a.delta) ? -1e9 : a.delta));
  // volume por semana
  const weeks = [];
  for(let t = weekStart(lo); t <= hi; ){
    weeks.push({ ms: t, vol: 0, n: 0 });
    const d = new Date(t); d.setDate(d.getDate() + 7); t = d.getTime();
  }
  sess.forEach(x => { const w = weeks.find(b => b.ms === weekStart(new Date(x.date).getTime())); if(w){ w.vol += sessionVolume(x); w.n++; } });
  const exAdh = adherenceOf(sess);
  return { exAdh, days, sess, s, e, nDays, planned, adherence: planned ? Math.min(100, Math.round(sess.length / planned * 100)) : null, volume, time, exs, prs, weeks };
}

function renderPlansView(root){
  const done = data.plans.filter(p => p.status === 'finished').sort((a, b) => new Date(b.finishedAt) - new Date(a.finishedAt));
  if(done.length === 0){
    const ap = activePlan();
    root.appendChild(emptyState('O relatório aparece ao finalizar um modelo',
      ap ? `Quando você concluir o ciclo de "${ap.name}", finalize o modelo em Ajustes. O app mostra então a evolução das cargas, a adesão e o volume dentro do período dele.` : 'Crie um modelo de treino em Ajustes. Ao concluir o ciclo, finalize o modelo para ver o relatório do período.',
      'Abrir ajustes', () => setNav('config')));
    return;
  }
  if(!done.some(p => p.id === ui.planId)) ui.planId = done[0].id;
  const chips = el('div', 'chips');
  chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Modelo finalizado');
  done.forEach(p => {
    const b = el('button', 'chip', esc(p.name));
    b.type = 'button'; b.dataset.id = p.id;
    b.setAttribute('aria-pressed', p.id === ui.planId ? 'true' : 'false');
    b.onclick = () => { ui.planId = p.id; saveUI(); chips.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.id === p.id ? 'true' : 'false')); drawReport(true); };
    chips.appendChild(b);
  });
  root.appendChild(chips);
  const host = el('div', 'plan-report');
  root.appendChild(host);

  function drawReport(anim){
    const p = done.find(x => x.id === ui.planId);
    const r = planReport(p);
    host.innerHTML = '';
    const head = el('section', 'sec');
    head.innerHTML = `<h2 class="section-title">${esc(p.name)}</h2>
      <p class="section-desc">${esc(fmtYMD(ymd(r.s)))} → ${esc(fmtYMD(ymd(r.e)))} · ${r.nDays} ${pluralize(r.nDays, 'dia', 'dias')}</p>`;
    host.appendChild(head);
    const cells = [
      { v: String(r.sess.length), l: pluralize(r.sess.length, 'treino realizado', 'treinos realizados'), d: r.planned ? `<em>de ${r.planned} previstos</em>` : '' },
      { v: r.adherence === null ? '–' : r.adherence + '%', l: 'adesão ao plano', d: r.adherence === null ? '<em>sem agenda</em>' : '' },
      { v: fmtVolume(r.volume).replace(' kg', ''), l: 'kg de volume total', d: '' },
      { v: r.prs ? String(r.prs) : '0', l: pluralize(r.prs, 'recorde batido', 'recordes batidos'), d: r.time ? `<em>${esc(fmtDurationText(r.time))} treinando</em>` : '' }
    ];
    const k = el('section', 'summary');
    k.innerHTML = `<div class="kpis">${cells.map(c => `<div class="kpi"><span class="kpi-v">${esc(c.v)}</span><span class="kpi-l">${esc(c.l)}${c.d}</span></div>`).join('')}</div>`;
    host.appendChild(k);
    if(r.exAdh) host.appendChild(el('p', 'foot adh-foot', `Exercícios feitos: <b>${r.exAdh.pct}%</b> dos previstos (${r.exAdh.done} de ${r.exAdh.planned}, em ${r.exAdh.sessions} ${pluralize(r.exAdh.sessions, 'treino', 'treinos')} com esse registro).`));

    if(r.exs.length){
      const sec = el('section', 'sec');
      sec.appendChild(el('h2', 'section-title', 'Evolução por exercício'));
      sec.appendChild(el('p', 'section-desc', 'Primeira carga do período (ou o primeiro tempo, nos exercícios por tempo) e a melhor alcançada em cada exercício.'));
      const list = el('div', 'rows');
      r.exs.forEach(x => {
        const row = el('div', 'row plan-ex');
        const dTxt = isNaN(x.delta) ? '–' : `${x.delta > 0.05 ? '+' : x.delta < -0.05 ? '−' : ''}${Math.abs(Math.round(x.delta))}%`;
        const tone = x.delta > 0.05 ? 'up' : x.delta < -0.05 ? 'down' : 'flat';
        row.innerHTML = `<span class="row-main"><span class="row-t">${esc(x.ex.name)}</span>
          <span class="row-s">${x.isTime ? `${esc(fmtSecs(x.first))} → ${esc(fmtSecs(x.best))}` : `${esc(fmtNum(x.first))} → ${esc(fmtNum(x.best))} kg`} · ${x.n} ${pluralize(x.n, 'treino', 'treinos')}${!isNaN(x.e1a) && !isNaN(x.e1b) && x.n > 1 ? ` · 1RM est. ${esc(fmtNum(x.e1a))} → ${esc(fmtNum(x.e1b))}` : ''}</span></span>
          <span class="delta ${tone}">${esc(dTxt)}</span>`;
        list.appendChild(row);
      });
      sec.appendChild(list);
      host.appendChild(sec);
    }

    if(r.weeks.length >= 2 && r.volume > 0){
      const sec = el('section', 'sec');
      sec.appendChild(el('h2', 'section-title', 'Volume por semana'));
      const ch = el('div', 'chart');
      sec.appendChild(ch);
      host.appendChild(sec);
      renderChart(ch, r.weeks.map(w => ({ ms: w.ms, date: new Date(w.ms).toISOString(), y: w.vol, sub: `${w.n} ${pluralize(w.n, 'treino', 'treinos')}` })),
        { unit: 'kg', animate: anim, aria: `Volume semanal do modelo ${p.name}: de ${fmtVolume(r.weeks[0].vol)} para ${fmtVolume(r.weeks[r.weeks.length - 1].vol)}.` });
      progressRedraw = (a) => renderChart(ch, r.weeks.map(w => ({ ms: w.ms, date: new Date(w.ms).toISOString(), y: w.vol, sub: `${w.n} ${pluralize(w.n, 'treino', 'treinos')}` })), { unit: 'kg', animate: false });
    }
    if(r.sess.length === 0) host.appendChild(el('p', 'hint', 'Nenhum treino deste modelo foi registrado dentro do período.'));
    const act = el('div', 'plan-actions');
    const reopen = el('button', 'btn ghost block', 'Reabrir este modelo');
    reopen.type = 'button';
    reopen.onclick = () => { p.status = 'open'; p.finishedAt = null; save(); toast('Modelo reaberto'); renderProgress(); };
    act.appendChild(reopen);
    host.appendChild(act);
    if(anim) enterAnim(host, 0);
  }
  drawReport(true);
}

// ---------- MÉTRICAS DE EVOLUÇÃO ----------
const DAY_MS = 86400000;

function num(v){
  if(v === '' || v == null) return NaN;
  const n = parseFloat(String(v).replace(',', '.'));
  return isNaN(n) ? NaN : n;
}
// 1RM estimado (fórmula de Epley). Só vale para séries de 1 a 12 repetições.
function epley(w, r){
  if(!(w > 0) || !(r >= 1) || r > 12) return NaN;
  return r === 1 ? w : w * (1 + r / 30);
}
function setVolume(s){
  const w = num(s.weight), r = num(s.reps);
  let v = (w > 0 && r > 0) ? w * r : 0;
  (s.ext || []).forEach(x => { const xw = s.tech === 'rp' ? w : num(x.weight), xr = num(x.reps); if(xw > 0 && xr > 0) v += xw * xr; });
  return v;
}
function sessionVolume(sess){
  return sess.entries.reduce((t, e) => t + e.sets.reduce((a, s) => a + setVolume(s), 0), 0);
}
function allExercises(){
  const out = [];
  data.days.forEach(day => day.exercises.forEach(ex => out.push({ ex, day })));
  return out;
}

// Um ponto por sessão em que o exercício foi feito com carga (ou por tempo, nos exercícios de isometria).
function exerciseSeries(exId){
  const pts = [];
  data.sessions.forEach(sess => {
    const entry = sess.entries.find(e => e.exerciseId === exId);
    if(!entry) return;
    // exercício por tempo: melhor série e tempo total da sessão
    if(entry.sets.some(hasSecs)){
      let topSecs = 0, totalSecs = 0;
      entry.sets.forEach(s => { if(hasSecs(s)){ const t = num(s.secs); totalSecs += t; if(t > topSecs) topSecs = t; } });
      pts.push({ ms: new Date(sess.date).getTime(), date: sess.date, sid: sess.id, isTime: true, topSecs, totalSecs, topW: NaN, topReps: NaN, e1rm: NaN, vol: 0, sets: entry.sets.length, bestSet: null, pr: false });
      return;
    }
    let topW = NaN, topReps = NaN, e1rm = NaN, vol = 0, bestSet = null;
    entry.sets.forEach(s => {
      const w = num(s.weight), r = num(s.reps);
      if(!(w > 0)) return;
      if(isNaN(topW) || w > topW){ topW = w; topReps = r > 0 ? r : NaN; }
      else if(w === topW && r > (isNaN(topReps) ? 0 : topReps)) topReps = r;
      const e = epley(w, r);
      if(!isNaN(e) && (isNaN(e1rm) || e > e1rm)){ e1rm = e; bestSet = { w, r }; }
      if(r > 0) vol += w * r;
      (s.ext || []).forEach(x => { const xw = s.tech === 'rp' ? w : num(x.weight), xr = num(x.reps); if(xw > 0 && xr > 0) vol += xw * xr; });
    });
    if(isNaN(topW)) return;
    pts.push({ ms: new Date(sess.date).getTime(), date: sess.date, sid: sess.id, topW, topReps, e1rm, vol, sets: entry.sets.length, bestSet, pr: false });
  });
  pts.sort((a, b) => a.ms - b.ms);
  // recorde = novo melhor 1RM estimado (ou melhor tempo); o primeiro registro é só o ponto de partida
  let best = 0, bestT = 0;
  pts.forEach(p => {
    if(p.isTime){
      if(bestT > 0 && p.topSecs > bestT) p.pr = true;
      if(p.topSecs > bestT) bestT = p.topSecs;
      return;
    }
    if(isNaN(p.e1rm)) return;
    if(best > 0 && p.e1rm > best + 0.01) p.pr = true;
    if(p.e1rm > best) best = p.e1rm;
  });
  return pts;
}

function prEvents(){
  const ev = [];
  allExercises().forEach(({ ex, day }) => {
    exerciseSeries(ex.id).forEach(p => { if(p.pr) ev.push({ exId: ex.id, name: ex.name, day, ...p }); });
  });
  return ev.sort((a, b) => b.ms - a.ms);
}

// quantos exercícios do treino que está sendo salvo batem o melhor 1RM anterior
function countNewRecords(entries){
  let n = 0;
  entries.forEach(entry => {
    const series = exerciseSeries(entry.exerciseId);
    const base = series.reduce((m, p) => isNaN(p.e1rm) ? m : Math.max(m, p.e1rm), 0);
    const cur = entry.sets.reduce((m, s) => { const e = epley(num(s.weight), num(s.reps)); return isNaN(e) ? m : Math.max(m, e); }, 0);
    if(base > 0 && cur > base + 0.01){ n++; return; }
    const baseT = series.reduce((m, p) => p.isTime ? Math.max(m, p.topSecs) : m, 0);
    const curT = entry.sets.reduce((m, s) => hasSecs(s) ? Math.max(m, num(s.secs)) : m, 0);
    if(baseT > 0 && curT > baseT) n++;
  });
  return n;
}

// Próxima meta. Com faixa de repetições: passou do máximo, sobe a carga e volta ao mínimo; ficou abaixo do mínimo, reduz;
// dentro da faixa, mais uma repetição. Sem faixa, dupla progressão: com 10+ repetições sobe a carga; abaixo disso, mais uma repetição.
function nextTarget(series, rng){
  const last = series[series.length - 1];
  if(!last || !(last.topW > 0) || !(last.topReps > 0)) return null;
  const basis = `${fmtNum(last.topW)} kg × ${last.topReps}`;
  if(rng){
    if(last.topReps > rng.max) return { kind: 'load', rng, text: `${fmtNum(last.topW + rng.step)} kg × ${rng.min}`, basis, last };
    if(last.topReps < rng.min) return { kind: 'down', rng, text: `${fmtNum(Math.max(rng.step, last.topW - rng.step))} kg`, basis, last };
    return { kind: 'rep', rng, text: `${fmtNum(last.topW)} kg × ${last.topReps + 1}`, basis, last };
  }
  if(last.topReps >= 10) return { kind: 'load', text: `${fmtNum(last.topW + 2.5)} kg`, basis, last };
  return { kind: 'rep', text: `${fmtNum(last.topW)} kg × ${last.topReps + 1}`, basis, last };
}

// ---------- JANELAS DE TEMPO ----------
function periodStart(days){
  if(!days) return 0;
  const d = new Date(); d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - (days - 1));
  return d.getTime();
}
function weekStart(ms){
  const d = new Date(ms); d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay()); // semana começa no domingo, como o calendário
  return d.getTime();
}
function weeklyBuckets(n){
  const cur = weekStart(Date.now());
  const out = [];
  for(let i = n - 1; i >= 0; i--){
    const d = new Date(cur); d.setDate(d.getDate() - i * 7);
    out.push({ start: d.getTime(), count: 0, volume: 0 });
  }
  data.sessions.forEach(s => {
    const ws = weekStart(new Date(s.date).getTime());
    const b = out.find(x => x.start === ws);
    if(b){ b.count++; b.volume += sessionVolume(s); }
  });
  return out;
}
function plannedPerWeek(){
  if(data.scheduleMode === 'sequential'){
    const len = data.sequence.length;
    if(!len) return 0;
    return Math.round(7 * data.sequence.filter(Boolean).length / len);
  }
  return data.schedule.filter(Boolean).length;
}
function daysAgoText(ms){
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const d = new Date(ms); d.setHours(0, 0, 0, 0);
  const n = Math.round((t - d) / DAY_MS);
  return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`;
}
function pct(cur, prev){ return prev > 0 ? Math.round((cur - prev) / prev * 100) : null; }
function signed(n){ return n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0'; }

// ---------- DESTAQUES (sugestões a partir dos dados) ----------
function buildInsights(){
  const out = [];
  const now = Date.now();
  const exs = allExercises();

  // recordes recentes
  const seen = new Set();
  prEvents().filter(p => now - p.ms <= 14 * DAY_MS).forEach(p => {
    if(seen.has(p.exId)) return;
    seen.add(p.exId);
    out.push({ kind: 'pr', rank: 1, exId: p.exId, title: `Recorde em ${p.name}`,
      text: p.isTime ? `${fmtSecs(p.topSecs)} na melhor série, ${daysAgoText(p.ms)}.` : `${fmtNum(p.bestSet.w)} kg × ${p.bestSet.r}. 1RM estimado de ${fmtNum(p.e1rm)} kg, ${daysAgoText(p.ms)}.` });
  });

  // estagnação: 3 treinos seguidos sem bater o melhor 1RM
  const maxE = arr => arr.reduce((m, p) => isNaN(p.e1rm) ? m : Math.max(m, p.e1rm), 0);
  exs.forEach(({ ex }) => {
    const s = exerciseSeries(ex.id);
    if(s.length < 4) return;
    if(now - s[s.length - 1].ms > 21 * DAY_MS) return;
    const priorBest = maxE(s.slice(0, -3)), recentBest = maxE(s.slice(-3));
    if(priorBest > 0 && recentBest <= priorBest + 0.01){
      const t = nextTarget(s, rangeOf(ex));
      out.push({ kind: 'stall', rank: 2, exId: ex.id, title: `${ex.name} parou de subir`,
        text: `Nenhum recorde nos últimos 3 treinos.${t ? ` Para o próximo, tente ${t.text}.` : ''}` });
    }
  });

  // faixa de repetições: a última vez pede mais ou menos carga
  exs.forEach(({ ex }) => {
    const rng = rangeOf(ex);
    if(!rng) return;
    const l = lastEntryForExercise(ex.id);
    if(!l || now - new Date(l.session.date).getTime() > 21 * DAY_MS) return;
    const v = rangeVerdict(l.entry.sets, rng).v;
    if(v === 'ok') return;
    const tw = l.entry.sets.reduce((m, st) => Math.max(m, num(st.weight) > 0 ? num(st.weight) : 0), 0);
    out.push(v === 'up'
      ? { kind: 'rup', rank: 2, exId: ex.id, title: `${ex.name}: hora de subir a carga`, text: `Em ${fmtDayShort(l.session.date)} você passou de ${rng.max} repetições. Tente ${fmtNum(tw + rng.step)} kg.` }
      : { kind: 'rdown', rank: 2, exId: ex.id, title: `${ex.name}: reduza a carga`, text: `Em ${fmtDayShort(l.session.date)} você ficou abaixo de ${rng.min} repetições. Tente ${fmtNum(Math.max(rng.step, tw - rng.step))} kg.` });
  });

  // treino parado há muito tempo
  let worst = null;
  activeDays().forEach(day => {
    const last = lastSessionForDay(day.id);
    if(!last) return;
    const ds = daysSince(last.date);
    if(ds >= 10 && (!worst || ds > worst.ds)) worst = { day, ds, last };
  });
  if(worst){
    out.push({ kind: 'idle', rank: 3, title: `${splitName(worst.day.name).main} está parado há ${worst.ds} dias`,
      text: `Último registro em ${fmtDayShort(worst.last.date)}.` });
  }

  // maior ganho e maior queda de carga nos últimos 60 dias
  let gain = null, drop = null;
  exs.forEach(({ ex }) => {
    const pts = exerciseSeries(ex.id).filter(p => now - p.ms <= 60 * DAY_MS);
    if(pts.length < 2) return;
    const first = pts[0], last = pts[pts.length - 1];
    const delta = last.topW - first.topW;
    const weeks = Math.max(1, Math.round((last.ms - first.ms) / (7 * DAY_MS)));
    const item = { ex, first, last, delta, weeks, p: Math.abs(delta) / first.topW };
    if(delta > 0 && (!gain || delta > gain.delta)) gain = item;
    if(delta < 0 && item.p >= 0.1 && (!drop || item.p > drop.p)) drop = item;
  });
  if(gain){
    out.push({ kind: 'up', rank: 4, exId: gain.ex.id, title: `${gain.ex.name} subiu ${fmtNum(gain.delta)} kg`,
      text: `De ${fmtNum(gain.first.topW)} para ${fmtNum(gain.last.topW)} kg em ${gain.weeks} ${pluralize(gain.weeks, 'semana', 'semanas')}.` });
  }
  if(drop){
    out.push({ kind: 'down', rank: 4, exId: drop.ex.id, title: `${drop.ex.name} caiu ${fmtNum(Math.abs(drop.delta))} kg`,
      text: `De ${fmtNum(drop.first.topW)} para ${fmtNum(drop.last.topW)} kg. Pode ser descarga planejada ou cansaço acumulado.` });
  }

  // volume: últimos 7 dias contra os 7 anteriores
  const today0 = periodStart(1);
  const sumVol = (from, to) => data.sessions
    .filter(s => { const t = new Date(s.date).getTime(); return t >= from && t < to; })
    .reduce((a, s) => a + sessionVolume(s), 0);
  const curV = sumVol(today0 - 6 * DAY_MS, today0 + DAY_MS), prevV = sumVol(today0 - 13 * DAY_MS, today0 - 6 * DAY_MS);
  const dv = pct(curV, prevV);
  if(dv !== null && Math.abs(dv) >= 10){
    const inWin = (from, to) => data.sessions.filter(s => { const t = new Date(s.date).getTime(); return t >= from && t < to; });
    const aC = adherenceOf(inWin(today0 - 6 * DAY_MS, today0 + DAY_MS)), aP = adherenceOf(inWin(today0 - 13 * DAY_MS, today0 - 6 * DAY_MS));
    const fewer = dv < 0 && aC && aP && aC.pct <= aP.pct - 10;
    out.push({ kind: dv > 0 ? 'up' : 'down', rank: 5, title: `Volume ${dv > 0 ? 'subiu' : 'caiu'} ${Math.abs(dv)}% na semana`,
      text: `${fmtVolume(curV)} nos últimos 7 dias, contra ${fmtVolume(prevV)} nos 7 anteriores.${fewer ? ` Parte da queda vem de exercícios que ficaram de fora: você fez ${aC.pct}% dos previstos, contra ${aP.pct}%.` : ''}` });
  }

  // exercício que costuma ficar de fora
  const recentPlanned = data.sessions.filter(s => sessionPlan(s) && now - new Date(s.date).getTime() <= 45 * DAY_MS);
  const skipN = {}, planN = {};
  recentPlanned.forEach(s => { const sp = sessionPlan(s); s.plannedIds.forEach(id => { planN[id] = (planN[id] || 0) + 1; }); sp.missed.forEach(id => { skipN[id] = (skipN[id] || 0) + 1; }); });
  let worstSkip = null;
  Object.keys(skipN).forEach(id => { const n = skipN[id], t = planN[id]; if(n >= 3 && n / t >= 0.4 && (!worstSkip || n > worstSkip.n)) worstSkip = { id, n, t }; });
  if(worstSkip){
    out.push({ kind: 'skip', rank: 3, exId: worstSkip.id, title: `${exerciseNameById(worstSkip.id)} ficou de fora ${worstSkip.n} ${pluralize(worstSkip.n, 'vez', 'vezes')}`,
      text: `Em ${worstSkip.n} dos últimos ${worstSkip.t} treinos em que estava previsto. Se não cabe no treino, vale mudar a ordem ou tirá-lo.` });
  }

  // constância
  const weeks4 = weeklyBuckets(4);
  const total4 = weeks4.reduce((a, w) => a + w.count, 0);
  if(total4 > 0){
    const avg = total4 / 4, planned = plannedPerWeek();
    out.push({ kind: 'freq', rank: 6, title: `${total4} ${pluralize(total4, 'treino', 'treinos')} nas últimas 4 semanas`,
      text: `Média de ${fmtNum(avg)} por semana${planned ? `. A agenda prevê ${planned}.` : '.'}` });
  }

  out.sort((a, b) => a.rank - b.rank);
  const cap = { pr: 2, stall: 2, rup: 2, rdown: 2 }, used = {};
  return out.filter(i => { used[i.kind] = (used[i.kind] || 0) + 1; return used[i.kind] <= (cap[i.kind] || 1); }).slice(0, 5);
}

const INSIGHT_ICON = { rup: 'arrowUp', rdown: 'arrowDown', pr: 'star', stall: 'flat', idle: 'calendar', up: 'arrowUp', down: 'arrowDown', freq: 'check', skip: 'flat' };

// ---------- GRÁFICO ----------
function niceTicks(min, max, count){
  if(min === max){ const d = Math.max(1, Math.abs(min) * 0.1); min -= d; max += d; }
  const rawStep = (max - min) / (count - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
  let lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  if(min >= 0 && lo < 0) lo = 0;
  const ticks = [];
  for(let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return { lo, hi: ticks[ticks.length - 1], ticks };
}
function fmtTick(v){ return v >= 1000 ? fmtNum(v / 1000) + 'k' : fmtNum(v); }

// pts: [{ms, date, y, pr, sub}] em ordem de data. Mostra a leitura do ponto selecionado (último por padrão).
function renderChart(host, pts, o){
  host.innerHTML = '';
  const W = Math.max(280, Math.round(host.clientWidth || 340)), H = 214;
  const m = { l: 42, r: 14, t: 14, b: 28 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b, baseY = m.t + ih;
  const ys = pts.map(p => p.y);
  const { lo, hi, ticks } = niceTicks(Math.min(...ys), Math.max(...ys), 4);
  const x0 = pts[0].ms, x1 = pts[pts.length - 1].ms;
  const X = ms => (pts.length === 1 || x1 === x0) ? m.l + iw / 2 : m.l + (ms - x0) / (x1 - x0) * iw;
  const Y = v => m.t + ih - (v - lo) / (hi - lo) * ih;
  const f1 = n => n.toFixed(1);

  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${f1(X(p.ms))} ${f1(Y(p.y))}`).join('');
  const area = pts.length > 1 ? `${line}L${f1(X(x1))} ${baseY}L${f1(X(x0))} ${baseY}Z` : '';

  let xl = '';
  if(pts.length === 1 || x1 === x0){
    xl = `<text class="xtick" x="${f1(X(x0))}" y="${H - 8}" text-anchor="middle">${esc(fmtDayShort(pts[0].date))}</text>`;
  } else {
    xl = `<text class="xtick" x="${m.l}" y="${H - 8}" text-anchor="start">${esc(fmtDayShort(pts[0].date))}</text>
      <text class="xtick" x="${W - m.r}" y="${H - 8}" text-anchor="end">${esc(fmtDayShort(pts[pts.length - 1].date))}</text>`;
    if(iw >= 240 && x1 - x0 > 21 * DAY_MS){
      xl += `<text class="xtick" x="${f1(m.l + iw / 2)}" y="${H - 8}" text-anchor="middle">${esc(fmtDayShort(new Date((x0 + x1) / 2).toISOString()))}</text>`;
    }
  }

  const anim = !!o.animate && !reducedMotion();
  host.innerHTML = `<div class="chart-readout" aria-live="polite"></div>
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${esc(o.aria || '')}">
      ${ticks.map(t => `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${f1(Y(t))}" y2="${f1(Y(t))}"/><text class="ytick" x="${m.l - 8}" y="${f1(Y(t) + 4)}" text-anchor="end">${esc(fmtTick(t))}</text>`).join('')}
      ${xl}
      ${area ? `<path class="area${anim ? ' fade' : ''}" d="${area}"/>` : ''}
      <path class="line${anim ? ' draw' : ''}" d="${line}" pathLength="1"/>
      <line class="guide" x1="0" x2="0" y1="${m.t}" y2="${baseY}"/>
      ${pts.map((p, i) => `<circle class="dot${p.pr ? ' pr' : ''}${anim ? ' pop' : ''}" cx="${f1(X(p.ms))}" cy="${f1(Y(p.y))}" r="${p.pr ? 5 : 3.5}"${anim ? ` style="animation-delay:${450 + Math.min(i, 30) * 22}ms"` : ''}/>`).join('')}
      <circle class="sel" r="7" cx="0" cy="0"/>
    </svg>`;

  const svg = host.querySelector('svg'), ro = host.querySelector('.chart-readout');
  const guide = svg.querySelector('.guide'), sel = svg.querySelector('.sel');
  function select(i){
    const p = pts[i], cx = X(p.ms), cy = Y(p.y);
    guide.setAttribute('x1', cx); guide.setAttribute('x2', cx);
    sel.setAttribute('cx', cx); sel.setAttribute('cy', cy);
    ro.innerHTML = `<span class="ro-val">${esc(o.fmt ? o.fmt(p.y) : fmtNum(p.y))}${o.unit ? `<small>${esc(o.unit)}</small>` : ''}</span>
      <span class="ro-meta"><span>${esc(fmtDayLong(p.date))}</span>${p.sub ? `<span>${esc(p.sub)}</span>` : ''}${p.pr ? `<span class="ro-pr">${icon('star', 14)}Recorde</span>` : ''}</span>`;
  }
  select(pts.length - 1);
  const pick = clientX => {
    const r = svg.getBoundingClientRect();
    const x = (clientX - r.left) * (W / (r.width || W));
    let best = 0, bd = Infinity;
    pts.forEach((p, i) => { const d = Math.abs(X(p.ms) - x); if(d < bd){ bd = d; best = i; } });
    select(best);
  };
  svg.addEventListener('pointerdown', e => pick(e.clientX));
  svg.addEventListener('pointermove', e => pick(e.clientX));
}

// ---------- TELA EVOLUÇÃO ----------
let progressRedraw = null;

function renderProgress(){
  const root = $('#screen-progress');
  root.innerHTML = '';
  progressRedraw = null;
  if(ui.view !== 'body' && ui.view !== 'lifts' && ui.view !== 'plans') ui.view = 'lifts';
  root.appendChild(segmented([['lifts', 'Cargas'], ['body', 'Peso corporal'], ['plans', 'Modelos']], ui.view, v => {
    ui.view = v; saveUI();
    body.innerHTML = '';
    progressRedraw = null;
    (v === 'body' ? renderBody : v === 'plans' ? renderPlansView : renderLifts)(body);
    enterAnim(body, 0);
  }, 'O que acompanhar'));
  const body = el('div', 'prog-body');
  root.appendChild(body);
  (ui.view === 'body' ? renderBody : ui.view === 'plans' ? renderPlansView : renderLifts)(body);
}

// ---------- PESO CORPORAL ----------
function renderBody(root){
  const all = bodyWeightsSorted().map(b => ({ ...b, kg: parseFloat(b.kg), ms: new Date(b.date).getTime() }));
  if(all.length === 0){
    root.appendChild(emptyState('Acompanhe seu peso',
      'Registre seu peso de vez em quando e veja a curva ao lado das cargas. Na tela inicial o app lembra você de se pesar; a frequência fica em Ajustes.',
      'Registrar peso', () => openWeightSheet()));
    return;
  }
  const add = el('button', 'btn primary block', `${icon('plus', 18)}Registrar peso`);
  add.type = 'button'; add.onclick = () => openWeightSheet();
  root.appendChild(add);

  const periodBox = el('div', 'period');
  root.appendChild(periodBox);
  const summary = el('section', 'summary');
  root.appendChild(summary);
  const chartSec = el('section', 'sec');
  chartSec.appendChild(el('h2', 'section-title', 'Evolução do peso'));
  const host = el('div', 'chart body-chart');
  chartSec.appendChild(host);
  const note = el('div');
  chartSec.appendChild(note);
  root.appendChild(chartSec);

  const win = () => ui.period ? all.filter(p => p.ms >= periodStart(ui.period)) : all;
  function draw(animate){
    const pts = win();
    const last = all[all.length - 1];
    const lo = pts.length ? Math.min(...pts.map(p => p.kg)) : null, hi = pts.length ? Math.max(...pts.map(p => p.kg)) : null;
    const delta = pts.length > 1 ? pts[pts.length - 1].kg - pts[0].kg : null;
    const dTxt = delta === null ? '–' : `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${fmtNum(Math.abs(delta))}`;
    const cells = [
      { v: fmtNum(last.kg), l: 'kg atual', d: `<em>${esc(daysAgoText(last.ms))}</em>` },
      { v: dTxt, l: delta === null ? 'variação' : 'kg no período', d: '' },
      { v: lo === null ? '–' : fmtNum(lo), l: 'menor peso', d: '' },
      { v: hi === null ? '–' : fmtNum(hi), l: 'maior peso', d: '' }
    ];
    summary.innerHTML = `<div class="kpis">${cells.map(c => `<div class="kpi"><span class="kpi-v">${esc(c.v)}</span><span class="kpi-l">${esc(c.l)}${c.d}</span></div>`).join('')}</div>`;
    host.innerHTML = ''; note.innerHTML = '';
    if(pts.length === 0){
      note.appendChild(el('p', 'hint', 'Nenhum registro neste período. Escolha um período maior.'));
    } else {
      renderChart(host, pts.map(p => ({ ms: p.ms, date: p.date, y: p.kg, sub: '' })), { unit: 'kg', animate, aria: `Gráfico do peso corporal: de ${fmtNum(pts[0].kg)} para ${fmtNum(pts[pts.length - 1].kg)} kg em ${pts.length} ${pluralize(pts.length, 'registro', 'registros')}.` });
      if(pts.length === 1) note.appendChild(el('p', 'hint', 'Só há um registro neste período. Registre de novo para ver a linha.'));
    }
  }
  progressRedraw = draw;
  periodBox.appendChild(segmented([[30, '30 dias'], [90, '3 meses'], [180, '6 meses'], [0, 'Tudo']], ui.period, v => { ui.period = v; saveUI(); draw(true); }, 'Período'));
  draw(true);

  // --- registros ---
  const recSec = el('section', 'sec');
  recSec.appendChild(el('h2', 'section-title', 'Registros'));
  recSec.appendChild(el('p', 'section-desc', 'Toque em um registro para editar ou excluir.'));
  const list = el('div', 'rows');
  recSec.appendChild(list);
  const desc = [...all].reverse();
  let showAll = false;
  const drawList = () => {
    list.innerHTML = '';
    desc.slice(0, showAll ? desc.length : 8).forEach((p, i) => {
      const prev = desc[i + 1];
      const diff = prev ? p.kg - prev.kg : null;
      const b = el('button', 'row weigh');
      b.type = 'button';
      b.innerHTML = `<span class="row-main"><span class="row-t">${esc(fmtDayLong(p.date))}</span>
          <span class="row-s">${diff === null ? 'Primeiro registro' : diff === 0 ? 'Igual ao anterior' : `${diff > 0 ? '+' : '−'}${esc(fmtNum(Math.abs(diff)))} kg em relação ao anterior`}</span></span>
        <span class="since"><span class="n">${esc(fmtNum(p.kg))}</span><span class="u">kg</span></span>`;
      b.onclick = () => openWeightSheet(data.bodyWeights.find(x => x.id === p.id));
      list.appendChild(b);
    });
  };
  drawList();
  if(desc.length > 8){
    const more = el('button', 'btn quiet block more', `Mostrar todos (${desc.length})`);
    more.type = 'button';
    more.onclick = () => { showAll = !showAll; more.textContent = showAll ? 'Mostrar menos' : `Mostrar todos (${desc.length})`; drawList(); };
    recSec.appendChild(more);
  }
  root.appendChild(recSec);
}

function renderLifts(root){

  if(data.sessions.length === 0){
    root.appendChild(emptyState('Sua evolução aparece aqui',
      'Salve alguns treinos com carga e repetições. Com dois treinos do mesmo exercício, o gráfico de cargas já mostra o caminho.',
      data.days.length ? 'Iniciar um treino' : 'Criar treino',
      () => setNav(data.days.length ? 'home' : 'config')));
    return;
  }
  const items = allExercises().map(x => ({ ...x, series: exerciseSeries(x.ex.id) })).filter(x => x.series.length > 0);
  if(items.length === 0){
    root.appendChild(emptyState('Sem cargas registradas', 'Preencha a carga (kg) e as repetições de cada série para acompanhar a evolução por exercício.'));
    return;
  }
  items.sort((a, b) => b.series[b.series.length - 1].ms - a.series[a.series.length - 1].ms);
  if(!items.some(x => x.ex.id === ui.exId)){
    ui.exId = (items.find(x => x.series.length >= 2) || items[0]).ex.id;
    saveUI();
  }

  // --- período ---
  const periodBox = el('div', 'period');
  root.appendChild(periodBox);

  // --- resumo ---
  const summary = el('section', 'summary');
  root.appendChild(summary);
  const windowFor = (days, prev) => {
    if(!days) return prev ? null : [0, Infinity];
    const to0 = periodStart(1) + DAY_MS;
    const to = prev ? to0 - days * DAY_MS : to0;
    return [to - days * DAY_MS, to];
  };
  const sessionsIn = win => win ? data.sessions.filter(s => { const t = new Date(s.date).getTime(); return t >= win[0] && t < win[1]; }) : [];
  const statsFor = win => {
    if(!win) return null;
    const ss = sessionsIn(win);
    return {
      count: ss.length,
      volume: ss.reduce((a, s) => a + sessionVolume(s), 0),
      seconds: ss.reduce((a, s) => a + (s.durationSeconds || 0), 0),
      sets: ss.reduce((a, s) => a + s.entries.reduce((n, e) => n + e.sets.length, 0), 0),
      records: prEvents().filter(p => p.ms >= win[0] && p.ms < win[1]).length
    };
  };
  function renderSummary(){
    const cur = statsFor(windowFor(ui.period, false)), prev = statsFor(windowFor(ui.period, true));
    const dTxt = (n, text) => n === null ? '' : `<em class="${n > 0 ? 'up' : n < 0 ? 'down' : ''}">${esc(text)}</em>`;
    const dv = prev ? pct(cur.volume, prev.volume) : null;
    const cells = [
      { v: String(cur.count), l: pluralize(cur.count, 'treino', 'treinos'), d: prev ? dTxt(cur.count - prev.count, signed(cur.count - prev.count)) : '' },
      { v: fmtVolume(cur.volume), l: 'de volume', d: dv === null ? '' : dTxt(dv, signed(dv) + '%') },
      { v: String(cur.records), l: pluralize(cur.records, 'recorde', 'recordes'), d: '' },
      cur.seconds ? { v: fmtDurationText(cur.seconds), l: 'treinando', d: '' } : { v: String(cur.sets), l: pluralize(cur.sets, 'série', 'séries'), d: '' }
    ];
    summary.innerHTML = `<div class="kpis">${cells.map(c => `<div class="kpi"><span class="kpi-v">${esc(c.v)}</span><span class="kpi-l">${esc(c.l)}${c.d}</span></div>`).join('')}</div>
      ${prev ? `<p class="foot">Variação em relação aos ${ui.period} dias anteriores.</p>` : ''}`;
  }
  renderSummary();

  // --- exercícios feitos x previstos ---
  const adhSec = el('section', 'sec adh');
  root.appendChild(adhSec);
  function renderAdherence(){
    const curW = windowFor(ui.period, false), prevW = windowFor(ui.period, true);
    const curS = sessionsIn(curW), cur = adherenceOf(curS), prev = prevW ? adherenceOf(sessionsIn(prevW)) : null;
    adhSec.innerHTML = '<h2 class="section-title">Exercícios feitos</h2><p class="section-desc">Dos exercícios previstos em cada treino, quantos você fez.</p>';
    if(!cur){
      adhSec.appendChild(el('p', 'hint', 'Nos próximos treinos que você salvar, o app conta quantos exercícios previstos foram feitos e mostra aqui.'));
      return;
    }
    const delta = prev ? cur.pct - prev.pct : null;
    const dTxt = delta === null || delta === 0 ? '' : `<em class="${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '+' : '−'}${Math.abs(delta)} pontos</em>`;
    const big = el('div', 'adh-big');
    big.innerHTML = `<div class="adh-pct"><b>${cur.pct}%</b>${dTxt}</div>
      <div class="adh-bar" role="img" aria-label="${cur.pct}% dos exercícios previstos feitos"><i style="width:${cur.pct}%"></i></div>
      <p class="foot">${cur.done} de ${cur.planned} ${pluralize(cur.planned, 'exercício previsto', 'exercícios previstos')} em ${cur.sessions} ${pluralize(cur.sessions, 'treino', 'treinos')}.${prev ? ` Período anterior: ${prev.pct}%.` : ''}</p>`;
    adhSec.appendChild(big);
    // por treino
    const byDay = {};
    curS.forEach(s => { if(sessionPlan(s)){ (byDay[s.dayId] = byDay[s.dayId] || []).push(s); } });
    const list = el('div', 'rows');
    Object.keys(byDay).forEach(dayId => {
      const day = dayById(dayId), a = adherenceOf(byDay[dayId]);
      const missCount = {};
      byDay[dayId].forEach(s => sessionPlan(s).missed.forEach(id => { missCount[id] = (missCount[id] || 0) + 1; }));
      const top = Object.keys(missCount).sort((x, y) => missCount[y] - missCount[x])[0];
      const r = el('div', 'row adh-row');
      r.innerHTML = `<span class="row-main"><span class="row-t">${esc(day ? splitName(day.name).main : '(treino removido)')}</span>
        <span class="row-s">${a.done} de ${a.planned} em ${a.sessions} ${pluralize(a.sessions, 'treino', 'treinos')}${top ? ` · mais ficou de fora: ${esc(exerciseNameById(top))} (${missCount[top]}x)` : ''}</span>
        <span class="adh-bar sm"><i style="width:${a.pct}%"></i></span></span>
        <span class="since"><span class="n">${a.pct}</span><span class="u">%</span></span>`;
      list.appendChild(r);
    });
    adhSec.appendChild(list);
  }
  renderAdherence();

  // --- destaques ---
  const insights = buildInsights();
  const insSec = el('section', 'sec');
  insSec.appendChild(el('h2', 'section-title', 'Destaques'));
  if(insights.length === 0){
    insSec.appendChild(el('p', 'hint', 'Os destaques aparecem conforme você registra mais treinos: recordes, exercícios parados e constância.'));
  } else {
    const list = el('div', 'rows insights');
    insights.forEach(i => {
      const canOpen = i.exId && items.some(x => x.ex.id === i.exId);
      const r = el(canOpen ? 'button' : 'div', 'insight ' + i.kind);
      if(canOpen) r.type = 'button';
      r.innerHTML = `<span class="ins-ic">${icon(INSIGHT_ICON[i.kind] || 'check', 20)}</span>
        <span class="row-main"><span class="row-t">${esc(i.title)}</span><span class="row-s">${esc(i.text)}</span></span>`;
      if(canOpen) r.onclick = () => selectExercise(i.exId, true);
      list.appendChild(r);
    });
    insSec.appendChild(list);
  }
  root.appendChild(insSec);

  // --- evolução por exercício ---
  const exSec = el('section', 'sec');
  exSec.appendChild(el('h2', 'section-title', 'Evolução por exercício'));
  const chips = el('div', 'chips');
  chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Exercício');
  items.forEach(it => {
    const b = el('button', 'chip', `<i style="--p:${plateColor(it.day)}"></i>${esc(it.ex.name)}`);
    b.type = 'button'; b.dataset.id = it.ex.id;
    b.setAttribute('aria-pressed', it.ex.id === ui.exId ? 'true' : 'false');
    b.onclick = () => selectExercise(it.ex.id, false);
    chips.appendChild(b);
  });
  exSec.appendChild(chips);
  const metricBox = el('div', 'metric');
  exSec.appendChild(metricBox);
  const detail = el('div', 'detail');
  exSec.appendChild(detail);
  root.appendChild(exSec);

  function selectExercise(id, scroll){
    ui.exId = id; saveUI();
    chips.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.id === id ? 'true' : 'false'));
    const on = chips.querySelector('.chip[aria-pressed="true"]');
    if(on) chips.scrollTo ? chips.scrollTo({ left: Math.max(0, on.offsetLeft - 16), behavior: reducedMotion() ? 'auto' : 'smooth' }) : (chips.scrollLeft = on.offsetLeft - 16);
    renderDetail(true);
    if(scroll && exSec.scrollIntoView) exSec.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  const METRICS = {
    load:   { key: 'topW', unit: 'kg', label: 'carga máxima' },
    e1rm:   { key: 'e1rm', unit: 'kg', label: '1RM estimado' },
    volume: { key: 'vol',  unit: 'kg', label: 'volume' }
  };
  if(!METRICS[ui.metric]) ui.metric = 'load';

  const TMETRICS = {
    best:  { key: 'topSecs',   label: 'melhor série' },
    total: { key: 'totalSecs', label: 'tempo total' }
  };
  if(!TMETRICS[ui.tmetric]) ui.tmetric = 'best';

  function renderDetail(animate){
    const it = items.find(x => x.ex.id === ui.exId) || items[0];
    const tm = it.ex.mode === 'time';
    const from = ui.period ? periodStart(ui.period) : 0;
    const pts = it.series.filter(p => !!p.isTime === tm && p.ms >= from);
    // o seletor de métrica muda conforme o tipo do exercício (carga ou tempo)
    const kind = tm ? 'time' : 'load';
    if(metricBox.dataset.kind !== kind){
      metricBox.dataset.kind = kind;
      metricBox.innerHTML = '';
      metricBox.appendChild(tm
        ? segmented([['best', 'Melhor série'], ['total', 'Tempo total']], ui.tmetric, v => { ui.tmetric = v; saveUI(); renderDetail(true); }, 'Métrica do gráfico')
        : segmented([['load', 'Carga'], ['e1rm', '1RM est.'], ['volume', 'Volume']], ui.metric, v => { ui.metric = v; saveUI(); renderDetail(true); }, 'Métrica do gráfico'));
    }
    const M = METRICS[ui.metric];
    detail.innerHTML = '';
    detail.style.setProperty('--p', plateColor(it.day));

    const nm = splitName(it.day.name);
    detail.appendChild(el('div', 'detail-head', `<h3>${esc(it.ex.name)}</h3><span><i style="--p:${plateColor(it.day)}"></i>${esc(nm.main)}</span>`));

    if(tm){
      const TM = TMETRICS[ui.tmetric];
      const tpts = pts.filter(p => p[TM.key] > 0).map(p => ({
        ms: p.ms, date: p.date, y: p[TM.key], pr: TM.key === 'topSecs' && p.pr,
        sub: ui.tmetric === 'best' ? `${p.sets} ${pluralize(p.sets, 'série', 'séries')}` : `${p.sets} ${pluralize(p.sets, 'série', 'séries')}, melhor ${fmtSecs(p.topSecs)}`
      }));
      if(tpts.length === 0){
        detail.appendChild(el('p', 'hint', 'Nenhum treino deste exercício no período. Escolha um período maior.'));
      } else {
        const host = el('div', 'chart');
        detail.appendChild(host);
        const first = tpts[0], last = tpts[tpts.length - 1];
        renderChart(host, tpts, { unit: '', fmt: fmtSecs, animate, aria: `Gráfico de ${TM.label} de ${it.ex.name}: de ${fmtSecs(first.y)} para ${fmtSecs(last.y)} em ${tpts.length} ${pluralize(tpts.length, 'treino', 'treinos')}.` });
        if(tpts.length === 1) detail.appendChild(el('p', 'hint', 'Só há um registro neste período. Faça este exercício de novo para ver a linha.'));
        const bestS = pts.reduce((m, p) => Math.max(m, p.topSecs), 0);
        const lastTot = pts[pts.length - 1].totalSecs;
        const delta = tpts.length > 1 ? Math.round(last.y - first.y) : null;
        const deltaTxt = delta === null ? '–' : `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${fmtSecs(Math.abs(delta))}`;
        detail.appendChild(el('div', 'stat-strip', `
          <div><span class="s-v">${esc(fmtSecs(bestS))}</span><span class="s-l">melhor série</span></div>
          <div><span class="s-v">${esc(fmtSecs(lastTot))}</span><span class="s-l">tempo total, último treino</span></div>
          <div><span class="s-v ${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}">${esc(deltaTxt)}</span><span class="s-l">variação no período</span></div>`));
        const tgt = it.ex.target > 0 ? it.ex.target : 0;
        if(tgt && bestS >= tgt){
          detail.appendChild(el('div', 'target', `<span class="ins-ic">${icon('trend', 20)}</span>
            <span class="row-main"><span class="row-t">Meta batida: ${esc(fmtSecs(tgt))}</span>
            <span class="row-s">Sua melhor série foi ${esc(fmtSecs(bestS))}. Vale subir a meta para ${esc(fmtSecs(tgt + 10))} em Ajustes.</span></span>`));
        } else if(tgt){
          detail.appendChild(el('div', 'target', `<span class="ins-ic">${icon('trend', 20)}</span>
            <span class="row-main"><span class="row-t">Meta: ${esc(fmtSecs(tgt))} por série</span>
            <span class="row-s">Sua melhor série foi ${esc(fmtSecs(bestS))}. Faltam ${esc(fmtSecs(tgt - bestS))}.</span></span>`));
        }
      }
      return;
    }

    const target = nextTarget(it.series.filter(p => !p.isTime), rangeOf(it.ex));
    const cpts = pts.filter(p => !isNaN(p[M.key]) && p[M.key] > 0).map(p => ({
      ms: p.ms, date: p.date, y: p[M.key], pr: p.pr,
      sub: ui.metric === 'load' ? (p.topReps ? `${p.topReps} reps` : '')
        : ui.metric === 'e1rm' ? `${fmtNum(p.bestSet.w)} kg × ${p.bestSet.r}`
        : `${p.sets} ${pluralize(p.sets, 'série', 'séries')}`
    }));

    if(pts.length === 0){
      detail.appendChild(el('p', 'hint', 'Nenhum treino deste exercício no período. Escolha um período maior.'));
    } else if(cpts.length === 0){
      detail.appendChild(el('p', 'hint', 'Este exercício não tem séries de até 12 repetições com carga, então o 1RM não pode ser estimado.'));
    } else {
      const host = el('div', 'chart');
      detail.appendChild(host);
      const first = cpts[0], last = cpts[cpts.length - 1];
      renderChart(host, cpts, { unit: M.unit, animate, aria: `Gráfico de ${M.label} de ${it.ex.name}: de ${fmtNum(first.y)} para ${fmtNum(last.y)} kg em ${cpts.length} ${pluralize(cpts.length, 'treino', 'treinos')}.` });
      if(cpts.length === 1) detail.appendChild(el('p', 'hint', 'Só há um registro neste período. Faça este exercício de novo para ver a linha.'));

      const bestW = pts.reduce((m, p) => Math.max(m, p.topW), 0);
      const bestE = pts.reduce((m, p) => isNaN(p.e1rm) ? m : Math.max(m, p.e1rm), 0);
      const delta = cpts.length > 1 ? last.y - first.y : null;
      const deltaTxt = delta === null ? '–' : `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${fmtNum(Math.abs(delta))}${ui.metric === 'volume' ? ' kg' : ' kg'}`;
      detail.appendChild(el('div', 'stat-strip', `
        <div><span class="s-v">${esc(fmtNum(bestW))}<small>kg</small></span><span class="s-l">melhor carga</span></div>
        <div><span class="s-v">${bestE ? esc(fmtNum(bestE)) + '<small>kg</small>' : '–'}</span><span class="s-l">1RM estimado</span></div>
        <div><span class="s-v ${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}">${esc(deltaTxt)}</span><span class="s-l">variação no período</span></div>`));
      if(ui.metric === 'e1rm') detail.appendChild(el('p', 'foot', 'O 1RM é uma estimativa pela fórmula de Epley, calculada só com séries de até 12 repetições.'));
    }

    if(target){
      detail.appendChild(el('div', 'target', `<span class="ins-ic">${icon('trend', 20)}</span>
        <span class="row-main"><span class="row-t">Meta sugerida: ${esc(target.text)}</span>
        <span class="row-s">Você fez ${esc(target.basis)} em ${esc(fmtDayShort(target.last.date))}. ${target.rng ? (target.kind === 'load' ? `Você passou de ${target.rng.max} repetições: suba ${fmtNum(target.rng.step)} kg e volte para ${target.rng.min}.` : target.kind === 'down' ? `Você ficou abaixo de ${target.rng.min} repetições: reduza ${fmtNum(target.rng.step)} kg e volte para a faixa de ${target.rng.min} a ${target.rng.max}.` : `Dentro da faixa de ${target.rng.min} a ${target.rng.max}: busque mais uma repetição com a mesma carga.`) : (target.kind === 'load' ? 'Com 10 repetições ou mais, o próximo passo é subir 2,5 kg.' : 'Abaixo de 10 repetições, busque mais uma repetição com a mesma carga.')}</span></span>`));
    }
  }
  progressRedraw = renderDetail;

  periodBox.appendChild(segmented([[30, '30 dias'], [90, '3 meses'], [180, '6 meses'], [0, 'Tudo']], ui.period, v => { ui.period = v; saveUI(); renderSummary(); renderAdherence(); renderDetail(true); }, 'Período'));
  renderDetail(true);
  requestAnimationFrame(() => {
    const on = chips.querySelector('.chip[aria-pressed="true"]');
    if(on) chips.scrollLeft = Math.max(0, on.offsetLeft - 16);
  });

  // --- recordes pessoais ---
  const recs = items.map(it => {
    if(it.ex.mode === 'time'){
      let bt = null;
      it.series.forEach(p => { if(p.isTime && (!bt || p.topSecs > bt.topSecs)) bt = p; });
      return bt ? { it, p: bt, time: true } : null;
    }
    let best = null;
    it.series.forEach(p => { if(!isNaN(p.e1rm) && (!best || p.e1rm > best.e1rm)) best = p; });
    return best ? { it, p: best } : null;
  }).filter(Boolean).sort((a, b) => b.p.ms - a.p.ms);
  if(recs.length){
    const recSec = el('section', 'sec');
    recSec.appendChild(el('h2', 'section-title', 'Recordes pessoais'));
    recSec.appendChild(el('p', 'section-desc', 'A melhor série de cada exercício, pelo 1RM estimado (ou pelo maior tempo, nos exercícios por tempo).'));
    const list = el('div', 'rows');
    recSec.appendChild(list);
    let showAll = false;
    const drawRecs = () => {
      list.innerHTML = '';
      recs.slice(0, showAll ? recs.length : 5).forEach(({ it, p, time }) => {
        const b = el('button', 'row rec');
        b.type = 'button';
        b.style.setProperty('--p', plateColor(it.day));
        b.innerHTML = `<span class="rec-dot"></span>
          <span class="row-main"><span class="row-t">${esc(it.ex.name)}</span><span class="row-s">${time ? `melhor série, ${esc(fmtDayShort(p.date))}` : `${esc(fmtNum(p.bestSet.w))} kg × ${p.bestSet.r}, ${esc(fmtDayShort(p.date))}`}</span></span>
          <span class="since"><span class="n">${esc(time ? fmtSecs(p.topSecs) : fmtNum(p.e1rm))}</span><span class="u">${time ? 'tempo' : 'kg 1RM'}</span></span>`;
        b.onclick = () => selectExercise(it.ex.id, true);
        list.appendChild(b);
      });
    };
    drawRecs();
    if(recs.length > 5){
      const more = el('button', 'btn quiet block more', `Mostrar todos (${recs.length})`);
      more.type = 'button';
      more.onclick = () => { showAll = !showAll; more.textContent = showAll ? 'Mostrar menos' : `Mostrar todos (${recs.length})`; drawRecs(); };
      recSec.appendChild(more);
    }
    root.appendChild(recSec);
  }

  // --- frequência semanal ---
  const weeks = weeklyBuckets(8);
  const planned = plannedPerWeek();
  const maxC = Math.max(1, planned, ...weeks.map(w => w.count));
  const freqSec = el('section', 'sec');
  freqSec.appendChild(el('h2', 'section-title', 'Treinos por semana'));
  freqSec.appendChild(el('p', 'section-desc', planned ? `Últimas 8 semanas. A linha tracejada é a meta da sua agenda: ${planned} por semana.` : 'Últimas 8 semanas.'));
  const freq = el('div', 'freq');
  freq.setAttribute('role', 'img');
  freq.setAttribute('aria-label', 'Treinos por semana: ' + weeks.map(w => w.count).join(', '));
  if(planned){
    const goal = el('span', 'goal');
    goal.style.bottom = `calc(var(--lbl) + var(--plot) * ${planned / maxC})`;
    freq.appendChild(goal);
  }
  weeks.forEach((w, i) => {
    const d = new Date(w.start);
    const col = el('div', 'fcol' + (i === weeks.length - 1 ? ' now' : ''));
    col.innerHTML = `<span class="fv">${w.count}</span><span class="fbar" style="--h:${w.count / maxC};animation-delay:${i * 45}ms"></span><span class="fl">${d.getDate()}/${d.getMonth() + 1}</span>`;
    freq.appendChild(col);
  });
  freqSec.appendChild(freq);
  root.appendChild(freqSec);
}

// ---------- CARDIO: esteira e corrida ao ar livre ----------
const CARDIO_KEY = 'workoutTrackerCardio_v1';
let cardio = null;                 // sessão de cardio em andamento
let cardioWatch = null, cardioWake = null, cardioGeo = '', cardioMapAt = 0, cardioSaveAt = 0;

function loadCardioActive(){
  try{
    const raw = localStorage.getItem(CARDIO_KEY);
    if(raw){ const c = JSON.parse(raw); if(c && c.mode && c.startedAt) return c; }
  }catch(e){}
  return null;
}
function saveCardioActive(){
  try{ if(cardio) localStorage.setItem(CARDIO_KEY, JSON.stringify(cardio)); else localStorage.removeItem(CARDIO_KEY); }catch(e){}
}

// ---------- formatação ----------
function fmtKm(km){ return (km || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtPace(secPerKm){
  if(!isFinite(secPerKm) || secPerKm <= 0 || secPerKm > 3600) return '–';
  const s = Math.round(secPerKm);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function cardioPace(sec, km){ return km > 0.02 ? sec / km : NaN; }
function cardioModeName(m){ return m === 'outdoor' ? 'Corrida ao ar livre' : 'Esteira'; }

// ---------- cálculo ao vivo ----------
function cardioAdvance(){
  if(!cardio || !cardio.runSince) return;
  const now = Date.now();
  const dt = (now - cardio.lastTick) / 1000;
  cardio.lastTick = now;
  if(cardio.mode === 'treadmill' && dt > 0 && dt < 6 * 3600) cardio.distM += cardio.speed / 3.6 * dt;
}
function cardioElapsed(){
  if(!cardio) return 0;
  return (cardio.accMs + (cardio.runSince ? Date.now() - cardio.runSince : 0)) / 1000;
}
// velocidade atual (km/h): esteira = a configurada; ao ar livre = últimos ~20 s
function cardioSpeedNow(){
  if(!cardio) return 0;
  if(cardio.mode === 'treadmill') return cardio.runSince ? cardio.speed : 0;
  if(!cardio.runSince) return 0;
  if(cardio.spd == null || cardioElapsed() - (cardio.spdT || 0) > 8) return 0; // sem fix recente
  return Math.max(0, cardio.spd) * 3.6;
}

function haversine(lat1, lon1, lat2, lon2){
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

// ---------- GPS ----------
// Como a distância é medida (o GPS do celular "treme" e isso inflava/encurtava tudo):
//  1. fixes com precisão pior que 25 m são ignorados (o primeiro precisa de ≤ 15 m);
//  2. as posições passam por um filtro de Kalman, que tira o zigue-zague do traçado;
//  3. saltos impossíveis (> 9 m/s) são descartados como erro de GPS;
//  4. a distância usa a velocidade medida pelo chip (efeito Doppler), muito mais exata que
//     subtrair posições; parado = não soma nada. Se o Doppler faltar, usa a posição filtrada;
//  5. trechos sem sinal (tela apagada etc.) entram em linha reta se forem plausíveis.
const GPS = { MAX_ACC: 25, FIRST_ACC: 15, GOOD_ACC: 12, MAX_SPEED: 9, STOP_SPEED: 0.6, KF_Q: 4, MIN_STEP: 4, GAP_S: 8, STALE_MS: 20000 };

function gpsStep(c, f, t){
  // f = { lat, lon, acc, speed, ts }   t = segundos de corrida ativa
  const g = c.gps = c.gps || { ok: 0, weak: 0, out: 0, gapSec: 0, weakRun: 0, outRun: 0 };
  const acc = Math.max(1, f.acc || 99);
  const needAcc = (!c.kf && c.route.length === 0 && t < 45) ? GPS.FIRST_ACC : GPS.MAX_ACC;
  if(acc > needAcc){ g.weak++; g.weakRun++; return 'weak'; }
  g.weakRun = 0;
  let k = c.kf;
  if(k && f.ts <= k.ts) return 'old';
  if(k){
    const dtk = Math.max(0.5, (f.ts - k.ts) / 1000);
    const jump = haversine(k.lat, k.lon, f.lat, f.lon);
    if(dtk <= 6 && jump > GPS.MAX_SPEED * dtk + 2 * acc + 2 * Math.sqrt(k.v)){
      g.out++; g.outRun++;
      if(g.outRun < 3) return 'outlier';
      // 3 leituras seguidas concordam no lugar novo: o antigo é que estava errado → recomeça daqui
      c.kf = null; c.lastFix = null; k = null;
    }
  }
  g.outRun = 0;
  if(!k){
    k = c.kf = { lat: f.lat, lon: f.lon, v: acc * acc, ts: f.ts };
  } else {
    k.v += Math.max(0, (f.ts - k.ts) / 1000) * GPS.KF_Q * GPS.KF_Q;
    const K = k.v / (k.v + acc * acc);
    k.lat += K * (f.lat - k.lat); k.lon += K * (f.lon - k.lon);
    k.v = (1 - K) * k.v; k.ts = f.ts;
  }
  const P = { lat: k.lat, lon: k.lon }, lf = c.lastFix;
  const sp = (typeof f.speed === 'number' && isFinite(f.speed) && f.speed >= 0 && f.speed < 20) ? f.speed : null;
  let inc = 0, inst = 0;
  if(!lf){
    c.anchor = { lat: P.lat, lon: P.lon }; c.dop = 0;
  } else {
    const dtF = (f.ts - lf.ts) / 1000;
    const dLast = haversine(lf.lat, lf.lon, P.lat, P.lon);
    if(dtF > GPS.GAP_S){
      g.gapSec += dtF;
      if(dLast / dtF <= 7) inc = dLast;          // trecho sem sinal: linha reta, se for plausível
      c.anchor = { lat: P.lat, lon: P.lon }; c.dop = 0;
      inst = dtF > 0 ? inc / dtF : 0;
    } else if(sp !== null){
      const sAvg = lf.spd != null ? (sp + lf.spd) / 2 : sp;
      inc = sAvg < GPS.STOP_SPEED ? 0 : sAvg * dtF;
      c.dop = (c.dop || 0) + inc;
      const d = haversine(c.anchor.lat, c.anchor.lon, P.lat, P.lon);
      if(d >= 20){
        if(c.dop < d * 0.5) inc += d - c.dop;      // Doppler diz que parou, mas a posição andou: confia na posição
        c.anchor = { lat: P.lat, lon: P.lon }; c.dop = 0;
      } else if(c.dop > 150){ c.anchor = { lat: P.lat, lon: P.lon }; c.dop = 0; }
      inst = sp < GPS.STOP_SPEED ? 0 : sp;
    } else {
      const d = haversine(c.anchor.lat, c.anchor.lon, P.lat, P.lon);
      if(d >= Math.max(12, 2 * Math.sqrt(k.v))){ inc = d; c.anchor = { lat: P.lat, lon: P.lon }; }
      inst = dtF > 0 ? dLast / dtF : 0;
      if(inst < 0.5) inst = 0;
    }
  }
  c.distM += inc;
  c.spd = c.spd == null ? inst : 0.7 * c.spd + 0.3 * inst; c.spdT = t;
  c.lastFix = { lat: P.lat, lon: P.lon, t, ts: f.ts, spd: sp };
  g.ok++;
  const lr = c.route[c.route.length - 1];
  if(!lr || haversine(lr[0], lr[1], P.lat, P.lon) >= GPS.MIN_STEP){
    c.route.push([Math.round(P.lat * 1e5) / 1e5, Math.round(P.lon * 1e5) / 1e5, Math.round(t), Math.round(c.distM)]);
  }
  return 'ok';
}

function startGeo(){
  if(cardioWatch !== null) return;
  if(!navigator.geolocation){ cardioGeo = 'indisponível neste aparelho'; return; }
  cardioGeo = 'procurando sinal…';
  try{
    cardioWatch = navigator.geolocation.watchPosition(onGeo, onGeoErr, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
  }catch(e){ cardioGeo = 'indisponível'; }
}
function stopGeo(){
  try{ if(cardioWatch !== null && navigator.geolocation) navigator.geolocation.clearWatch(cardioWatch); }catch(e){}
  cardioWatch = null;
}
function onGeoErr(err){
  cardioGeo = err && err.code === 1 ? 'permissão negada: libere a localização do site no Chrome' : 'sem sinal de GPS';
  updateCardioLive();
}
function onGeo(pos){
  if(!cardio || cardio.mode !== 'outdoor') return;
  const c = pos.coords, acc = c.accuracy || 99;
  const label = acc <= GPS.GOOD_ACC ? 'bom' : acc <= GPS.MAX_ACC ? 'médio' : 'fraco';
  if(!cardio.runSince){ cardioGeo = `sinal ${label} (±${Math.round(acc)} m)`; updateCardioLive(); return; }
  if(pos.timestamp && Date.now() - pos.timestamp > GPS.STALE_MS) return; // leitura velha em cache
  const r = gpsStep(cardio, { lat: c.latitude, lon: c.longitude, acc, speed: c.speed, ts: pos.timestamp || Date.now() }, cardioElapsed());
  cardioGeo = r === 'weak'
    ? (cardio.route.length === 0 ? `procurando sinal bom (±${Math.round(acc)} m)…` : `sinal fraco (±${Math.round(acc)} m): leitura ignorada`)
    : `sinal ${label} (±${Math.round(acc)} m)`;
  if(Date.now() - cardioSaveAt > 5000){ cardioSaveAt = Date.now(); saveCardioActive(); }
  updateCardioLive();
}

// ---------- tela ligada ----------
async function requestWake(){
  try{
    if(cardio && ui.cardioWake !== false && 'wakeLock' in navigator && !cardioWake){
      cardioWake = await navigator.wakeLock.request('screen');
      cardioWake.addEventListener('release', () => { cardioWake = null; });
    }
  }catch(e){}
}
function releaseWake(){ try{ if(cardioWake) cardioWake.release(); }catch(e){} cardioWake = null; }

// ---------- controle da sessão ----------
function startCardio(mode){
  const now = Date.now();
  cardio = { id: uid(), mode, startedAt: now, accMs: 0, runSince: now, lastTick: now,
    speed: mode === 'treadmill' ? (ui.cardioSpeed || 8) : 0, distM: 0, route: [], lastFix: null, kf: null, anchor: null, dop: 0, spd: null, bgSec: 0 };
  saveCardioActive();
  if(mode === 'outdoor') startGeo();
  requestWake();
  syncKeepAlive();
  renderCardio();
}
function resetGpsTrack(c){ c.lastFix = null; c.kf = null; c.anchor = null; c.dop = 0; c.spd = null; if(c.gps){ c.gps.weakRun = 0; c.gps.outRun = 0; } }
function pauseCardio(){
  if(!cardio || !cardio.runSince) return;
  cardioAdvance();
  cardio.accMs += Date.now() - cardio.runSince;
  cardio.runSince = null;
  saveCardioActive();
}
function resumeCardio(){
  if(!cardio || cardio.runSince) return;
  const now = Date.now();
  cardio.runSince = now; cardio.lastTick = now; resetGpsTrack(cardio);
  saveCardioActive();
}
function endCardioState(){
  stopGeo(); releaseWake();
  cardio = null; cardioGeo = '';
  saveCardioActive();
  syncKeepAlive();
}
// retoma depois de reabrir o app
function restoreCardio(){
  const c = loadCardioActive();
  if(!c) return;
  cardio = c;
  if(cardio.runSince) resetGpsTrack(cardio);
  if(cardio.mode === 'outdoor') startGeo();
  requestWake();
}

function simplifyRoute(route){
  if(route.length <= 300) return route;
  // Ramer–Douglas–Peucker (tolerância 2 m): mantém as curvas, tira só os pontos redundantes
  const lat0 = route[0][0], kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110540;
  const X = route.map(p => [p[1] * kx, p[0] * ky]);
  const keep = new Uint8Array(route.length); keep[0] = keep[route.length - 1] = 1;
  const stack = [[0, route.length - 1]];
  while(stack.length){
    const [i, j] = stack.pop();
    const [x1, y1] = X[i], [x2, y2] = X[j], dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy;
    let md = 0, mk = -1;
    for(let k = i + 1; k < j; k++){
      let t = len2 ? ((X[k][0] - x1) * dx + (X[k][1] - y1) * dy) / len2 : 0;
      t = Math.max(0, Math.min(1, t));
      const d = Math.hypot(X[k][0] - (x1 + t * dx), X[k][1] - (y1 + t * dy));
      if(d > md){ md = d; mk = k; }
    }
    if(md > 2 && mk > 0){ keep[mk] = 1; stack.push([i, mk], [mk, j]); }
  }
  let out = route.filter((_, i) => keep[i]);
  if(out.length > 1200){ const step = Math.ceil(out.length / 1200); const o2 = out.filter((_, i) => i % step === 0); if(o2[o2.length - 1] !== out[out.length - 1]) o2.push(out[out.length - 1]); out = o2; }
  return out;
}

function finishCardio(){
  if(!cardio) return;
  pauseCardio();
  const sec = Math.round(cardioElapsed());
  const kmCalc = cardio.distM / 1000;
  const isTread = cardio.mode === 'treadmill';
  showModal(`
    <h3>Finalizar ${isTread ? 'esteira' : 'corrida'}</h3>
    <p class="sheet-text">Tempo: <b>${esc(fmtElapsed(sec))}</b></p>
    ${(!isTread && ((cardio.gps && cardio.gps.gapSec > 20) || cardio.bgSec > 20)) ? `<p class="hint warn">O GPS ficou sem sinal por cerca de ${esc(fmtDurationText(Math.round(Math.max((cardio.gps && cardio.gps.gapSec) || 0, cardio.bgSec || 0))))} (tela apagada ou app em segundo plano). Esse trecho foi estimado em linha reta; se souber a distância real, corrija abaixo.</p>` : ''}
    <div class="lbl">${isTread ? 'Distância no visor da esteira (km)' : 'Distância (km)'}</div>
    <input class="field" type="number" id="cdKm" inputmode="decimal" step="0.01" value="${kmCalc > 0 ? kmCalc.toFixed(2) : ''}" placeholder="Ex.: 5,00" aria-label="Distância em quilômetros">
    <p class="hint" id="cdPace"></p>
    <div class="form-err" id="cdErr" role="alert"></div>
    <button class="btn primary block" id="cdSave">Salvar</button>
    <button class="btn ghost block" id="cdBack">Continuar treinando</button>
    <button class="btn ghost danger block" id="cdDiscard">Descartar</button>
  `, (m) => {
    const kmIn = m.querySelector('#cdKm'), paceEl = m.querySelector('#cdPace'), err = m.querySelector('#cdErr');
    const upd = () => { const km = num(kmIn.value); paceEl.textContent = km > 0 ? `Ritmo médio: ${fmtPace(sec / km)} min/km · ${fmtNum(km / (sec / 3600))} km/h` : ''; };
    kmIn.oninput = upd; upd();
    m.querySelector('#cdBack').onclick = () => { closeModal(); resumeCardio(); renderCardio(); };
    m.querySelector('#cdDiscard').onclick = () => {
      if(!confirm('Descartar esta sessão de cardio? Os dados não serão salvos.')) return;
      endCardioState(); closeModal(); renderCardio(); toast('Sessão descartada');
    };
    m.querySelector('#cdSave').onclick = () => {
      const km = num(kmIn.value);
      if(!(km > 0 && km < 400)){ err.textContent = 'Informe a distância percorrida.'; return; }
      if(sec < 10){ err.textContent = 'Sessão curta demais para salvar.'; return; }
      const rec = { id: cardio.id, mode: cardio.mode, date: new Date(cardio.startedAt).toISOString(), durationSeconds: sec, distanceKm: Math.round(km * 1000) / 1000 };
      if(cardio.mode === 'outdoor' && cardio.route.length > 1) rec.route = simplifyRoute(cardio.route);
      data.cardio.push(rec);
      save();
      endCardioState();
      closeModal();
      renderCardio();
      setTimeout(() => openCardioDetail(rec, true), 320);
    };
  }, { lock: true });
}

// ---------- mapa (OpenStreetMap + traçado) ----------
function mercator(lat, lon, z){
  const n = 256 * Math.pow(2, z), s = Math.sin(lat * Math.PI / 180);
  return [(lon + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n];
}
// follow: acompanha a última posição (ao vivo). Sem follow: enquadra a rota inteira.
function drawRouteMap(host, route, opts){
  opts = opts || {};
  const w = host.clientWidth || 340, h = opts.height || 240;
  host.style.height = h + 'px';
  host.innerHTML = '';
  const pts = route.map(p => [p[0], p[1]]);
  if(pts.length === 0){
    host.innerHTML = `<div class="map-empty">${icon('pulse', 26)}<span>${esc(opts.empty || 'A rota aparece aqui quando o GPS pegar sinal.')}</span></div>`;
    return;
  }
  let z = 16, cx, cy;
  if(opts.follow || pts.length === 1){
    const last = pts[pts.length - 1];
    [cx, cy] = mercator(last[0], last[1], z);
  } else {
    for(z = 17; z > 3; z--){
      const xs = [], ys = [];
      pts.forEach(p => { const m = mercator(p[0], p[1], z); xs.push(m[0]); ys.push(m[1]); });
      if(Math.max(...xs) - Math.min(...xs) <= w - 56 && Math.max(...ys) - Math.min(...ys) <= h - 56){
        cx = (Math.max(...xs) + Math.min(...xs)) / 2; cy = (Math.max(...ys) + Math.min(...ys)) / 2;
        break;
      }
    }
    if(cx === undefined){ z = 3; const m = mercator(pts[0][0], pts[0][1], z); cx = m[0]; cy = m[1]; }
  }
  const ox = cx - w / 2, oy = cy - h / 2, nTiles = Math.pow(2, z);
  const tiles = el('div', 'map-tiles');
  for(let tx = Math.floor(ox / 256); tx <= Math.floor((ox + w) / 256); tx++){
    for(let ty = Math.floor(oy / 256); ty <= Math.floor((oy + h) / 256); ty++){
      if(ty < 0 || ty >= nTiles) continue;
      const img = new Image();
      img.alt = ''; img.decoding = 'async'; img.draggable = false;
      img.style.left = (tx * 256 - ox) + 'px'; img.style.top = (ty * 256 - oy) + 'px';
      img.onerror = () => { img.style.display = 'none'; };
      img.src = `https://tile.openstreetmap.org/${z}/${((tx % nTiles) + nTiles) % nTiles}/${ty}.png`;
      tiles.appendChild(img);
    }
  }
  host.appendChild(tiles);
  const px = pts.map(p => { const m = mercator(p[0], p[1], z); return [m[0] - ox, m[1] - oy]; });
  const d = px.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const a = px[0], b = px[px.length - 1];
  const svg = `<svg class="map-route" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
    ${px.length > 1 ? `<polyline points="${d}" class="route-casing"/><polyline points="${d}" class="route-line"/>` : ''}
    <circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="6" class="route-start"/>
    <circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="7" class="route-end"/></svg>`;
  host.insertAdjacentHTML('beforeend', svg);
  host.insertAdjacentHTML('beforeend', '<span class="map-credit">© OpenStreetMap</span>');
}

// parciais por km (corrida ao ar livre)
function cardioSplits(route){
  const out = [];
  if(!route || route.length < 2) return out;
  let k = 1, prevT = 0;
  for(let i = 1; i < route.length; i++){
    const [, , t0, d0] = route[i - 1], [, , t1, d1] = route[i];
    while(d1 >= k * 1000 && d1 > d0){
      const t = t0 + (k * 1000 - d0) / (d1 - d0) * (t1 - t0);
      out.push({ label: String(k), sec: t - prevT, pace: t - prevT });
      prevT = t; k++;
    }
  }
  const last = route[route.length - 1], rem = last[3] - (k - 1) * 1000;
  if(rem >= 80){ const sec = last[2] - prevT; out.push({ label: `${k - 1}+`, sec, pace: sec / (rem / 1000), partial: true, km: rem / 1000 }); }
  return out;
}

// ---------- detalhe de uma sessão ----------
function openCardioDetail(s, justSaved){
  const km = s.distanceKm, sec = s.durationSeconds;
  const pace = sec / km, speed = km / (sec / 3600);
  const d = new Date(s.date);
  const dateTxt = `${fmtDayLong(s.date)} às ${fmtTimeOfDay(d.getTime())}`;
  const splits = cardioSplits(s.route);
  const fastest = splits.length ? Math.min(...splits.filter(x => !x.partial).map(x => x.pace)) : NaN;
  const slowest = splits.length ? Math.max(...splits.map(x => x.pace)) : NaN;
  showModal(`
    <h3>${justSaved ? 'Sessão salva' : esc(cardioModeName(s.mode))}</h3>
    <p class="sheet-text">${esc(cardioModeName(s.mode))} · ${esc(dateTxt)}</p>
    <div class="cd-stats">
      <div><b>${esc(fmtKm(km))}</b><span>km</span></div>
      <div><b>${esc(fmtElapsed(sec))}</b><span>tempo</span></div>
      <div><b>${esc(fmtPace(pace))}</b><span>ritmo médio (min/km)</span></div>
      <div><b>${esc(fmtNum(speed))}</b><span>km/h médio</span></div>
    </div>
    ${s.route && s.route.length > 1 ? '<div class="map" id="cdMap"></div>' : ''}
    ${splits.length ? `<div class="lbl">Parciais por km</div><div class="splits">${splits.map(x => {
      const span = (slowest - fastest) || 1;
      const wpct = x.partial ? 40 : 40 + 60 * (1 - (x.pace - fastest) / span);
      return `<div class="split"><span class="split-k">${esc(x.label)}</span><span class="split-bar"><i style="width:${Math.max(18, Math.min(100, wpct)).toFixed(0)}%"></i></span><span class="split-p">${esc(fmtPace(x.pace))}</span></div>`;
    }).join('')}</div>` : ''}
    <button class="btn ghost danger block" id="cdDel">Excluir sessão</button>
    <button class="btn primary block" id="cdOk">Fechar</button>
  `, (m) => {
    const host = m.querySelector('#cdMap');
    if(host) setTimeout(() => drawRouteMap(host, s.route, { height: 240 }), 60);
    m.querySelector('#cdOk').onclick = closeModal;
    m.querySelector('#cdDel').onclick = () => {
      const snapshot = JSON.stringify(data.cardio);
      data.cardio = data.cardio.filter(x => x.id !== s.id);
      save(); closeModal(); if(currentNav === 'cardio') renderCardio();
      toast('Sessão excluída', { duration: 8000, action: { label: 'Desfazer', fn: () => { data.cardio = JSON.parse(snapshot); save(); if(currentNav === 'cardio') renderCardio(); } } });
    };
  });
}

// ---------- tela ----------
function renderCardio(){
  const root = $('#screen-cardio');
  if(!root) return;
  if(currentNav !== 'cardio') return;
  root.innerHTML = '';
  if(cardio){ renderCardioLive(root); return; }

  root.appendChild(segmented([['treadmill', 'Esteira'], ['outdoor', 'Ao ar livre']], ui.cardioMode, v => { ui.cardioMode = v; saveUI(); desc.innerHTML = descHtml(); }, 'Modalidade'));
  const descHtml = () => ui.cardioMode === 'outdoor'
    ? `<b>Corrida ao ar livre</b><span>Usa o GPS do celular: mostra a rota no mapa, a distância, o tempo e o ritmo, como o Strava. Antes de largar, espere o sinal ficar “bom” e deixe o app aberto com a tela ligada: com a tela apagada o Chrome pausa o GPS.</span>`
    : `<b>Esteira</b><span>Cronômetro com a velocidade que você ajusta aqui. A distância é calculada pelo tempo e pela velocidade, e você confere com o visor da esteira ao finalizar.</span>`;
  const desc = el('div', 'cd-desc', descHtml());
  root.appendChild(desc);
  const go = el('button', 'btn primary block', `${icon('play', 18)}Iniciar`);
  go.type = 'button';
  go.onclick = () => {
    if(ui.cardioMode === 'outdoor' && !navigator.geolocation){ toast('Este aparelho não oferece GPS ao navegador.'); return; }
    startCardio(ui.cardioMode);
  };
  root.appendChild(go);

  // resumo dos últimos 30 dias
  const since = Date.now() - 30 * 86400000;
  const recent = data.cardio.filter(s => new Date(s.date).getTime() >= since);
  const totKm = recent.reduce((n, s) => n + s.distanceKm, 0), totSec = recent.reduce((n, s) => n + s.durationSeconds, 0);
  if(data.cardio.length){
    const kp = el('section', 'summary');
    kp.innerHTML = `<h2 class="section-title">Últimos 30 dias</h2><div class="kpis">
      <div class="kpi"><span class="kpi-v">${recent.length}</span><span class="kpi-l">${pluralize(recent.length, 'sessão', 'sessões')}</span></div>
      <div class="kpi"><span class="kpi-v">${esc(fmtKm(totKm))}</span><span class="kpi-l">km percorridos</span></div>
      <div class="kpi"><span class="kpi-v">${esc(fmtDurationText(totSec))}</span><span class="kpi-l">de cardio</span></div>
      <div class="kpi"><span class="kpi-v">${esc(totKm > 0 ? fmtPace(totSec / totKm) : '–')}</span><span class="kpi-l">ritmo médio (min/km)</span></div></div>`;
    root.appendChild(kp);

    root.appendChild(el('h2', 'section-title', 'Histórico de cardio'));
    const list = el('div', 'rows');
    [...data.cardio].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 30).forEach(s => {
      const b = el('button', 'row');
      b.type = 'button';
      b.innerHTML = `<span class="cd-ic ${s.mode}">${icon(s.mode === 'outdoor' ? 'route' : 'pulse', 22)}</span>
        <span class="row-main"><span class="row-t">${esc(fmtKm(s.distanceKm))} km · ${esc(fmtElapsed(s.durationSeconds))}</span>
        <span class="row-s">${esc(cardioModeName(s.mode))} · ${esc(fmtDayLong(s.date))}</span></span>
        <span class="since"><span class="n">${esc(fmtPace(s.durationSeconds / s.distanceKm))}</span><span class="u">/km</span></span>`;
      b.onclick = () => openCardioDetail(s);
      list.appendChild(b);
    });
    root.appendChild(list);
  } else {
    root.appendChild(el('p', 'hint', 'Seus treinos de cardio aparecem aqui, com ritmo médio e, na corrida ao ar livre, a rota no mapa.'));
  }
}

function renderCardioLive(root){
  const outdoor = cardio.mode === 'outdoor';
  root.innerHTML = `
    <div class="cv-mode">${esc(cardioModeName(cardio.mode))}<span id="cvState"></span></div>
    <div class="cv-clock" id="cvTime">00:00</div>
    <div class="cv-stats">
      <div><b id="cvDist">0,00</b><span>km</span></div>
      <div><b id="cvSpeed">0,0</b><span>km/h</span></div>
      <div><b id="cvPace">–</b><span>ritmo médio</span></div>
    </div>
    ${outdoor ? `<div class="map" id="cvMap"></div><div class="cv-geo" id="cvGeo"></div>` : `
      <div class="cv-speed">
        <button type="button" class="btn ghost" data-d="-0.5" aria-label="Diminuir 0,5 km/h">−0,5</button>
        <button type="button" class="btn ghost" data-d="-0.1" aria-label="Diminuir 0,1 km/h">−0,1</button>
        <span class="cv-speed-l">velocidade</span>
        <button type="button" class="btn ghost" data-d="0.1" aria-label="Aumentar 0,1 km/h">+0,1</button>
        <button type="button" class="btn ghost" data-d="0.5" aria-label="Aumentar 0,5 km/h">+0,5</button>
      </div>`}
    <div class="cv-actions">
      <button type="button" class="btn ghost grow" id="cvPause"></button>
      <button type="button" class="btn primary grow" id="cvFinish">Finalizar</button>
    </div>
    <label class="cv-wake"><input type="checkbox" id="cvWake"> Manter a tela ligada</label>`;
  const pause = root.querySelector('#cvPause');
  pause.onclick = () => { if(cardio.runSince) pauseCardio(); else { resumeCardio(); requestWake(); } updateCardioLive(true); };
  root.querySelector('#cvFinish').onclick = finishCardio;
  const wake = root.querySelector('#cvWake');
  wake.checked = ui.cardioWake !== false;
  wake.onchange = () => { ui.cardioWake = wake.checked; saveUI(); if(wake.checked) requestWake(); else releaseWake(); };
  root.querySelectorAll('.cv-speed [data-d]').forEach(b => {
    b.onclick = () => {
      cardioAdvance();
      cardio.speed = Math.max(0, Math.min(25, Math.round((cardio.speed + parseFloat(b.dataset.d)) * 10) / 10));
      ui.cardioSpeed = cardio.speed; saveUI(); saveCardioActive();
      updateCardioLive();
    };
  });
  cardioMapAt = 0;
  updateCardioLive(true);
}

// atualiza os contadores a cada segundo (sem recriar a tela)
function updateCardioLive(force){
  if(!cardio) return;
  cardioAdvance();
  if(currentNav !== 'cardio') return;
  const $$ = id => document.getElementById(id);
  if(!$$('cvTime')) return;
  const sec = cardioElapsed(), km = cardio.distM / 1000;
  $$('cvTime').textContent = fmtElapsed(sec);
  $$('cvDist').textContent = fmtKm(km);
  const sp = cardioSpeedNow();
  $$('cvSpeed').textContent = (Math.round(sp * 10) / 10).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  $$('cvPace').textContent = fmtPace(cardioPace(sec, km));
  $$('cvState').textContent = cardio.runSince ? '' : ' · pausado';
  $$('cvPause').innerHTML = cardio.runSince ? `${icon('pause', 18)}Pausar` : `${icon('play', 18)}Retomar`;
  if(cardio.mode === 'outdoor'){
    const g = $$('cvGeo'); if(g) g.textContent = 'GPS: ' + (cardioGeo || 'aguardando…');
    const host = $$('cvMap');
    if(host && (force || Date.now() - cardioMapAt > 4000)){
      cardioMapAt = Date.now();
      drawRouteMap(host, cardio.route, { follow: true, height: 250 });
    }
  }
  if(cardio.mode === 'treadmill') $$('cvSpeed').textContent = cardio.speed.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

const APP_VERSION = '6.9.0';

// ---------- ATUALIZAÇÃO AUTOMÁTICA ----------
function canReloadNow(){ return !logState && !$('#modalBg').classList.contains('show'); }
function offerReload(){
  toast('Nova versão do app pronta.', { duration: 12000, action: { label: 'Atualizar', fn: () => location.reload() } });
}
// O service worker avisa quando uma versão nova assume o controle.
function onSwMessage(ev){
  const msg = ev.data;
  if(!msg || msg.type !== 'sw-activated' || msg.version === APP_VERSION) return;
  let done = null;
  try{ done = sessionStorage.getItem('treino-reloaded'); }catch(e){}
  if(done === msg.version) return; // já recarregou para esta versão
  if(canReloadNow()){
    try{ sessionStorage.setItem('treino-reloaded', msg.version); }catch(e){}
    location.reload();
  } else {
    offerReload(); // há treino em andamento: o rascunho fica salvo, mas não interrompe você
  }
}
function initUpdates(){
  if(!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('message', onSwMessage);
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
      const check = () => reg.update().catch(() => {});
      check(); // confere a cada abertura
      document.addEventListener('visibilitychange', () => { if(!document.hidden) check(); });
    }).catch(() => {});
  });
}

// ---------- INÍCIO ----------
function initApp(){
  document.body.classList.add('boot'); // o disco do treino gira uma vez ao abrir o app
  setTimeout(() => document.body.classList.remove('boot'), 1600);
  initSheet();
  initRestBar();
  initNav();

  let resizeT = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { if(currentNav === 'progress' && progressRedraw) progressRedraw(false); }, 200);
  });

  try{
    const rawRest = localStorage.getItem(REST_KEY);
    if(rawRest){
      const stored = JSON.parse(rawRest);
      if(stored && stored.running){
        restTimer = stored;
        if(Date.now() >= restTimer.endTime) onRestTimerEnd();
        else { renderRestBar(); syncRestToSW(); }
      }
    }
  }catch(e){}

  restoreCardio();
  const draft = loadDraft();
  if(draft && dayById(draft.dayId)){
    logState = draft;
    if(!logState.startedAt){ logState.startedAt = Date.now(); saveDraft(); } // rascunhos antigos sem horário de início
    const day = dayById(draft.dayId);
    setNav('log', { back: true, title: day.name, sub: 'Continuando sessão em andamento' });
    toast('Rascunho restaurado');
  } else {
    if(draft) clearDraft();
    setNav('home');
  }
  checkStaleWorkout();
  initUpdates();
}
initApp();
