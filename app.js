// المصحف بالقراءات العشر — الموقع.
// البيانات: data/riwayat.json (سجل الروايات) و data/m/<مصحف>.json يُنزَّل عند اختيار الرواية ويُحفظ للاستخدام دون اتصال.
// لإضافة رواية: ضع ملف مصحفها في data/m/ واجعل status لها "ready" في السجل — لا تغيير في هذا الملف.
'use strict';
const featureOn = k => !window.Q10Features || window.Q10Features.enabled(k);
const $ = (id) => document.getElementById(id);
const ar = (n) => String(n).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c]);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MARK = /^[ۖ-ۜ۞۩]+$/u, QM = /^[ۖ-ۭ۞۩]+$/u;
const sourceScript = id => ['susi', 'bazzi', 'qunbul'].includes(id);
// خطوط الرواة (البزي، قنبل، السوسي): التنوين المفتوح بالرموز القديمة نفسها في الخط؛ رموز U+08F0–08F2 تكسر الاتصال وتراكب الحركات على iOS
const srcTan = (t) => t.replace(/\u08F0/g, '\u0657').replace(/\u08F1/g, '\u065E').replace(/\u08F2/g, '\u0656');
const qd = (t) => { if (sourceScript(RWV?.id)) return srcTan(t); t = t.replace(/ے/g, 'ى').replace(/ٞ/g, 'ࣱ').replace(/ٗ(?=[\u06D6-\u06ED]*$)/g, 'ࣰ').replace(/ٖ(?=[\u06D6-\u06ED]*$)/g, 'ࣲ'); return (typeof SET !== 'undefined' && SET.openTan && SET.font !== 'sys') ? v22T(t) : t.replace(/ࣰ/g, 'ً').replace(/ࣱ/g, 'ٌ').replace(/ࣲ/g, 'ٍ'); };
// خط المجمع V22 يرمّز التنوين المتتابع بـ ٗ ٞ ٖ (لا يدعم U+08F0-08F2 فيختفي التنوين)
const v22T = (t) => (typeof SET !== 'undefined' && (SET.font === 'HafsV22' || (/^QCF/.test(SET.font) && !qcfOn())) ? t.replace(/\u08F0/g, '\u0657').replace(/\u08F1/g, '\u065E').replace(/\u08F2/g, '\u0656').replace(/\u06E3/g, '\u06DC') : t);   // السين الصغيرة تحت الصاد (ٱلْمُصَۣيْطِرُونَ): رمزها في خط المجمع V22 هو U+06DC
const ayn = (a) => '<span class="nb">' + ar(a) + '</span>';
const LS = { get(k, d) { try { const v = localStorage.getItem('q10.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('q10.' + k, JSON.stringify(v)); } catch (e) {} } };
// مخزن البيانات ثابت الاسم: لا يُحذف مع تحديثات البرمجة. وما تغيّر من الملفات يُعرف ببصمته في data/ver.json (يكتبها سكربت النشر)،
// فلا يُعاد تنزيل ملف إلا إذا تغيّرت بصمته.
const CACHE = 'q10-data-v89';
let DV = null; const DVS = LS.get('dv', {}); // البصمات المنشورة، وبصمة كل ملف محفوظ في الجهاز
const verP = (async () => { try { const r = await fetch('data/ver.json', { cache: 'no-cache' }); if (r.ok) DV = await r.json(); } catch (e) {} })();
const dvSet = (url) => { if (DV && DV[url] && DVS[url] !== DV[url]) { DVS[url] = DV[url]; LS.set('dv', DVS); } };
try { caches.keys().then((ks) => ks.forEach((k) => { if (k.startsWith('q10-data-') && k !== CACHE) caches.delete(k); })); } catch (e) {}

let QIR = LS.get('qir', false); // false: مصحف حفص فقط، true: مصحف القراءات العشر
// المصحف المنفرد: رواية واحدة بنصها وخطها وحدها، بلا قراءات أخرى ولا أدوات مقارنة
let SOLO = LS.get('solo', null);
const soloX = () => !!SOLO && SOLO !== 'hafs';
// المصاحف المنفردة: لكل راوٍ مصحفه بنصه، ومن لا نص مستقلًا له يُفتح على نص إمامه بفرشه هو؛ والإتاحة من لوحة الإدارة (rw_<id>)
const SOLO_NOTEXT = (r) => (r.mushaf === 'sila' && r.id !== 'qalun') || r.mushaf === 'yaqub' || r.mushaf === 'khalaf10';
const soloE = (id) => { const r = id && RWS.get(id); return r && r.q ? r : null; };
const soloRid = () => SOLO;
const soloWs = (ss) => { const r = SOLO && soloE(SOLO); if (!ss || !r) return ss; const n = r.focus || [r.n]; const f = ss.filter((i) => n.some((x) => (M.sites[i].r || '').includes(x))); return f.length ? f : undefined; };
const rwOn = (id) => !!(window.Q10Features && window.Q10Features.on && window.Q10Features.on('rw_' + id));
const soloOk = (r) => !!r && r.status === 'ready' && !SOLO_NOTEXT(r) && (r.solo === true || rwOn(r.id) || !!window.Q10_PREVIEW);
function soloUI() { const r = soloE(SOLO); document.body.classList.toggle('solo', !!SOLO); document.body.classList.toggle('unrev', !!r && r.solo !== true && !rwOn(r.id)); if (SOLO) { $('bQir').textContent = 'البوابة'; $('bQir').setAttribute('aria-label', 'العودة إلى بوابة المصاحف'); } }
function openSolo(id) { SOLO = id; LS.set('solo', id); QIR = false; LS.set('qir', false); document.body.classList.add('hafsOnly'); soloUI(); return openRw(soloRid()); }
let skL = new Set(); let REG, B, M = null, RWV = null; // السجل، بيانات حفص، المصحف الحالي، الرواية الحالية
const RWS = new Map(); // id -> {q, ...}
const st = { page: LS.get('page', 1), mode: 'show', revealed: new Set(), marks: new Map(), last: null, showAll: false, part: null };
const isHidden = (key) => st.mode === 'mem' && !st.showAll && !st.revealed.has(key);
const pop = $('pop');

// ===== التنزيل والحفظ =====
async function getJSON(url) {
  // سجل الروايات يُجلب من الشبكة أولًا ليظهر كل مصحف جديد، وعند انقطاع الاتصال من المحفوظ
  if (url === 'data/riwayat.json') { try { const r = await fetch(url, { cache: 'no-cache' }); if (r.ok) { try { await (await caches.open(CACHE)).put(url, r.clone()); } catch (e) {} return r.json(); } } catch (e) {} }
  await verP;
  try { if ('caches' in window) { const c = await caches.open(CACHE); const hit = await c.match(url);
    // المحفوظ قبل نظام البصمات يُعدّ حديثًا (لم تتغير البيانات منذ آخر تنزيل)، ويُعاد تنزيل الملف إذا تغيّرت بصمته فقط
    if (hit && (!DV || !DV[url] || !DVS[url] || DVS[url] === DV[url])) { dvSet(url); return hit.json(); } } } catch (e) {}
  let r; try { r = await fetch(url, { cache: 'no-cache' }); } catch (e) { r = null; }
  if (!r || !r.ok) { try { const hit = await (await caches.open(CACHE)).match(url); if (hit) return hit.json(); } catch (e) {} throw new Error(url + ' ' + (r ? r.status : 'offline')); }
  try { if ('caches' in window) { const c = await caches.open(CACHE); await c.put(url, r.clone()); dvSet(url); } } catch (e) {}
  return r.json();
}
async function isSaved(url) { try { return 'caches' in window && !!(await (await caches.open(CACHE)).match(url)); } catch (e) { return false; } }
const mushafCache = {};
async function loadMushaf(name) {
  if (name === 'base') return B;
  if (!mushafCache[name]) { toast('جارٍ تنزيل المصحف…', 0); mushafCache[name] = await getJSON('data/m/' + name + '.json'); hideToast(); }
  return mushafCache[name];
}

// ===== فهارس حفص =====
let ayahStart, ayahIdx, pageFirst;
function edPages() { // أول آية في كل صفحة بحسب الطبعة المختارة
  const P = B.lines && B.lines[SET.layout];
  pageFirst = P ? P.map((L) => ayahAtWord(lnStart(L))) : B.pageStarts.map(([s, a]) => ayahIdx.get(s + ':' + a));
}
function indexBase() {
  ayahStart = []; let w = 0;
  for (const [, , t] of B.ayahs) { ayahStart.push(w); for (const tk of t.split(' ')) if (!MARK.test(tk)) w++; }
  ayahIdx = new Map(B.ayahs.map((x, i) => [x[0] + ':' + x[1], i]));
  edPages();
}
const juzOf = (i) => { let j = 0; B.juzStarts.forEach(([s, a], k) => { if (ayahIdx.get(s + ':' + a) <= i) j = k; }); return j + 1; };
function pageOfAyah(i) { let p = 1; for (let k = 0; k < 604; k++) if (pageFirst[k] <= i) p = k + 1; return p; }

// ===== مصحف الرواية =====
let qStart = [], QCOL = new Set(), QSILA = new Set();
// ضبط التنوين للعرض في نصوص الروايات المفكوكة (v273): «ـًٔا» تُكتب همزةً ثم تنوينًا (متتابعًا قبل الإدغام والإخفاء)، وتنوين قبل الباء بلا ميم إقلاب يُضاف له. لا يُغيَّر ملف المصحف.
const TZH = /^[ء-اٱهعحغخـࡱࡲࡵ]/;
function fixTanM(ay) {
  if (!ay || ay.__tan) return; const OPN = { 'ً': 'ࣰ', 'ٌ': 'ࣱ', 'ٍ': 'ࣲ' };
  const first = (t) => { for (const x of t.split(' ')) if (!MARK.test(x)) return x.replace(/^[^ء-يـٱ-ۓࡰ-ࢀ]+/, ''); return ''; };
  for (let i = 0; i < ay.length; i++) {
    const toks = ay[i][2].split(' '); let ch = false;
    for (let j = 0; j < toks.length; j++) {
      const tk = toks[j]; if (MARK.test(tk) || !/[ً-ٍ]/.test(tk)) continue;
      let nx = ''; for (let x = j + 1; x < toks.length; x++) if (!MARK.test(toks[x])) { nx = toks[x]; break; }
      if (!nx && ay[i + 1] && ay[i + 1][0] === ay[i][0]) nx = first(ay[i + 1][2]);
      nx = nx.replace(/^[^ء-يـٱ-ۓࡰ-ࢀ]+/, '');
      let t = tk;
      if (/ـ[ً-ٍ]ٔ/.test(t)) { t = t.replace(/ـ([ً-ٍ])ٔ/, 'ـٔ$1'); if (nx && !TZH.test(nx) && nx[0] !== 'ب') t = t.replace(/[ً-ٍ]/, (c) => OPN[c]); }
      if (nx && nx[0] === 'ب' && !/[ۭۢ]/.test(t)) t = t.replace(/([ً-ٍ])/, (c) => c + (c === 'ٍ' ? 'ۭ' : 'ۢ'));
      if (t !== tk) { toks[j] = t; ch = true; }
    }
    if (ch) ay[i][2] = toks.join(' ');
  }
  ay.__tan = 1;
}
function indexM() { if (!sourceScript(RWV && RWV.id)) fixTanM(M.ayahs); KMC.clear(); KSM.clear(); KMI = null; QCOL = new Set(M.col || []); QSILA = new Set(M.sila || []); qStart = []; let w = 0; for (const [, , t] of M.ayahs) { qStart.push(w); for (const tk of t.split(' ')) if (!QM.test(tk)) w++; } }
function qAyahAt(w) { let lo = 0, hi = qStart.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (qStart[m] <= w) lo = m; else hi = m - 1; } return lo; }
// علامة السكت: «س» حمراء صغيرة فوق موضعه — لام التعريف أول الكلمة، أو «شيء» وسطها، وإلا آخر الكلمة (ساكن قبل همز)
const skMark = (t) => '<i class="sk ' + (/^[وفبكل]?[ٱا]\S?ل[ْۡ]?[أإآءٔ]/u.test(t) ? 'skr' : /شَ?[ىي][ْۡ]?ء/u.test(t) ? 'skc' : 'skl') + '">س</i>';
// مواقف القراءة: لكل نوع (حفظ، مراجعة، تلاوة، تدبر) موقف واحد بلونه؛ الضغط على رقم الآية يختار النوع، وتُدار من «العلامات والملاحظات»
const SKINDS = [['hifz', 'حفظ', '#1f5fbf'], ['mur', 'مراجعة', '#c0392b'], ['til', 'تلاوة', '#1f7a5a'], ['tad', 'تدبر', '#8e44ad']];
let STOPS = LS.get('stops', {}); const SCOL = LS.get('stopColors', {});
{ const o = LS.get('stop', null); if (o && !Object.keys(STOPS).length) { STOPS.til = o; LS.set('stops', STOPS); } }
const sCol = (id) => SCOL[id] || SKINDS.find((x) => x[0] === id)[2];
const sName = (id) => SKINDS.find((x) => x[0] === id)[1];
const stopAt = (k) => Object.keys(STOPS).find((id) => STOPS[id] && STOPS[id].k === k && STOPS[id].rw === RWV.id);
// ===== شواهد الشاطبية والدرّة على الآية (تجربة: الفاتحة) =====
const SHD = { verses: {}, ayat: {}, loc: {}, rules: null }, SHJ = new Map();
// Share the same request between background loading and a tap on a witness.
function loadShw(j) {
  if (!SHJ.has(j)) {
    const part = 'data/shawahid/j' + String(j).padStart(2, '0') + '.json';
    SHJ.set(j, Promise.all([
      getJSON(part),
      SHD.rules ? null : getJSON('data/shawahid/rules.json')
    ]).then(([d, rules]) => {
      if (rules) { SHD.rules = rules.rules; Object.assign(SHD.verses, rules.verses); }
      Object.assign(SHD.verses, d.verses); Object.assign(SHD.ayat, d.ayat);
      kcIndex(d.ayat); KMC.clear(); if (typeof SET !== 'undefined' && SET.col && Math.abs(B.juzByPage[st.page - 1] - j) <= 1) requestAnimationFrame(render);
      for (const [m, mp] of Object.entries(d.loc || {})) Object.assign(SHD.loc[m] ||= {}, mp);
      if (B.juzByPage[st.page - 1] === j && st.mode === 'show' && !$('sheet').classList.contains('show') && !pop.classList.contains('show')) render();
      return true;
    }).catch(() => { SHJ.delete(j); return false; }));
  }
  return SHJ.get(j);
}
// ===== ألوان الأحكام: مفتاح واحد لكل المصاحف (القيم في app.css: --k-…) =====
const KC = [["imala", "الإمالة الكبرى", "محلها والرواة وطريق الوجه"], ["taqlil", "التقليل (الإمالة الصغرى)", "محله والرواة وطريق الوجه"], ["fath", "الفتح مقابل الإمالة أو التقليل", "في موضع الخلاف المسجّل فقط"], ["madd", "المد والقصر", "نوع المد ومقداره (قصر، توسط، إشباع). المنفصل غير ملوّن"], ["tasheel", "تسهيل الهمزة", "الهمزة المسهّلة ومعها الإدخال إن اجتمع"], ["ibdal", "إبدال الهمزة", "الحرف المبدل وطريقة الأداء"], ["naql", "نقل حركة الهمزة", "الحركة والحرف المنقولة إليه"], ["idkhal", "الإدخال بين الهمزتين", "ألف الإدخال مع التسهيل أو التحقيق"], ["tahqiq", "تحقيق الهمز في موضع الخلاف", "الهمزة المحققة وطريق الوجه"], ["idgham", "الإدغام", "الحرفان ونوع الإدغام"], ["izhar", "الإظهار في موضع الخلاف", "الحرفان وطريق الإظهار"], ["sila", "الصلة", "ميم الجمع أو هاء الكناية"], ["sakt", "السكت", "موضع السكت ووجهه"], ["farsh", "فرش الحروف", "اللفظ والوجه ومن قرأ به"], ["ikhfa", "الإخفاء في موضع الخلاف", "الحرفان وطريق الإخفاء"], ["ghunna", "الغنة أو تركها", "الوجه الفعلي"], ["tarqiq", "الترقيق", "الحرف المرقق كالراء"], ["tafkhim", "التفخيم أو التغليظ", "الحرف ووجهه كتغليظ اللام"], ["yaidafa", "ياءات الإضافة", "فتح الياء أو إسكانها"], ["zawaid", "ياءات الزوائد", "إثبات الياء أو حذفها وصلًا ووقفًا"], ["waqf", "الوقف والابتداء", "ما يثبت في الوقف أو الابتداء"], ["bayn", "أوجه ما بين السور", "البسملة أو السكت أو الوصل"], ["ishmam", "الإشمام والروم", "تسمية الوجه بجانب العلامة"]];
const KCN = Object.fromEntries(KC.map(([k, n]) => [k, n]));
function kcOfEntry(e) {
  const w = e.w || '', L = (e.r || []).map((x) => x[0]).join(' | '), out = [];
  if (/^(sad|qila|hila)$/.test(e.rule || '')) return ['ishmam'];
  if (!/^أصول:/.test(w)) return ['farsh'];
  if (/ياءات الإضافة/.test(w)) return ['yaidafa'];
  if (/الزوائد/.test(w)) return ['zawaid'];
  if (/الإدغام/.test(w)) return ['idgham'];
  if (/الإمالة/.test(w)) { if (/بالإمالة|إمالة كبرى|بالإضجاع|بإمالة/.test(L)) out.push('imala'); if (/تقليل|بين اللفظين/.test(L)) out.push('taqlil'); return out.length ? out : ['imala']; }
  if (/المد المنفصل/.test(w)) return [];
  if (/مد/.test(w)) return ['madd'];
  if (/ميم الجمع|هاء الكناية/.test(w)) return ['sila'];
  if (/النقل/.test(w)) { out.push('naql'); if (/سكت/.test(L)) out.push('sakt'); return out; }
  if (/الهمزتان/.test(w)) { out.push('tasheel'); if (/إدخال/.test(L)) out.push('idkhal'); return out; }
  if (/وقف|الوقف/.test(w)) return ['waqf'];
  if (/النبيء/.test(w)) return ['tahqiq'];
  if (/الهمز المفرد الساكن/.test(w)) return ['ibdal'];
  if (/الهمز/.test(w)) return [/تسهيل|بين بين/.test(L) ? 'tasheel' : 'ibdal'];
  return ['farsh'];
}
function kcFace(e, rid) {   // حكم الوجه الذي تقرأ به الرواية المعروضة؛ الوجه الأصلي (فتح، تحقيق، إظهار، قصر…) لا يُلوَّن
  const f = (e.r || []).find((x) => x[1].includes(rid)); if (!f) return [];
  const w = e.w || '', L = f[0], out = [], asHafs = f[1].includes('hafs'); // الفرش والياءات تُلوَّن حيث تخالف الروايةُ حفصًا فقط
  if (/^(sad|qila|hila)$/.test(e.rule || '')) return /إشمام/.test(L) ? ['ishmam'] : asHafs ? [] : ['farsh'];
  if (!/^أصول:/.test(w)) return asHafs ? [] : ['farsh'];
  if (/ياءات الإضافة/.test(w)) return asHafs ? [] : ['yaidafa'];
  if (/الزوائد/.test(w)) return /إثبات|بإثبات/.test(L) && !asHafs ? ['zawaid'] : [];
  if (/الإمالة/.test(w)) { if (/إمالة|بالإضجاع/.test(L)) out.push('imala'); if (/تقليل|بين اللفظين/.test(L)) out.push('taqlil'); return out; }
  if (/الإدغام/.test(w)) return /إدغام/.test(L) ? ['idgham'] : [];
  if (/المد المنفصل/.test(w)) return [];
  if (/مد/.test(w)) return /إشباع|توسط|حركات|طول/.test(L) ? ['madd'] : [];
  if (/ميم الجمع|هاء الكناية/.test(w)) return /صلة|بالصلة|إشباع|بضم الميم/.test(L) && !/بلا صلة/.test(L) ? ['sila'] : [];
  if (/النقل/.test(w)) { if (/نقل/.test(L) && !/بلا نقل/.test(L)) out.push('naql'); if (/سكت/.test(L) && !/ولا سكت|بلا سكت/.test(L)) out.push('sakt'); return out; }
  if (/وقف|الوقف/.test(w)) return /^بالتحقيق$/.test(L) || /بغير ألف/.test(L) && rid === 'hafs' ? [] : ['waqf'];
  if (/الهمز/.test(w)) {
    if (/تسهيل|بين بين/.test(L)) out.push('tasheel');
    if (/إدخال/.test(L) && !/بلا إدخال/.test(L)) out.push('idkhal');
    if (/إبدال|بإبدال|ياءً|واوًا|بحذف/.test(L)) out.push('ibdal');
    if (!out.length && /النبيء/.test(w) && /بالهمز/.test(L)) out.push('tahqiq');
    return out;
  }
  if (/هاء الضمير/.test(w)) return /بضم/.test(L) && !asHafs ? ['farsh'] : [];
  return [];
}
const KCE = new Map(); // رقم الكلمة في متن حفص -> مداخل الشواهد عليها
// كلمة مصحف الرواية -> كلمتها في متن حفص: بالترتيب داخل الآية إذا تساوى عدد الكلمات، وإلا فلا تلوين (يُسجَّل للمراجعة)
const KMC = new Map(); let KMI = null;
function kcKeys(i) { const [s, a] = M.ayahs[i], key = s + ':' + a, m = (sourceScript(RWV.id) ? M.hafsMap : SHD.loc[RWV.mushaf]); return m && key in m ? m[key] : [key]; }
function kcNM(i) { const [s, a, t] = M.ayahs[i]; let n = 0; for (const tk of t.split(' ')) if (!QM.test(tk)) n++; return n - (M.bsmInText && a === 1 && s !== 1 && s !== 9 ? 4 : 0); }
function kcHWords(k) { const hi = ayahIdx.get(k); if (hi == null) return null; const [hs, ha, t] = B.ayahs[hi]; let n = 0; for (const tk of t.split(' ')) if (!MARK.test(tk)) n++; const off = ha === 1 && hs !== 1 && hs !== 9 ? 4 : 0, r = []; for (let x = off; x < n; x++) r.push(ayahStart[hi] + x); return r; }
// كلمة مصحف الرواية -> كلمتها في متن حفص. الآية في عدّ الرواية قد تكون جزءًا من آية حفص أو تضم آيتين: تُجمع كلمات آيات حفص المقابلة
// ويُحسب موضع الآية فيها، ويُشترط تطابق العدد على المجموعة كلها، وإلا فلا تلوين (يُسجَّل للمراجعة)
// السورة كلها أولًا: إذا تساوى عدد كلماتها في الروايتين (دون البسملة) قوبلت الكلمات بالترتيب، فلا يضر اختلاف عدّ الآي
const KSM = new Map();
function kcSura(s) {
  let S = KSM.get(s); if (S) return S;
  const H = [], Mw = [];
  for (let i = ayahIdx.get(s + ':1'); i != null && i < B.ayahs.length && B.ayahs[i][0] === s; i++) {
    const [, a, t] = B.ayahs[i]; if (s === 1 && a === 1) continue; let n = 0; for (const tk of t.split(' ')) if (!MARK.test(tk)) n++;
    for (let x = a === 1 && s !== 9 && s !== 1 ? 4 : 0; x < n; x++) H.push(ayahStart[i] + x);
  }
  for (let i = KMI.get(s + ':1'); i != null && i < M.ayahs.length && M.ayahs[i][0] === s; i++) {
    const [, a, t] = M.ayahs[i]; if (s === 1 && a === 1 && M.fatihaBsm) continue; let n = 0; for (const tk of t.split(' ')) if (!QM.test(tk)) n++;
    for (let x = M.bsmInText && a === 1 && s !== 1 && s !== 9 ? 4 : 0; x < n; x++) Mw.push(qStart[i] + x);
  }
  S = H.length === Mw.length ? new Map(Mw.map((w, j) => [w, H[j]])) : null; KSM.set(s, S); return S;
}
function kcHW(key, w) {
  if (!KMI) { KMI = new Map(); M.ayahs.forEach(([s, a], i) => KMI.set(s + ':' + a, i)); }
  const S = kcSura(+key.split(':')[0]);
  if (S) { const hw = S.get(w); if (hw == null) return null; const hi = ayahAtWord(hw); return { w: hw, hk: B.ayahs[hi][0] + ':' + B.ayahs[hi][1] }; }
  let d = KMC.get(key);
  if (d === undefined) {
    d = null; const i = KMI.get(key);
    if (i != null) {
      const ks = kcKeys(i), H = []; let ok = true;
      for (const k of ks) { const r = kcHWords(k); if (!r) { ok = false; break; } H.push(...r); }
      if (ok) {
        let off = 0; for (let j = i - 1; j >= 0; j--) { const kj = kcKeys(j); if (!kj.includes(ks[0])) break; off += kcNM(j); if (kj[0] !== ks[0]) break; }
        let tail = 0; for (let j = i + 1; j < M.ayahs.length; j++) { const kj = kcKeys(j); if (!kj.includes(ks[ks.length - 1])) break; tail += kcNM(j); if (kj[kj.length - 1] !== ks[ks.length - 1]) break; }
        const n = kcNM(i), mOff = M.bsmInText && M.ayahs[i][1] === 1 && M.ayahs[i][0] !== 1 && M.ayahs[i][0] !== 9 ? 4 : 0;
        if (off + n + tail === H.length) d = { map: H.slice(off, off + n), base: qStart[i] + mOff, hk: ks };
      }
    }
    KMC.set(key, d);
  }
  if (!d) return null; const hw = d.map[w - d.base]; if (hw == null) return null;
  return { w: hw, hk: B.ayahs[ayahAtWord(hw)][0] + ':' + B.ayahs[ayahAtWord(hw)][1] };
}
// مواضع المدخل: «p» للفظ الأول، وبقية الألفاظ المذكورة بين القوسين (مفصولة بـ«،») تُطلب بالترتيب في نص الآية نفسها
const kSk = (x) => x.replace(/[^\u0621-\u064A]/g, '').replace(/ؤ/g, 'و').replace(/[ئى]/g, 'ي').replace(/[ءأإآا]/g, '').replace(/ة/g, 'ه');
function kcPos(i, e) {
  const out = [ayahStart[i] + e.p], m = /\(([^)]*)\)\s*$/.exec(e.w || ''); if (!m || !/^أصول:/.test(e.w)) return out;
  // الأصل يطّرد: كل كلمة من كلمات الحكم المذكورة تُلوَّن في كل مواضعها من الآية بعد أول موضع، لا في أولها وحده (بأسمائهم ... بأسمائهم)
  const ph = new Set(m[1].split('،').map((x) => kSk(x.trim().split(/\s+/)[0])).filter(Boolean)); if (!ph.size) return out;
  const toks = B.ayahs[i][2].split(' ').filter((t) => !MARK.test(t)).map(kSk);
  for (let j = e.p + 1; j < toks.length; j++) if (ph.has(toks[j])) out.push(ayahStart[i] + j);
  return out;
}
function kcIndex(ayat) {
  for (const [k, es] of Object.entries(ayat)) {
    const i = ayahIdx.get(k); if (i == null) continue;
    for (let e of es) { if (e.p == null) continue; if (e.rule && SHD.rules && SHD.rules[e.rule]) e = Object.assign({}, SHD.rules[e.rule], e);
      for (const w of kcPos(i, e)) (KCE.get(w) || KCE.set(w, []).get(w)).push(e); }
  }
}
function kcCats(w) {
  const es = KCE.get(w); if (!es) return null;
  const rid = RWV.plain ? 'hafs' : RWV.id === 'ashr' ? null : RWV.id, out = [];
  for (const e of es) for (const c of (rid ? kcFace(e, rid) : kcOfEntry(e))) if (!out.includes(c)) out.push(c);
  return out.length ? out : null;
}
// صنف الكلمة واللون: الحكم الأول لونها، وعند اجتماع حكمين فأكثر تظهر نقاط صغيرة بألوانها
function kcAttr(w, farsh) {
  if (!SET.col) return null;
  let c = kcCats(w); if (!c && farsh && !RWV.plain) c = ['farsh'];
  if (c && STUDIO) { c = c.filter((x) => x !== 'farsh'); if (!c.length) c = null; } // الاستوديو: لا مقارنة بحفص
  if (!c) return null;
  return { cls: ' kc' + (c.length > 1 ? ' kx' : ''), st: ' style="--kc:var(--k-' + c[0] + ')' + (c.length > 1 ? ';--kc2:var(--k-' + c[1] + ')' + (c[2] ? ';--kc3:var(--k-' + c[2] + ')' : '') : '') + '"', c };
}
function kcWord(tk, w, key, body, ss, uu, mm, tq) {
  const k = kcAttr(w, !!ss);
  if (ss) return '<span class="v' + (approvedAll(B, ss) ? ' ok' : '') + (k ? k.cls : '') + '"' + (k ? k.st : '') + ' data-w="' + w + '" data-k="' + key + '">' + body + '</span>';
  if (uu || mm) return '<span class="u' + tq + (k ? k.cls : '') + '"' + (k ? k.st : '') + ' data-w="' + w + '" data-k="' + key + '">' + body + '</span>';
  if (k) return '<span class="kcw' + k.cls + '"' + k.st + ' data-w="' + w + '" data-k="' + key + '">' + body + '</span>';
  return body;
}
function kcLegend() {
  openSheet(head('مفتاح ألوان الأحكام') + '<div class="kleg">' + KC.map(([k, n, d]) => '<div class="klr"><i style="background:var(--k-' + k + ')"></i><b>' + esc(n) + '</b><span>' + esc(d) + '</span></div>').join('') +
    '<p class="note">اللون يدل على الحكم في الموضع، وعند اجتماع حكمين تظهر فوق الكلمة نقطة بلون كل حكم. المد المنفصل لا يُلوَّن. في مصحف حفص تُلوَّن أحكام حفص الخاصة فقط (المد المتصل، إمالة «مجريها»، تسهيل «ءأعجمي»…)، ولا يُلوَّن الفرش. وفي الروايات الأخرى يُلوَّن الفرش وياءات الإضافة حيث تخالف حفصًا، ولا يُلوَّن الوجه الأصلي كالفتح والتحقيق والإظهار. وفي المصحف الجامع يُلوَّن باب الخلاف. المطبَّق الآن: حفص والجامع وورش، وبقية الروايات تُضاف تباعًا.</p></div>');
}
function kcUI() { const b = $('bCol'); if (!b) return; b.setAttribute('aria-pressed', SET.col); b.querySelector('span').textContent = 'ألوان الأحكام: ' + (SET.col ? 'مفعّلة' : 'مخفاة'); b.setAttribute('aria-label', 'ألوان الأحكام ' + (SET.col ? 'مفعّلة، اضغط للإخفاء' : 'مخفاة، اضغط للتفعيل')); try { uiTr($('bot')); } catch (e) {} }
// مفاتيح الشواهد بالعدّ الكوفي؛ وفي المصاحف التي تعدّ بغيره تُترجم آية المصحف إلى ما يقابلها (SHD.loc)
let SHWON = LS.get('shw', true);
// ===== شواهد «الإرشادات الجلية» (محيسن): مصدر مستقل تمامًا عن شواهد الشاطبية والدرة أعلاه، يُفعَّل ويُطفأ من لوحة الإدارة (shawahid_mohaisen) =====
const MHS = { ayat: null, p: null };
const mhsLoad = () => MHS.p || (MHS.p = getJSON('data/mohaisen/shawahid.json').then((d) => { MHS.ayat = d.ayat || {}; try { render(); } catch (e) {} return true; }).catch(() => { MHS.p = null; return false; }));
const mhsOf = (k) => {
  if (!featureOn('shawahid_mohaisen') || !QIR || LS.get('mhs', true) === false) return null;
  if (!MHS.ayat) { mhsLoad(); return null; }
  const m = (typeof sourceScript === 'function' && sourceScript(RWV.id) ? M.hafsMap : (SHD.loc || {})[RWV.mushaf]), ks = m && k in m ? m[k] : [k];
  const L = ks.flatMap((x) => MHS.ayat[x] || []); return L.length ? L : null;
};
function mhsHTML(k, only) {
  const L = only || mhsOf(k); if (!L || !L.length) return '';
  let h = '<div class="grp mhs"><h3>' + ic(IC.mhs) + 'الإرشادات الجلية — د. محمد سالم محيسن</h3>';
  for (const e of L) {
    h += '<div class="shi"><div class="shw-w">﴿' + esc(e.w) + '﴾</div>' + (e.ref ? '<div class="mt mhr">' + esc(e.ref) + '</div>' : '');
    for (const x of e.x) {
      if (x[0] === 'p') h += '<p class="mhp">' + esc(x[1]) + '</p>';
      else if (x[0] === 'h') h += '<div class="mhh">' + esc(x[1]) + '</div>';
      else h += '<div class="shb"><div class="sht"><span>' + x[1] + '</span><span class="shs">*</span><span>' + x[2] + '</span></div>' + (x[3] && x[3].length ? '<div class="mt">' + esc(x[4]) + ' · ' + (x[3].length > 1 ? 'البيتان ' : 'البيت ') + x[3].map(ar).join('، ') + '</div>' : '') + '</div>';
    }
    h += '<div class="mt mhr">الصفحة ' + ar(e.printed) + ' من الكتاب</div></div>';
  }
  return h + '<p class="note" style="padding:0 14px">نسخة رقمية قيد المراجعة العلمية.</p></div>';
}
const shwOf = (k, kufi = false) => {
  if (!featureOn('shawahid') || !SHWON || !QIR) return null;
  const m = (sourceScript(RWV.id) ? M.hafsMap : SHD.loc[RWV.mushaf]), ks = !kufi && m && k in m ? m[k] : [k];
  // الحكم المتكرر مخزَّن مرة واحدة في القواعد، والموضع يحمل رقم القاعدة وكلمته وترتيبه
  const L = ks.flatMap((x) => (SHD.ayat[x] || []).map((e) => (e.rule && SHD.rules && SHD.rules[e.rule] ? Object.assign({}, SHD.rules[e.rule], e) : e))); return L.length ? L : null;
};
function shwItems(L) {
  const nm = (id) => (RWS.get(id) || {}).n || id;
  let h = '';
  for (const x of L) {
    h += '<div class="shi"><div class="shw-w">' + esc(x.w) + '</div>';
    for (const [rd, ids] of x.r) { const me = ids.includes(RWV.id); h += '<div class="shr' + (me ? ' me' : '') + '"><b>' + esc(rd) + '</b>: ' + ids.map(nm).map(esc).join('، ') + (me ? ' <span class="tag">روايتك</span>' : '') + '</div>'; }
    for (const v of x.v || []) { const b = SHD.verses[v]; if (b) { const [a1, a2] = b.t.split(' ... '); h += '<div class="shb"><div class="shbt">' + ic(IC.star) + 'شاهد ' + esc(b.src) + '</div><div class="sht"><span>' + esc(a1) + '</span><span class="shs">*</span><span>' + esc(a2 || '') + '</span></div><div class="mt">' + esc(b.bab) + ' · البيت ' + ar(b.n) + '</div></div>'; } }
    h += (x.sharh ? '<p class="shx">' + esc(x.sharh) + '</p>' : '') + '</div>';
  }
  return h;
}
function shwHTML(k) {
  const L = shwOf(k); if (!L) return '';
  return '<div class="grp shw"><h3>شواهد الآية من الشاطبية والدرّة</h3>' + shwItems(L) + '<p class="note" style="padding:0 14px">مسودة لم يعتمدها المراجع العلمي بعد.</p></div>';
}
// شواهد الكلمة الملوّنة: المداخل التي فيها لفظها من شواهد آيتها، وإلا شواهد الآية كلها
// شواهد محيسن للكلمة الملموسة: المداخل التي فيها لفظها فقط
function mhsWord(k, text) {
  const L = mhsOf(k); if (!L || !text) return '';
  const ws = new Set(text.split(/\s+/).map(skel).filter((x) => x.length > 1));
  const hit = L.filter((e) => String(e.w).split(/[\s،,]+/).some((q) => ws.has(skel(q))));
  return mhsHTML(k, hit);
}
function shwWord(k, text, kufi = false) {
  if (!SHWON) return '<p class="note">الشواهد مخفية. فعّلها من القائمة: القراءات والشواهد.</p>';
  const L = shwOf(k, kufi); if (!L) return '<p class="note">لا شاهد لهذا الموضع بعد.</p>';
  if (!text) return shwItems(L);
  const exact = L.filter(entry => entry.w === text);
  if (exact.length) return shwItems(exact);
  const ws = new Set(text.split(/\s+/).map(skel).filter((x) => x.length > 1));
  const hit = L.filter((x) => String(x.w).split(/[\s،,()….]+/).some((q) => ws.has(skel(q))));
  return hit.length ? shwItems(hit) : '<p class="note">لا شاهد على هذه الكلمة نفسها؛ هذه شواهد الآية:</p>' + shwItems(L);
}
const nSp = (s, a, g) => { const id = stopAt(s + ':' + a); return '<span class="n' + (g ? ' qn' : '') + (id ? ' stp' : '') + (shwOf(s + ':' + a) ? ' shw' : '') + (mhsOf(s + ':' + a) ? ' mhs' : '') + '"' + (id ? ' style="background:' + sCol(id) + '"' : '') + ' data-stop="' + s + ':' + a + '">' + (g ? esc(g) : ayn(a)) + '</span>'; };
const stopLabel = (x) => { const [s, a] = x.k.split(':').map(Number); return 'سورة ' + B.suras[s - 1].name + ' · الآية ' + ar(a) + ' · ' + esc((RWS.get(x.rw) || {}).n || ''); };
function goStop(id) { const x = STOPS[id]; if (!x) return; closeSheet(); hideToast(); st.page = x.p; if (x.rw !== RWV.id && RWS.get(x.rw)) openRw(x.rw); else go(x.p); }
// ===== الاستماع لحفص (خليفة الطنيجي، ملف لكل آية من everyayah.com): شريط أسفل الصفحة — السورة، من آية إلى آية، عدد التكرار، تشغيل/إيقاف =====
const AUD = { a: null, b: null, L: [], i: -1, bi: -1, k: null, s: 1, f: 1, t: 7, rep: 1, left: 0, rate: LS.get('arate', 1), rw: null };
// مشغّلان بالتناوب: يُحمَّل ملف الآية التالية في الثاني أثناء قراءة الآية الحالية، فلا ينقطع الصوت بين الآيات
const audMk = () => { const x = new Audio(); x.preload = 'auto'; x.preservesPitch = true; x.defaultPlaybackRate = AUD.rate;
  x.addEventListener('play', () => { x.playbackRate = AUD.rate; });
  x.addEventListener('error', () => { if (x === AUD.a) audErr(); else AUD.bi = -1; });
  x.addEventListener('ended', () => { if (x === AUD.a) audEnded(); }); return x; };
AUD.a = audMk(); AUD.b = audMk();
// قراء حفص (ملف لكل آية من everyayah.com؛ أسماء المجلدات كما في https://everyayah.com/data/). الافتراضي خليفة الطنيجي،
// وإن تعذّر ملف آية عند القارئ المختار شُغّلت الآية نفسها بصوت الطنيجي (وللطنيجي نفسه: العفاسي كما كان)
const QARIS = [['khalefa_al_tunaiji_64kbps', 'خليفة الطنيجي'], ['Alafasy_128kbps', 'مشاري العفاسي'], ['Husary_128kbps', 'محمود خليل الحصري'], ['Husary_Muallim_128kbps', 'الحصري (المعلّم)'],
  ['Minshawy_Murattal_128kbps', 'محمد صديق المنشاوي (مرتل)'], ['Minshawy_Mujawwad_192kbps', 'المنشاوي (مجوّد)'], ['Abdul_Basit_Murattal_192kbps', 'عبد الباسط عبد الصمد (مرتل)'], ['Abdul_Basit_Mujawwad_128kbps', 'عبد الباسط (مجوّد)'],
  ['Mohammad_al_Tablaway_128kbps', 'محمد محمود الطبلاوي'], ['Mustafa_Ismail_48kbps', 'مصطفى إسماعيل'], ['Abdurrahmaan_As-Sudais_192kbps', 'عبد الرحمن السديس'], ['Saood_ash-Shuraym_128kbps', 'سعود الشريم'],
  ['MaherAlMuaiqly128kbps', 'ماهر المعيقلي'], ['Ghamadi_40kbps', 'سعد الغامدي'], ['Abu_Bakr_Ash-Shaatree_128kbps', 'أبو بكر الشاطري'], ['Yasser_Ad-Dussary_128kbps', 'ياسر الدوسري'],
  ['Muhammad_Ayyoub_128kbps', 'محمد أيوب'], ['Hudhaify_128kbps', 'علي الحذيفي'], ['Muhammad_Jibreel_128kbps', 'محمد جبريل'], ['Nasser_Alqatami_128kbps', 'ناصر القطامي'],
  ['Abdullah_Basfar_192kbps', 'عبد الله بصفر'], ['Hani_Rifai_192kbps', 'هاني الرفاعي'], ['Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net', 'أحمد العجمي'], ['Fares_Abbad_64kbps', 'فارس عباد'],
  ['Salah_Al_Budair_128kbps', 'صلاح البدير'], ['Khaalid_Abdullaah_al-Qahtaanee_192kbps', 'خالد القحطاني'], ['Abdullah_Matroud_128kbps', 'عبد الله المطرود'], ['Muhsin_Al_Qasim_192kbps', 'محسن القاسم'],
  ['Salaah_AbdulRahman_Bukhatir_128kbps', 'صلاح بو خاطر'], ['Ali_Jaber_64kbps', 'علي جابر']];
// قراء ورش (everyayah.com/data/warsh/، قرار المالك: عبد الباسط والدوسري فقط). العدّ: m مدني كمصحف ورش في التطبيق، k كوفي (عدّ حفص).
// ملفات عبد الباسط بالعدّ المدني إلا الشعراء (٢٢٧ ملفًا، والمصحف ٢٢٦)، فالشعراء عنده تُقرأ بصوت الدوسري.
// خريطة آيات ورش إلى ملفات العدّ الكوفي: data/audio/warsh-kufi.json (محاذاة بالكلمات مع نص حفص؛ السورة غير المذكورة آياتها متطابقة)
const AB_W = 'warsh/warsh_Abdul_Basit_128kbps', DOS_W = 'warsh/warsh_ibrahim_aldosary_128kbps';
const QW = [[AB_W, 'عبد الباسط عبد الصمد', 'm'], [DOS_W, 'إبراهيم الدوسري', 'k']];
const AUD_RW = { hafs: QARIS, warsh: QW }; // الروايات التي لها تلاوة
let WK = null; const wkLoad = () => WK || getJSON('data/audio/warsh-kufi.json').then((d) => (WK = d)).catch(() => null);
const audOn = () => !!(RWV && AUD_RW[RWV.id]);
const qList = () => AUD_RW[RWV.id] || QARIS;
const qKey = () => (RWV.id === 'hafs' ? 'aqari' : 'aqari-' + RWV.id);
const curQ = () => { const L = qList(), v = LS.get(qKey(), ''); return L.find((x) => x[0] === v) || L[0]; };
const qariName = () => curQ()[1];
const AUD_FB = () => (curQ()[0] === 'khalefa_al_tunaiji_64kbps' ? 'Alafasy_128kbps' : 'khalefa_al_tunaiji_64kbps');
const audUrl = (s, a, d) => 'https://everyayah.com/data/' + d + '/' + String(s).padStart(3, '0') + String(a).padStart(3, '0') + '.mp3';
const qCnt = new Map(), qIdx = new Map();
function audIndexM() { qCnt.clear(); qIdx.clear(); if (RWV.mushaf === 'base') return; M.ayahs.forEach(([s, a], i) => { qCnt.set(s, a); qIdx.set(s + ':' + a, i); }); }
const nAy = (s) => (RWV.mushaf === 'base' ? B.suras[s - 1].ayahs : qCnt.get(s) || B.suras[s - 1].ayahs);
const pageOfKey = (k) => (RWV.mushaf === 'base' ? pageOfAyah(ayahIdx.get(k)) : qIdx.has(k) ? pageOfQ(qIdx.get(k)) : st.page);
// ملفات الآية بصوت القارئ المختار: [{u, fb}]
function audFiles(s, a) {
  const [d, , num] = curQ();
  if (RWV.id === 'hafs') return [{ u: audUrl(s, a, d), fb: audUrl(s, a, AUD_FB()) }];
  if (num === 'm' && s !== 26) return [{ u: audUrl(s, a, d) }];
  const dir = num === 'm' ? DOS_W : d, r = WK && WK[s] ? WK[s][a - 1] : [a, a], out = [];
  for (let h = r[0]; h <= r[1]; h++) out.push({ u: audUrl(s, h, dir) });
  return out;
}
function audBuild() { const L = []; for (let a = AUD.f; a <= AUD.t; a++) for (const x of audFiles(AUD.s, a)) if (!L.length || L[L.length - 1].u !== x.u) L.push({ ...x, k: AUD.s + ':' + a }); AUD.L = L; }
function audMark() { document.querySelectorAll('.n.play').forEach((e) => e.classList.remove('play')); if (AUD.k) { const e = document.querySelector('[data-stop="' + AUD.k + '"]'); if (e) e.classList.add('play'); } audUI(); }
function audItem(i) {
  const it = AUD.L[i]; AUD.i = i; AUD.k = it.k; AUD.fb = false;
  const old = AUD.a, swap = AUD.bi === i && AUD.b.src === it.u; AUD.bi = -1;
  if (swap) { AUD.a = AUD.b; AUD.b = old; old.pause(); } else { AUD.b.pause(); AUD.a.src = it.u; }
  AUD.a.playbackRate = AUD.rate;
  AUD.a.play().catch((e) => { if (!e || e.name !== 'NotAllowedError') return;
    // إن منع الجهاز تشغيل المشغّل الثاني، تُقرأ الآية في المشغّل الأول
    if (swap) { AUD.b = AUD.a; AUD.a = old; AUD.a.src = it.u; AUD.a.play().catch(() => { toast('تعذّر تشغيل الصوت'); audStop(); }); } else { toast('تعذّر تشغيل الصوت'); audStop(); } });
  audPre(i);
  const p = pageOfKey(it.k); if (p && p !== st.page) go(p); else audMark();
}
const audNextI = (i) => (i + 1 < AUD.L.length ? i + 1 : AUD.left > 0 ? 0 : -1);
function audPre(i) { const n = audNextI(i); if (n < 0) return; const u = AUD.L[n].u; AUD.bi = n; if (AUD.b.src !== u) { AUD.b.src = u; AUD.b.load(); } }
// يُفتح المشغّل الثاني بلمسة المستخدم (تشترطه بعض الأجهزة كالآيفون)
function audUnlock(i) { const n = audNextI(i); if (n < 0) return; const b = AUD.b; b.src = AUD.L[n].u; b.muted = true;
  b.play().then(() => { if (b !== AUD.a) { b.pause(); b.currentTime = 0; } b.muted = false; }).catch(() => { b.muted = false; }); }
// يبدأ المقطع المحدد من الآية k
function audStart(k) {
  audStop(); AUD.left = AUD.rep === 0 ? Infinity : AUD.rep - 1;
  const go2 = () => { audBuild(); if (!AUD.L.length) return; const i = Math.max(0, AUD.L.findIndex((x) => x.k === k)); audUnlock(i); audItem(i); };
  if (RWV.id === 'warsh' && curQ()[2] === 'm' && AUD.s === 26) toast('الشعراء بصوت الدوسري: ترقيم ملفات عبد الباسط فيها يخالف المصحف');
  if (RWV.id !== 'hafs' && !WK) return wkLoad().then(go2);
  go2();
}
// يبدأ من آية: إن كانت داخل المقطع المحدد يتابعه بتكراره، وإلا يقرأ من الآية إلى آخر السورة مرة واحدة
function audPlay(k) {
  const [s, a] = k.split(':').map(Number);
  if (!(s === AUD.s && a >= AUD.f && a <= AUD.t)) { AUD.s = s; AUD.f = a; AUD.t = nAy(s); AUD.rep = 1; }
  audStart(k);
}
function audStop() { AUD.a.pause(); AUD.b.pause(); AUD.bi = -1; AUD.k = null; audMark(); }
function audErr() {
  const it = AUD.L[AUD.i]; if (!AUD.k || !it) return;
  if (it.fb && !AUD.fb) { AUD.fb = true; AUD.a.src = it.fb; AUD.a.play().catch(() => {}); return; }
  if (RWV.id !== 'hafs' && audNextI(AUD.i) >= 0) { toast('تعذّر ملف آية، انتقلتُ إلى التالية'); return audEnded(); }
  toast('تعذّر تشغيل الصوت'); audStop();
}
function audEnded() {
  if (!AUD.k) return;
  if (AUD.i + 1 < AUD.L.length) return audItem(AUD.i + 1);
  if (AUD.left > 0) { AUD.left--; return audItem(0); }
  audStop();
}
function audSync() { // يضبط الشريط على سورة الصفحة الحالية إذا لم يكن يعمل
  if (AUD.k || !audOn()) return;
  const ks = pageKeys(); if (!ks.length || ks.some((k) => +k.split(':')[0] === AUD.s)) return; // السورة المختارة في هذه الصفحة
  const [s, fa] = ks[0].split(':').map(Number);
  AUD.s = s; AUD.f = fa; AUD.t = nAy(s);
}
function audRw() { // عند تغيير الرواية: قائمة قرائها، وإعادة الضبط على الصفحة
  if (AUD.rw === RWV.id) return; AUD.rw = RWV.id; AUD.a.pause(); AUD.b.pause(); AUD.k = null; AUD.bi = -1;
  audIndexM(); if (RWV.id !== 'hafs' && audOn()) wkLoad();
  if ($('aQ')) { const q = curQ()[0]; $('aQ').innerHTML = qList().map(([d, n]) => '<option value="' + d + '"' + (d === q ? ' selected' : '') + '>' + n + '</option>').join(''); }
  AUD.s = 0; audSync();
}
function audUI() {
  const bar = $('aud'); if (!bar) return; bar.hidden = !audOn(); if (bar.hidden) return;
  const n = nAy(AUD.s), opts = (v) => Array.from({ length: n }, (_, i) => '<option value="' + (i + 1) + '"' + (i + 1 === v ? ' selected' : '') + '>' + ar(i + 1) + '</option>').join('');
  if ($('aS').value != AUD.s) $('aS').value = AUD.s;
  $('aF').innerHTML = opts(AUD.f); $('aT').innerHTML = opts(AUD.t); $('aR').value = AUD.rep;
  $('aP').innerHTML = AUD.k ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" class="f"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" class="f"/></svg>'; $('aP').setAttribute('aria-label', AUD.k ? 'إيقاف' : 'تشغيل'); bar.classList.toggle('on', !!AUD.k);
}
function audInit() {
  const bar = document.createElement('div'); bar.className = 'aud'; bar.id = 'aud';
  const sel = (id, opts) => '<span class="sl"><select id="' + id + '">' + opts + '</select></span>';
  bar.innerHTML = '<div class="ar1"><label><small>السورة</small>' + sel('aS', B.suras.map((x, i) => '<option value="' + (i + 1) + '">' + x.name + '</option>').join('')) + '</label>'
    + '<label><small>القارئ الصوتي</small>' + sel('aQ', '') + '</label></div>'
    + '<div class="ar2"><button id="aP" class="ap" aria-label="تشغيل"></button>'
    + '<label><small>من</small>' + sel('aF', '') + '</label><label><small>إلى</small>' + sel('aT', '') + '</label>'
    + '<label><small>التكرار</small>' + sel('aR', [1, 2, 3, 5, 7, 10, 20].map((v) => '<option value="' + v + '">' + ar(v) + '</option>').join('') + '<option value="0">∞</option>') + '</label>'
    + '<label><small>السرعة</small>' + sel('aV', [0.5, 0.75, 1, 1.25, 1.5, 2].map((v) => '<option value="' + v + '"' + (v === AUD.rate ? ' selected' : '') + '>' + (v === 1 ? 'عادية' : '×' + ar(String(v).replace('.', '٫'))) + '</option>').join('')) + '</label></div>';
  $('bot').prepend(bar);
  $('aP').onclick = () => { if (AUD.k) return audStop(); audStart(AUD.s + ':' + AUD.f); };
  $('aV').onchange = (e) => { AUD.rate = +e.target.value; LS.set('arate', AUD.rate); [AUD.a, AUD.b].forEach((x) => { x.defaultPlaybackRate = AUD.rate; x.playbackRate = AUD.rate; }); };
  $('aS').onchange = (e) => { const v = +e.target.value; AUD.s = v; AUD.f = 1; AUD.t = nAy(v); audStop(); const p = pageOfKey(v + ':1'); if (p !== st.page) go(p); };
  $('aQ').onchange = (e) => { const k = AUD.k; LS.set(qKey(), e.target.value); if (k) audStart(k); toast('القارئ: ' + qariName()); };
  $('aF').onchange = (e) => { AUD.f = +e.target.value; if (AUD.t < AUD.f) AUD.t = AUD.f; audUI(); };
  $('aT').onchange = (e) => { AUD.t = +e.target.value; if (AUD.f > AUD.t) AUD.f = AUD.t; audUI(); };
  $('aR').onchange = (e) => { AUD.rep = +e.target.value; if (AUD.k) AUD.left = AUD.rep === 0 ? Infinity : AUD.rep - 1; };
}
// نافذة رقم الآية: الشواهد إن وُجدت (مع زر «حفظ موقف هنا»)، وإلا الاستماع والمواقف
function ayahSheet(k, stopsOnly) {
  const [s, a] = k.split(':').map(Number); const cur = stopAt(k), shw = !stopsOnly && (shwOf(k) || mhsOf(k));
  sheetBack = stopsOnly && (shwOf(k) || mhsOf(k)) ? () => ayahSheet(k, false) : null;
  let h = head((shw ? 'سورة ' : 'موقف عند سورة ') + B.suras[s - 1].name + ' · الآية ' + ar(a)) + (shw ? mhsHTML(k) + (shwOf(k) ? shwHTML(k) : '') : '') + (audOn() ? '<div class="grp"><h3>الاستماع (' + esc(qariName()) + '، رواية ' + esc(RWV.n) + ')</h3><button class="opt" data-play="' + k + '"><span>▶ استمع من هذه الآية</span></button>' + (AUD.k ? '<button class="opt" data-play="stop"><span>■ إيقاف التلاوة</span></button>' : '') + '</div>' : '');
  if (shw) { return openSheet(h + '<button class="btn stpbtn" data-stopsheet="' + k + '">' + (cur ? 'موقف «' + esc(sName(cur)) + '» هنا · تعديل' : 'حفظ موقف هنا') + '</button>'); }
  h += '<div class="grp"><h3>اختر نوع الموقف</h3>';
  for (const [id, nm] of SKINDS) h += '<button class="opt" data-setstop="' + id + '|' + k + '"><span><i class="sdot" style="background:' + sCol(id) + '"></i>' + nm + '</span><span class="mt">' + (STOPS[id] ? (cur === id ? 'هنا' : 'يُنقل إلى هنا') : '') + '</span></button>';
  if (cur) h += '<button class="opt" data-delstop="' + cur + '"><span>إزالة موقف «' + sName(cur) + '»</span></button>';
  openSheet(h + '</div>');
}
// زر «موقف» ظاهر دائمًا أسفل الصفحة: يُلمس ثم تُلمس الآية (أي كلمة منها أو رقمها) فيُختار نوع الموقف
let STOPPICK = false;
const stopTab = document.createElement('button'); stopTab.id = 'stopTab'; stopTab.type = 'button'; stopTab.setAttribute('aria-label', 'حفظ موقف: المس الزر ثم الآية'); stopTab.textContent = 'موقف'; document.body.append(stopTab); window.__stopTab = stopTab; // يُحتفظ بالمرجع لأن الزر يُنقل داخل الصفحة وتُعاد كتابتها
function stopPickSet(on) { STOPPICK = on; document.body.classList.toggle('stopPick', on); stopTab.textContent = on ? 'المس الآية' : 'موقف'; if (on) toast('المس الآية التي تريد الموقف عندها', 2500); }
// الزر الأحمر: قائمة المواقف المحفوظة للرجوع إليها، ومنها «حفظ موقف جديد»
stopTab.onclick = (e) => { e.stopPropagation(); if (STOPPICK) return stopPickSet(false); openSheet(head('المواقف') + stopsHTML() + '<button class="btn stpbtn" data-newstop>حفظ موقف جديد</button>'); };
function ayahAtPoint(e) {
  const el = e.target.closest && e.target.closest('#page [data-stop], #page [data-k]'); if (el) return el.dataset.stop || el.dataset.k;
  if (!e.target.closest || !e.target.closest('#page')) return null;
  let node = null; try { const r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null; node = r && r.startContainer; } catch (er) {}
  node = node || e.target; // الكلمة العادية: الآية هي التي يأتي رقمها بعدها
  for (const n of document.querySelectorAll('#page [data-stop]')) if (node.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING || n.contains(node)) return n.dataset.stop;
  return null;
}
document.addEventListener('click', (e) => {
  if (!STOPPICK) return; if (e.target.closest('#stopTab')) return;
  const k = ayahAtPoint(e); if (!k) return;
  e.stopPropagation(); e.preventDefault(); STOPPICK = false; document.body.classList.remove('stopPick'); stopTab.textContent = 'موقف'; ayahSheet(k, true);
}, true);
document.addEventListener('click', (e) => {
  const n = e.target.closest('[data-stop]'); if (!n || st.mode !== 'show') return;
  e.stopPropagation(); ayahSheet(n.dataset.stop, false);
}, true);
$('sheet').addEventListener('click', (e) => {
  const t = e.target;
  const ssh = t.closest('[data-stopsheet]'); if (ssh) return ayahSheet(ssh.dataset.stopsheet, true);
  const pl = t.closest('[data-play]'); if (pl) { closeSheet(); return pl.dataset.play === 'stop' ? audStop() : audPlay(pl.dataset.play); }
  const ss = t.closest('[data-setstop]'); if (ss) { const [id, k] = ss.dataset.setstop.split('|'); STOPS[id] = { k, rw: RWV.id, p: st.page, t: Date.now() }; LS.set('stops', STOPS); closeSheet(); toast('حُفظ موقف «' + sName(id) + '»'); return render(); }
  const ds = t.closest('[data-delstop]'); if (ds) { delete STOPS[ds.dataset.delstop]; LS.set('stops', STOPS); closeSheet(); toast('أُزيل الموقف'); return render(); }
  const gs = t.closest('[data-gostop]'); if (gs) return goStop(gs.dataset.gostop);
  if (t.closest('[data-newstop]')) { closeSheet(); return stopPickSet(true); }
});
// حذف الموقف بسحبه إلى اليسار في قائمة المواقف
(() => { let row = null, x0 = 0, y0 = 0, dx = 0, lock = 0;
  const sh = $('sheet');
  sh.addEventListener('touchstart', (e) => { row = e.target.closest('[data-swdel]'); if (!row || e.target.closest('input,button')) { row = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; lock = 0; row.style.transition = 'none'; }, { passive: true });
  sh.addEventListener('touchmove', (e) => { if (!row) return; const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if (!lock) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; lock = Math.abs(mx) > Math.abs(my) ? 1 : 2; }
    if (lock !== 1) return; e.preventDefault(); dx = Math.min(0, mx); row.style.transform = 'translateX(' + dx + 'px)'; }, { passive: false });
  sh.addEventListener('touchend', () => { if (!row) return; const r = row, id = r.dataset.swdel; row = null; r.style.transition = 'transform .2s';
    if (dx < -Math.min(110, r.offsetWidth * 0.35)) { r.style.transform = 'translateX(-110%)'; setTimeout(() => { delete STOPS[id]; LS.set('stops', STOPS); toast('حُذف موقف «' + sName(id) + '»'); render(); const g = r.closest('.grp'); if (g) g.outerHTML = stopsHTML(); }, 200); }
    else r.style.transform = ''; });
})();
$('sheet').addEventListener('input', (e) => { const id = e.target.dataset.scol; if (id) { SCOL[id] = e.target.value; LS.set('stopColors', SCOL); render(); } });
const stopsHTML = () => { let h = '<div class="grp"><h3>مواقف القراءة</h3><p class="note" style="padding:0 14px">اضغط رقم أي آية لحفظ موقف عندها. غيّر اللون من الدائرة. ولحذف موقف اسحبه إلى اليسار.</p>';
  for (const [id, nm] of SKINDS) { const x = STOPS[id];
    const row = '<div class="opt' + (x ? ' sw" data-swdel="' + id : '') + '"><span><input type="color" class="scol" data-scol="' + id + '" value="' + sCol(id) + '"> ' + nm + (x ? '<br><span class="mt">' + stopLabel(x) + '</span>' : '<br><span class="mt">لا موقف</span>') + '</span>' + (x ? '<button class="btn" data-gostop="' + id + '">انتقل</button>' : '') + '</div>';
    h += x ? '<div class="swr"><div class="swbg">حذف</div>' + row + '</div>' : row; }
  return h + '</div>'; };
const isFocus = (ids) => { const f = RWV.focus; return !f || ids.some((i) => f.some((n) => M.sites[i].r.includes(n))); };

// Keep each base letter and its combining marks in one shaping font.
function markedWord(tk, html = esc(tk)) {
  if (QGW != null) return esc(QGW);
  if (!/[آ۟۠ۥۦࣰࣱࣲ۬]/u.test(tk)) return html;
  if (RWV && RWV.mushaf === 'duri') html = html.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2');   // مصحف الدوري: هذه الكلمة تُرسم بخط أميري، وتنوينه المتتابع U+08F0–08F2 (رموز V22 ٗ ٞ ٖ تظهر فيه ألفًا صغيرة تحت الحرف كما في ا۬مْرِئٍ)
  return '<span class="quran-marks' + (/\u06EC/.test(tk) ? ' qm-dot' : '') + '">' + html + '</span>';   // ۬ يرسمه خط حفص دائرة سوداء كبيرة
}
function dots(tk, mm) {
  if (QGW != null) return esc(QGW);
  if (!mm || tk[mm[0]] !== mm[1]) return markedWord(tk);
  const i = mm[0]; let j = i + 1; while (j < tk.length && /[ً-ٰٟۖ-ۭ]/.test(tk[j])) j++;
  return markedWord(tk, esc(tk.slice(0, i)) + '<span class="dt' + (mm[2] & 1 ? ' i' : '') + (mm[2] & 2 ? ' t' : '') + '">' + esc(tk.slice(i, j)) + '</span>' + esc(tk.slice(j)));
}
const hidSpan = (key, inner, num) => { const m = st.marks.get(key); return '<span class="hid' + (m === 'mistake' ? ' err' : m === 'hesitation' ? ' hes' : '') + '" data-k="' + key + '">' + inner + '</span>' + num; };

function pageHafs(p) {
  const from = pageFirst[p - 1], to = p < 604 ? pageFirst[p] : B.ayahs.length;
  let h = '<div class="hd"><span hidden>' + B.suras[B.ayahs[from][0] - 1].name + '</span><span class="rw">' + (RWV.baseReader ? 'متن ' + esc(RWV.baseReader) + ' · هامش ' + esc(RWV.n) : RWV.n) + '</span><span>الجزء ' + ar(juzOf(from)) + '</span></div>';
  let txt = ''; const flush = () => { if (txt) { h += '<div class="tx">' + txt + '</div>'; txt = ''; } };
  for (let i = from; i < to; i++) {
    const [s, a, t] = B.ayahs[i]; const key = s + ':' + a; const toks = t.split(' '); let w = ayahStart[i];
    if (a === 1) { flush(); h += '<div class="sur"><span>سُورَةُ ' + B.suras[s - 1].name + '</span></div>';
      if (s !== 1 && s !== 9) { let c = 0; const b = []; while (c < 4) { const tk = toks.shift(); if (!MARK.test(tk)) { c++; w++; } b.push(tk); } h += '<div class="bsm">' + esc(b.join(' ')) + '</div>'; }
      if (s === 1) { const b = toks.splice(0, 4); w += 4; h += '<div class="bsm">' + esc(b.join(' ')) + ' ' + nSp(1, 1) + '</div>'; if (!toks.length) continue; } }
    const num = ' ' + nSp(s, a) + ' ';
    if (isHidden(key)) { const pn = st.part && st.part.key === key ? st.part.n : 0; let c = 0, cut = 0; if (pn) for (let x = 0; x < toks.length; x++) { if (!MARK.test(toks[x])) { if (c === pn) break; c++; } cut = x + 1; }
      txt += (cut ? toks.slice(0, cut).map(t => markedWord(t)).join(' ') + ' ' : '') + (cut < toks.length ? hidSpan(key, toks.slice(cut).map(t => markedWord(t)).join(' '), num) : num); continue; }
    const parts = [];
    for (const [tj, tk] of toks.entries()) {
      if (MARK.test(tk)) { parts.push(esc(tk)); continue; }
      const td = fixDag(hTan(HFIX[w] || tk, hNx(toks, tj, i)));
      if (RWV.plain) { parts.push(pairWrap(w, tjW(plainFarsh(td, w, key), key, t, t.split(' ').length - toks.length + tj))); w++; continue; }
      const ss = B.wordSites[w], uu = B.wordUsul[w], mm = B.im[w], body = dots(td, mm), tq = mm && mm[2] & 2 ? ' tq' : '';
      parts.push(pairWrap(w, kcWord(tk, w, key, body, ss, uu, mm, tq))); w++;
    }
    txt += parts.join(' ') + num;
  }
  flush();
  return h + '<div class="pnum">' + ar(p) + '</div>' + tajweedLegendHTML();
}

// علامة الوصل النقطية في المتن المستورد. تبقى علامات تسهيل الهمز في النص المعروض.
function hideWaslDot(text) {
  if (RWV.mushaf === 'sila' || RWV.id === 'susi') {
    return text.replace(/(ا[َُِ]|[ࡱࡲࡵ])۬/gu, '$1').replace(/ا\u0657/g, '\u0657ا');   // تنوين الفتح المكتوب بعد الألف: يُقدَّم على الألف ليظهر فوق الحرف لا تحت الألف (للعرض فقط)
  }
  return text;
}

// كلمة من مصحف الرواية بتلوينها وعلاماتها (تُستعمل في الصفحات كلها وفي صفحة الفاتحة)
// الألف الخنجرية بعد المدّة (ـٰ): تُكتب على الحرف نفسه كما في نص المجمع، فلا تنفصل عن حرفها على iOS (للعرض فقط)
// وعلامة المد بعدها تبقى على المدّة كي لا تتراكب الحركات؛ والإقلاب بعد التنوين: حركة واحدة وميم صغيرة كما في المطبوع
// وفي نصوص الروايات: حركات الحرف المكتوبة بعد «آ» تُعاد قبل الألف (إِلآَّ ← إِلَّآ) فلا تعلو الألف، والخنجرية مع المد تُحمل على مدّة (طَٰٓئِر ← طَـٰٓئِر) كي لا تتراكب ثلاث علامات على حرف
const fixDag = (t) => t.replace(/\u0622([\u064B-\u0652]+)/g, '$1\u0627\u0653').replace(/([^\u0649\u0627\u0640])\u064E\u0670\u0653/g, '$1\u064E\u0640\u0670\u0653').replace(/\u064E\u0640\u0670(?!\u0653)/g, '\u064E\u0670').replace(/\u064C\u06E2/g, '\u064F\u06E2').replace(/\u064B\u06E2/g, '\u064E\u06E2').replace(/\u064D\u06ED/g, '\u0650\u06ED');
// التنوين في نص حفص (تنزيل) مكتوب بصورة واحدة: يُعرض متتابعًا قبل حروف الإدغام والإخفاء، ومركّبًا قبل حروف الإظهار وآخر الآية (للعرض فقط)
const hTan = (t, nx) => { t = t.replace(/\u0640([\u064B-\u064D])\u0654/, '\u0640\u0654$1').replace(/\u06E3/g, '\u06DC'); if (!nx || !(SET.openTan && SET.font !== 'sys') || /[\u064B-\u064D][\u06E2\u06ED]/.test(t) || /^[\u0621-\u0627\u0671\u0647\u0639\u062D\u063A\u062E]/.test(nx)) return t; return v22T(t.replace(/[\u064B-\u064D]/g, (c) => ({ '\u064B': '\u08F0', '\u064C': '\u08F1', '\u064D': '\u08F2' })[c])); };
// آخر الآية: التنوين يُضبط على الوصل بأول الآية التالية من السورة نفسها (كما في مصحف المدينة)، وآخر السورة مركّب
const hNx = (toks, j, i) => { for (let x = j + 1; x < toks.length; x++) if (!MARK.test(toks[x])) return toks[x]; const n = i != null && B.ayahs[i + 1]; if (n && n[0] === B.ayahs[i][0]) { for (const x of n[2].split(' ')) if (!MARK.test(x)) return x; } return ''; };
// الاستوديو الصوتي: «#pair=أ,ب» يلوّن مواضع الخلاف بين الراويين في الصفحة نفسها — الأول بالأحمر والثاني بالأزرق (من farsh-pairs)
const STUDIO = /[?&]studio=/.test(location.search);
const PAIR = (() => { const m = location.hash.match(/pair=([\w-]+),([\w-]+)/); return m ? { a: m[1], b: m[2], set: null } : null; })();
function pairBuild(d) {
  const set = new Map();
  for (const [k, list] of Object.entries(d.ayat)) {
    const hi = ayahIdx.get(k); if (hi == null) continue;
    const toks = B.ayahs[hi][2].split(' ').filter((t) => !MARK.test(t)), off = B.ayahs[hi][1] === 1 && B.ayahs[hi][0] !== 1 && B.ayahs[hi][0] !== 9 ? 4 : 0, used = new Set();
    for (const [word, groups] of list) {
      const ga = groups.findIndex(([, ids]) => ids.includes(PAIR.a)), gb = groups.findIndex(([, ids]) => ids.includes(PAIR.b));
      if (ga < 0 || gb < 0 || ga === gb) continue;
      const sk = kSk(word); let x = -1;
      for (let j = off; j < toks.length; j++) if (!used.has(j) && kSk(toks[j]) === sk) { x = j; break; }
      if (x < 0) for (let j = off; j < toks.length; j++) if (!used.has(j) && sk && kSk(toks[j]).includes(sk)) { x = j; break; }
      if (x < 0) continue; used.add(x);
      const f = (g) => kSk(g.split('(')[0]);
      set.set(ayahStart[hi] + x, { t: groups[ga][0] + ' / ' + groups[gb][0], sk: [f(groups[ga][0]), f(groups[gb][0]), kSk(toks[x])].filter((z) => z.length > 1) });
    }
  }
  PAIR.set = set;
}
// tk: لفظ الرواية؛ يُطابَق رسمه بلفظ الخلاف، ويُبحث في الكلمتين المجاورتين إذا انزاح ربط الكلمة بمتن حفص
function pairWrap(hw, html, tk) {
  if (!PAIR || !PAIR.set) return html;
  let e = null;
  for (const d of tk ? [0, -1, 1, -2, 2] : [0]) { const x = PAIR.set.get(hw + d); if (x && (!tk || x.sk.some((z) => kSk(tk).includes(z) || z.includes(kSk(tk))))) { e = x; break; } }
  return e ? '<span class="pd' + (RWV.id === PAIR.b ? 2 : 1) + '" title="' + esc(e.t) + '">' + html + '</span>' : html;
}
function mTok(tk, w, key, hidden) {
      tk = fixDag(tk);
      const ss = soloWs(M.ws[w]);
      const mm = !hidden && RWV.id === 'qalun' && M.im ? M.im[w] : null;
      const body = hideWaslDot(sourceScript(RWV.id) ? esc(srcTan(tk)) : dots(qd(QSILA.has(w) ? tk.replace(/مْ?([ۖ-ۜ]*)$/u, 'مُۥ$1') : tk), mm).replace(/\u0622/g, '\u0627\u0653'));   // آ غير موجودة في خط حفص: ألف + مدّة حتى لا تنفصل الكلمة
      const skW = (w, body) => (M.sk && M.sk[w] != null && !(RWV.id === 'khallad' && skL.has(w))) ? '<span class="skw">' + '<i class="sk' + (skL.has(w) ? ' skb' : '') + '" style="right:calc(' + M.sk[w] + '% - .25em)">س</i>' + body + '</span>' : body;
      let html = (!hidden && ss ? '<span class="v' + (M.cls && M.cls[w] ? ' h' + M.cls[w] : '') + (isFocus(ss) ? '' : ' dim') + (approvedAll(M, ss) ? ' ok' : '') + '" data-q="1" data-w="' + w + '" data-k="' + key + '">' + (M.sk && M.sk[w] != null && !(RWV.id === 'khallad' && skL.has(w)) ? '<i class="sk' + (skL.has(w) ? ' skb' : '') + '" style="right:calc(' + M.sk[w] + '% - .25em)">س</i>' : '') + body + '</span>'
        : mm && mm[2] & 2 ? '<span class="tqc">' + body + '</span>' : !hidden && !STUDIO && QCOL.has(w) ? '<span class="qr" data-k="' + key + '">' + body + '</span>' : skW(w, body));
      const hm = !hidden && SET.col ? kcHW(key, w) : null, kk = hm ? kcAttr(hm.w, false) : null;
      if (kk) { const tagged = /^<span class="[^"]*"/.test(html); html = tagged ? html.replace(/^<span class="([^"]*)"/, (m0, c) => '<span class="' + c + kk.cls + '"' + kk.st) : '<span class="kcw' + kk.cls + '"' + kk.st + ' data-hw="' + hm.w + '" data-hk="' + hm.hk + '" data-k="' + key + '">' + html + '</span>'; }
      if (PAIR && PAIR.set && !hidden) { const h2 = hm || kcHW(key, w); if (h2) html = pairWrap(h2.w, html, tk); }
      if (hidden || ss || SET.tap !== 'one' || !QIR) return html;
      const entries = wordFarshEntries(key, tk);
      return entries.length ? '<button class="plainFarsh" data-farsh-word="' + esc(tk) + '" data-k="' + key + '">' + html + '</button>' : html;
}
// الفاتحة في كل المصاحف على هيئة صفحة حفص: الترويسة نفسها وتقسيم الأسطر نفسه، ولكل رواية نصها وعدّ آياتها
// صفحتا الافتتاح (الفاتحة وأول البقرة) في مصاحف الروايات: أسطر طبعة المجمع نفسها، كل سطر في وسطه، بوزن صفحة ابن وردان
// إن اختلف عدد الكلمات عن حفص قُسّمت الكلمات على العدد نفسه من الأسطر بأقرب توازن لأطوالها
function pageMOpen(p) {
  const L = B.lines[SET.layout][p - 1], from = M.pages[p - 1], to = M.pages[p], a0 = qAyahAt(from);
  const hs = L.filter((x) => typeof x[0] === 'number').map((x) => x[0]), hw = lnStart(B.lines[SET.layout][p]);
  const words = [], add = (h) => words.push(h), tail = (h) => { if (words.length) words[words.length - 1] += ' ' + h; };
  if (p === 1 && !M.fatihaBsm && M.bsm) M.bsm.split(' ').filter((x) => x && !QM.test(x)).forEach((x) => add(esc(hideWaslDot(qd(x)))));
  for (let i = a0; i < M.ayahs.length && qStart[i] < to; i++) {
    const [s, a, t] = M.ayahs[i], key = s + ':' + a, hidden = isHidden(key); let w = qStart[i];
    const m = st.marks.get(key), cls = 'hid' + (m === 'mistake' ? ' err' : m === 'hesitation' ? ' hes' : '');
    let skipB = M.bsmInText && a === 1 && s !== 1 && s !== 9 ? 4 : 0;
    for (const tk of t.split(' ')) {
      if (!tk) continue;
      if (QM.test(tk)) { if (!skipB) tail(esc(qd(tk))); continue; }
      if (skipB) { skipB--; w++; continue; }
      if (w < from || w >= to) { w++; continue; }
      const h = hzW(key, w, mTok(tk, w, key, hidden), tk); add(hidden ? '<span class="' + cls + '" data-k="' + key + '">' + h + '</span>' : h); w++;
    }
    tail(nSp(s, a));
  }
  const nl = hs.length; if (!nl || !words.length) return null;
  let starts = hs.map((x) => x - hs[0]);
  if (p === 1 ? words.length !== 29 : words.length !== hw - hs[0]) { // توزيع متوازن على العدد نفسه من الأسطر
    const len = words.map((x) => x.replace(/<[^>]*>/g, '').length + 1), tot = len.reduce((x, y) => x + y, 0); starts = [0]; let acc = 0;
    for (let k = 0; k < words.length && starts.length < nl; k++) { acc += len[k]; if (acc >= tot * starts.length / nl && k + 1 < words.length) starts.push(k + 1); }
  }
  const sa = M.ayahs[a0][0];
  let h = '<div class="hd"><span hidden>' + B.suras[sa - 1].name + '</span><span class="rw">' + (RWV.baseReader ? 'متن ' + esc(RWV.baseReader) + ' · هامش ' + esc(RWV.n) : RWV.n) + '</span><span>الجزء ' + ar(1) + '</span></div><div class="lines open2 rwop' + (p === 1 ? ' p1' : '') + '"><div class="sur"><span>سُورَةُ ' + B.suras[sa - 1].name + '</span></div>';
  if (p === 2 && M.bsm) h += '<div class="bsm">' + esc(hideWaslDot(M.bsm)) + '</div>';
  starts.forEach((a, k) => { const b = k + 1 < starts.length ? starts[k + 1] : words.length; h += '<div class="ln c"><span class="lt">' + words.slice(a, b).join(' ') + '</span></div>'; });
  return h + '</div><div class="pnum">' + ar(p) + '</div>' + tajweedLegendHTML() + mFarshBtn();
}
const mFarshBtn = () => (RWV.id !== 'hafs' && st.mode !== 'mem' ? '<button class="btn mfarsh" data-print-farsh>فرش الصفحة · ما يخالف حفص</button>' : '');
// صفحات مصاحف الروايات بأسطر طبعة المجمع: كل كلمة في سطر كلمتها المقابلة في متن حفص (kcHW)، وما لم يُقابَل يتبع ما قبله
// فإن قلّ ما قوبل عن ٦٠٪ من كلمات الصفحة وُزّعت الكلمات على عدد الأسطر نفسه بأقرب توازن لأطوالها
// أول كلمة مربوطة بمتن حفص في الصفحة (مرجع تقدير مواضع ما قبلها)
function mFirstMap(a0, from, to) { for (let i = a0; i < M.ayahs.length && qStart[i] < to; i++) { const [s, a, t] = M.ayahs[i], key = s + ':' + a; let w = qStart[i]; for (const tk of t.split(' ')) { if (!tk || QM.test(tk)) continue; if (w >= from && w < to) { const hm = kcHW(key, w); if (hm) return { w, h: hm.w }; } w++; } } return null; }
function pageMLines(p) {
  const duriPrinted = RWV.mushaf === 'duri' && (p === 567 || p === 568);
  const duriStarts = p === 567 ? [73136,73144,73154,73163,73172,73180,73189,73199,73209,73218,73227,73239,73249,73259,73269] : [73279,73291,73302,73312,73321,73330,73338,73346,73353,73361,73370,73379,73387];
  const L = duriPrinted ? duriStarts.flatMap(w => w === 73353 ? [['s',70],['b'],[w]] : [[w]]) : B.lines[SET.layout][p - 1], from = M.pages[p - 1], to = p < 604 ? M.pages[p] : M.total, a0 = qAyahAt(from);
  const hs = L.filter((x) => typeof x[0] === 'number').map((x) => x[0]), nl = hs.length; if (!nl) return null;
  const W = [], tail = (h) => { if (W.length) W[W.length - 1].h += ' ' + h; };
  let mapped = 0, prev = 0, LM = null, outside = 0; const nxL = p < 604 && B.lines[SET.layout][p] && B.lines[SET.layout][p].find((x) => typeof x[0] === 'number'), endW = nxL ? nxL[0] : Infinity;
  for (let i = a0; i < M.ayahs.length && qStart[i] < to; i++) {
    const [s, a, t] = M.ayahs[i], key = s + ':' + a, hidden = isHidden(key), toks = t.split(' '); let w = qStart[i], nw = 0;
    for (const tk of toks) if (tk && !QM.test(tk)) nw++;
    const m = st.marks.get(key), cls = 'hid' + (m === 'mistake' ? ' err' : m === 'hesitation' ? ' hes' : '');
    let skipB = M.bsmInText && a === 1 && s !== 1 && s !== 9 ? 4 : 0, first = true;
    for (const tk of toks) {
      if (!tk) continue;
      if (QM.test(tk)) { if (!skipB && w > from && w <= to) tail(esc(qd(tk))); continue; }
      if (skipB) { skipB--; w++; continue; }
      if (w < from || w >= to) { w++; continue; }
      let hm = kcHW(key, w); let li = prev;
      // آية غير مربوطة أو ربطها شاذ (اختلاف العدّ): يُقدَّر موضع الكلمة من آخر كلمة مربوطة
      if (!LM) LM = mFirstMap(a0, from, to) || (hm && { w, h: hm.w });
      if (LM) { const est = LM.h + (w - LM.w); if (!hm || Math.abs(hm.w - est) > 8) hm = { w: est }; else LM = { w, h: hm.w }; }
      if (hm && (hm.w < hs[0] || hm.w >= endW)) outside++;
      if (hm) { mapped++; li = 0; while (li + 1 < nl && hs[li + 1] <= hm.w) li++; li = Math.max(prev, li); }
      if (duriPrinted) { li = 0; while (li + 1 < nl && hs[li + 1] <= w) li++; }
      prev = li;
      const h = hzW(key, w, mTok(tk, w, key, hidden), tk);
      W.push({ h: hidden ? '<span class="' + cls + '" data-k="' + key + '">' + h + '</span>' : h, li, sura: a === 1 && first ? s : 0, len: tk.length }); first = false; w++;
    }
    if (qStart[i] + nw + (M.bsmInText && a === 1 && s !== 1 && s !== 9 ? 0 : 0) <= to) tail(nSp(s, a));
  }
  if (!W.length) return null;
  for (const x of W) x.h = '<span class="wd">' + x.h + '</span>';
  const used = new Set(W.map((x) => x.li));
  if (!duriPrinted && (mapped < W.length * 0.6 || outside >= 3 || nl - used.size >= 2)) { const tot = W.reduce((x, y) => x + y.len + 1, 0); let acc = 0, k = 0; for (const x of W) { x.li = Math.min(nl - 1, Math.floor((acc / tot) * nl)); acc += x.len + 1; k++; } }
  const lines = Array.from({ length: nl }, () => []); for (const x of W) lines[x.li].push(x);
  // Use ordered flow whenever the Hafs layout cannot match the riwayah's surah boundaries.
  let checkLine = 0;
  const planned = new Map();
  for (const x of L) {
    if (x[0] === 's') { planned.set(checkLine, x[1]); continue; }
    if (typeof x[0] === 'number') checkLine++;
  }
  for (let j = 0; j < lines.length; j++) {
    const starts = lines[j].map((w, i) => ({ s: w.sura, i })).filter(w => w.s);
    if (starts.some(w => w.i !== 0) || starts.length > 1) return mFreeLines(p, W, a0);
    if (planned.has(j) && (!starts.length || starts[0].s !== planned.get(j))) return mFreeLines(p, W, a0);
    if (starts.length && !planned.has(j)) return mFreeLines(p, W, a0);
  }
  if (planned.has(lines.length)) return mFreeLines(p, W, a0);
  const lineWeight = ln => ln.reduce((n, w) => n + w.len + 1, 0);
  const weights = lines.slice(0, -1).map(lineWeight).filter(Boolean).sort((a,b) => a-b);
  const shortLast = weights.length > 0 && lineWeight(lines[nl - 1]) < weights[Math.floor(weights.length / 2)] * 0.8;
  const sa = M.ayahs[a0][0], hdr = (s) => '<div class="sur"><span>سُورَةُ ' + B.suras[s - 1].name + '</span></div>' + (s !== 9 && M.bsm ? '<div class="bsm">' + esc(hideWaslDot(M.bsm)) + '</div>' : '');
  let h = '<div class="hd"><span hidden>' + B.suras[sa - 1].name + '</span><span class="rw">' + (RWV.baseReader ? 'متن ' + esc(RWV.baseReader) + ' · هامش ' + esc(RWV.n) : RWV.n) + '</span><span>الجزء ' + ar(B.juzByPage[p - 1]) + '</span></div><div class="lines' + (duriPrinted ? '' : ' bal') + '">';
  let k = 0; const done = new Set();
  for (const x of L) {
    if (x[0] === 's') { h += '<div class="sur"><span>سُورَةُ ' + B.suras[x[1] - 1].name + '</span></div>'; done.add(x[1]); continue; }
    // البسملة في أول الصفحة وعنوان السورة في آخر الصفحة السابقة (كما في المطبوع): لا يُعاد العنوان والبسملة هنا
    if (x[0] === 'b') { if (M.bsm) h += '<div class="bsm">' + esc(hideWaslDot(M.bsm)) + '</div>'; const nx = lines[k]; if (nx && nx.length) done.add(nx[0].sura); continue; }
    const ln = lines[k++] || []; const s0 = ln.length && ln[0].sura; if (s0 && !done.has(s0)) { h += hdr(s0); done.add(s0); }
    h += '<div class="ln' + (x[1] || ln.length <= 2 || (!duriPrinted && k === nl && shortLast) ? ' c' : '') + '"><span class="lt">' + ln.map((y) => y.h).join(' ') + '</span></div>';
  }
  return h + '</div><div class="pnum">' + ar(p) + '</div>' + tajweedLegendHTML() + mFarshBtn();
}
// صفحة لا توافق بدايات سورها أسطر متن حفص: ١٥ سطرًا بنظام الأسطر نفسه (لا نص ملتف)، وتوزّع الأسطر على السور بقدر نصوصها
function mFreeLines(p, W, a0) {
  const G = []; for (const x of W) { if (!G.length || x.sura) G.push({ s: x.sura, w: [], len: 0, n: 1 }); const g = G[G.length - 1]; g.w.push(x); g.len += x.len + 1; }
  let left = 15 - G.length; for (const g of G) if (g.s) left -= g.s !== 9 && M.bsm ? 2 : 1;
  for (; left > 0; left--) { let b = null; for (const g of G) if (g.n < g.w.length && (!b || g.len / g.n > b.len / b.n)) b = g; if (!b) break; b.n++; }
  let h = '<div class="hd"><span hidden>' + B.suras[M.ayahs[a0][0] - 1].name + '</span><span class="rw">' + (RWV.baseReader ? 'متن ' + esc(RWV.baseReader) + ' · هامش ' + esc(RWV.n) : RWV.n) + '</span><span>الجزء ' + ar(B.juzByPage[p - 1]) + '</span></div><div class="lines bal">';
  for (const g of G) {
    if (g.s) h += '<div class="sur"><span>سُورَةُ ' + B.suras[g.s - 1].name + '</span></div>' + (g.s !== 9 && M.bsm ? '<div class="bsm">' + esc(hideWaslDot(M.bsm)) + '</div>' : '');
    const at = mBreak(g.w.map((x) => x.len), 1, g.n, 0);
    at.forEach((a, k) => { h += '<div class="ln"><span class="lt">' + g.w.slice(a, at[k + 1]).map((x) => x.h).join(' ') + '</span></div>'; });
  }
  return h + '</div><div class="pnum">' + ar(p) + '</div>' + tajweedLegendHTML() + mFarshBtn();
}
// أفضل تقسيم لكلمات متتابعة على n سطرًا بأقرب تساوٍ في العرض. full: عرض السطر الممتلئ إذا جاز أن يقصر السطر الأخير (آخر السورة)
function mBreak(ws, sp, n, full) {
  const N = ws.length, P = [0]; for (const w of ws) P.push(P[P.length - 1] + w + sp);
  n = Math.min(n, N); const T = full || P[N] / n;
  let c = new Array(N + 1).fill(Infinity); c[0] = 0; const from = [];
  for (let k = 1; k <= n; k++) { const d = new Array(N + 1).fill(Infinity), f = new Array(N + 1).fill(0);
    for (let j = k; j <= N - (n - k); j++) for (let i = j - 1; i >= k - 1; i--) { if (c[i] === Infinity) continue; const w = P[j] - P[i] - sp; if (w > T * 1.8 && i < j - 1) break; const e = full && k === n && w < T ? 0 : w - T, v = c[i] + e * e; if (v < d[j]) { d[j] = v; f[j] = i; } }
    c = d; from.push(f); }
  if (c[N] === Infinity) return null;
  const at = []; let j = N; for (let k = n - 1; k >= 0; k--) { j = from[k][j]; at.unshift(j); } return at;
}
// موازنة أسطر مصاحف الروايات بعرض الكلمات الفعلي: تنتقل الكلمة إلى السطر المجاور بدل مطّ سطر وضغط آخر (النص وترتيبه لا يتغيران)
function balanceLines(box, fs) {
  const sp = fs * 0.18, G = [], rows = [...box.children]; let U = 0; box.classList.add('measure');   // قياس بلا ضبط، حتى لا تدخل الفراغات الموسّعة في عرض الكلمة
  for (let i = 0; i < rows.length;) {
    if (!rows[i].classList.contains('ln')) { i++; continue; }
    const l = []; while (i < rows.length && rows[i].classList.contains('ln')) l.push(rows[i++]);
    const wd = l.flatMap((x) => [...x.querySelectorAll('.wd')]); if (!wd.length) continue; U = U || l[0].clientWidth;
    const ns = l[l.length - 1].querySelectorAll('[data-stop]'), k = ns.length && ns[ns.length - 1].dataset.stop, e = k ? k.split(':').map(Number) : null;
    const ws = wd.map((x) => x.getBoundingClientRect().width);
    G.push({ l, wd, ws, tot: ws.reduce((a, b) => a + b + sp, 0), end: i < rows.length || !!(e && B.suras[e[0] - 1] && e[1] === B.suras[e[0] - 1].ayahs) });
  }
  box.classList.remove('measure');
  const ck = [U, fs.toFixed(2), Math.round(G.reduce((a, g) => a + g.tot, 0))]; if (box._bal && box._bal.every((x, i) => Math.abs(x - ck[i]) <= 1.5)) return; box._bal = ck;   // لا تتحرك الكلمات عند إعادة الضبط بلا تغيّر
  // سورة مزدحمة الأسطر: تأخذ سطرًا من سورة فيها سعة في الصفحة نفسها، وإلا زيد سطر، فلا تُضغط الحروف
  for (const g of G) while (g.tot / g.l.length > U * 1.04 && g.l.length < g.wd.length && box.querySelectorAll('.ln').length < 20) {
    const d = G.find((x) => x !== g && x.l.length > 1 && x.tot / (x.l.length - 1) <= U * 1.02); let n = d && d.l.pop();
    if (!n) { n = document.createElement('div'); n.className = 'ln'; n.innerHTML = '<span class="lt"></span>'; }
    g.l[g.l.length - 1].after(n); g.l.push(n);
  }
  for (const g of G) {
    const n = g.l.length, short = g.end && g.tot / n < U * 0.95 && g.tot - (n - 1) * U * 0.97 > U * 0.3;   // آخر السورة: أسطر ممتلئة وأخير قصير في الوسط
    const at = mBreak(g.ws, sp, n, short ? U * 0.98 : 0); if (!at) continue;
    g.l.forEach((l, q) => { const t = l.querySelector('.lt'), a = at[q], z = at[q + 1]; if (a === undefined) { l.remove(); return; } t.textContent = '';
      g.wd.slice(a, z).forEach((x, i) => { if (i) t.append(' '); t.append(x); });
      l.classList.toggle('c', g.end && g.ws.slice(a, z).reduce((s, x) => s + x + sp, 0) < U * (short && q === n - 1 ? 0.88 : 0.8)); });
  }
}
function pageM(p) {
  if (p <= 2 && !SET.big && SET.layout !== 'flow' && B.lines && B.lines[SET.layout]) { const h = pageMOpen(p); if (h) return h; }
  if (p > 2 && !SET.big && SET.layout !== 'flow' && B.lines && B.lines[SET.layout]) { const h = pageMLines(p); if (h) return h; }
  const from = M.pages[p - 1], to = p < 604 ? M.pages[p] : M.total, a0 = qAyahAt(from);
  let h = '<div class="hd"><span hidden>' + B.suras[M.ayahs[a0][0] - 1].name + '</span><span class="rw">' + (RWV.baseReader ? 'متن ' + esc(RWV.baseReader) + ' · هامش ' + esc(RWV.n) : RWV.n) + '</span><span>الجزء ' + ar(B.juzByPage[p - 1]) + '</span></div>';
  let txt = ''; const flush = () => { if (txt) { h += '<div class="tx">' + txt + '</div>'; txt = ''; } };
  for (let i = a0; i < M.ayahs.length && qStart[i] < to; i++) {
    const [s, a, t] = M.ayahs[i]; const key = s + ':' + a; let w = qStart[i]; const toks = t.split(' ');
    let nw = 0; for (const tk of toks) if (!QM.test(tk)) nw++;
    const endsHere = qStart[i] + nw <= to;
    if (a === 1 && w >= from) { flush(); h += '<div class="sur"><span>سُورَةُ ' + B.suras[s - 1].name + '</span></div>'; if (s !== 9 && M.bsm && !(s === 1 && M.fatihaBsm)) h += '<div class="bsm">' + esc(hideWaslDot(M.bsm)) + '</div>'; }
    const hidden = isHidden(key), parts = [];
    // نص تنزيل يضم البسملة إلى أول آية من كل سورة، والبسملة معروضة في رأس السورة؛ فلا تُكرَّر
    let skipB = M.bsmInText && a === 1 && s !== 1 && s !== 9 ? 4 : 0;
    for (const tk of toks) {
      if (QM.test(tk)) { if (w >= from && w < to && !skipB) parts.push(esc(qd(tk))); continue; }
      if (skipB) { skipB--; w++; continue; }
      if (w < from || w >= to) { w++; continue; }
      parts.push(hzW(key, w, mTok(tk, w, key, hidden), tk));
      w++;
    }
    const num = endsHere ? ' ' + nSp(s, a) + ' ' : ' ';
    txt += hidden ? hidSpan(key, parts.join(' '), num) : parts.join(' ') + num;
    // الفاتحة: البسملة (الآية ١) سطر مستقل في الأعلى كما في المطبوع
    if (s === 1 && a === 1 && M.fatihaBsm) { h += '<div class="tx bsm1">' + txt + '</div>'; txt = ''; }
  }
  flush();
  if (p <= 2) { const k = h.indexOf('</div>') + 6; h = h.slice(0, k) + '<div class="open">' + h.slice(k) + '</div>'; }
  return h + '<div class="pnum">' + ar(p) + '</div>' + tajweedLegendHTML() + mFarshBtn();
}

// ===== أسطر المطبوع (طبعة المجمع): كل سطر يبدأ وينتهي عند كلمته كما في المصحف =====
const lnStart = (L) => { const x = L.find((y) => typeof y[0] === 'number'); return x ? x[0] : null; };
function ayahAtWord(w) { let lo = 0, hi = ayahStart.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (ayahStart[m] <= w) lo = m; else hi = m - 1; } return lo; }
// ===== خط صفحات مصحف المدينة QCF V1 (طبعة ١٤٠٥): لكل صفحة خطها، وكل كلمة حرف واحد فيه (حفص فقط) =====
// data/qcf1.json: لكل آية [الصفحة، علامة الحزب «۞» إن وُجدت، رموز الكلمات وعلامات الوقف بترتيب كلمات المتن («_» لا رمز)، رقم الآية]
// صورة الهمزة كما في نص المجمع (حفص V22) لكلمات كتبها المتن بالكشيدة (ٱلْـَٔاخِرِ ← ٱلْأٓخِرِ): للعرض فقط، data/hfix.json
let HFIX = {}; getJSON('data/hfix.json').then((d) => { HFIX = d; try { if (RWV.mushaf === 'base' && st.page) render(); } catch (e) {} }).catch(() => {});
// طبعة ١٤٢١ (QCF V2): data/qcf2.json بالبنية نفسها، والرموز لكل كلمة مصفوفة (رمز الكلمة وما يليها من علامات الوقف كما في نص المجمع V22)
// فتُهمل علامات المتن في هذا الخط. الآية التي لم تُحسم رموزها (null) تُكتب بالخط النصي
let QG = null, QGW = null; const QGS = {}, QF = new Set();
const qcfV = () => (SET.font === 'QCF2' ? 2 : 1);
function qcfLoad() { const v = qcfV(); if (QGS[v]) { QG = QGS[v]; return; } if (qcfLoad[v]) return; qcfLoad[v] = getJSON('data/qcfp' + v + '.json').then((d) => { QGS[v] = d; if (qcfV() === v) { QG = d; render(); } }).catch(() => { qcfLoad[v] = null; }); }
const qcfOn = () => /^QCF/.test(SET.font) && RWV.mushaf === 'base' && !!QG && QG === QGS[qcfV()];
const lay = () => (qcfOn() ? 'v' + qcfV() : SET.layout);
const qcfFam = (p) => 'qcf' + qcfV() + '_' + p;
// خط كل صفحة يُنزَّل فعلًا (لا يكفي تعريفه): الصفحة الحالية والمجاورتان، فلا يُقاس السطر بخط بديل عند التقليب
const QFL = new Map();
function qcfFace(p) {
  const v = qcfV(), k = v + ':' + p; if (p < 1 || p > 604) return;
  if (!QF.has(k)) { QF.add(k);
    const url = (window.QREMOTE || '') + 'fonts/qcf' + v + '/p' + String(p).padStart(3, '0') + '.woff2'; // في التطبيق المحمول تُجلب من الموقع
    const e = document.createElement('style'); e.textContent = '@font-face{font-family:' + qcfFam(p) + ';src:url(' + url + ");font-display:block}"; document.head.append(e);
    QFL.set(k, document.fonts.load('30px ' + qcfFam(p)).catch(() => {})); }
}
// الصفحة الحالية: تُخفى أسطرها حتى يصل خطها ثم تُوزن، بدل أن تظهر مضطربة (بعد إدراج الصفحة)
function qcfWait(p) {
  qcfFace(p); const k = qcfV() + ':' + p;
  { const box = document.querySelector('#page .lines.qcf'); let ok = false; try { ok = document.fonts.check('30px ' + qcfFam(p)); } catch (er) {}
    if (!ok && box) { box.classList.add('qwait'); QFL.get(k).then(() => { if (st.page === p) { fitLines(); document.querySelectorAll('#page .lines.qwait').forEach((x) => x.classList.remove('qwait')); } }); } }
}
// مصاحف الروايات: تُخفى الأسطر حتى يصل خط المصحف (٢٫٥ ثانية على الأكثر) فلا تظهر بخط بديل ثم تتغير
function mFontWait() {
  if (RWV.mushaf === 'base' || !document.fonts) return; const box = document.querySelector('#page .lines'); if (!box) return;
  const f = '30px ' + getComputedStyle(box).fontFamily.split(',')[0]; try { if (document.fonts.check(f)) return; } catch (e) { return; }
  box.classList.add('qwait'); const show = () => { if (!box.classList.contains('qwait')) return; if (box.isConnected) fitLines(); box.classList.remove('qwait'); };
  document.fonts.load(f).then(show, show); setTimeout(show, 2500);
}
// صفحة بخط المجمع من بيانات أسطر الطبعة نفسها (Quran.com عبر zonetecde/mushaf-layout): لكل سطر كلماته [رقم الكلمة في المتن، رمزها، رقم الآية إن ختمت]
// و[-1-رقم الآية، ''، رقم الآية] لرقم آية جاء في أول السطر التالي. ١٥ سطرًا كما في المطبوع
function pageQ(p) {
  const P = QG[p - 1]; qcfFace(p); qcfFace(p + 1); qcfFace(p - 1);
  let first = null; for (const L of P) if (Array.isArray(L[0])) { const e = L[0]; first = e[0] < 0 ? -1 - e[0] : ayahAtWord(e[0]); break; }
  if (first == null) first = pageFirst[p - 1];
  let h = '<div class="hd"><span hidden>' + B.suras[B.ayahs[first][0] - 1].name + '</span><span class="rw">' + (RWV.baseReader ? 'متن ' + esc(RWV.baseReader) + ' · هامش ' + esc(RWV.n) : RWV.n) + '</span><span>الجزء ' + ar(juzOf(first)) + '</span></div><div class="lines qcf" style="font-family:' + qcfFam(p) + '">';
  for (const L of P) {
    if (L[0] === 's') { h += '<div class="sur"><span>سُورَةُ ' + B.suras[L[1] - 1].name + '</span></div>'; continue; }
    if (L[0] === 'b') { h += '<div class="bsm">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>'; continue; }
    const parts = [];
    for (const e of L) {
      if (e[0] < 0) { const [s, a] = B.ayahs[-1 - e[0]]; parts.push(nSp(s, a, e[2])); continue; }
      const w = e[0], i = ayahAtWord(w), [s, a] = B.ayahs[i], key = s + ':' + a, n = w - ayahStart[i] - (a === 1 && s !== 1 && s !== 9 ? 4 : 0);
      const hid = isHidden(key) && !(st.part && st.part.key === key && n < st.part.n);
      QGW = e[1]; let hh;
      if (hid) hh = markedWord('');
      else if (RWV.plain) hh = plainFarsh('', w, key);
      else { const ss = B.wordSites[w], uu = B.wordUsul[w], mm = B.im[w]; hh = kcWord('', w, key, dots('', mm), ss, uu, mm, mm && mm[2] & 2 ? ' tq' : ''); }
      QGW = null;
      if (hid) hh = '<span class="hid' + (st.marks.get(key) === 'mistake' ? ' err' : st.marks.get(key) === 'hesitation' ? ' hes' : '') + '" data-k="' + key + '">' + hh + '</span>';
      hh = hzW(key, w, hh, '');
      if (e[2]) hh += ' ' + nSp(s, a, e[2]);
      parts.push(hh);
    }
    h += '<div class="ln' + (p <= 2 ? ' c' : '') + '"><span class="lt">' + parts.join(' ') + '</span></div>';
  }
  return h + '</div><div class="pnum">' + ar(p) + '</div>' + tajweedLegendHTML();
}
function pageHafsLines(p, L) {
  // حدود الصفحة من أسطر الطبعة نفسها (قد تختلف بين الطبعتين)
  const P = B.lines[lay()], w0 = lnStart(L), w1 = p < 604 ? lnStart(P[p]) : 1e9;
  const from = ayahAtWord(w0), to = p < 604 ? ayahAtWord(w1 - 1) + 1 : B.ayahs.length;
  const words = {}; let lastW = 0; // رقم الكلمة -> html (الكلمة وعلاماتها ورقم الآية إن ختمت)
  for (let i = from; i < to; i++) {
    const [s, a, t] = B.ayahs[i]; const key = s + ':' + a; let w = ayahStart[i]; const toks = t.split(' ');
    const skip = a === 1 && s !== 1 && s !== 9 ? 4 : 0; let seen = 0; const hidA = isHidden(key);
    const q = qcfOn() ? QG[i] : null, qa = q && Array.isArray(q[2]); let qi = 0;
    let lastIdx = -1; toks.forEach((tk, j) => { if (!MARK.test(tk)) lastIdx = j; });
    toks.forEach((tk, j) => {
      if (MARK.test(tk)) { if (words[w - 1] !== undefined && !qa) { const g = q ? q[2][j - skip] : null; if (g !== '_') words[w - 1] += ' ' + esc(g || tk); } return; }
      QGW = q && j >= skip ? (qa ? q[2][qi++] : q[2][j - skip]) : null;
      if (seen++ < skip) { w++; return; }
      const hid = hidA && !(st.part && st.part.key === key && seen - 1 - skip < st.part.n);
      let h;
      const td = fixDag(hTan(HFIX[w] || tk, hNx(toks, j, i)));
      if (hid) h = markedWord(td);
      else if (RWV.plain) h = pairWrap(w, tjW(plainFarsh(td, w, key), key, t, j));
      else { const ss = B.wordSites[w], uu = B.wordUsul[w], mm = B.im[w], body = dots(td, mm), tq = mm && mm[2] & 2 ? ' tq' : '';
        h = pairWrap(w, kcWord(tk, w, key, body, ss, uu, mm, tq)); }
      if (hid) h = '<span class="hid' + (st.marks.get(key) === 'mistake' ? ' err' : st.marks.get(key) === 'hesitation' ? ' hes' : '') + '" data-k="' + key + '">' + h + '</span>';
      QGW = null;
      if (q && j === skip && q[1]) h = esc(q[1]) + ' ' + h;
      if (qcfOn() && !q) h = '<span class="qfb">' + h + '</span>';
      h = hzW(key, w, h, tk);
      if (j === lastIdx) h += ' ' + nSp(s, a, q ? q[3] : null);
      words[w] = h; lastW = w; w++;
    });
  }
  const starts = L.filter((x) => typeof x[0] === 'number').map((x) => x[0]);
  let h = '<div class="hd"><span hidden>' + B.suras[B.ayahs[from][0] - 1].name + '</span><span class="rw">' + (RWV.baseReader ? 'متن ' + esc(RWV.baseReader) + ' · هامش ' + esc(RWV.n) : RWV.n) + '</span><span>الجزء ' + ar(juzOf(from)) + '</span></div><div class="lines' + (p <= 2 && !qcfOn() ? ' open2' : '') + (qcfOn() ? ' qcf" style="font-family:' + qcfFam(p) + '' : '') + '">';
  if (qcfOn()) { qcfFace(p); qcfFace(p + 1); qcfFace(p - 1); }
  let k = 0;
  for (const x of L) {
    if (x[0] === 's') { h += '<div class="sur"><span>سُورَةُ ' + B.suras[x[1] - 1].name + '</span></div>'; continue; }
    if (x[0] === 'b') { h += '<div class="bsm">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>'; continue; }
    const a = starts[k], b = k + 1 < starts.length ? starts[k + 1] : Math.min(lastW + 1, w1); k++;
    const parts = []; for (let w = a; w < b; w++) if (words[w] !== undefined) parts.push(words[w]);
    h += '<div class="ln' + (x[1] ? ' c' : '') + '"><span class="lt">' + parts.join(' ') + '</span></div>';
  }
  return h + '</div><div class="pnum">' + ar(p) + '</div>' + tajweedLegendHTML();
}
// وزن الصفحة كالمطبوع: حجم واحد للخط يجعل أطول سطر يملأ عرض الصفحة، و١٥ سطرًا متساوية الارتفاع
const FIT_REF = {};
// مرجع ثابت لعرض السطر (بخط ٣٠px) لكل مصحف وخط وتخطيط: يُقاس مرة واحدة من صفحة كاملة (٣) ثم يُستعمل لكل الصفحات
const MREF = {};
// عرض أطول سطر في صفحة أول البقرة لمصحف الرواية الحالي (لتوحيد حجم خط الفاتحة معها)
const OREF = {};
function openRef(box, widest) {
  const ck = (RWV.mushaf || RWV.id) + '|' + SET.font + '|' + SET.layout + '|' + box.clientWidth;
  if (ck in OREF) return OREF[ck];
  let r = 0;
  try { const tmp = document.createElement('div'); tmp.style.cssText = 'position:absolute;visibility:hidden;inset-inline-start:0;top:0;width:' + box.parentNode.clientWidth + 'px';
    box.parentNode.appendChild(tmp); tmp.innerHTML = pageHTML(2); const b2 = tmp.querySelector('.lines');
    if (b2) { b2.style.setProperty('--fs', '30px'); b2.classList.add('measure'); r = widest(b2); } tmp.remove(); } catch (e) {}
  if (document.fonts && document.fonts.status !== 'loaded') return r;
  return (OREF[ck] = r);
}
function mushafRef(box, widest) {
  if (!box.closest('#page, #pages')) return 0;
  const ck = (RWV.mushaf || RWV.id) + '|' + SET.font + '|' + SET.layout;
  if (ck in MREF) return MREF[ck];
  const all = [];
  try {
    const tmp = document.createElement('div'); tmp.style.cssText = 'position:absolute;visibility:hidden;inset-inline-start:0;top:0;width:' + box.parentNode.clientWidth + 'px';
    box.parentNode.appendChild(tmp);
    for (const pn of [3, 77, 151, 249, 333, 418, 502, 577]) {   // عيّنة من أنحاء المصحف
      tmp.innerHTML = pageHTML(pn); const b2 = tmp.querySelector('.lines'); if (!b2) continue;
      b2.style.setProperty('--fs', '30px'); b2.classList.add('measure');
      b2.querySelectorAll('.ln:not(.c) .lt').forEach((t) => { if (t.offsetWidth) all.push(t.offsetWidth); });
    }
    tmp.remove();
  } catch (e) {}
  all.sort((a, b) => a - b);
  const r = all.length >= 40 ? all[Math.floor(all.length * 0.5)] : 0;
  if (document.fonts && document.fonts.status !== 'loaded') return r;   // الخط لم يكتمل تحميله (الآيفون): لا يُحفظ القياس حتى لا يبقى خاطئًا
  return (MREF[ck] = r);
}
function fitLines(root) {
  (root || document).querySelectorAll('.lines').forEach((box) => {
    const W = box.clientWidth; if (!W) return;
    box.style.setProperty('--fs', '30px'); box.classList.add('measure');
    const widest = (b) => { let m = 0; b.querySelectorAll('.ln:not(.c) .lt').forEach((t) => { m = Math.max(m, t.offsetWidth); });
      if (!m) b.querySelectorAll('.lt').forEach((t) => { m = Math.max(m, t.offsetWidth); }); return m; };
    box.querySelectorAll('.lt').forEach((t) => { t.style.fontSize = ''; t.style.width = ''; t.style.transform = ''; t.style.textAlignLast = ''; t.style.textAlign = ''; });
    let mx = widest(box);
    const ws = []; box.querySelectorAll('.ln:not(.c) .lt').forEach((t) => ws.push([t, t.offsetWidth]));
    box.classList.remove('measure');
    // الكلمات المتباعدة: يُحسب الخط من أكثر الأسطر (لا من أطولها وحده)، ثم يُكبَّر السطر القصير قليلًا ويُصغَّر الطويل قليلًا ليملأ العرض
    if (ws.length >= 4 && !box.classList.contains('open2') && !box.classList.contains('sampleText') && !box.classList.contains('qcf')) { // خط المجمع: أسطره مصممة لتملأ العرض
      const sw = ws.map((x) => x[1]).filter(Boolean).sort((a, b) => a - b), base = Math.max(sw[Math.floor(sw.length * 0.8)] || mx, mx * 0.9);
      if (st.page !== 1) mx = mushafRef(box, widest) || base;   // حجم خط واحد للمصحف كله: الأسطر في مواضعها نفسها في كل صفحة
      box._tight = ws;   // يُضبط عرض كل سطر بعد تحديد الخط (تحت)
    } else box._tight = null;
    // صفحة الفاتحة بحجم خط صفحة البقرة الأولى نفسه (لا تُكبَّر لقصر أسطرها)
    if (st.page === 1 && !box.classList.contains('sampleText') && !box.classList.contains('open2') && box.closest('#page') && B.lines && B.lines[SET.layout]) {
      const ck = SET.layout + '|' + W;
      if (!(ck in FIT_REF)) { const tmp = document.createElement('div'); tmp.style.cssText = 'position:absolute;visibility:hidden;inset-inline-start:0;top:0;width:' + box.parentNode.clientWidth + 'px';
        tmp.innerHTML = pageHafsLines(2, B.lines[SET.layout][1]); box.parentNode.appendChild(tmp); const b2 = tmp.querySelector('.lines');
        if (b2) { b2.style.setProperty('--fs', '30px'); b2.classList.add('measure'); FIT_REF[ck] = widest(b2); } tmp.remove(); }
      mx = Math.max(mx, FIT_REF[ck] || 0);
    }
    let f1 = 1, o2 = false;
    if (st.page === 1 && RWV && RWV.mushaf !== 'base' && box.classList.contains('open2') && box.closest('#page')) { const r = openRef(box, widest); if (r) { mx = r; o2 = true; } }   // مصاحف الرواة: الفاتحة بحجم خط أول البقرة نفسه تمامًا (حفص لا يُمسّ)
    if (!o2 && st.page === 1 && box.closest('#page') && !box.classList.contains('qcf')) { const r = mushafRef(box, widest); if (r) { mx = r; f1 = 1.10; } }   // الفاتحة بحجم خط أول البقرة وسائر المصحف نفسه
    if (RWV.mushaf !== 'base' && box.classList.contains('open2') && st.page <= 2 && box.closest('#page')) { const r = mushafRef(box, widest); if (r) { mx = r; f1 = 1.04; } }   // الفاتحة وأول البقرة بحجم خط سائر المصحف نفسه (حفص لا يُمسّ)
    const fs = Math.max(12, Math.min(60, 30 * (W * 0.97) / (mx || W) * (box._tight ? (box.classList.contains('bal') ? 1.04 : 1.10) : f1)));   // تكبير بسيط يقرّب الكلمات، والسطر الطويل يُضغط أفقيًا
    box.style.setProperty('--fs', fs.toFixed(2) + 'px');
    const bal = box.classList.contains('bal'); if (bal && box._tight) { balanceLines(box, fs); box._tight = [...box.querySelectorAll('.ln:not(.c) .lt')].map((t) => [t, 0]); }
    // تضام الكلمات كالمصحف المطبوع: يُمدّ السطر أو يُضغط أفقيًا ليملأ العرض بدل توسيع الفراغات بين الكلمات (لا يُمسّ النص)
    if (box._tight) for (const [t, nw] of box._tight) {
      t.style.width = 'max-content'; const real = t.offsetWidth; t.style.width = '';   // العرض الفعلي بالخط النهائي (لا تقدير)
      const lw = t.parentNode.clientWidth, nat = real || nw * fs / 30; if (!lw || !nat) continue;
      const nx = t.closest('.ln') && t.closest('.ln').nextElementSibling;
      const endSura = nx ? (!nx.classList.contains('ln') || nx.classList.contains('c')) : (() => { const ns = t.querySelectorAll('[data-stop]'), k = ns.length && ns[ns.length - 1].dataset.stop; if (!k) return false; const [a1, a2] = k.split(':').map(Number); return B.suras[a1 - 1] && a2 === B.suras[a1 - 1].ayahs; })();
      if (!bal && lw / nat > 1.16 && endSura) { t.style.textAlign = t.style.textAlignLast = 'center'; continue; }   // آخر سطر في السورة القصير فقط: متراص في الوسط
      if (lw / nat < 0.7) t.style.fontSize = 'calc(var(--fs) * ' + (lw / nat / 0.7).toFixed(3) + ')';   // سطر أطول من المعتاد كثيرًا (اختلاف الروايات): يُصغَّر قليلًا بدل أن يخرج عن الإطار   // سطر قصير (آخر السورة): كلمات متراصة في وسط السطر بلا فراغات
      const sc = Math.max(0.7, Math.min(bal ? 1 : 1.22, lw / nat)); if (Math.abs(sc - 1) < 0.004) continue;
      t.style.width = (lw / sc).toFixed(1) + 'px'; t.style.transform = 'scaleX(' + sc.toFixed(4) + ')';
    }
  });
}
addEventListener('resize', () => fitLines());
if (document.fonts) { const refit = () => { for (const k in MREF) delete MREF[k]; fitLines(); }; document.fonts.ready.then(refit); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', refit); }
const printedEditions = {
  ibnwardan: 'https://www.bhr-q.com/media/attachments/qran/08/ebn-wardan.pdf',
  ibnjammaz: 'https://www.bhr-q.com/media/attachments/qran/08/ebn-jamaz.pdf'
};
let useMarginView = true;
const usingPrint = () => printedEditions[RWV.id] && !useMarginView && st.mode !== 'mem';
// إحداثيات مواضع الفاتحة على صفحتي الطبعتين، مقيسة على صورة بعرض 380 وارتفاع 484.
const printedFatiha = [
  [132,196,33,24,'1:4',0,'ملك'], [224,252,47,26,'1:6',0,'الصراط'],
  [125,252,33,26,'1:7',0,'صراط'], [205,282,45,31,'1:7',1,'عليهم'],
  [71,282,44,31,'1:7',1,'عليهم']
];
function printedPage(p) {
  const spots = p === 1 ? printedFatiha.map(([x,y,w,h,key,index,label]) =>
    '<button class="printSpot" data-print-key="' + key + '" data-print-index="' + index +
    '" aria-label="أوجه ' + label + '" style="left:' + x/380*100 + '%;top:' + y/484*100 +
    '%;width:' + w/380*100 + '%;height:' + h/484*100 + '%"></button>').join('') : '';
  return '<div class="printTitle">رواية ' + esc(RWV.n) + ' عن أبي جعفر · طريق الدُّرّة</div>' +
    '<div class="printCanvas"><img class="editionPage" src="' + (window.QREMOTE || '') + 'prints/' + RWV.id + '/' + p + '.webp" alt="مصحف ' + esc(RWV.n) + '، الصفحة ' + ar(p) + '">' +
    spots + '</div><button class="btn" data-print-farsh>فرش الصفحة ' + ar(p) + '</button><div class="pnum">' + ar(p) + '</div>';
}
function printedKeys(page) {
  const start = n => ayahIdx.get(B.pageStarts[n - 1].join(':'));
  return B.ayahs.slice(start(page), page === 604 ? B.ayahs.length : start(page + 1)).map(([s,a]) => s + ':' + a);
}
function pairData() {
  return pairsPromise ||= getJSON('data/farsh-pairs.json').catch(error => { pairsPromise = null; throw error; });
}
async function openKufiWitness(key, word, faces, back) {
  if (!featureOn('shawahid')) { if(faces) openSheet(head('أوجه القراءة')+faces); else toast('الشواهد غير متاحة حاليًا'); return; }
  const [s, a] = key.split(':');
  sheetBack = back;
  const heading = head('شواهد القراءات') + '<p class="note">' + esc(B.suras[s - 1].name) + ' · الآية ' + ar(a) + '</p>';
  const waiting = '<div id="kufiWitnessLoading">جارٍ تحميل الشاهد…</div>';
  openSheet(heading + witnessTabs(faces, waiting, faces ? 'v' : 's') + '<p class="note">قيد المراجعة العلمية.</p>');
  const marker = $('kufiWitnessLoading');
  async function load() {
    marker.textContent = 'جارٍ تحميل الشاهد…';
    const loaded = await loadShw(juzOf(ayahIdx.get(key)));
    if (!marker.isConnected) return;
    if (loaded) marker.innerHTML = shwWord(key, word, true);
    else {
      marker.innerHTML = '<button class="btn">تعذّر تحميل الشاهد. أعد المحاولة</button>';
      marker.firstElementChild.onclick = load;
    }
  }
  await load();
}

async function printedFarsh(key, index) {
  if (!featureOn('farsh')) { return toast('هذه الميزة غير متاحة حاليًا'); }
  const page = st.page, rawi = RWV.id;
  sheetBack = null;
  openSheet(head('فرش الصفحة ' + ar(page)) + '<div id="printLoading">جارٍ التحميل…</div>');
  const marker = $('printLoading');
  const current = () => marker.isConnected && $('sheet').classList.contains('show') && st.page === page && RWV.id === rawi;
  try {
    const data = await pairData();
    if (!current()) return;
    if (key) {
      const [word, groups] = data.ayat[key][index];
      await openKufiWitness(key, word, shwItems([{w:word, r:groups}]), () => printedFarsh());
      return;
    }
    const rows = [];
    for (const k of (usingPrint() ? printedKeys(page) : pageKeys())) {
      const [s,a] = k.split(':');
      (data.ayat[k] || []).forEach(([word,groups],i) => {
        if (rawi !== 'hafs' && groups.some(([,ids]) => ids.includes(rawi) && ids.includes('hafs'))) return; // ما يوافق حفص لا يُذكر
        const faces = groups.filter(([,ids]) => ids.includes(rawi)).map(([face]) => face);
        rows.push('<button class="printEntry" data-print-key="' + k + '" data-print-index="' + i + '"><small>' +
          esc(B.suras[s-1].name) + ' · ' + ar(a) + '</small><b>' + esc(word) + '</b><span>' +
          esc(RWV.n) + ' · ' + esc(faces.join(' / ') || 'لم يُسجّل وجه لهذا الموضع') + '</span></button>');
      });
    }
    openSheet(head('فرش الصفحة ' + ar(page)) + '<p class="note">رواية ' + esc(RWV.n) +
      ' · أرقام الآيات بالعدّ الكوفي</p>' + (rows.join('') || '<p class="note">لا خلاف لحفص مسجّل في فهرس هذه الصفحة.</p>'));
  } catch { if (current()) marker.innerHTML = '<button class="btn" data-print-farsh>تعذّر التحميل. أعد المحاولة</button>'; }
}
// فرش صفحة مصحف الرواية: من الشواهد نفسها التي تُلوَّن بها الكلمات، ما خالفت فيه الروايةُ حفصًا فقط
async function mPageFarsh(q0 = '') {
  if (!featureOn('farsh')) { return toast('هذه الميزة غير متاحة حاليًا'); }
  const page = st.page, rid = RWV.id; sheetBack = null;
  openSheet(head('فرش الصفحة ' + ar(page)) + '<div id="printLoading">جارٍ التحميل…</div>');
  const j = B.juzByPage[page - 1]; await Promise.all([loadShw(j), j < 30 ? loadShw(j + 1) : null]);
  if (st.page !== page || RWV.id !== rid || !$('printLoading')) return;
  const map = sourceScript(rid) ? M.hafsMap : SHD.loc[RWV.mushaf], rows = [], seen = new Set();
  for (const k of pageKeys()) for (const kk of (map && k in map ? map[k] : [k])) (SHD.ayat[kk] || []).forEach((e0, i) => {
    const e = e0.rule && SHD.rules && SHD.rules[e0.rule] ? Object.assign({}, SHD.rules[e0.rule], e0) : e0, id = kk + '|' + i;
    if (seen.has(id) || !kcFace(e, rid).includes('farsh')) return; seen.add(id);
    const f = (e.r || []).find((x) => x[1].includes(rid)), [s, a] = kk.split(':');
    rows.push('<button class="printEntry" data-mf="' + rows.length + '"><small>' + esc(B.suras[s - 1].name) + ' · ' + ar(a) + '</small><b>' + esc(e.w) + '</b><span>' + esc(RWV.n) + ' · ' + esc(f ? f[0] : '') + '</span></button>');
    (mPageFarsh.L ||= [])[rows.length - 1] = [kk, e];
  });
  openSheet(head('فرش الصفحة ' + ar(page)) + '<input type="search" class="srch" id="mfq" placeholder="ابحث عن كلمة في القرآن كله وفرشها"><div id="mfr" hidden></div><div id="mfp"><p class="note">رواية ' + esc(RWV.n) + ' · ما يخالف حفصًا · أرقام الآيات بالعدّ الكوفي</p>' + (rows.join('') || '<p class="note">لا خلاف لحفص في فرش هذه الصفحة.</p>') + '</div>');
  document.querySelectorAll('#sheet [data-mf]').forEach((b) => { b.onclick = () => { const [kk, e] = mPageFarsh.L[+b.dataset.mf]; openKufiWitness(kk, e.w, shwItems([e]), () => mPageFarsh()); }; });
  const f = $('mfq'); f.value = q0; f.oninput = () => mfSearch(f.value); if (q0) mfSearch(q0);
}
// البحث عن كلمة وفرشها في المصحف كله: data/farsh-index.json (يُبنى من الشواهد عند النشر)
let FIX = null;
async function mfSearch(q) {
  const out = $('mfr'), pl = $('mfp'), k = farshKey(q || ''); if (!out) return;
  out.hidden = !k; pl.hidden = !!k; if (!k) return;
  if (!FIX) { out.textContent = 'جارٍ التحميل…'; try { FIX = await getJSON('data/farsh-index.json'); } catch (e) { out.textContent = 'تعذّر التحميل'; return; } }
  if ($('mfq')?.value !== q) return;
  const rid = RWV.id, ri = FIX.ids.indexOf(rid), hi = FIX.ids.indexOf('hafs');
  const m = FIX.e.filter(([, w, r]) => farshKey(w).includes(k) || r.some(([fc]) => farshKey(fc).includes(k))).slice(0, 80);
  out.innerHTML = '<p class="note">' + (m.length ? 'المواضع: ' + ar(m.length) + (m.length === 80 ? '+' : '') + ' · رواية ' + esc(RWV.n) : 'لا مواضع مطابقة') + '</p>' + m.map(([kk, w, r], i) => {
    const [s, a] = kk.split(':'), f = r.find(([, x]) => x.includes(ri)), same = f && f[1].includes(hi);
    return '<button class="printEntry" data-mx="' + i + '"><small>' + esc(B.suras[s - 1].name) + ' · ' + ar(a) + '</small><b>' + esc(w) + '</b><span>' + esc(RWV.n) + ' · ' + esc(f ? f[0] : '—') + (same ? ' (كحفص)' : '') + '</span></button>'; }).join('');
  out.querySelectorAll('[data-mx]').forEach((b) => { b.onclick = () => { const [kk, w, r] = m[+b.dataset.mx]; openKufiWitness(kk, w, shwItems([{ w, r: r.map(([fc, x]) => [fc, x.map((n) => FIX.ids[n])]) }]), () => mPageFarsh(q)); }; });
}
function sampleAt(page) { return jaafarSamples[RWV.id]?.[page - 1]; }
function sampleCoverage(id) {
  const pages = Object.keys(jaafarSamples[id] || []).map(Number).map(i => i + 1);
  const ranges = [];
  for (const page of pages) {
    const last = ranges[ranges.length - 1];
    if (last && page === last[1] + 1) last[1] = page;
    else ranges.push([page, page]);
  }
  return ranges.map(([first, last]) => first === last ? ar(first) : ar(first) + '–' + ar(last)).join('، ');
}
function sampleSakt(word) {
  // Keep the encoded word for selection, and lay out the signs separately above its letters.
  return '<span class="sampleSakt"><span class="saktOriginal">' + esc(word) + '</span>' +
    '<span class="saktVisual" aria-hidden="true" data-letters="' + esc(word.replace(/ۜ/g, '')) +
    '"><span class="saktSigns">' + '<i></i>'.repeat((word.match(/ۜ/g) || []).length) + '</span></span></span>';
}
function samplePage(page) {
  const rows = sampleAt(page);
  const [surah,start] = B.pageStarts[page - 1];
  const link = {...wardanFarshLinks,'1:4':{0:0},'1:6':{1:0},'1:7':{0:0,3:2,6:2},'2:1':{0:0},'2:9':{5:0},'2:10':{11:0}};
  const words = [];
  rows.forEach((verse,i) => {
    const key = surah + ':' + (start + i);
    let pos = -1;
    verse.split(' ').forEach((word,w) => {
      if (MARK.test(word)) { words[words.length - 1] += ' ' + esc(word); return; }
      pos++;
      const entry = link[key]?.[pos];
      const display = w === 0 && (word.match(/ۜ/g) || []).length > 1 ? sampleSakt(word) : esc(word).replace(/اِ࣓/g, '<span class="wardanLowWaw">$&</span>');
      const next = verse.split(' ').slice(w+1).find(t => !MARK.test(t)) || '';
      const meta = ' data-sample-key="' + key + '" data-pos="' + pos + '" data-next="' + esc(next) + '"';
      words.push(entry === undefined ? '<span' + meta + '>' + display + '</span>' : '<span' + meta + ' role="button" tabindex="0" class="sampleWord" data-print-key="' +
        key + '" data-print-index="' + entry + '">' + display + '</span>');
    });
    words[words.length - 1] += ' <button class="n sampleWitness" data-sample-witness="' + key + '" aria-label="شواهد الآية ' + ar(start + i) + '">' + ayn(start + i) + '</button>';
  });
  // عدد كلمات كل سطر في صفحتي الطبعة. علامات الوقف وأرقام الآيات تتبع الكلمة.
  const lengths = page === 1 ? [4,4,5,5,5,4,2] : page === 2 ? [7,6,7,8,6,2] : wardanLineLengths[page] || [9,9,7,9,8,8,9,8,9,10,9,10,8,7,7];
  let offset = 0;
  const lines = lengths.map(count => {
    const line = words.slice(offset, offset + count);
    offset += count;
    return '<div class="ln c"><span class="lt">' + line.join(' ') + '</span></div>';
  });
  return '<div class="printTitle">' + esc(RWV.n) + ' عن أبي جعفر · تفريغ قيد المراجعة</div>' + (start === 1 ? '<div class="sur"><span>سورة ' + esc(B.suras[surah - 1].name) + '</span></div>' : '') + (start === 1 && surah !== 1 && surah !== 9 ? '<div class="bsm">' + esc(sampleAt(1)[0]) + '</div>' : '') +
    '<div class="lines sampleText">' + lines.join(' ') + '</div><button class="btn mfarsh" data-print-farsh>فرش الصفحة · ما يخالف حفص</button>';
}
document.addEventListener('keydown',e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.sampleWord, .differs[data-sample-key][role=button]')) { e.preventDefault(); e.target.click(); }
});
const pageHTML = (p) => usingPrint() ? printedPage(p) : sampleAt(p) && st.mode === 'show' && !(HS && HS.on) ? samplePage(p) : (RWV.mushaf !== 'base' ? pageM(p) : qcfOn() ? pageQ(p) : ( !SET.big && SET.layout !== 'flow' && B.lines && B.lines[SET.layout]) ? pageHafsLines(p, B.lines[lay()][p - 1]) : pageHafs(p));
function pageKeys() {
  const k = [];
  if (RWV.mushaf === 'base') { const from = pageFirst[st.page - 1], to = st.page < 604 ? pageFirst[st.page] : B.ayahs.length; for (let i = from; i < to; i++) k.push(B.ayahs[i][0] + ':' + B.ayahs[i][1]); }
  else { const from = M.pages[st.page - 1], to = st.page < 604 ? M.pages[st.page] : M.total; for (let i = qAyahAt(from); i < M.ayahs.length && qStart[i] < to; i++) k.push(M.ayahs[i][0] + ':' + M.ayahs[i][1]); }
  return k;
}
function firstSura(p) { return RWV.mushaf === 'base' ? B.ayahs[pageFirst[p - 1]][0] : M.ayahs[qAyahAt(M.pages[p - 1])][0]; }

// ===== العرض =====
let compareId = LS.get('farshComparison', '');
let pairsPromise;
const narratorName = r => r.n + ' عن ' + r.q;
function differentFaces(groups, first, second) {
  const faces = id => [...new Set(groups.filter(([, ids]) => ids.includes(id)).map(([face]) => face))].sort();
  const a = faces(first), b = faces(second);
  return a.length && b.length && JSON.stringify(a) !== JSON.stringify(b) ? [a.join(' / '), b.join(' / ')] : null;
}
async function markSampleDifferences() {
  const words = $('page').querySelectorAll('[data-sample-key]');
  if (!words.length) return;
  const first = RWV.id, second = compareId !== first && RWS.has(compareId) ? compareId : 'hafs';
  const [data, witnesses] = await Promise.all([pairData(), getJSON('data/shawahid/j' + String(juzOf(ayahIdx.get(B.pageStarts[st.page - 1].join(':')))).padStart(2, '0') + '.json')]).catch(() => []);
  if (!data) return;
  for (const word of words) {
    const {sampleKey:key, pos, printIndex, next} = word.dataset;
    const entry = data.ayat[key]?.[printIndex];
    const rules = witnesses.ayat[key] || [];
    const text = word.textContent;
    let differs = entry && differentFaces(entry[1], first, second);
    if (/مُۥ$/.test(text)) {
      const bothUseSila = ['ibnwardan','ibnjammaz','bazzi','qunbul'].includes(second) ||
        (second === 'warsh' && /^[أإءآ]/.test(next));
      differs ||= !bothUseSila;
    }
    differs ||= rules.some(r => ['g2','g4','g5','qila','g1'].includes(r.rule) &&
      r.p === Number(pos) && r.r && differentFaces(r.r,first,second));
    if (second === 'hafs') {
      differs ||= (key === '2:13' && text.startsWith('اࣳ')) || (key === '2:14' && text === 'مُسْتَهْزُونَ');
    }
    word.classList.toggle('differs', !!differs);
    if (printIndex === undefined) {
      if (differs) { word.setAttribute('role', 'button'); word.tabIndex = 0; }
      else { word.removeAttribute('role'); word.removeAttribute('tabindex'); }
    }
  }
}
let marginRevision = 0;
// عند ظهور هامش المقارنة: تُبنى الصفحة بعرضها الكامل ثم تُصغَّر كلها بالنسبة نفسها، فتبقى الأسطر ومواضع الآيات كما هي دون إعادة تدفق
function fitPair() {
  const L = $('readingLayout'), P = $('pages'), m = $('pairMargin'); if (!L || !P || !m) return;
  P.style.zoom = ''; P.style.width = '';
  if (m.hidden) { fitLines(); return; }
  const full = L.clientWidth, col = P.getBoundingClientRect().width;
  if (!full || !col || col >= full) { fitLines(); return; }
  P.style.width = full + 'px'; P.style.zoom = (col / full).toFixed(4); fitLines();
}
addEventListener('resize', () => { if (!$('pairMargin').hidden) fitPair(); });
async function updatePairMargin() {
  // «الكل مع حفص»: كل أوجه الفرش في الصفحة ومن قرأ بها، مقابل وجه حفص
  const revision = ++marginRevision, panel = $('pairMargin'), ALL = compareId === 'all', other = ALL ? RWS.get('hafs') : RWS.get(compareId);
  panel.hidden = !featureOn('comparison') || !(QIR && other && (ALL || (RWV.q && RWV.id !== other.id)) && st.mode === 'show');
  fitPair();
  if (panel.hidden) return;
  panel.textContent = 'تحميل الفرش…';
  try {
    const data = await pairData();
    if (revision !== marginRevision) return;
    const rows = [], seen = new Set(), mapping = (sourceScript(RWV.id) ? M.hafsMap : data.loc[RWV.mushaf]) || {};
    for (const local of ((usingPrint() || sampleAt(st.page)) ? printedKeys(st.page) : pageKeys())) {
      for (const k of ((usingPrint() || sampleAt(st.page)) ? [local] : mapping[local] || [local])) {
        if (seen.has(k)) continue;
        seen.add(k);
        for (const [word, groups] of data.ayat[k] || []) {
          if (ALL) { if (groups.length < 2) continue; const nm = (id) => (RWS.get(id) || {}).n || id;
            rows.push('<article><small>' + esc(B.suras[Number(local.split(':')[0])-1].name) + ' · ' + ar(local.split(':')[1]) + '</small><strong>' + esc(word) + '</strong>' +
              groups.map(([f, ids]) => '<div class="pair-' + (ids.includes('hafs') ? 'first' : 'second') + '"><b>' + esc(f) + '</b> ' + esc(ids.map(nm).join('، ')) + '</div>').join('') + '</article>');
            continue; }
          const pair = differentFaces(groups, RWV.id, other.id);
          if (pair) rows.push('<article><small>' + esc(B.suras[Number(local.split(':')[0])-1].name) + ' · ' + ar(local.split(':')[1]) + '</small><strong>' + esc(word) + '</strong>' +
            [RWV, other].map((r,i) => '<div class="pair-' + (i === 0 ? 'first' : 'second') + '"><b>' + esc(r.n) + '</b> ' + esc(pair[i]) + '</div>').join('') + '</article>');
        }
      }
    }
    const rws = [...RWS.values()].filter((r) => r.status === 'ready' && r.q);
    const pick = (id, cur, skip) => '<select id="' + id + '" class="pair-sel">' + rws.filter((r) => r.id !== skip).map((r) => '<option value="' + r.id + '"' + (r.id === cur ? ' selected' : '') + ' title="' + esc(narratorName(r)) + '">' + esc(r.n) + '</option>').join('') + '</select>';
    panel.innerHTML = '<div class="pair-pick">' + (ALL ? '<span class="pair-first"><b>الكل مع حفص</b></span>' : '<span class="pair-first">' + pick('pairA', RWV.id, other.id) + '</span><span class="pair-second">' + pick('pairB', other.id, RWV.id) + '</span>') + '<button id="stopPairM">إيقاف المقارنة</button></div>' + (rows.join('') || '<p>لا خلاف مسجّل في فرش هذه الصفحة.</p>');
    if ($('pairA')) $('pairA').onchange = (e) => openRw(e.target.value);
    if ($('pairB')) $('pairB').onchange = (e) => { compareId = e.target.value; LS.set('farshComparison', compareId); updatePairMargin(); };
    $('stopPairM').onclick = () => { compareId = ''; LS.set('farshComparison', ''); render(); };
  } catch { if (revision === marginRevision) panel.textContent = 'تعذّر تحميل بيانات المقارنة.'; }
}
function pairControls() {
  if (!featureOn('comparison')) { return ''; }
  const options = selected => [...RWS.values()].filter(r => r.q && r.status === 'ready').map(r =>
    '<option value="' + esc(r.id) + '"' + (r.id === selected ? ' selected' : '') + '>' + esc(narratorName(r)) + '</option>').join('');
  return '<fieldset id="pairControls"><legend>مقارنة فرش الصفحة</legend><label>رواية الصفحة<select id="pairFirst">' + options(RWV.q ? RWV.id : 'hafs') +
    '</select></label><label>قارن مع<select id="pairSecond"><option value="">اختر الرواية</option><option value="all"' + (compareId === 'all' ? ' selected' : '') + '>الكل مع حفص</option>' + options(compareId) +
    '</select></label><button id="applyPair">عرض في يمين الصفحة</button>' + (compareId ? '<button id="stopPair">إيقاف المقارنة</button>' : '') + '</fieldset>';
}
function bindPairControls() {
  if (!featureOn('comparison') || !$('applyPair')) return;
  $('applyPair').onclick = async () => {
    const first = $('pairFirst').value, second = $('pairSecond').value;
    if (!second || first === second) return toast('اختر روايتين مختلفتين');
    if (RWV.id !== first) { await openRw(first); if (RWV.id !== first) return; }
    if (printedEditions[first]) useMarginView = true;
    compareId = second; LS.set('farshComparison', second); closeSheet(); setMode('show');
  };
  if ($('stopPair')) $('stopPair').onclick = () => { compareId = ''; LS.set('farshComparison',''); closeSheet(); render(); };
}
$('topFarsh').onclick = () => sheetIndex('farsh');
$('bCol').onclick = () => { SET.col = !SET.col; LS.set('col', SET.col); applySet(); kcUI(); render(); };
$('bKey').onclick = kcLegend;
$('bTools').onclick = () => { const on = document.body.classList.toggle('botOn'); $('bTools').classList.toggle('on', on); $('bTools').setAttribute('aria-expanded', on); };
// ===== غطاء السطور: يخفي الآيات، ويُسحب باللمس إلى الأسفل والأعلى، ويقف على حدود الأسطر =====
const COV = { on: false, idx: 0, page: 0 };
function covStops(pg) {   // حدود الأسطر داخل الصفحة: أعلى أول سطر ثم أسفل كل سطر
  const rows = pg.querySelectorAll('.lines>*'), top0 = pg.getBoundingClientRect().top, out = [];
  if (rows.length) { out.push(rows[0].getBoundingClientRect().top - top0); rows.forEach((r) => out.push(r.getBoundingClientRect().bottom - top0)); }
  else { const lh = parseFloat(getComputedStyle(pg).fontSize) * 2 || 40; for (let y = 8; y < pg.scrollHeight; y += lh) out.push(y); }
  return out;
}
function placeCover() {
  const pg = $('page'); let c = document.querySelector('.cov');
  placeCoverTj();
  if (!COV.on || st.mode === 'tj' || !pg) { if (c) c.remove(); return; }
  if (COV.page !== st.page) { COV.page = st.page; COV.idx = 0; }
  if (window.ResizeObserver && !pg._covRO) { pg._covRO = new ResizeObserver(() => requestAnimationFrame(placeCover)); pg._covRO.observe(pg); const ls = pg.querySelector('.lines'); if (ls) pg._covRO.observe(ls); }   /* يتبع تغيّر حجم الخط */
  if (!c || c.parentNode !== pg) { if (c) c.remove(); c = document.createElement('div'); c.className = 'cov'; c.setAttribute('aria-hidden', 'true');
    ['touchstart', 'touchend', 'click'].forEach((ev) => c.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));   /* لا يقلّب الصفحة ولا يفتح نافذة الآية */ pg.appendChild(c); covDrag(c); }
  const S = covStops(pg); COV.idx = Math.max(0, Math.min(COV.idx, S.length - 1));
  c.style.top = (S[COV.idx] || 0) + 'px';
}
function covDrag(c) {
  let y0 = null, t0 = 0, moved = false;
  c.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = parseFloat(c.style.top) || 0; moved = false; c.classList.add('drag'); c.setPointerCapture(e.pointerId); e.preventDefault(); });
  c.addEventListener('pointermove', (e) => {
    if (y0 === null) return; const dy = e.clientY - y0; if (Math.abs(dy) > 6) moved = true;
    const pg = $('page'); c.style.top = Math.max(0, Math.min(pg.clientHeight - 24, t0 + dy)) + 'px';
  });
  const end = () => {
    if (y0 === null) return; y0 = null; c.classList.remove('drag');
    const S = covStops($('page'));
    if (!moved) COV.idx = Math.min(COV.idx + 1, S.length - 1);   // لمسة: اكشف السطر التالي
    else { const y = parseFloat(c.style.top) || 0; let b = 0; S.forEach((v, i) => { if (Math.abs(v - y) < Math.abs(S[b] - y)) b = i; }); COV.idx = b; }
    placeCover();
  };
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
}
// غطاء التهجد: ستار ثابت على الشاشة تمرّ الآيات تحته، يُسحب للأعلى والأسفل ويُحفظ موضعه
function placeCoverTj() {
  let c = document.querySelector('.covTj');
  if (!COV.on || st.mode !== 'tj') { if (c) c.remove(); return; }
  if (!c) { c = document.createElement('div'); c.className = 'covTj'; c.setAttribute('aria-hidden', 'true');
    ['touchstart', 'touchend', 'click'].forEach((ev) => c.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
    document.body.appendChild(c);
    let y0 = null, t0 = 0;
    c.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = c.getBoundingClientRect().top; c.classList.add('drag'); c.setPointerCapture(e.pointerId); e.preventDefault(); });
    c.addEventListener('pointermove', (e) => { if (y0 === null) return; c.style.top = covTjClamp(t0 + e.clientY - y0) + 'px'; });
    const end = () => { if (y0 === null) return; y0 = null; c.classList.remove('drag'); LS.set('covTjY', (parseFloat(c.style.top) || 0) / innerHeight); };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end); }
  c.style.top = covTjClamp(LS.get('covTjY', 0.5) * innerHeight) + 'px';
}
function covTjClamp(y) { const top = $('modes') ? $('modes').getBoundingClientRect().bottom : 0, bar = $('tjCtl') ? $('tjCtl').getBoundingClientRect().top : innerHeight; return Math.max(top, Math.min((bar || innerHeight) - 40, y)); }
$('bCover').onclick = () => { COV.on = !COV.on; COV.idx = 0; COV.page = st.page; $('bCover').classList.toggle('on', COV.on); $('bCover').setAttribute('aria-pressed', COV.on); placeCover(); };
addEventListener('resize', () => requestAnimationFrame(placeCover));

// ===== الأوامر الصوتية (التعرّف من المتصفح، بلا خدمة مدفوعة) =====
// «سورة الكهف»، «صفحة ٢٨٢»، «الجزء العاشر»، «آية الكرسي»، «ابحث عن …»، «ما الخلاف في …»، أو قراءة جزء من آية
let FX = null; // الآية المبرَزة: {key, until}
function fxAyah(key, scroll) {
  requestAnimationFrame(() => {
    const pg = $('page'); if (!pg) return;
    const box = pg.querySelector('.lines') || pg, marks = [...box.querySelectorAll('[data-stop]')], mk = box.querySelector('[data-stop="' + key + '"]');
    const r = document.createRange(); const i = mk ? marks.indexOf(mk) : marks.length; const start = i > 0 ? marks[i - 1] : null;
    if (start) r.setStartAfter(start); else r.setStart(box, 0);
    box.querySelectorAll('.sur,.bsm').forEach((h) => { if ((!start || start.compareDocumentPosition(h) & 4) && (!mk || h.compareDocumentPosition(mk) & 4)) r.setStartAfter(h); });
    if (mk) { r.setEndAfter(mk); mk.classList.add('fxn'); } else r.setEnd(box, box.childNodes.length);
    if (window.CSS && CSS.highlights && window.Highlight) CSS.highlights.set('vfx', new Highlight(r));
    if (scroll) { const b = r.getBoundingClientRect(); scrollBy({ top: b.top - innerHeight * 0.3, behavior: 'smooth' }); }
  });
}
function fxSet(key) {
  FX = { key, until: Date.now() + 8000 }; fxAyah(key, true);
  setTimeout(() => { if (FX && Date.now() >= FX.until) { FX = null; if (window.CSS && CSS.highlights) CSS.highlights.delete('vfx'); document.querySelectorAll('.n.fxn').forEach((e) => e.classList.remove('fxn')); } }, 8100);
}
const VC_ORD = ['اول', 'ثاني', 'ثالث', 'رابع', 'خامس', 'سادس', 'سابع', 'ثامن', 'تاسع', 'عاشر'];
const VC_UNIT = { 'واحد': 1, 'واحده': 1, 'احد': 1, 'اثنين': 2, 'اثنان': 2, 'اثنتين': 2, 'اثنا': 2, 'اثني': 2, 'ثلاث': 3, 'ثلاثه': 3, 'اربع': 4, 'اربعه': 4, 'خمس': 5, 'خمسه': 5, 'ست': 6, 'سته': 6, 'سبع': 7, 'سبعه': 7, 'ثمان': 8, 'ثماني': 8, 'ثمانيه': 8, 'تسع': 9, 'تسعه': 9, 'عشر': 10, 'عشره': 10,
  'عشرين': 20, 'عشرون': 20, 'ثلاثين': 30, 'ثلاثون': 30, 'اربعين': 40, 'اربعون': 40, 'خمسين': 50, 'خمسون': 50, 'ستين': 60, 'ستون': 60, 'سبعين': 70, 'سبعون': 70, 'ثمانين': 80, 'ثمانون': 80, 'تسعين': 90, 'تسعون': 90,
  'مئه': 100, 'مائه': 100, 'مئتين': 200, 'مائتين': 200, 'مئتان': 200, 'ثلاثمئه': 300, 'ثلاثمائه': 300, 'اربعمئه': 400, 'اربعمائه': 400, 'خمسمئه': 500, 'خمسمائه': 500, 'ستمئه': 600, 'ستمائه': 600 };
const vcN = (t) => t.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\s+/g, ' ').trim();
function vcNum(t) {   // «282» أو «مئتين واثنين وثمانين» أو «العاشر» أو «الحادي عشر» أو «الثلاثين»
  const d = t.match(/\d+/); if (d) return +d[0];
  const w = t.split(/\s+/).map((x) => x.replace(/^و(?=..)/, '').replace(/^ال(?=..)/, '')).filter(Boolean);
  let n = 0, ok = false;
  for (const x of w) {
    const o = VC_ORD.indexOf(x); if (o >= 0) { n += o + 1; ok = true; continue; }
    if (x === 'حادي') { n += 1; ok = true; continue; }
    if (x in VC_UNIT) { n += VC_UNIT[x]; ok = true; }
  }
  return ok ? n : null;
}
const VC_NAMED = { 'ايه الكرسي': '2:255', 'ايه الدين': '2:282', 'خواتيم البقره': '2:285', 'ايه النور': '24:35' };
const VC_JUZ = { 'عم': 30, 'تبارك': 29, 'قد سمع': 28 };
function vcSura(t) {
  const k = vcN(t).replace(/^ال/, '').replace(/\s+/g, ''); let best = null, bd = 9;
  B.suras.forEach((s, i) => { const nm = vcN(s.name).replace(/^ال/, '').replace(/\s+/g, ''); const d = vLev(k, nm); if (d < bd) { bd = d; best = i + 1; } });
  return best && bd <= Math.max(1, Math.floor(k.length / 4)) ? best : null;
}
function vcFind(words) {   // يحدد موضع عبارة مقروءة من المصحف (كلمات vNorm)
  const F = vFlat(), out = [];
  for (let j = 0; j < Math.min(3, words.length - 2) && !out.length; j++) {
    const K = Math.min(words.length - j, 8); if (K < 3) break;
    const at = (q) => { let bad = 0; for (let m = 0; m < K; m++) if (!F.w[q + m] || !vEq(words[j + m], F.w[q + m])) if (++bad > (K >= 5 ? 1 : 0)) return false; return true; };
    for (const q of (F.ix.get(vLoose(words[j])) || [])) if (at(q)) out.push(q);
    if (!out.length) for (let q = 0; q < F.w.length; q++) if (vEq(words[j], F.w[q]) && at(q)) out.push(q);
  }
  if (!out.length) return null;
  const pc = pageFirst[st.page - 1]; out.sort((x, y) => Math.abs(F.ai[x] - pc) - Math.abs(F.ai[y] - pc));
  return { i: F.ai[out[0]], n: out.length };
}
function vcOpenAyah(i, msg) { const [s, a] = B.ayahs[i], key = s + ':' + a; go(pageOfAyah(i)); fxSet(key); toast(msg || ('سورة ' + B.suras[s - 1].name + ' — الآية ' + ar(a)), 2500); return key; }
// ===== المتشابه اللفظي (مصحف حفص): مقارنة آلية لنص المصحف بثلاثيات الكلمات، دون مصدر خارجي =====
let MT3 = null;
const mtTri = (ws) => { const o = new Set(); for (let k = 0; k + 1 < ws.length; k++) o.add(ws[k] + ' ' + ws[k + 1]); if (!o.size && ws.length) o.add(ws[0]); return o; }; // أزواج الكلمات المتتالية
function mtIndex() {
  if (MT3) return MT3; const V = vFlat(); MT3 = [];
  for (let i = 0; i < B.ayahs.length; i++) MT3.push(mtTri(V.w.slice(V.st[i], i + 1 < V.st.length ? V.st[i + 1] : V.w.length).map(vLoose)));
  return MT3;
}
function mtFind(words, self) {
  const q = words.map(vLoose), T = mtTri(q), I = mtIndex(), out = [];
  if (!T.size) return out;
  I.forEach((S, i) => { if (i === self) return; let n = 0; T.forEach((t) => { if (S.has(t)) n++; }); const r = n / T.size; if (n >= 2 && (r >= 0.4 || n >= 5)) out.push([i, r, n]); });
  return out.sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, 30);
}
function mtShow(words, self, label) {
  if (!featureOn('similarities')) { return toast('هذه الميزة غير متاحة حاليًا'); }
  if (QIR || soloX()) { toast('المتشابه متاح في مصحف حفص: اختر «حفص» من الأعلى ثم أعد الأمر', 3500); return; }
  const R = mtFind(words, self), qs = new Set(words.map(vLoose));
  if (!R.length) { toast('لم أجد آيات متشابهة لـ«' + label + '»', 3000); return; }
  const row = ([i]) => { const [s, a, t] = B.ayahs[i]; let tk = t.split(' '); if (a === 1 && s !== 1 && s !== 9) tk = tk.slice(4);
    return '<button class="mtr" data-mti="' + i + '"><small>' + esc(B.suras[s - 1].name) + ' ' + ar(a) + '</small><span class="mtt">' + tk.map((x) => (MARK.test(x) || qs.has(vLoose(vNorm(x))) ? esc(x) : '<b>' + esc(x) + '</b>')).join(' ') + '</span></button>'; };
  closePop(); openSheet(head('المتشابه') + '<p class="note" style="padding:0 14px">' + (self != null ? 'الآية: ' + esc(B.suras[B.ayahs[self][0] - 1].name) + ' ' + ar(B.ayahs[self][1]) + ' — ' : '«' + esc(label) + '» — ') + ar(R.length) + ' موضعًا. الكلمات الملوّنة مواضع الاختلاف.</p><div class="mtl">' + (self != null ? row([self]) : '') + R.map(row).join('') + '</div>');
}
$('sheet').addEventListener('click', (e) => { const b = e.target.closest('[data-mti]'); if (!b) return; closeSheet(); vcOpenAyah(+b.dataset.mti); });
// ===== البحث بالموضوع (آيات الحج، أحكام الصيام…): فهرس مواضيع QUL — data/topics.json عند إضافته =====
let TPD = null;
function tpShow(q) {
  if (QIR || soloX()) { toast('البحث بالموضوع متاح في مصحف حفص: اختر «حفص» من الأعلى ثم أعد الأمر', 3500); return; }
  (TPD || (TPD = getJSON('data/topics.json').catch(() => { TPD = null; return null; }))).then((D) => {
    if (!D) { closePop(); sheetSearch(q); toast('فهرس المواضيع لم يُضف بعد: هذه نتائج البحث عن الكلمة «' + q + '»', 4000); return; } // إلى أن يُضاف الفهرس: بحث نصي
    const k = vcN(q).replace(/^(في |عن )/, ''), hit = D.topics.filter((x) => (x.k || []).some((w) => k.includes(w) || w.includes(k)));
    if (!hit.length) { toast('لم أجد موضوع «' + q + '» في الفهرس', 3000); return; }
    const keys = [...new Set(hit.flatMap((x) => x.v))].filter((x) => ayahIdx.has(x)).sort((x, y) => ayahIdx.get(x) - ayahIdx.get(y));
    const row = (key) => { const i = ayahIdx.get(key), [s, a, t] = B.ayahs[i]; let tk = t.split(' '); if (a === 1 && s !== 1 && s !== 9) tk = tk.slice(4); return '<button class="mtr" data-mti="' + i + '"><small>' + esc(B.suras[s - 1].name) + ' ' + ar(a) + '</small><span class="mtt">' + esc(tk.join(' ')) + '</span></button>'; };
    closePop(); openSheet(head('آيات: ' + hit.map((x) => x.n).slice(0, 3).join('، ')) + '<p class="note" style="padding:0 14px">' + ar(keys.length) + ' آية — المصدر: فهرس مواضيع QUL (Quran.com).</p><div class="mtl">' + keys.map(row).join('') + '</div>');
  });
}
function vcDo(raw) {
  // كلام طبيعي: تُحذف عبارات الطلب في أوله («أريد آيات الحج»، «أعطني المتشابه في…»، «ما هي آيات الصيام»)
  let t = vcN(raw).replace(/[؟?،,.!]/g, ' ').replace(/\s+/g, ' ').trim(), t0;
  do { t0 = t; t = t.replace(/^(لو سمحت|من فضلك|يا|ابي|ابغي|ابغى|ودي|اريد|نريد|اعطني|عطني|اعطنا|هات|هاتي|اعرض لي|اعرض|اظهر|ابحث لي عن|ابحث لي|دور لي علي|دور علي|دور|وين|اين|ما هي|ماهي|ما هو|ماهو|ما|كم|افتح|اذهب الي|انتقل الي|لي|عن|كل)\s+/, ''); } while (t !== t0);
  t = t.replace(/\s+(في|من)?\s*(القران|القران الكريم|المصحف)$/, '');
  // المتشابه إذا ذُكر في أي موضع من الجملة، والموضوع إذا بدأت بآيات/أحكام
  { const mm = t.match(/^(.*?)\s*(الايات )?(ال)?(متشابهات|متشابهه|متشابه|يشبه|تشبه)\s*(ل|في|مع|ال?ايه)?\s*(.*)$/); if (mm && /متشاب|يشبه|تشبه/.test(t)) t = 'متشابه ' + (mm[6] || mm[1]).trim(); }
  let m;
  if ((m = t.match(/^(ابحث عن |ابحث في )?(ال)?(متشابه|متشابهات|ما يشبه)( ال?ايه| في| ل)?\s+(.+)$/))) {
    const q = m[5], nm = Object.keys(VC_NAMED).find((x) => q.includes(x)); let self = null, ws;
    if (nm) self = ayahIdx.get(VC_NAMED[nm]);
    const qw = q.split(/\s+/).map(vNorm).filter(Boolean);
    if (self == null && qw.length >= 3) { const f = vcFind(qw); if (f) self = f.i; }
    if (nm) { const V = vFlat(); ws = V.w.slice(V.st[self], self + 1 < V.st.length ? V.st[self + 1] : V.w.length); } else ws = qw; // المقطع المقروء هو أساس المقارنة
    mtShow(ws, self, q); return;
  }
  if ((m = t.match(/^(ابحث عن )?(ال)?(ايات|ايه|احكام|حكم)\s+(.+)$/))) { tpShow(m[4].replace(/^(التي|الذي|اللي)?\s*(تدل|يدل|تتحدث|يتحدث|تتكلم|تذكر|يذكر|جاءت|وردت|نزلت|فيها|فيه)?\s*(علي|عن|في)?\s*/, '').trim()); return; }
  if ((m = t.match(/^(ابحث|بحث)( عن)?\s+(.+)$/))) { closeSheet(); sheetSearch(raw.replace(/^\s*(ابحث|بحث)(\s+عن)?\s+/, '')); return; }
  if ((m = t.match(/^(ما )?(الخلاف|خلاف|اختلاف القراء|القراءات)( في)?\s+(.+)$/))) {
    let i = null; const nm = Object.keys(VC_NAMED).find((x) => m[4].includes(x));
    if (nm) i = ayahIdx.get(VC_NAMED[nm]); else { const f = vcFind(m[4].split(/\s+/).map(vNorm).filter(Boolean)); if (f) i = f.i; }
    if (i == null) { toast('لم أتعرّف على الآية: «' + m[4] + '»', 3000); return; }
    if (!QIR) setQir(true);
    const [s, a] = B.ayahs[i], key = s + ':' + a; vcOpenAyah(i);
    if (!SHWON) { toast('الشواهد مخفية: فعّلها من القائمة ثم أعد الأمر', 3000); return; }
    loadShw(B.juzByPage[pageOfAyah(i) - 1]).then(() => { if (shwOf(key)) ayahSheet(key, false); else toast('لا خلاف مسجّلًا في الآية ' + ar(a) + ' من سورة ' + B.suras[s - 1].name, 3000); });
    return;
  }
  for (const [nm, key] of Object.entries(VC_NAMED)) if (t.startsWith(nm)) { vcOpenAyah(ayahIdx.get(key)); return; }
  if ((m = t.match(/^(ال)?صفحه\s+(.+)$/))) { const n = vcNum(m[2]); if (n >= 1 && n <= 604) { go(n); toast('صفحة ' + ar(n)); } else toast('لم أفهم رقم الصفحة', 2500); return; }
  if ((m = t.match(/^(ال)?جزء\s+(.+)$/))) { const n = VC_JUZ[m[2]] || vcNum(m[2]); if (n >= 1 && n <= 30) { const [s, a] = B.juzStarts[n - 1]; go(pageOfAyah(ayahIdx.get(s + ':' + a))); toast('الجزء ' + ar(n)); } else toast('لم أفهم رقم الجزء', 2500); return; }
  if ((m = t.match(/^سور[هت]\s+(.+?)(\s+(الايه|ايه|ايت)\s+(.+))?$/))) {
    const s = vcSura(m[1]); if (!s) { toast('لم أتعرّف على السورة: «' + m[1] + '»', 2500); return; }
    const a = m[4] ? vcNum(m[4]) : null, key = s + ':' + a;
    if (a && ayahIdx.has(key)) { vcOpenAyah(ayahIdx.get(key)); return; }
    go(pageOfAyah(ayahIdx.get(s + ':1'))); toast('سورة ' + B.suras[s - 1].name); return;
  }
  if (t.split(' ').length <= 3) { const s = vcSura(t); if (s) { go(pageOfAyah(ayahIdx.get(s + ':1'))); toast('سورة ' + B.suras[s - 1].name); return; } } // اسم السورة وحده
  const words = raw.split(/\s+/).map(vNorm).filter(Boolean);
  if (words.length >= 3) { const f = vcFind(words); if (f) { vcOpenAyah(f.i); return; } }
  toast('لم أفهم: «' + raw + '». جرّب: «متشابه …»، «آيات الحج»، «سورة …»، «صفحة …»، أو اقرأ جزءًا من الآية', 4000);
}
let VCR = null;
$('bVcmd').onclick = () => {
  if (!featureOn('voice_search')) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('متصفحك لا يدعم التعرّف على الصوت، جرّب متصفح Chrome', 3000); return; }
  if (VCR && VCR.live) { VCR.fin(); return; } // ضغطة أثناء الاستماع: تنفيذ ما سُمع أو إيقاف
  if (VCR) { try { VCR.abort(); } catch (e) {} VCR = null; } // بقايا جلسة سابقة لم تُغلق (iOS)
  if (typeof VZ !== 'undefined' && VZ.on) vStop('');
  setTimeout(vFlat, 0);
  // iOS لا يُرسل النتيجة النهائية أحيانًا: نأخذ النتائج المؤقتة وننفّذ عند السكوت أو انتهاء الاستماع
  const r = new SR(); r.lang = 'ar-SA'; r.continuous = false; r.interimResults = true; r.maxAlternatives = 1; VCR = r;
  let got = '', done = false, tm = null; r.live = true;
  const off = () => { r.live = false; if (VCR === r) VCR = null; $('bVcmd').classList.remove('on'); };
  const run = () => { if (done) return; done = true; clearTimeout(tm); off(); try { r.abort(); } catch (e) {} if (got) { hideToast(); vcDo(got); } else toast('لم أسمع شيئًا', 2500); };
  $('bVcmd').classList.add('on'); // يبدأ الاستماع مباشرة دون رسالة (طلب المالك)؛ زر المايك الملوّن هو الإشارة
  // لا نطلب الكلام إلا بعد أن يعمل الميكروفون فعلًا، حتى لا تضيع أول الكلمات
  r.onresult = (ev) => {
    let t = ''; for (let x = 0; x < ev.results.length; x++) t += ev.results[x][0].transcript;
    got = t.replace(/\s+/g, ' ').trim(); if (got) toast('«' + got + '»', 0);
    const last = ev.results[ev.results.length - 1]; clearTimeout(tm);
    if (last && last.isFinal) run(); else tm = setTimeout(run, 2200);
  };
  r.onerror = (e) => { if (got || e.error === 'aborted') return; done = true; clearTimeout(tm); off(); toast(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'اسمح للموقع باستخدام الميكروفون ثم أعد المحاولة' : e.error === 'no-speech' ? 'لم أسمع شيئًا' : e.error === 'network' ? 'الأوامر الصوتية تحتاج إلى اتصال بالإنترنت' : 'تعذّر التعرّف على الصوت', 2500); };
  r.fin = run;
  r.onend = () => { off(); run(); };
  try { r.start(); } catch (e) { done = true; off(); toast('تعذّر تشغيل الميكروفون، أعد الضغط', 2500); }
};
window.__vcDo = vcDo;
if (document.fonts) document.fonts.ready.then(() => placeCover());

// ألوان أحكام التجويد لمصحف حفص المستقل فقط (لا المصاحف العشرة). المصدر: cpfair/quran-tajweed (CC BY 4.0) مطابقًا لنص base.json؛ قيد المراجعة.
// التلوين بـ CSS Custom Highlight على نص الكلمة كما هو، فلا يُقسَّم النص ولا تتغير الحركات أو التنوين.
const TAJWEED_LEGEND = [["#168348","إدغام بغنة"],["#8550be","إدغام بلا غنة"],["#176dc5","إخفاء"],["#b52a89","إقلاب"],["#ae6500","ميم ساكنة"],["#c42d35","مدود"],["#d56816","قلقلة"],["#718b24","غنة"],["#9aa0a6","لا يُلفظ"]];
const TJR = { idghaam_ghunnah: 0, idghaam_no_ghunnah: 1, idghaam_mutajanisayn: 1, idghaam_mutaqaribayn: 1, ikhfa: 2, iqlab: 3, ikhfa_shafawi: 4, idghaam_shafawi: 4, madd_246: 5, madd_6: 5, madd_muttasil: 5, qalqalah: 6, ghunnah: 7, hamzat_wasl: 8, lam_shamsiyyah: 8, silent: 8 };
let TJD = null, TJL = false;
const tjOn = () => RWV.id === 'hafs' && RWV.plain && LS.get('tajweedLegend', false) && st.mode !== 'mem' && !qcfOn() && typeof CSS !== 'undefined' && !!CSS.highlights;
function tjW(h, key, t, j) { if (!tjOn()) return h; let o = 0; const tt = t.split(' '); for (let x = 0; x < j; x++) o += tt[x].length + 1; return '<span class="tjw" data-tk="' + key + '" data-to="' + o + '" data-tl="' + tt[j].length + '" data-tr="' + esc(tt[j]) + '">' + h + '</span>'; }
function tjLoad() { if (TJD || TJL) return; TJL = true; getJSON('data/tajweed-hafs.json').then((d) => { TJD = d.verses; render(); }).catch(() => { TJL = false; toast('تعذّر تحميل ألوان التجويد'); }); }
const TJEQ = { 'ً': 'ࣰ', 'ٌ': 'ࣱ', 'ٍ': 'ࣲ' }; const TJEQ2 = { 'ً': 'ٗ', 'ٌ': 'ٞ', 'ٍ': 'ٖ' };
function tjMap(raw, disp) { // موضع كل حرف من الكلمة الأصلية في النص المعروض
  const m = []; let i = 0, j = 0; const eq = (a, b) => a === b || TJEQ[a] === b || TJEQ2[a] === b || (a === 'آ' && b === 'ا');
  while (i < raw.length) { if (j < disp.length && eq(raw[i], disp[j])) { m[i++] = j++; continue; }
    if (j + 1 < disp.length && eq(raw[i], disp[j + 1])) { j++; continue; }
    m[i++] = j < disp.length ? j++ : -1; }
  return m; }
function tjPaint() {
  try { if (!CSS.highlights) return; for (const k of TAJWEED_LEGEND.keys()) CSS.highlights.delete('tj' + k); } catch (e) { return; }
  if (!tjOn()) return; if (!TJD) return tjLoad();
  const R = TAJWEED_LEGEND.map(() => []);
  document.querySelectorAll('#pages .tjw').forEach((el) => {
    const sp = TJD[el.dataset.tk]; if (!sp) return; const o = +el.dataset.to, L = +el.dataset.tl;
    const nodes = []; let disp = ''; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { nodes.push([n, disp.length]); disp += n.data; }
    const rt = el.dataset.tr; if (!rt) return;
    const mp = tjMap(rt, disp);
    const at = (d) => { for (let x = nodes.length - 1; x >= 0; x--) if (d >= nodes[x][1]) return [nodes[x][0], Math.min(d - nodes[x][1], nodes[x][0].data.length)]; return null; };
    for (const [rule, a0, a1] of sp) { const c = TJR[rule]; if (c == null) continue;
      const b0 = Math.max(a0, o) - o, b1 = Math.min(a1, o + L) - o; if (b1 <= b0) continue;
      const d0 = mp[b0], dl = mp[b1 - 1]; if (d0 == null || dl == null || d0 < 0 || dl < 0) continue;
      let d1 = dl + 1; while (d1 < disp.length && /[ً-ٰٟۖ-ࣰۭ-ࣳ]/.test(disp[d1]) && (b1 >= L || mp[b1] !== d1)) d1++;
      { const MK = /[\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F3]/, AL = /[\u0627\u0622\u0623\u0625\u0671]/; // لا تُقسم «لا» المركبة
        let e = d1 - 1; while (e > d0 && MK.test(disp[e])) e--; if (disp[e] === '\u0644' && AL.test(disp[d1] || '')) { d1++; while (d1 < disp.length && MK.test(disp[d1])) d1++; }
        if (AL.test(disp[d0])) { let b = d0 - 1; while (b > 0 && MK.test(disp[b])) b--; if (disp[b] === '\u0644') d0 = b; } }
      const s0 = at(d0), s1 = at(d1); if (!s0 || !s1) continue;
      try { const r = new Range(); r.setStart(s0[0], s0[1]); r.setEnd(s1[0], s1[1]); R[c].push(r); } catch (e) {} } });
  R.forEach((rs, k) => { if (rs.length) CSS.highlights.set('tj' + k, new Highlight(...rs)); });
}
function tajweedLegendHTML(){return tjOn() ? '<div class="tajweed-legend" aria-label="مفتاح ألوان التجويد — قيد المراجعة">'+TAJWEED_LEGEND.map(([c,n])=>'<span><i style="--tj-color:'+c+'"></i>'+n+'</span>').join('')+'</div>' : '';}
function tajweedLegendUI(){const b=$('bTajweed');if(!b)return;b.hidden=!(RWV.id==='hafs'&&RWV.plain);b.setAttribute('aria-pressed',String(LS.get('tajweedLegend',false)));}
$('bTajweed').onclick=()=>{if(!(RWV.id==='hafs'&&RWV.plain))return;const on=!LS.get('tajweedLegend',false);LS.set('tajweedLegend',on);tajweedLegendUI();if(on&&qcfOn())toast('ألوان التجويد لا تظهر مع خط صفحات المجمع؛ اختر أميري أو الخط العثماني',4000);else if(on&&!(typeof CSS!=='undefined'&&CSS.highlights))toast('متصفحك لا يدعم تلوين الحروف',3500);else if(on)toast('ألوان التجويد قيد المراجعة العلمية',3000);render();};
// إطار الصفحة يمتد إلى أسفل الشاشة (لا فراغ أبيض تحته)، وما تحت الصفحة (أصول الصفحة والمرجع) داخل الإطار؛ والصفحة القصيرة (الفاتحة وأول البقرة) في وسطه
function fitFrame() {
  const g = document.querySelector('#pages > .pg'), BL = $('below');
  if (!g || CONT()) return;
  if (BL && BL.innerHTML.trim()) g.append(BL);
  g.style.minHeight = ''; g.classList.remove('short');
  const want = Math.floor(innerHeight - (g.getBoundingClientRect().top + scrollY) - 4);
  if (want > 200 && g.offsetHeight < want) { g.style.minHeight = want + 'px'; g.classList.add('short'); }
}
addEventListener('resize', () => { if (st.mode !== 'tj') fitFrame(); });
function render() {
  tajweedLegendUI();
  document.body.dataset.reader = RWV.id;
  document.body.classList.toggle('susi-script', RWV.id === 'susi');
  document.body.classList.toggle('hafs-v22', SET.font === 'HafsV22' || (/^QCF/.test(SET.font) && !qcfOn()));
  closePop();
  updatePairMargin();
  { const BL = $('below'); if (BL && BL.closest('#pages')) $('readingLayout').after(BL); }   // يعود إلى مكانه قبل إعادة بناء الصفحة
  if (st.mode === 'tj') return renderTj();
  if (CONT()) renderCont(); else { $('pages').innerHTML = '<div class="pg"><div class="in" id="page">' + pageHTML(st.page) + '</div></div>'; fitLines(); } if (qcfOn()) qcfWait(st.page); else mFontWait(); markSampleDifferences();
  placeCover(); try { tjPaint(); } catch (e) {}
  if (FX && Date.now() < FX.until) fxAyah(FX.key, false);
  const s = firstSura(st.page);
  $('tSura').textContent = 'سورة ' + B.suras[s - 1].name; $('hSura').textContent = B.suras[s - 1].name + ' ▾';
  $('tSub').textContent = 'صفحة ' + ar(st.page) + ' · الجزء ' + ar(B.juzByPage[st.page - 1]);
  $('tRw').textContent = RWV.n;
  $('pnum').value = ar(st.page); if (window.__stopTab) { const T = window.__stopTab, bg = $('bBg'); T.hidden = st.mode !== 'show'; if (bg) { if (T.previousElementSibling !== bg) bg.after(T); T.classList.add('inBar'); T.classList.remove('inPn'); } else { document.body.append(T); T.classList.remove('inBar'); } }   // علامة الموقف ثابتة في الشريط بجوار تغيير الألوان
  const usul = RWV.plain ? '' : RWV.mushaf === 'base' ? (B.usul[st.page] ? '<button class="usb" id="usb">أصول الصفحة</button>' : '') : (M.usul && M.usul.length ? '<button class="usb" id="qusb">' + esc(M.usulTitle || 'تعريف المصحف') + '</button>' : '');
  const foot = RWV.plain ? 'المرجع: مشروع تنزيل' : RWV.mushaf === 'base' ? 'المرجع: مشروع تنزيل ومصحف الراجح' : M.foot || '';
  $('below').innerHTML = usul + '<div class="ft"><span>' + esc(foot) + '</span><span class="dr">مسودة — تحتاج اعتماد المراجع</span></div>';
  if (printedEditions[RWV.id] && st.mode === 'show') {
    const toggle = '<button class="btn" id="togglePrint">' + (usingPrint() ? (sampleAt(st.page) ? 'العودة إلى النص الرقمي' : 'العودة إلى الفرش على متن قالون') : 'مرجع للمقابلة · طبعة ' + esc(RWV.n) + ' المصوّرة') + '</button>';
    if (usingPrint() || sampleAt(st.page)) $('below').innerHTML = '<a href="' + printedEditions[RWV.id] + '" target="_blank" rel="noopener">أصل الطبعة · السلسلة الفراتية</a>';
    $('below').insertAdjacentHTML('afterbegin', toggle);
    $('togglePrint').onclick = () => { useMarginView = !useMarginView; render(); };
  }
  fitFrame();
  LS.set('page', st.page); track(); markUI(); pushRecent(); decoratePage(); { const j = B.juzByPage[st.page - 1]; loadShw(j); if (j < 30) loadShw(j + 1); if (j > 1) loadShw(j - 1); } if (!$('aud')) audInit(); audRw(); audSync(); audMark();
}
function go(p) { if (p < 1 || p > 604) return; CONTKEEP = false; if (typeof VZ !== 'undefined' && VZ.on) vStop(''); st.page = p; st.last = null; st.revealed.clear(); st.part = null; render(); scrollTo(0, 0); }

// ===== القراءة المتصلة: الصفحات متتابعة رأسيًا كملف PDF، تُضاف التالية والسابقة أثناء التمرير بلا قفز =====
// الصفحة الحالية وحدها تحمل id="page" (تعتمد عليها بقية الخصائص)، وتنتقل إليها مع التمرير
let CONTKEEP = true;
const CONT = () => SET.cont && st.mode === 'show' && !(typeof HS !== 'undefined' && HS && HS.on);
function contPage(p, before) {
  if (p < 1 || p > 604 || document.querySelector('#pages .pg[data-p="' + p + '"]')) return null;
  const d = document.createElement('div'); d.className = 'pg'; d.dataset.p = p; d.innerHTML = '<div class="in"' + (p === st.page ? ' id="page"' : '') + '>' + pageHTML(p) + '</div>';
  const P = $('pages'); if (before) { const h0 = document.documentElement.scrollHeight; P.prepend(d); fitLines(d); scrollBy(0, document.documentElement.scrollHeight - h0); } else { P.append(d); fitLines(d); }
  if (qcfOn()) { qcfFace(p); const q = QFL.get(qcfV() + ':' + p); if (q) q.then(() => fitLines(d)); }
  return d;
}
function renderCont() {
  const old = $('page'), off = CONTKEEP && old ? old.getBoundingClientRect().top : null; CONTKEEP = true;
  $('pages').innerHTML = ''; contPage(st.page); contPage(st.page + 1);
  if (off != null) { const cur = $('page'); if (cur) scrollBy(0, cur.getBoundingClientRect().top - off); }
}
let contRaf = 0;
addEventListener('scroll', () => { if (contRaf || !CONT()) return; contRaf = requestAnimationFrame(() => { contRaf = 0; if (!CONT()) return;
  const pgs = [...document.querySelectorAll('#pages .pg[data-p]')]; if (!pgs.length) return;
  if (innerHeight + scrollY > document.documentElement.scrollHeight - 1600) contPage(+pgs[pgs.length - 1].dataset.p + 1);
  if (scrollY < 900) contPage(+pgs[0].dataset.p - 1, true);
  const top = ($('modes') ? $('modes').getBoundingClientRect().bottom : 0) + innerHeight * 0.25;
  const cur = [...document.querySelectorAll('#pages .pg[data-p]')].find((e) => e.getBoundingClientRect().bottom > top); if (!cur) return;
  const p = +cur.dataset.p; if (p === st.page) return;
  const o = $('page'); if (o) o.removeAttribute('id'); cur.querySelector('.in').id = 'page';
  st.page = p; st.last = null; LS.set('page', p); try { track(); } catch (e) {}
  const sr = firstSura(p); $('tSura').textContent = 'سورة ' + B.suras[sr - 1].name; $('hSura').textContent = B.suras[sr - 1].name + ' ▾';
  $('tSub').textContent = 'صفحة ' + ar(p) + ' · الجزء ' + ar(B.juzByPage[p - 1]); $('pnum').value = ar(p);
  if (qcfOn()) { qcfFace(p + 1); qcfFace(p - 1); }
  // إبقاء الصفحات القريبة فقط: ما بعد عن الحالية بأكثر من ثلاث يُزال (مع تعويض التمرير لما فوقها)
  for (const e of document.querySelectorAll('#pages .pg[data-p]')) { const q = +e.dataset.p; if (Math.abs(q - p) > 3) { if (q < p) { const h = e.offsetHeight; e.remove(); scrollBy(0, -h); } else e.remove(); } }
}); }, { passive: true });

// ===== التهجد: صفحات متصلة وتمرير تلقائي =====
const tj = { speed: LS.get('tjSpeed', 10), on: true, next: 1, raf: 0, acc: 0 };
function renderTj() {
  tj.next = st.page; $('pages').innerHTML = '';
  for (let i = 0; i < 3; i++) appendTj();
  $('tRw').textContent = RWV.n; tjUI(); tjLoop(); placeCover();
}
function appendTj() { if (tj.next > 604) return; const d = document.createElement('div'); d.className = 'pg'; d.dataset.p = tj.next; d.innerHTML = '<div class="in">' + pageHTML(tj.next) + '</div>'; $('pages').appendChild(d); fitLines(d); tj.next++; }
function tjLoop() {
  cancelAnimationFrame(tj.raf); let last = performance.now();
  const step = (now) => {
    if (st.mode !== 'tj') return;
    const dt = now - last; last = now;
    if (tj.on && !pop.classList.contains('show')) { tj.acc += dt * tj.speed * 0.0045; if (tj.acc >= 1) { const px = Math.floor(tj.acc); tj.acc -= px; scrollBy(0, px); } }
    if (innerHeight + scrollY > document.body.scrollHeight - 1500) appendTj();
    const pgs = [...document.querySelectorAll('#pages .pg')]; const cur = pgs.find((e) => e.getBoundingClientRect().bottom > 120);
    if (cur) { const p = +cur.dataset.p; if (p !== st.page) { st.page = p; LS.set('page', p); track(); const s = firstSura(p); $('tSura').textContent = 'سورة ' + B.suras[s - 1].name; $('hSura').textContent = B.suras[s - 1].name + ' ▾'; $('tSub').textContent = 'صفحة ' + ar(p) + ' · الجزء ' + ar(B.juzByPage[p - 1]); } }
    tj.raf = requestAnimationFrame(step);
  };
  tj.raf = requestAnimationFrame(step);
}
function tjUI() { $('tjSpd').textContent = ar(tj.speed); $('tjIco').innerHTML = tj.on ? '<rect x="6" y="5" width="4" height="14" rx="1" class="f"/><rect x="14" y="5" width="4" height="14" rx="1" class="f"/>' : '<path d="M8 5v14l11-7z" class="f"/>'; $('tjP').setAttribute('aria-label', tj.on ? 'إيقاف مؤقت' : 'تشغيل'); }
$('tjF').onclick = () => { tj.speed = Math.min(30, tj.speed + 1); LS.set('tjSpeed', tj.speed); tjUI(); };
$('tjS').onclick = () => { tj.speed = Math.max(1, tj.speed - 1); LS.set('tjSpeed', tj.speed); tjUI(); };
$('tjP').onclick = () => { tj.on = !tj.on; tjUI(); };
$('tjStop').onclick = () => setMode('show');
$('tjBg').onclick = cycleBg; $('bBg').onclick = cycleBg;

// ===== الأوضاع =====
function setMode(m) {
  if(m==='mem'&&!featureOn('memorization')) return;
  if (typeof VZ !== 'undefined' && VZ.on) vStop('');
  st.mode = m; st.revealed.clear(); st.last = null; st.showAll = false; st.part = null; cancelAnimationFrame(tj.raf);
  document.body.classList.toggle('m-tj', m === 'tj'); document.body.classList.toggle('m-mem', m === 'mem');
  document.querySelectorAll('#modes button').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
  if (m === 'tj') tj.on = true; autoFlip();
  render(); if (m !== 'tj') scrollTo(0, 0);
}
$('modes').onclick = (e) => { const b = e.target.closest('button[data-m]'); if (!b) return; if (b.dataset.m === 'tj' && st.mode === 'tj') { tj.on = !tj.on; tjUI(); return toast(tj.on ? 'استئناف التمرير' : 'توقف التمرير'); } setMode(b.dataset.m); }; // لمس «تهجد» وهو يعمل يوقفه ويستأنفه
function reveal(key) { st.revealed.add(key); st.last = key; render(); }
function mark(kind) { const k = st.last || pageKeys().find((x) => !st.revealed.has(x)); if (!k) return; st.marks.set(k, kind); toast((kind === 'mistake' ? 'سُجّل خطأ في الآية ' : 'سُجّل تردد في الآية ') + ar(k.split(':')[1])); }
$('revNext').onclick = () => { const k = pageKeys().find((x) => isHidden(x)); if (k) reveal(k); };
$('mkErr').onclick = () => mark('mistake'); $('mkHes').onclick = () => mark('hesitation');
$('memBack').onclick = () => setMode('show'); $('mPrev').onclick = () => go(st.page - 1); $('mNext').onclick = () => go(st.page + 1);
$('revAll').onclick = () => { st.showAll = true; render(); };
$('hideAll').onclick = () => { st.showAll = false; st.revealed.clear(); st.last = null; st.part = null; render(); };

// ===== التسميع بالصوت (تجربة): خدمة التعرّف المدمجة في المتصفح، تظهر الآية إذا قُرئت صحيحة، ويتوقف عند الخطأ =====
const VZ = { on: false, rec: null, key: null, pos: 0, base: 0, locked: false };
// تطبيع الكلمة للمقارنة بين الرسم العثماني وما يكتبه المتعرّف الصوتي (الإملاء المعتاد)
const vNorm = (w) => w.replace(/ىٰ/g, 'ى').replace(/وٰ/g, 'ا').replace(/ٰ/g, 'ا').replace(/ۧ/g, 'ي').replace(/ۨ/g, 'ن')
  .replace(/[ؐ-ًؚ-ٟۖ-ۭ࣓-ࣿـ]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[ئى]/g, 'ي')
  .replace(/ء/g, '').replace(/ة/g, 'ه').replace(/[^ء-ي]/g, '');
const vLev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const vPre = (h, e) => (h.length === e.length + 1 && h.slice(1) === e && 'وفبلك'.includes(h[0])) || (e.length === h.length + 1 && e.slice(1) === h && 'وفبلك'.includes(e[0])); // نقص حرف عطف أو جر: خطأ
// صورة مخففة: بلا «ال» في أولها ولا ألف التنوين أو التاء المربوطة في آخرها (المتعرّف يخطئ فيهما كثيرًا: صبيًّا ← الصبيه)
const vLoose = (x) => x.replace(/^ال(?=..)/, '').replace(/(?<=..)[اه]$/, '');
const vEq = (h, e) => { if (h === e) return true; if (!h || !e || Math.abs(h.length - e.length) > 4) return false; if (vPre(h, e)) return false; const L = Math.max(h.length, e.length);
  if (L >= 3 && vLev(h, e) <= Math.floor(L * 0.4)) return true;   // تُقبل الكلمة إذا صحّ ٦٠٪ من حروفها
  const a = vLoose(h), b = vLoose(e), M = Math.max(a.length, b.length); return a.length >= 2 && b.length >= 2 && M >= 3 && vLev(a, b) <= Math.floor(M * 0.4); };
// تشابه أبعد: يُقبل به خطأ المتعرّف في كلمة واحدة إذا صحّ ما بعدها
const vSim = (h, e) => !vPre(h, e) && vLev(vLoose(h), vLoose(e)) <= Math.ceil(Math.max(vLoose(h).length, vLoose(e).length) / 2);
const V_SKIP = [['اعوذ', 'بالله', 'من', 'الشيطان', 'الرجيم'], ['بسم', 'الله', 'الرحمن', 'الرحيم']];
function vExp(key) {
  const [s, a] = key.split(':').map(Number); const t = B.ayahs[ayahIdx.get(key)][2]; let w = t.split(' ').filter((x) => !MARK.test(x));
  if (a === 1 && s !== 1 && s !== 9) w = w.slice(4);
  return w.map(vNorm).filter(Boolean);
}
// الآية التالية: أول آية مخفية تظهر في الصفحة نفسها بترتيبها
const vNext = () => { const e = document.querySelector('#page .hid[data-k]'); return e ? e.dataset.k : null; };
function vSay(t, err) { const e = $('voiceSt'); if (e) { e.textContent = t; e.classList.toggle('err', !!err); } }
function vStop(msg, err) { VZ.on = false; try { VZ.rec && VZ.rec.abort(); } catch (e) {} $('voiceBtn').classList.remove('on'); $('voiceBtn').querySelector('span').textContent = 'سمّع بصوتك'; if (msg !== undefined) vSay(msg, err); }
// تمرير الصفحة لتبقى الكلمة التي يُنتظر قراؤها في منتصف الشاشة تقريبًا
function vScroll() { requestAnimationFrame(() => { const e = document.querySelector('#page .hid'); if (!e) return; const r = e.getBoundingClientRect(), H = innerHeight; if (r.bottom > H * 0.62 || r.top < H * 0.15) scrollBy({ top: r.top - H * 0.35, behavior: 'smooth' }); }); }
// حدود كلمات الآية الظاهرة في الصفحة الحالية (الآية قد تبدأ في صفحة وتتم في التالية)
function vSpan(key, n) {
  if (SET.big || SET.layout === 'flow' || !B.lines || !B.lines[SET.layout]) return [0, n];
  const P = B.lines[SET.layout], p = st.page, w0 = lnStart(P[p - 1]), w1 = p < 604 ? lnStart(P[p]) : 1e9;
  const [s, a] = key.split(':').map(Number), b = ayahStart[ayahIdx.get(key)] + (a === 1 && s !== 1 && s !== 9 ? 4 : 0);
  return [Math.max(0, Math.min(n, w0 - b)), Math.max(0, Math.min(n, w1 - b))];
}
// الانتقال إلى الصفحة التالية مع استمرار الاستماع؛ carry: بقية آية بدأت في الصفحة السابقة
function vTurn(carry) {
  if (st.page >= 604) { vStop('أحسنت! أتممت تسميع المصحف كاملًا'); return false; }
  st.page++; st.last = null; st.revealed.clear(); st.part = carry || null; render(); scrollTo(0, 0);
  VZ.key = vNext(); VZ.base = carry && carry.key === VZ.key ? carry.n : 0;
  if (!VZ.key) { vStop('لا توجد آيات مخفية في الصفحة ' + ar(st.page)); return false; }
  vSay('الصفحة ' + ar(st.page) + ' — تابع القراءة'); vScroll(); return true;
}
// كشف الكلمات أثناء القراءة دون إعادة بناء الصفحة كلها (إعادة البناء مع كل كلمة تُبطئ الجوال)
function vPart(key, n) {
  const o = st.part; if (o && o.key === key && o.n === n) return; if (!o && !n) return;
  st.part = n ? { key, n } : null;
  const sp = document.querySelectorAll('#page .lines .hid[data-k="' + key + '"], #page .lines .vshow[data-k="' + key + '"]');
  if (!sp.length) { render(); vScroll(); return; }
  const lo = vSpan(key, vExp(key).length)[0];
  sp.forEach((e, x) => { const show = lo + x < n; e.classList.toggle('hid', !show); e.classList.toggle('vshow', show); });
  vScroll();
}
// ===== تحديد موضع القراءة من المصحف كله: يبدأ القارئ من أي آية فننتقل إليها =====
let VF = null; // كلمات المصحف مسطّحة: w الكلمة، ai رقم الآية، wi ترتيبها في الآية، st أول كلمة لكل آية
function vFlat() {
  if (VF) return VF; VF = { w: [], ai: [], wi: [], st: [] };
  for (let i = 0; i < B.ayahs.length; i++) { const [s, a] = B.ayahs[i]; VF.st.push(VF.w.length); vExp(s + ':' + a).forEach((x, k) => { VF.w.push(x); VF.ai.push(i); VF.wi.push(k); }); }
  VF.ix = new Map(); VF.w.forEach((x, q) => { const k = vLoose(x); if (!VF.ix.has(k)) VF.ix.set(k, []); VF.ix.get(k).push(q); }); // فهرس للبحث السريع
  return VF;
}
function vJump(q) {
  const i = VF.ai[q], o = VF.wi[q], [s, a] = B.ayahs[i], key = s + ':' + a, p = pageOfAyah(i);
  st.page = p; st.last = null; st.revealed.clear();
  for (let x = pageFirst[p - 1]; x < i; x++) st.revealed.add(B.ayahs[x][0] + ':' + B.ayahs[x][1]); // ما قبل موضع البدء في الصفحة ظاهر
  st.part = o ? { key, n: o } : null; render(); scrollTo(0, 0);
  VZ.key = key; VZ.base = o; vScroll();
  vSay('سورة ' + B.suras[s - 1].name + ' — الآية ' + ar(a) + ' · تابع القراءة');
}
// تصحيح أخطاء المتعرّف: كلمة أو كلمتان سُمعتا خطأً (أو سقطت/زيدت كلمة قصيرة) ثم كلمتان صحيحتان بعدهما
// يعيد [عدد كلمات المصحف المتجاوزة، عدد الكلمات المسموعة المتجاوزة] أو null
function vRealign(heard, j, key, i, hi, n) {
  const F = vFlat(), c = F.st[ayahIdx.get(key)] + i;
  for (const [a, b] of [[1, 1], [2, 2], [1, 2], [2, 1], [0, 1], [1, 0]]) {
    if (j + a + 1 >= n || i + b > hi || !F.w[c + b + 1]) continue;
    if (!vEq(heard[j + a], F.w[c + b]) || !vEq(heard[j + a + 1], F.w[c + b + 1])) continue;
    const hs = heard.slice(j, j + a), es = F.w.slice(c, c + b);
    const ok = a === b ? (hs.every((h, k) => vSim(h, es[k])) || (a === 1 && heard[j + 3] && F.w[c + 3] && vEq(heard[j + 3], F.w[c + 3]) && (VZ.hes = true)))
      : a > b ? (b === 0 ? hs.every((h) => h.length <= 3 || h === heard[j - 1]) : vSim(hs.join(''), es.join('')))
      : (a === 0 ? es.every((e) => e.length <= 3) : vSim(hs.join(''), es.join('')));
    if (ok) return [b, a];
  }
  return null;
}
// القارئ أعاد كلمات قبل الموضع المنتظر (في الآية أو ما قبلها): يعيد عدد الكلمات المعادة، أو -1 للانتظار، أو 0
// موضع الإعادة في المصحف: كلمتان مسموعتان تطابقان كلمتين قبل الموضع المنتظر (حتى ١٥٠ كلمة)؛ يعيد رقم الكلمة أو -1 للانتظار أو null
const vSuraStart = (key) => vFlat().st[ayahIdx.get(key.split(':')[0] + ':1')];
function vBackQ(heard, j, key, i, final) {
  const F = vFlat(), cur = F.st[ayahIdx.get(key)] + i, s0 = vSuraStart(key); let wait = false;
  for (let q = cur - 1; q >= s0 && q >= cur - 150; q--) {
    if (!vEq(heard[j], F.w[q])) continue;
    if (!heard[j + 1]) { wait = true; continue; }
    if (vEq(heard[j + 1], F.w[q + 1])) return q;
  }
  return wait && !final ? -1 : null;
}
// يرجع موضع المتابعة إلى الكلمة q: في الآية نفسها تُخفى الكلمات بعدها، وفي آية سابقة ينتقل إليها
function vRewind(q) {
  const F = vFlat(), ai = F.ai[q], key = B.ayahs[ai][0] + ':' + B.ayahs[ai][1], o = F.wi[q];
  if (key === VZ.key && o >= vSpan(key, vExp(key).length)[0]) { VZ.base = o; vPart(key, o); return; }
  vJump(q);
}
function vBack(heard, j, key, i, final) {
  const F = vFlat(), cur = F.st[ayahIdx.get(key)] + i; let wait = false;
  for (let q = cur - 1; q >= 0 && q >= cur - 150; q--) {
    if (!vEq(heard[j], F.w[q])) continue;
    if (!heard[j + 1]) { wait = true; continue; }
    if (!vEq(heard[j + 1], F.w[q + 1])) continue;
    let m = 0; while (q + m < cur && heard[j + m] && vEq(heard[j + m], F.w[q + m])) m++;
    return m;
  }
  return wait && !final ? -1 : 0;
}
// يعيد true إذا عُرف الموضع (الحالي أو موضع جديد انتقلنا إليه)، وnull إذا احتجنا كلمات أكثر
function vLocate(heard, final) {
  let j = VZ.pos;
  for (const sk of V_SKIP) { let m = 0; while (m < sk.length && heard[j + m] && vEq(heard[j + m], sk[m])) m++;
    if (m === sk.length) j += m; else if (m && j + m >= heard.length && !final) return null; }
  const n = heard.length - j; if (!n) return null;
  // في الموضع الذي اختاره المستخدم تكفي أول كلمتين المطابقتين قبل البحث العام.
  const expected = vExp(VZ.key), start = VZ.base;
  const need = VZ.locked ? 2 : Math.min(4, expected.length - start);
  if (need >= 1 && n >= need && [...Array(need).keys()].every((m) => expected[start + m] === heard[j + m])) { VZ.pos = j; VZ.loc = false; VZ.locked = true; return true; }
  if ((VZ.locked ? n < 3 : n < 4) && !(final && n >= 1)) return null;
  const F = vFlat(), K = Math.min(n, 6), hits = [];
  const at = (q) => { if (!vEq(heard[j], F.w[q])) return false; let bad = 0; for (let m = 1; m < K; m++) if (!F.w[q + m] || !heard[j + m] || !vEq(heard[j + m], F.w[q + m])) if (++bad > (K >= 5 ? 1 : 0)) return false; return true; };
  const cur = F.st[ayahIdx.get(VZ.key)] + VZ.base;
  if (at(cur)) { VZ.pos = j; VZ.loc = false; VZ.locked = true; return true; } // يقرأ من الموضع المنتظر نفسه
  for (let q = cur - 1; q >= (VZ.locked ? vSuraStart(VZ.key) : 0) && q >= cur - 150; q--) if (at(q)) { VZ.pos = j; VZ.loc = false; VZ.locked = true; vJump(q); return true; } // أعاد من قبله قليلًا
  const find = (full) => { const cand = full ? F.w.keys() : (F.ix.get(vLoose(heard[j])) || []);
    for (const q of cand) if ((!full || vEq(heard[j], F.w[q])) && at(q)) { hits.push(q); if (hits.length > 40) break; } };
  const merged = () => { const h0 = heard; heard = h0.slice(0, j).concat([h0[j] + h0[j + 1]], h0.slice(j + 2)); return h0; }; // «يا يحيى» = «يٰيحيى»
  find(false);
  if (!hits.length && n >= 4) { const h0 = merged(); find(false); heard = h0; }
  if (!hits.length && (n >= 5 || final)) { find(true); if (!hits.length && n >= 4) { const h0 = merged(); find(true); heard = h0; } } // البحث التقريبي في المصحف كله أبطأ: عند الحاجة فقط
  // بعد أن يبدأ التسميع لا يُنتقل إلى سورة أخرى: تُحصر المواضع في السورة الحالية
  if (VZ.locked) { const sc = B.ayahs[ayahIdx.get(VZ.key)][0]; for (let x = hits.length - 1; x >= 0; x--) if (B.ayahs[F.ai[hits[x]]][0] !== sc) hits.splice(x, 1);
    if (!hits.length) { if (final || n >= 6) { VZ.pos = j + 1; vSay('تابع القراءة من الآية ' + ar(VZ.key.split(':')[1])); } return null; } }
  if (!hits.length) { if ((n >= 6 || final) && !(n < 5 && !final)) { VZ.pos = j + 1; vSay('لم أتعرّف على الموضع بعد… تابع القراءة'); } return null; }
  if (hits.length > 1 && n < 10 && !final) { vSay('أستمع… أحدّد الموضع'); return null; } // عبارة متكررة: ننتظر كلمات أكثر
  const pc = pageFirst[st.page - 1]; hits.sort((x, y) => Math.abs(F.ai[x] - pc) - Math.abs(F.ai[y] - pc));
  VZ.pos = j; VZ.loc = false; VZ.locked = true; vJump(hits[0]); return true;
}
// تُطابَق كلمات الجلسة كلها من موضع الآية الحالية؛ والخطأ لا يُعلن إلا إذا جاءت بعده كلمتان أو انتهى الكلام
// Recover within the current ayah when a reader restarts after a mismatch.
// Require two exact normalized words, or a complete one-word ayah, before rewinding.
function vRetryAnchor(heard, from, exp, lo, hi) {
  for (let j = Math.max(from + 1, heard.length - 32); j < heard.length; j++) {
    for (let i = lo; i < hi; i++) {
      if (!vEq(heard[j], exp[i])) continue;
      if ((i + 1 < hi && heard[j + 1] && vEq(heard[j + 1], exp[i + 1])) ||
          (i === lo && hi - lo === 1 && exp.length === 1 && j === heard.length - 1)) return [j, i];
    }
  }
  return null;
}
function vMatch(heard, final) {
  if (VZ.pos > heard.length) { VZ.pos = 0; VZ.base = st.part && st.part.key === VZ.key ? st.part.n : 0; VZ.loc = true; }
  // After an error, search only the current ayah, including its beginning.
  if (VZ.err && VZ.key) {
    const exp = vExp(VZ.key), [lo, hi] = vSpan(VZ.key, exp.length);
    const retry = vRetryAnchor(heard, VZ.pos - 1, exp, lo, hi);
    if (retry) { VZ.pos = retry[0]; VZ.base = retry[1]; VZ.loc = false; VZ.err = false; VZ.skip = null; vPart(VZ.key, VZ.base); }
    else { // أعاد من آية سابقة
      let got = null; for (let jj = Math.max(VZ.pos, heard.length - 32); jj < heard.length - 1 && !got; jj++) { const q = vBackQ(heard, jj, VZ.key, lo, false); if (q !== null && q >= 0) got = [jj, q]; }
      if (!got) { vSay('أستمع… أعد الآية أو تابع من موضع التوقف'); return; }
      VZ.err = false; VZ.loc = false; VZ.skip = null; vRewind(got[1]); VZ.pos = got[0];
    }
  }
  if (VZ.loc) { if (!vLocate(heard, final)) { if (VZ.loc && VZ.on && !VZ.err && !/أحدّد|لم أتعرّف/.test($('voiceSt').textContent)) vSay('أستمع… ابدأ القراءة من أي موضع'); return; } VZ.err = false; }
  let j = VZ.pos;
  while (VZ.key) {
    const exp = vExp(VZ.key), [lo, hi] = vSpan(VZ.key, exp.length); let i = Math.max(VZ.base, lo), ms = 0, jumped = false; // ms: ما تُجووز من كلمات هذه الآية
    if (i === 0) for (const sk of V_SKIP) { if (exp[0] === sk[0]) continue; let m = 0; while (m < sk.length && heard[j + m] && vEq(heard[j + m], sk[m])) m++; if (m === sk.length || (m >= 2 && j + m >= heard.length)) j += m; }
    while (i < hi && j < heard.length) {
      if (vEq(heard[j], exp[i])) { i++; j++; continue; }
      if (!final && j === heard.length - 1 && heard[j].length >= 3 && vLoose(exp[i]).startsWith(vLoose(heard[j]).slice(0, 3)) && exp[i].length - heard[j].length <= 4) { i++; j++; continue; } // الكلمة ما زالت تُنطق: تظهر فورًا
      if (heard[j + 1] && vEq(heard[j] + heard[j + 1], exp[i])) { i++; j += 2; continue; }
      if (exp[i + 1] && vEq(heard[j], exp[i] + exp[i + 1])) { i += 2; j++; continue; }
      // A fresh exact phrase after an unrecognized word can resume the same ayah.
      // Do not silently skip unread Quran words: only rewind or resume at the current word.
      const retry = vRetryAnchor(heard, j, exp, lo, Math.min(hi, i + 2));
      if (retry && retry[1] <= i) { j = retry[0]; i = retry[1]; VZ.skip = null; continue; }
      const n = final ? heard.length : heard.length - 1; // آخر كلمة في النتيجة المؤقتة قد تكون ناقصة (يموت ← يم)
      VZ.hes = false; const ra = vRealign(heard, j, VZ.key, i, hi, n); if (ra) { if (VZ.hes && st.marks.get(VZ.key) !== 'mistake') st.marks.set(VZ.key, 'hesitation'); i += ra[0]; j += ra[1]; continue; }
      // كلمة لم تتبيّن في آخر كلام سابق: إن جاء بعدها ما يليها في الآية نتجاوزها
      if (VZ.skip && VZ.skip.key === VZ.key && VZ.skip.i === i && exp[i + 1] && vEq(heard[j], exp[i + 1]) && (!exp[i + 2] || (heard[j + 1] ? vEq(heard[j + 1], exp[i + 2]) : final))) { if (st.marks.get(VZ.key) !== 'mistake') st.marks.set(VZ.key, 'hesitation'); VZ.skip = null; i++; continue; } // خطأ سماع والكلام بعده صحيح
      const bq = vBackQ(heard, j, VZ.key, i, final); // أعاد كلمات سابقة: نرجع معه ثم نتابع
      if (bq !== null && bq >= 0) { vRewind(bq); VZ.pos = j; VZ.skip = null; jumped = true; break; }
      const bk = bq === -1 ? -1 : 0;
      if (final && j >= n - 2 && vSim(heard[j], exp[i])) { i++; j++; continue; } // آخر الكلام وكلمته قريبة: لا نوقف على الشك
      if (bk === 0 && final && j >= heard.length - 3) { VZ.skip = { key: VZ.key, i }; vPart(VZ.key, i); vSay('لم أتبيّن «' + heard.slice(j).join(' ') + '» — تابع القراءة أو أعد الكلمة'); return; }
      // نسبة الصحة ٨٠٪: يُتجاوز ما لا يزيد على خُمس كلمات الآية مما لم يتبيّنه المتعرّف (سقط أو بُدّل أو زِيد)، وتُعلَّم الآية «تردد» لا خطأ
      if (bk === 0 && (final || j <= n - 3)) {
        const tol = Math.max(2, Math.floor(exp.length * 0.4)), ok2 = (d) => !!heard[j + 1] && !!exp[i + d + 1] && vEq(heard[j + 1], exp[i + d + 1]); // لا يُتقدَّم إلا بكلمتين مسموعتين تؤكدان الموضع
        let la = 0; for (let d = 1; d <= 3 && i + d < hi; d++) if (vEq(heard[j], exp[i + d]) && ok2(d)) { la = d; break; }
        const hes = () => { if (st.marks.get(VZ.key) !== 'mistake') st.marks.set(VZ.key, 'hesitation'); };
        if (la && ms + la <= tol) { ms += la; hes(); i += la; continue; }                                   // سقطت كلمات من السماع
        if (heard[j + 2] && exp[i + 1] && vEq(heard[j + 1], exp[i]) && vEq(heard[j + 2], exp[i + 1]) && ms + 1 <= tol) { ms++; hes(); j++; continue; }   // كلمة زائدة سُمعت
        if (heard[j + 2] && exp[i + 2] && vEq(heard[j + 1], exp[i + 1]) && vEq(heard[j + 2], exp[i + 2]) && ms + 1 <= tol) { ms++; hes(); i++; j++; continue; } // كلمة سُمعت بغير لفظها
        // إعادة المزامنة: كلمتان متتاليتان مسموعتان (من الثلاث التالية) تطابقان موضعًا قريبًا في الآية — خطأ سماع لا خطأ قراءة
        { let rs = null; for (let k = 0; k <= 2 && !rs; k++) for (let d = 0; d <= 4 && !rs; d++) { const ii = i + d; if (ii + 1 >= hi + 1 || !heard[j + k + 1] || !exp[ii]) continue; if (vEq(heard[j + k], exp[ii]) && (exp[ii + 1] ? vEq(heard[j + k + 1], exp[ii + 1]) : true) && (k || d)) rs = [k, d]; }
          if (rs && ms + Math.max(rs[0], rs[1]) <= tol) { ms += Math.max(rs[0], rs[1]); hes(); j += rs[0]; i += rs[1]; continue; } }
        // لا نعلن خطأً اعتمادًا على نتيجة صوتية مؤقتة قابلة للتعديل.
        if (!final) { vPart(VZ.key, i); vSay('أستمع… تابع القراءة'); return; }
        st.marks.set(VZ.key, 'mistake'); VZ.base = i; st.part = i ? { key: VZ.key, n: i } : null; render(); vScroll();
        VZ.err = true; VZ.loc = false; VZ.pos = heard.length; VZ.skip = null;
        vSay('خطأ في الآية ' + ar(VZ.key.split(':')[1]) + ' بعد الكلمة ' + ar(i) + ' — سُمع: «' + heard.slice(j, j + 3).join(' ') + '» — أعد القراءة من موضع الخطأ أو من أول الآية', true); return;
      }
      vPart(VZ.key, i); vSay('أستمع… الآية ' + ar(VZ.key.split(':')[1])); return; // ننتظر تمام الكلام
    }
    if (jumped) continue;
    if (i < hi) { if (final) { VZ.pos = j; VZ.base = i; } vPart(VZ.key, i); vSay('أستمع… الآية ' + ar(VZ.key.split(':')[1])); return; }
    VZ.pos = j;
    if (hi < exp.length) { if (!vTurn({ key: VZ.key, n: hi })) return; continue; } // بقية الآية في الصفحة التالية
    const completed = VZ.key;
    st.part = null; st.revealed.add(completed); st.last = completed;
    const words = document.querySelectorAll('#page .lines .hid[data-k="' + completed + '"], #page .lines .vshow[data-k="' + completed + '"]');
    if (words.length) { words.forEach(e => { e.classList.remove('hid'); e.classList.add('vshow'); }); markUI(); } else render();
    vScroll();
    VZ.base = 0; VZ.key = vNext();
    if (!VZ.key && !vTurn()) return;
  }
}
// يُنشأ متعرّف جديد في كل مرة (إعادة تشغيل القديم بعد توقفه لا تعمل في Safari على الآيفون)
function vRec(SR, tries) {
  const r = new SR(); r.lang = 'ar-SA'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 3; VZ.rec = r; VZ.lastEv = Date.now();
  r.onresult = (ev) => {
    if (!VZ.on || VZ.rec !== r) return; VZ.lastEv = Date.now(); let acc = '';
    // بعض المتصفحات تعيد النص كله متراكمًا، وبعضها مقطعًا: نجمعه دون تكرار
    for (let x = 0; x < ev.results.length; x++) { const t = ev.results[x][0].transcript.trim(); if (!t) continue; acc += (acc ? ' ' : '') + t; }
    const heard = acc.split(/\s+/).map(vNorm).filter(Boolean), last = ev.results[ev.results.length - 1];
    vMatch(heard, !!(last && last.isFinal));
  };
  r.onerror = (e) => { if (VZ.rec !== r) return; if (e.error === 'not-allowed' || e.error === 'service-not-allowed') vStop('اسمح للموقع باستخدام الميكروفون ثم أعد المحاولة', true); else if (e.error === 'network') vStop('التسميع بالصوت يحتاج إلى اتصال بالإنترنت', true); };
  // عند انقطاع الاستماع (سكوت القارئ أو انتهاء المقطع) يُبدأ متعرّف جديد من الموضع نفسه
  r.onend = () => { if (VZ.on && VZ.rec === r) vResume(SR); };
  try { r.start(); } catch (e) { VZ.rec = null; if (tries < 2) setTimeout(() => { if (VZ.on) vRec(SR, tries + 1); }, 400); else vStop('توقف الاستماع — اضغط «سمّع بصوتك» للمتابعة من موضعك', true); }
}
function vResume(SR) {
  VZ.pos = 0; VZ.base = st.part && st.part.key === VZ.key ? st.part.n : 0; VZ.loc = !VZ.err;
  const old = VZ.rec; VZ.rec = null; try { old && old.abort(); } catch (e) {}
  setTimeout(() => { if (VZ.on && !VZ.rec) vRec(SR, 0); }, 150);
}
// مراقبة: إذا توقفت النتائج طويلًا دون أن يُعلَن الانقطاع (يحدث في الآيفون) يُعاد تشغيل الاستماع
setInterval(() => { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (VZ.on && VZ.rec && SR && Date.now() - VZ.lastEv > 9000) vResume(SR); }, 3000);
function vStart() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('متصفحك لا يدعم التعرّف على الصوت، جرّب متصفح Chrome', 3000); return; }
  if (RWV.mushaf !== 'base') { toast('التسميع بالصوت متاح الآن في مصحف حفص', 2500); return; }
  const k = vNext(); if (!k) { toast('لا توجد آيات مخفية في هذه الصفحة'); return; }
  setTimeout(vFlat, 0); // تجهيز فهرس المصحف قبل أن يبدأ الكلام
  if (k !== VZ.key) VZ.base = 0; VZ.key = k; VZ.pos = 0; VZ.on = true; VZ.loc = true; VZ.err = false; VZ.skip = null; VZ.locked = false; vScroll();
  const old = VZ.rec; VZ.rec = null; try { old && old.abort(); } catch (e) {}
  vRec(SR, 0); // يبدأ فورًا مع لمسة الزر (الآيفون يشترطها)، وإن رُفض يُعاد بعد لحظة
  $('voiceBtn').classList.add('on'); $('voiceBtn').querySelector('span').textContent = 'أوقف التسميع'; vSay('أستمع… ابدأ القراءة من الآية ' + ar(VZ.key.split(':')[1]) + ' أو من أي موضع في المصحف');
}
$('voiceBtn').onclick = () => { if (!featureOn('recitation')) return; if (VZ.on) vStop('توقّف التسميع'); else vStart(); };

// ===== التفسير بالضغط المطوّل على الآية (ثانيتان) — من إصدارات مجمع الملك فهد، بنصوص Tanzil =====
// data/tafsir/<lang>.json: مصفوفة بترتيب آيات حفص (العدّ الكوفي)
const TF = [['ar', 'العربية — التفسير الميسر', 'التفسير الميسر', 'rtl'], ['en', 'English — Hilali & Khan', 'The Noble Qur’an — Hilali & Khan', 'ltr'], ['ru', 'Русский — Кулиев', 'Перевод смыслов — Э. Кулиев', 'ltr']];
const TFD = {};
function tfLoad(l) { return TFD[l] || (TFD[l] = getJSON('data/tafsir/' + l + '.json').catch((e) => { delete TFD[l]; throw e; })); }
function tfKeyAt(x, y, t) {
  const n = t.closest && t.closest('.n[data-stop]'); if (n) return n.dataset.stop;
  let node = null;
  if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); node = r && r.startContainer; }
  else if (document.caretPositionFromPoint) { const r = document.caretPositionFromPoint(x, y); node = r && r.offsetNode; }
  node = node || t; const box = $('page'); if (!box.contains(node)) return null;
  for (const m of box.querySelectorAll('.n[data-stop]')) if (node.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING) return m.dataset.stop;
  return null;
}
function tfHafsKey(k) {
  if (RWV.mushaf === 'base') return k;
  const m = (sourceScript(RWV.id) ? M.hafsMap : SHD.loc[RWV.mushaf]); const ks = m && k in m ? m[k] : [k]; return ks[0] || k;
}
function tfShow(k) {
  if (!featureOn('tafsir')) { return toast('هذه الميزة غير متاحة حاليًا'); }
  const L = TF.find((x) => x[0] === SET.tlang) || TF[0], hk = tfHafsKey(k), i = ayahIdx.get(hk); if (i == null) return;
  const [s, a] = B.ayahs[i]; toast('…', 0);
  tfLoad(L[0]).then((d) => { hideToast(); closePop();
    openSheet(head('تفسير الآية ' + ar(a) + ' — سورة ' + B.suras[s - 1].name) + '<div class="tfx" dir="' + L[3] + '" lang="' + L[0] + '">' + esc(d[i] || '') + '</div><p class="note" style="padding:0 14px">' + esc(L[2]) + ' — مجمع الملك فهد لطباعة المصحف الشريف</p>');
  }).catch(() => toast('تعذّر تحميل التفسير، تحقّق من الاتصال', 2500));
}
const TFB = { ar: 'ع', en: 'EN', ru: 'RU' };
function tfUI() { try { uiTr(); } catch (e) {} const b = $('tfBadge'); if (b) b.textContent = TFB[SET.tlang] || 'ع'; const t = $('bTf'); if (t) t.setAttribute('aria-label', 'لغة التفسير: ' + ((TF.find((x) => x[0] === SET.tlang) || TF[0])[1])); }
$('bTf').onclick = () => {
  openSheet(head('لغة التفسير') + '<div class="tfl">' + TF.map(([k, n]) => '<button data-tfl="' + k + '" class="' + (SET.tlang === k ? 'on' : '') + '"><b>' + TFB[k] + '</b>' + esc(n) + '</button>').join('') + '</div><p class="note" style="padding:0 14px 12px">اضغط على الآية ضغطًا مطولًا (ثانية واحدة) لعرض تفسيرها باللغة المختارة. المصدر: مجمع الملك فهد لطباعة المصحف الشريف.</p>');
};
$('sheet').addEventListener('click', (e) => { const b = e.target.closest('[data-tfl]'); if (!b) return; SET.tlang = b.dataset.tfl; LS.set('tlang', SET.tlang); tfUI(); closeSheet(); toast('لغة التفسير: ' + (TF.find((x) => x[0] === SET.tlang) || TF[0])[1], 1800); tfLoad(SET.tlang).catch(() => {}); });
try { tfUI(); } catch (e) {}
// تحميل ملف التفسير مسبقًا بعد فتح الصفحة، فتظهر النافذة فور انتهاء الضغط المطوّل
setTimeout(() => { try { tfLoad(SET.tlang).catch(() => {}); } catch (e) {} }, 2500);
let TFT = null, TFP = null, TFFIRED = 0;
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest || !e.target.closest('#page') || e.button > 0 || st.mode === 'mem' || e.target.closest('.cov') || (HS && HS.on && e.target.closest('[data-hw]'))) return;
  const x = e.clientX, y = e.clientY, t = e.target; TFP = [x, y]; clearTimeout(TFT);
  TFT = setTimeout(() => { TFT = null; const k = tfKeyAt(x, y, t); if (k) { TFFIRED = Date.now(); if (navigator.vibrate) navigator.vibrate(15); tfShow(k); } }, 1000);
});
['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, () => { clearTimeout(TFT); TFT = null; }));
document.addEventListener('pointermove', (e) => { if (TFT && TFP && Math.hypot(e.clientX - TFP[0], e.clientY - TFP[1]) > 10) { clearTimeout(TFT); TFT = null; } });
addEventListener('scroll', () => { clearTimeout(TFT); TFT = null; }, { passive: true });
// بعد الضغط المطوّل لا يُفتح ما تحت الإصبع بالنقرة التالية
document.addEventListener('click', (e) => { if (Date.now() - TFFIRED < 700) { e.stopPropagation(); e.preventDefault(); } }, true);

// ===== ترجمة العناوين فقط حسب «لغة التفسير» (طلب المالك): أزرار الشريطين، والتبويبات، وعناوين القائمة وأقسامها والنوافذ =====
// يُستبدل نص العنوان كما هو أو أوله (مثل «فرش الصفحة ٣») ويُحفظ الأصل لإعادته عند العودة إلى العربية
const UIT = {"أدوات": {"en": "Tools", "ru": "Инстр"}, "تفسير": {"en": "Tafsir", "ru": "Тафсир"}, "غطاء": {"en": "Cover", "ru": "Шторка"}, "القراءات": {"en": "Qira’at", "ru": "Чтения"}, "حفص": {"en": "Hafs", "ru": "Хафс"}, "فرش الكلمات": {"en": "Word variants", "ru": "Разночтения"}, "قراءة": {"en": "Read", "ru": "Чтение"}, "تهجد": {"en": "Tahajjud", "ru": "Тахаджуд"}, "تسميع": {"en": "Recite", "ru": "Проверка"}, "السابقة": {"en": "Previous", "ru": "Назад"}, "التالية": {"en": "Next", "ru": "Вперёд"}, "القائمة": {"en": "Menu", "ru": "Меню"}, "القراءات العشر": {"en": "The Ten Qira’at", "ru": "Десять чтений"}, "اختيار الرواية وتنزيلها": {"en": "Choose and download a riwaya", "ru": "Выбор и загрузка рияйи"}, "الورد اليوم": {"en": "Today’s portion", "ru": "Сегодняшний урок"}, "التقدم": {"en": "Progress", "ru": "Прогресс"}, "العلامات": {"en": "Bookmarks", "ru": "Закладки"}, "الملاحظات": {"en": "Notes", "ru": "Заметки"}, "البحث": {"en": "Search", "ru": "Поиск"}, "الفرش": {"en": "Farsh", "ru": "Фарш"}, "الفهرس": {"en": "Index", "ru": "Оглавление"}, "الحفظ والنشاط": {"en": "Activity", "ru": "Активность"}, "التسميع": {"en": "Recitation", "ru": "Проверка"}, "اختبار الحفظ": {"en": "Hifz test", "ru": "Тест"}, "القراءات والشواهد": {"en": "Qira’at & evidence", "ru": "Чтения и доказательства"}, "الخط والمظهر": {"en": "Font & appearance", "ru": "Шрифт и вид"}, "تقليب الصفحات والشاشة": {"en": "Page turning & screen", "ru": "Листание и экран"}, "لغة التفسير": {"en": "Tafsir language", "ru": "Язык тафсира"}, "التنبيهات": {"en": "Alerts", "ru": "Уведомления"}, "عن المصحف": {"en": "About this Mushaf", "ru": "О мусхафе"}, "ما الجديد": {"en": "What’s new", "ru": "Что нового"}, "شاشة البداية": {"en": "Start screen", "ru": "Начальный экран"}, "فرش الصفحة": {"en": "Page variants", "ru": "Разночтения страницы"}, "نتيجة الاختبار": {"en": "Test result", "ru": "Результат теста"}, "مفتاح ألوان الأحكام": {"en": "Rulings colour key", "ru": "Ключ цветов правил"}, "شواهد القراءات": {"en": "Qira’at evidence", "ru": "Доказательства чтений"}, "تفسير الآية": {"en": "Tafsir of verse", "ru": "Тафсир аята"}, "المصاحف": {"en": "Mushafs", "ru": "Мусхафы"}, "العلامات والملاحظات": {"en": "Bookmarks & notes", "ru": "Закладки и заметки"}, "اختر المصحف": {"en": "Choose a Mushaf", "ru": "Выберите мусхаф"}, "اختر نوع الموقف": {"en": "Choose stop type", "ru": "Тип остановки"}, "الأهداف اليومية": {"en": "Daily goals", "ru": "Ежедневные цели"}, "الاستماع": {"en": "Listening", "ru": "Прослушивание"}, "الحالة": {"en": "Status", "ru": "Статус"}, "الختمة الحالية": {"en": "Current khatma", "ru": "Текущий хатм"}, "الصفحات · آخر ٧ أيام": {"en": "Pages · last 7 days", "ru": "Страницы · 7 дней"}, "شواهد الآية من الشاطبية والدرّة": {"en": "Verse evidence from al-Shatibiyya & al-Durra", "ru": "Доказательства из «Шатибии» и «Дурры»"}, "كل العلامات والملاحظات": {"en": "All bookmarks & notes", "ru": "Все закладки и заметки"}, "منهج المصحف": {"en": "Method of this Mushaf", "ru": "Методика мусхафа"}, "مواقف القراءة": {"en": "Reading stops", "ru": "Остановки чтения"}, "هذه الصفحة": {"en": "This page", "ru": "Эта страница"}, "المصدر والمنهج": {"en": "Source & method", "ru": "Источник и метод"}, "السور": {"en": "Surahs", "ru": "Суры"}, "الأجزاء": {"en": "Juz’", "ru": "Джузы"}, "الأحزاب": {"en": "Hizbs", "ru": "Хизбы"}, "الصفحات": {"en": "Pages", "ru": "Страницы"}, "ألوان الأحكام": {"en": "Rulings colours", "ru": "Цвета правил"}, "مفعّلة": {"en": "on", "ru": "вкл"}, "مخفاة": {"en": "off", "ru": "выкл"}, "سورة": {"en": "Surah", "ru": "Сура"}, "أرسل الملف إلى الطالب": {"en": "Send file to student", "ru": "Отправить файл ученику"}, "أصل الطبعة": {"en": "Original edition", "ru": "Оригинал издания"}, "أضف الملاحظة": {"en": "Add note", "ru": "Добавить заметку"}, "أضف": {"en": "Add", "ru": "Добавить"}, "أوجه القراءة": {"en": "Reading variants", "ru": "Варианты чтения"}, "إزالة": {"en": "Remove", "ru": "Убрать"}, "إيقاف مؤقت": {"en": "Pause", "ru": "Пауза"}, "ابدأ التدريب": {"en": "Start training", "ru": "Начать тренировку"}, "ابدأ التسميع": {"en": "Start recitation", "ru": "Начать чтение наизусть"}, "ابدأ": {"en": "Start", "ru": "Начать"}, "استئناف": {"en": "Resume", "ru": "Продолжить"}, "استمع": {"en": "Listen", "ru": "Слушать"}, "افتح في مصحف": {"en": "Open in Mushaf of", "ru": "Открыть в мусхафе"}, "افتح": {"en": "Open", "ru": "Открыть"}, "الألوان": {"en": "Colors", "ru": "Цвета"}, "الشاهد والقاعدة": {"en": "Evidence and rule", "ru": "Довод и правило"}, "الشاهد": {"en": "Evidence", "ru": "Довод"}, "انتقل إليه": {"en": "Go to it", "ru": "Перейти"}, "انتقل": {"en": "Go", "ru": "Перейти"}, "تعديل الملاحظة": {"en": "Edit note", "ru": "Изменить заметку"}, "تعديل": {"en": "Edit", "ru": "Изменить"}, "حذف": {"en": "Delete", "ru": "Удалить"}, "حسب الجزء": {"en": "By juz", "ru": "По джузам"}, "حسب السورة": {"en": "By surah", "ru": "По сурам"}, "طباعة تقرير الطالب": {"en": "Print student report", "ru": "Печать отчёта ученика"}, "طباعة تقرير الحفظ": {"en": "Print memorization report", "ru": "Печать отчёта"}, "طباعة": {"en": "Print", "ru": "Печать"}, "قارن مع": {"en": "Compare with", "ru": "Сравнить с"}, "قارن": {"en": "Compare", "ru": "Сравнить"}, "آخر تقرير": {"en": "Last report", "ru": "Последний отчёт"}, "آيات تحتاج مراجعة": {"en": "Ayahs needing review", "ru": "Аяты для повторения"}, "آيات": {"en": "ayahs", "ru": "аятов"}, "آية": {"en": "ayah", "ru": "аят"}, "أتقنت الآيات كلها": {"en": "All ayahs mastered", "ru": "Все аяты освоены"}, "أتقنتها": {"en": "Mastered", "ru": "Освоено"}, "أجزاء": {"en": "juz'", "ru": "джузов"}, "أحزاب": {"en": "hizbs", "ru": "хизбов"}, "أخطأت": {"en": "Wrong", "ru": "Неверно"}, "أخطاء قليلة": {"en": "few mistakes", "ru": "мало ошибок"}, "أخطاء كثيرة": {"en": "many mistakes", "ru": "много ошибок"}, "أخطاء للمراجعة": {"en": "mistakes to review", "ru": "ошибок для повторения"}, "أخطاؤه": {"en": "His mistakes", "ru": "Его ошибки"}, "أخطاء": {"en": "Mistakes", "ru": "Ошибки"}, "أرباع": {"en": "quarters", "ru": "четвертей"}, "أرسل تقريري إلى المعلم": {"en": "Send my report to the teacher", "ru": "Отправить отчёт учителю"}, "أرسل تقريري مع تسجيلاتي": {"en": "Send my report with my recordings", "ru": "Отправить отчёт с записями"}, "أسئلة": {"en": "questions", "ru": "вопросов"}, "أسطر طبعة المجمع": {"en": "Madinah print lines", "ru": "Строки мединского издания"}, "أصبت": {"en": "Correct", "ru": "Верно"}, "أصول الصفحة": {"en": "Page usul", "ru": "Усуль страницы"}, "أصول القراءات": {"en": "Usul of qira'at", "ru": "Усуль чтений"}, "أصول": {"en": "Usul", "ru": "Усуль"}, "أضيف الخطأ": {"en": "Mistake added", "ru": "Ошибка добавлена"}, "أضيف تقرير": {"en": "Report added:", "ru": "Отчёт добавлен:"}, "أضيفت الملاحظة": {"en": "Note added", "ru": "Заметка добавлена"}, "أظهر الآية التالية": {"en": "Show next ayah", "ru": "Показать следующий аят"}, "أظهر الآية": {"en": "Show the ayah", "ru": "Показать аят"}, "أظهر الجواب": {"en": "Show answer", "ru": "Показать ответ"}, "أظهر": {"en": "Show", "ru": "Показать"}, "أعد اختبار ما أخطأت فيه": {"en": "Retest your mistakes", "ru": "Повторить ошибки"}, "أعد": {"en": "Repeat", "ru": "Повтор"}, "أكثر الأخطاء": {"en": "Most frequent mistakes", "ru": "Частые ошибки"}, "أكمل الآية": {"en": "Complete the ayah", "ru": "Продолжите аят"}, "أكمل البيت": {"en": "Complete the verse", "ru": "Продолжите бейт"}, "أكمل الكلمات الناقصة": {"en": "Fill in the missing words", "ru": "Заполните пропуски"}, "أكمل من هذا الموضع": {"en": "Continue from here", "ru": "Продолжите отсюда"}, "أنجزت": {"en": "Done", "ru": "Выполнено"}, "أنشئ خطة حفظ أو مراجعة": {"en": "Create a memorization or review plan", "ru": "Создайте план заучивания или повторения"}, "أنصاف أوجه": {"en": "half pages", "ru": "полстраниц"}, "أوقف التسميع": {"en": "Stop recitation", "ru": "Остановить"}, "أيام الالتزام": {"en": "Days of commitment", "ru": "Дней занятий"}, "أيام الحفظ والمراجعة": {"en": "Memorization days", "ru": "Дни занятий"}, "أيام في الأسبوع": {"en": "days a week", "ru": "дней в неделю"}, "أيام": {"en": "days", "ru": "дней"}, "إبقاء الشاشة مضيئة": {"en": "Keep screen on", "ru": "Не гасить экран"}, "إرسال": {"en": "Send", "ru": "Отправить"}, "إزالة العلامة": {"en": "Remove bookmark", "ru": "Убрать закладку"}, "إسقاط كلمة": {"en": "Omitted word", "ru": "Пропуск слова"}, "إظهار زر الأوامر الصوتية": {"en": "Show voice-command button", "ru": "Кнопка голосовых команд"}, "إكمال الآية": {"en": "Complete the ayah", "ru": "Продолжение аята"}, "إكمال الكلمات الناقصة": {"en": "Missing words", "ru": "Пропущенные слова"}, "إلغاء": {"en": "Cancel", "ru": "Отмена"}, "إيقاف المقارنة": {"en": "Stop comparison", "ru": "Остановить сравнение"}, "إيقاف": {"en": "Stop", "ru": "Стоп"}, "اختبار آخر": {"en": "Another test", "ru": "Другой тест"}, "اختبار جديد": {"en": "New test", "ru": "Новый тест"}, "اختبار شامل": {"en": "Comprehensive test", "ru": "Общий тест"}, "اختبار من المعلم": {"en": "Test from teacher", "ru": "Тест от учителя"}, "اختبار وجه القراءة": {"en": "Reading-variant test", "ru": "Тест вариантов чтения"}, "اختبار": {"en": "Test", "ru": "Тест"}, "اختبرني فيها": {"en": "Test me on them", "ru": "Проверить меня"}, "اختبرني": {"en": "Test me", "ru": "Проверить меня"}, "اختر الرواية من الأعلى": {"en": "Choose the riwaya above", "ru": "Выберите рияват выше"}, "اختر الرواية": {"en": "Choose riwaya", "ru": "Выберите риваят"}, "اختر روايتين مختلفتين": {"en": "Choose two different riwayat", "ru": "Выберите два разных риваята"}, "اختر": {"en": "Choose", "ru": "Выбрать"}, "استبدال كلمة": {"en": "Substituted word", "ru": "Замена слова"}, "استمعت": {"en": "Listened", "ru": "Прослушано"}, "استيراد ملف من المعلم": {"en": "Import file from teacher", "ru": "Импорт файла учителя"}, "استيراد ودمج": {"en": "Import and merge", "ru": "Импорт и слияние"}, "استيراد": {"en": "Import", "ru": "Импорт"}, "اسم السورة أو رقمها أو مكية": {"en": "Surah name, number or Makki", "ru": "Название суры, номер или «мекканская»"}, "اسمح باستخدام الميكروفون ثم أعد المحاولة": {"en": "Allow the microphone, then try again", "ru": "Разрешите микрофон и повторите"}, "اسمح للموقع باستخدام الميكروفون ثم أعد المحاولة": {"en": "Allow the site to use the microphone, then try again", "ru": "Разрешите сайту микрофон и повторите"}, "اسمي عند المعلم": {"en": "My name for the teacher", "ru": "Моё имя для учителя"}, "اضغط للتفعيل": {"en": "Tap to enable", "ru": "Нажмите, чтобы включить"}, "اعتماد": {"en": "Approve", "ru": "Утвердить"}, "اكتب الكلمة": {"en": "Type the word", "ru": "Введите слово"}, "اكتمل التنزيل ✓": {"en": "Download complete ✓", "ru": "Загрузка завершена ✓"}, "اكتمل مسار الحفظ الجديد في هذه الخطة": {"en": "The new-memorization path of this plan is complete", "ru": "Путь заучивания в этом плане завершён"}, "الآيات": {"en": "Ayahs", "ru": "Аяты"}, "الأخطاء المستحقة": {"en": "Due mistakes", "ru": "Ошибки к повторению"}, "الأخطاء المسجّلة": {"en": "Recorded mistakes", "ru": "Записанные ошибки"}, "الأخطاء": {"en": "Mistakes", "ru": "Ошибки"}, "الأصول والفرش": {"en": "Usul and farsh", "ru": "Усуль и фарш"}, "الأصول": {"en": "Usul", "ru": "Усуль"}, "الإتقان": {"en": "Mastery", "ru": "Освоение"}, "الإحصائيات": {"en": "Statistics", "ru": "Статистика"}, "الإنجاز مقارنة بالمخطط": {"en": "Progress vs plan", "ru": "Прогресс по плану"}, "الاتجاه": {"en": "Direction", "ru": "Направление"}, "الاختبارات": {"en": "Tests", "ru": "Тесты"}, "الاسم": {"en": "Name", "ru": "Имя"}, "البداية": {"en": "Start", "ru": "Начало"}, "التاريخ المتوقع لإتمام الحفظ": {"en": "Expected completion date", "ru": "Ожидаемая дата завершения"}, "التالي": {"en": "Next", "ru": "Далее"}, "التسجيل غير مدعوم في هذا المتصفح": {"en": "Recording is not supported in this browser", "ru": "Запись не поддерживается в этом браузере"}, "التفسير الميسر": {"en": "Al-Muyassar tafsir", "ru": "Тафсир аль-Муяссар"}, "التكرار": {"en": "Repetition", "ru": "Повторение"}, "التوزيع على الصلوات": {"en": "Spread over the prayers", "ru": "Распределить по намазам"}, "الثلاثاء": {"en": "Tuesday", "ru": "Вторник"}, "الأربعاء": {"en": "Wednesday", "ru": "Среда"}, "الأحد": {"en": "Sunday", "ru": "Воскресенье"}, "الإثنين": {"en": "Monday", "ru": "Понедельник"}, "الخميس": {"en": "Thursday", "ru": "Четверг"}, "الجمعة": {"en": "Friday", "ru": "Пятница"}, "السبت": {"en": "Saturday", "ru": "Суббота"}, "الجلسات": {"en": "Sessions", "ru": "Сессии"}, "الجمع والأوجه": {"en": "Combined readings", "ru": "Совмещение чтений"}, "الحفظ الجديد": {"en": "New memorization", "ru": "Новое заучивание"}, "الحفظ والمراجعة": {"en": "Memorization & review", "ru": "Заучивание и повторение"}, "الختمة": {"en": "Khatma", "ru": "Хатм"}, "الخط العثماني": {"en": "Uthmani script", "ru": "Усманский шрифт"}, "الخطة": {"en": "Plan", "ru": "План"}, "الخلفية": {"en": "Background", "ru": "Фон"}, "الربط والتثبيت": {"en": "Linking & consolidation", "ru": "Связка и закрепление"}, "الرواية التي تتعلمها": {"en": "Riwaya you are learning", "ru": "Изучаемый риваят"}, "الرواية التي تحفظها": {"en": "Riwaya you know", "ru": "Ваш риваят"}, "الرواية": {"en": "Riwaya", "ru": "Риваят"}, "السؤال": {"en": "Question", "ru": "Вопрос"}, "السرعة": {"en": "Speed", "ru": "Скорость"}, "السور المحفوظة": {"en": "Memorized surahs", "ru": "Выученные суры"}, "الشاطبية والدرّة": {"en": "Shatibiyya & Durra", "ru": "Шатыбия и Дурра"}, "الشاطبية والدرة": {"en": "Shatibiyya & Durra", "ru": "Шатыбия и Дурра"}, "الصعوبة": {"en": "Difficulty", "ru": "Сложность"}, "الصفحة": {"en": "Page", "ru": "Страница"}, "الضعيف فقط": {"en": "Weak only", "ru": "Только слабые"}, "الطلاب": {"en": "Students", "ru": "Ученики"}, "الفجر": {"en": "Fajr", "ru": "Фаджр"}, "الظهر": {"en": "Dhuhr", "ru": "Зухр"}, "العصر": {"en": "Asr", "ru": "Аср"}, "المغرب": {"en": "Maghrib", "ru": "Магриб"}, "العشاء": {"en": "Isha", "ru": "Иша"}, "العودة إلى مصحف حفص فقط": {"en": "Back to Hafs only", "ru": "Вернуться к Хафсу"}, "القارئ الصوتي": {"en": "Reciter", "ru": "Чтец"}, "القارئ": {"en": "Reciter", "ru": "Чтец"}, "القرآن كله": {"en": "Whole Quran", "ru": "Весь Коран"}, "القراءة بالنظر": {"en": "Reading by sight", "ru": "Чтение по тексту"}, "اللغة": {"en": "Language", "ru": "Язык"}, "المتشابهات اللفظية": {"en": "Similar verses", "ru": "Похожие аяты"}, "المتشابهات": {"en": "Similar verses", "ru": "Похожие аяты"}, "المتشابه": {"en": "Similar", "ru": "Похожие"}, "المتفقون والمختلفون": {"en": "Agreeing and differing", "ru": "Согласные и расходящиеся"}, "المحفوظ كله": {"en": "All memorized", "ru": "Всё выученное"}, "المحفوظ سابقًا": {"en": "Previously memorized", "ru": "Выучено ранее"}, "المحفوظ": {"en": "Memorized", "ru": "Выучено"}, "المراجعة الدورية": {"en": "Periodic review", "ru": "Регулярное повторение"}, "المراجعة المستحقة": {"en": "Due review", "ru": "Повторение к сроку"}, "المراجعة فقط": {"en": "Review only", "ru": "Только повторение"}, "المراجعة والوقت": {"en": "Review and time", "ru": "Повторение и время"}, "المراجعة": {"en": "Review", "ru": "Повторение"}, "المرجع": {"en": "Source", "ru": "Источник"}, "المستوى": {"en": "Level", "ru": "Уровень"}, "المصاحف ومصادرها": {"en": "Mushafs and sources", "ru": "Мусхафы и источники"}, "المظهر": {"en": "Appearance", "ru": "Вид"}, "المعلم والطالب": {"en": "Teacher and student", "ru": "Учитель и ученик"}, "المفتوح الآن": {"en": "Open now", "ru": "Открыто сейчас"}, "المقارنة": {"en": "Comparison", "ru": "Сравнение"}, "المقاطع واعتماد الإتقان": {"en": "Segments and mastery approval", "ru": "Отрывки и утверждение"}, "المقدار اليومي": {"en": "Daily amount", "ru": "Дневной объём"}, "الملف غير صالح": {"en": "Invalid file", "ru": "Неверный файл"}, "المواضع الأضعف": {"en": "Weakest places", "ru": "Самые слабые места"}, "المواضع": {"en": "Places", "ru": "Места"}, "الموضع يحتاج مراجعة": {"en": "This place needs review", "ru": "Место требует повторения"}, "الموضع": {"en": "Place", "ru": "Место"}, "النتيجة": {"en": "Result", "ru": "Результат"}, "النسخ الاحتياطي والمزامنة والمعلم": {"en": "Backup, sync & teacher", "ru": "Резерв, синхронизация и учитель"}, "النسخ الاحتياطي والمزامنة": {"en": "Backup & sync", "ru": "Резерв и синхронизация"}, "النشاط والختمة": {"en": "Activity & khatma", "ru": "Активность и хатм"}, "النطاق": {"en": "Scope", "ru": "Охват"}, "النوع": {"en": "Type", "ru": "Тип"}, "الوجه": {"en": "Variant", "ru": "Вариант"}, "انتهت الجلسة": {"en": "Session ended", "ru": "Сессия завершена"}, "بدايات الأرباع والأحزاب": {"en": "Quarter & hizb openings", "ru": "Начала четвертей и хизбов"}, "بدايات السور": {"en": "Surah openings", "ru": "Начала сур"}, "بدايات الصفحات": {"en": "Page openings", "ru": "Начала страниц"}, "بداية الصفحة": {"en": "Start of page", "ru": "Начало страницы"}, "بداية سورة": {"en": "Opening of surah", "ru": "Начало суры"}, "بلا خطأ": {"en": "no mistakes", "ru": "без ошибок"}, "تابع القراءة أو أعد الكلمة": {"en": "Continue or repeat the word", "ru": "Продолжайте или повторите слово"}, "تابع القراءة من الآية": {"en": "Continue from ayah", "ru": "Продолжайте с аята"}, "تابع القراءة": {"en": "Continue reading", "ru": "Продолжайте"}, "تحتاج مراجعة": {"en": "Need review", "ru": "Требуют повторения"}, "تحميل الفرش…": {"en": "Loading farsh…", "ru": "Загрузка фарша…"}, "تراجع": {"en": "Undo", "ru": "Отменить"}, "تسجيل خطأ": {"en": "Record a mistake", "ru": "Записать ошибку"}, "تسجيلاته": {"en": "His recordings", "ru": "Его записи"}, "تسجيلي": {"en": "My recording", "ru": "Моя запись"}, "تشغيل": {"en": "Play", "ru": "Играть"}, "تصدير بيانات الحفظ": {"en": "Export memorization data", "ru": "Экспорт данных"}, "تصدير مع تسجيلاتي الصوتية": {"en": "Export with my recordings", "ru": "Экспорт с записями"}, "تصدير": {"en": "Export", "ru": "Экспорт"}, "تعريف المصحف": {"en": "About the Mushaf", "ru": "О мусхафе"}, "تقديم أو تأخير": {"en": "Wrong order", "ru": "Перестановка"}, "تقرير الحفظ والمراجعة": {"en": "Memorization report", "ru": "Отчёт о заучивании"}, "تقليب الصفحة بلمس حافتي الشاشة": {"en": "Turn pages by tapping screen edges", "ru": "Листать касанием краёв"}, "تقييم الحفظ": {"en": "Rate your memorization", "ru": "Оценка заучивания"}, "تقييم المعلم": {"en": "Teacher rating", "ru": "Оценка учителя"}, "تكبير الخط": {"en": "Larger font", "ru": "Крупный шрифт"}, "تكرار كلمة": {"en": "Repeated word", "ru": "Повтор слова"}, "تلاوة": {"en": "Recitation", "ru": "Чтение"}, "تلقائي": {"en": "Auto", "ru": "Авто"}, "تلميحات": {"en": "hints", "ru": "подсказок"}, "تنزيل الروايات الجاهزة": {"en": "Download ready riwayat", "ru": "Загрузить риваяты"}, "تنزيل الروايات وإدارتها": {"en": "Download and manage riwayat", "ru": "Загрузка и управление"}, "تنزيل": {"en": "Download", "ru": "Загрузить"}, "ثلاثة أرباع": {"en": "Three quarters", "ru": "Три четверти"}, "جاهزة دون اتصال": {"en": "Available offline", "ru": "Доступно офлайн"}, "جزء مكتمل": {"en": "juz' complete", "ru": "джузов завершено"}, "جزء": {"en": "juz'", "ru": "джуз"}, "جلسة": {"en": "sessions", "ru": "сессий"}, "جميع الروايات": {"en": "All riwayat", "ru": "Все риваяты"}, "جيد": {"en": "Good", "ru": "Хорошо"}, "حرف": {"en": "Letter", "ru": "Буква"}, "حزب": {"en": "hizb", "ru": "хизб"}, "حفظ الخطة": {"en": "Save plan", "ru": "Сохранить план"}, "حفظ الملاحظة": {"en": "Save note", "ru": "Сохранить заметку"}, "حفظ جديد ومراجعة": {"en": "New memorization & review", "ru": "Заучивание и повторение"}, "حفظ فروق القراءات": {"en": "Memorize reading differences", "ru": "Различия чтений"}, "حفظ موقف هنا": {"en": "Save a stop here", "ru": "Сохранить остановку"}, "حفظ": {"en": "Save", "ru": "Сохранить"}, "حكم الكلمة": {"en": "Word ruling", "ru": "Правило слова"}, "خريطة الأجزاء": {"en": "Juz' map", "ru": "Карта джузов"}, "خريطة السور": {"en": "Surah map", "ru": "Карта сур"}, "خطأ أو تردد يسير": {"en": "a slight slip or hesitation", "ru": "небольшая ошибка"}, "خطأ تجويدي": {"en": "Tajweed mistake", "ru": "Ошибка таджвида"}, "خطأ في الحركة": {"en": "Vowel mistake", "ru": "Ошибка огласовки"}, "خطأ في الرواية": {"en": "Riwaya mistake", "ru": "Ошибка риваята"}, "خطأ في المتشابهات": {"en": "Similar-verse mistake", "ru": "Ошибка в похожих аятах"}, "خطأ في ربط الآيات": {"en": "Linking mistake", "ru": "Ошибка связки аятов"}, "خطأ": {"en": "Mistake", "ru": "Ошибка"}, "خطة أخرى": {"en": "Another plan", "ru": "Другой план"}, "خطة جديدة": {"en": "New plan", "ru": "Новый план"}, "خطط موقوفة": {"en": "Paused plans", "ru": "Приостановленные планы"}, "خطة": {"en": "Plan", "ru": "План"}, "خمس آيات": {"en": "five ayahs", "ru": "пять аятов"}, "دقائق تسميع الصفحة الواحدة": {"en": "Minutes to recite one page", "ru": "Минут на страницу"}, "دورة المراجعة": {"en": "Review cycle", "ru": "Цикл повторения"}, "راجع": {"en": "Review", "ru": "Повторить"}, "ربط الآيات": {"en": "Linking ayahs", "ru": "Связка аятов"}, "رجوع": {"en": "Back", "ru": "Назад"}, "رواية الصفحة": {"en": "Page riwaya", "ru": "Риваят страницы"}, "روايتك": {"en": "your riwaya", "ru": "ваш риваят"}, "رواية": {"en": "Riwaya", "ru": "Риваят"}, "سهل": {"en": "Easy", "ru": "Легко"}, "سورة مكتملة": {"en": "surahs complete", "ru": "сур завершено"}, "شواهد الآية": {"en": "Ayah evidence", "ru": "Доводы аята"}, "صحيح": {"en": "Correct", "ru": "Верно"}, "صعب": {"en": "Hard", "ru": "Сложно"}, "صفحات": {"en": "pages", "ru": "страниц"}, "صفحة اليوم": {"en": "pages today", "ru": "стр. сегодня"}, "صفحة حفظ جديد": {"en": "pages newly memorized", "ru": "стр. нового"}, "صفحة قرأتها اليوم": {"en": "pages read today", "ru": "стр. прочитано"}, "صفحة مراجعة اليوم": {"en": "pages to review today", "ru": "стр. повторения"}, "صفحة": {"en": "page", "ru": "стр."}, "ضع علامة": {"en": "Bookmark", "ru": "Закладка"}, "ضعيف": {"en": "Weak", "ru": "Слабо"}, "عدد الأسئلة": {"en": "Number of questions", "ru": "Число вопросов"}, "عدد التكرارات في جلسة الحفظ": {"en": "Repetitions per session", "ru": "Повторы в сессии"}, "عرض المزيد": {"en": "Show more", "ru": "Показать ещё"}, "عرض في يمين الصفحة": {"en": "Show on the page side", "ru": "Показать сбоку"}, "فتح نافذة الكلمة": {"en": "Open word window", "ru": "Окно слова"}, "فتح": {"en": "Open", "ru": "Открыть"}, "فرش الحروف": {"en": "Farsh al-huruf", "ru": "Фарш аль-хуруф"}, "فروق القراءات": {"en": "Reading differences", "ru": "Различия чтений"}, "في التسميع": {"en": "in recitation", "ru": "при чтении"}, "قائمتي": {"en": "My list", "ru": "Мой список"}, "قاعدة لكل باب": {"en": "one rule per chapter", "ru": "правило на главу"}, "قرأته": {"en": "I read it", "ru": "Прочитано"}, "قيد المراجعة العلمية": {"en": "under scholarly review", "ru": "на научной проверке"}, "كحفص": {"en": "same as Hafs", "ru": "как у Хафса"}, "كلمة": {"en": "Word", "ru": "Слово"}, "كيف قرأ": {"en": "How did … read", "ru": "Как читал"}, "لا أبيات جديدة": {"en": "No new verses", "ru": "Нет новых бейтов"}, "لا أخطاء مستحقة": {"en": "No due mistakes", "ru": "Нет ошибок к повторению"}, "لا أسئلة في هذا النطاق": {"en": "No questions in this scope", "ru": "Нет вопросов в этом охвате"}, "لا أسئلة مناسبة في هذا النطاق": {"en": "No suitable questions in this scope", "ru": "Нет подходящих вопросов"}, "لا أسئلة": {"en": "No questions", "ru": "Нет вопросов"}, "لا تسجيل لهذا الموضع بعد": {"en": "No recording here yet", "ru": "Записи пока нет"}, "لا تسجيل": {"en": "No recording", "ru": "Нет записи"}, "لا توجد خطة نشطة لهذه الرواية": {"en": "No active plan for this riwaya", "ru": "Нет активного плана для этого риваята"}, "لا خلاف لحفص في فرش هذه الصفحة": {"en": "No farsh differences from Hafs on this page", "ru": "Нет отличий от Хафса на странице"}, "لا كلمات مخفية": {"en": "No hidden words", "ru": "Нет скрытых слов"}, "لا متشابهات في المحفوظ الحالي": {"en": "No similar verses in what you memorized", "ru": "Нет похожих аятов в выученном"}, "لا محفوظ في هذا النطاق": {"en": "Nothing memorized in this scope", "ru": "Нет выученного в этом охвате"}, "لا مراجعة مستحقة": {"en": "No review due", "ru": "Нет повторения к сроку"}, "لا مواضع مطابقة": {"en": "No matching places", "ru": "Нет совпадений"}, "لا مواضع": {"en": "No places", "ru": "Нет мест"}, "لا نتائج": {"en": "No results", "ru": "Нет результатов"}, "لا نظائر لها": {"en": "No counterparts", "ru": "Нет аналогов"}, "لا واجب اليوم": {"en": "Nothing due today", "ru": "Сегодня заданий нет"}, "لا شيء بعد": {"en": "Nothing yet", "ru": "Пока ничего"}, "لغة التطبيق": {"en": "App language", "ru": "Язык приложения"}, "للطالب": {"en": "For the student", "ru": "Для ученика"}, "لم يحفظ": {"en": "Not memorized", "ru": "Не выучено"}, "لوحة المعلم": {"en": "Teacher dashboard", "ru": "Панель учителя"}, "لون الخلفية": {"en": "Background color", "ru": "Цвет фона"}, "ما الآية التالية": {"en": "What is the next ayah", "ru": "Какой следующий аят"}, "ما الآية السابقة": {"en": "What is the previous ayah", "ru": "Какой предыдущий аят"}, "ما يخالف حفص": {"en": "differences from Hafs", "ru": "отличия от Хафса"}, "متشابهات في قائمتي": {"en": "Similar verses in my list", "ru": "Похожие в моём списке"}, "متقن": {"en": "Mastered", "ru": "Освоено"}, "متنوعة": {"en": "Mixed", "ru": "Смешанные"}, "متوسط": {"en": "Medium", "ru": "Средне"}, "محدد": {"en": "selected", "ru": "выбрано"}, "محددة": {"en": "selected", "ru": "выбрано"}, "محفوظي": {"en": "My memorized", "ru": "Моё выученное"}, "مراجعة الأخطاء": {"en": "Mistake review", "ru": "Повторение ошибок"}, "مراجعة الضعيف": {"en": "Weak review", "ru": "Повторение слабого"}, "مراجعة الفروق": {"en": "Review differences", "ru": "Повторение различий"}, "مراجعة فقط": {"en": "Review only", "ru": "Только повторение"}, "مراجعة": {"en": "Review", "ru": "Повторение"}, "مستحقة": {"en": "due", "ru": "к сроку"}, "معرفة الآية التالية": {"en": "Next ayah", "ru": "Следующий аят"}, "معرفة الآية السابقة": {"en": "Previous ayah", "ru": "Предыдущий аят"}, "معرفة الشاهد": {"en": "Identify the evidence", "ru": "Узнать довод"}, "مفتاح الألوان": {"en": "Color key", "ru": "Ключ цветов"}, "مقارنة فرش الصفحة": {"en": "Page farsh comparison", "ru": "Сравнение фарша страницы"}, "مقترح": {"en": "suggested", "ru": "предложено"}, "مقدار التسميع": {"en": "Recitation amount", "ru": "Объём чтения"}, "ملاحظات المعلم": {"en": "Teacher notes", "ru": "Заметки учителя"}, "ملاحظات": {"en": "Notes", "ru": "Заметки"}, "ملاحظة خاصة": {"en": "Private note", "ru": "Личная заметка"}, "ملاحظة": {"en": "Note", "ru": "Заметка"}, "من آخر المصحف": {"en": "From the end of the Mushaf", "ru": "С конца мусхафа"}, "من أول المصحف": {"en": "From the start of the Mushaf", "ru": "С начала мусхафа"}, "من موضع معيّن": {"en": "From a chosen place", "ru": "С выбранного места"}, "من القائمة": {"en": "from the menu", "ru": "из меню"}, "من حفظك": {"en": "From memory", "ru": "По памяти"}, "من قرأ": {"en": "Who read", "ru": "Кто читал"}, "مهام": {"en": "tasks", "ru": "заданий"}, "مواضع الأخطاء السابقة": {"en": "Previous mistake places", "ru": "Места прошлых ошибок"}, "مواضع عشوائية من المحفوظ": {"en": "Random places from memorized", "ru": "Случайные места из выученного"}, "مواضعه في القرآن": {"en": "Its places in the Quran", "ru": "Его места в Коране"}, "موضع خطأ سابق": {"en": "Previous mistake place", "ru": "Место прошлой ошибки"}, "موضع خلاف": {"en": "places of difference", "ru": "мест различий"}, "نتيجة التسميع": {"en": "Recitation result", "ru": "Результат чтения"}, "نسيان الكلمة": {"en": "Forgotten word", "ru": "Забытое слово"}, "نسيته": {"en": "Forgot it", "ru": "Забыл"}, "نصف وجه": {"en": "half page", "ru": "полстраницы"}, "نوع الأسئلة": {"en": "Question type", "ru": "Тип вопросов"}, "نوع الاختبار": {"en": "Test type", "ru": "Тип теста"}, "نوع الخط": {"en": "Font type", "ru": "Тип шрифта"}, "نوع الخطة": {"en": "Plan type", "ru": "Тип плана"}, "هذا الملف لطالب آخر": {"en": "This file is for another student", "ru": "Файл другого ученика"}, "هذا ليس تقرير طالب": {"en": "This is not a student report", "ru": "Это не отчёт ученика"}, "هذا ليس ملف نسخة احتياطية للحفظ": {"en": "This is not a memorization backup", "ru": "Это не резервная копия"}, "هل يتفق": {"en": "Do they agree:", "ru": "Совпадают ли:"}, "واجب الحفظ اليوم": {"en": "Today's memorization", "ru": "Задание на сегодня"}, "واجب اليوم": {"en": "Today's tasks", "ru": "Задания на сегодня"}, "وجه الخلاف": {"en": "Point of difference", "ru": "Место различия"}, "وجه قراءة الراوي": {"en": "Narrator's variant", "ru": "Вариант передатчика"}, "وضع التهجد": {"en": "Tahajjud mode", "ru": "Режим тахаджуда"}, "يتفقان": {"en": "They agree", "ru": "Совпадают"}, "يحتاج إلى تثبيت": {"en": "Needs consolidation", "ru": "Нужно закрепить"}, "يحتاج مراجعة": {"en": "Needs review", "ru": "Нужно повторить"}, "يختلفان": {"en": "They differ", "ru": "Различаются"}, "يوم التزام": {"en": "days of commitment", "ru": "дней занятий"}, "يوم راحة": {"en": "Rest day", "ru": "День отдыха"}, "يوم": {"en": "day", "ru": "день"}, "الوقت المتاح يوميًا (دقيقة)": {"en": "Daily time available (min)", "ru": "Время в день (мин)"}, "مواضع جديدة يوميًا": {"en": "New places per day", "ru": "Новых мест в день"}, "أبيات جديدة يوميًا": {"en": "New verses per day", "ru": "Новых бейтов в день"}, "بيتًا محفوظًا": {"en": "verses memorized", "ru": "бейтов выучено"}, "في القاعدة": {"en": "in database", "ru": "в базе"}, "موضعًا تدرّبت عليه": {"en": "places practised", "ru": "мест отработано"}, "تعلّمتها": {"en": "learned", "ru": "изучено"}, "تعلّم": {"en": "Learn", "ru": "Изучить"}, "احفظ": {"en": "Memorize", "ru": "Учить"}, "المتن": {"en": "Text (matn)", "ru": "Матн"}, "اختبرني في المتشابهات": {"en": "Test me on similar verses", "ru": "Тест по похожим"}, "مقترحة من محفوظك (المواضع التي أخطأت فيها أولًا)": {"en": "Suggested from your memorized (mistakes first)", "ru": "Из выученного (сначала ошибки)"}, "ابحث بالكلمة أو بأحد أوجهها": {"en": "Search by word or variant", "ru": "Поиск по слову или варианту"}, "ابحث عن كلمة في القرآن كله وفرشها": {"en": "Search a word and its farsh in the whole Quran", "ru": "Поиск слова и фарша во всём Коране"}, "اكتب الكلمة، مثل: هيت": {"en": "Type a word, e.g. هيت", "ru": "Введите слово, напр. هيت"}, "اكتب كلمة فيظهر فرشها عند جميع القرّاء في كل مواضعها.": {"en": "Type a word to see its variants by all readers in every place.", "ru": "Введите слово — увидите варианты всех чтецов."}, "جارٍ التحميل…": {"en": "Loading…", "ru": "Загрузка…"}, "تعذّر التحميل": {"en": "Could not load", "ru": "Не удалось загрузить"}, "الأيام": {"en": "Days", "ru": "Дни"}, "الوقت": {"en": "Time", "ru": "Время"}, "نافع": {"en": "Nafi‘", "ru": "Нафи"}, "قالون عن نافع": {"en": "Qalun from Nafi‘", "ru": "Калун от Нафи"}, "قالون": {"en": "Qalun", "ru": "Калун"}, "ورش عن نافع": {"en": "Warsh from Nafi‘", "ru": "Варш от Нафи"}, "ورش": {"en": "Warsh", "ru": "Варш"}, "ابن كثير": {"en": "Ibn Kathir", "ru": "Ибн Касир"}, "البزي عن ابن كثير": {"en": "al-Bazzi from Ibn Kathir", "ru": "аль-Баззи от Ибн Касир"}, "البزي": {"en": "al-Bazzi", "ru": "аль-Баззи"}, "قنبل عن ابن كثير": {"en": "Qunbul from Ibn Kathir", "ru": "Кунбуль от Ибн Касир"}, "قنبل": {"en": "Qunbul", "ru": "Кунбуль"}, "أبو عمرو": {"en": "Abu ‘Amr", "ru": "Абу Амр"}, "الدوري عن أبو عمرو": {"en": "al-Duri from Abu ‘Amr", "ru": "ад-Дури от Абу Амр"}, "الدوري": {"en": "al-Duri", "ru": "ад-Дури"}, "السوسي عن أبو عمرو": {"en": "al-Susi from Abu ‘Amr", "ru": "ас-Суси от Абу Амр"}, "السوسي": {"en": "al-Susi", "ru": "ас-Суси"}, "ابن عامر": {"en": "Ibn ‘Amir", "ru": "Ибн Амир"}, "هشام عن ابن عامر": {"en": "Hisham from Ibn ‘Amir", "ru": "Хишам от Ибн Амир"}, "هشام": {"en": "Hisham", "ru": "Хишам"}, "ابن ذكوان عن ابن عامر": {"en": "Ibn Dhakwan from Ibn ‘Amir", "ru": "Ибн Закван от Ибн Амир"}, "ابن ذكوان": {"en": "Ibn Dhakwan", "ru": "Ибн Закван"}, "عاصم": {"en": "‘Asim", "ru": "Асым"}, "شعبة عن عاصم": {"en": "Shu‘ba from ‘Asim", "ru": "Шуба от Асым"}, "شعبة": {"en": "Shu‘ba", "ru": "Шуба"}, "حفص عن عاصم": {"en": "Hafs from ‘Asim", "ru": "Хафс от Асым"}, "حمزة": {"en": "Hamza", "ru": "Хамза"}, "خلف عن حمزة": {"en": "Khalaf from Hamza", "ru": "Халяф от Хамза"}, "خلف": {"en": "Khalaf", "ru": "Халяф"}, "خلاد عن حمزة": {"en": "Khallad from Hamza", "ru": "Халлад от Хамза"}, "خلاد": {"en": "Khallad", "ru": "Халлад"}, "الكسائي": {"en": "al-Kisa’i", "ru": "аль-Кисаи"}, "أبو الحارث عن الكسائي": {"en": "Abu al-Harith from al-Kisa’i", "ru": "Абу аль-Харис от аль-Кисаи"}, "أبو الحارث": {"en": "Abu al-Harith", "ru": "Абу аль-Харис"}, "الدوري عن الكسائي": {"en": "al-Duri from al-Kisa’i", "ru": "ад-Дури от аль-Кисаи"}, "أبو جعفر": {"en": "Abu Ja‘far", "ru": "Абу Джафар"}, "ابن وردان عن أبو جعفر": {"en": "Ibn Wardan from Abu Ja‘far", "ru": "Ибн Вардан от Абу Джафар"}, "ابن وردان": {"en": "Ibn Wardan", "ru": "Ибн Вардан"}, "ابن جماز عن أبو جعفر": {"en": "Ibn Jammaz from Abu Ja‘far", "ru": "Ибн Джаммаз от Абу Джафар"}, "ابن جماز": {"en": "Ibn Jammaz", "ru": "Ибн Джаммаз"}, "يعقوب": {"en": "Ya‘qub", "ru": "Якуб"}, "رويس عن يعقوب": {"en": "Ruways from Ya‘qub", "ru": "Рувайс от Якуб"}, "رويس": {"en": "Ruways", "ru": "Рувайс"}, "روح عن يعقوب": {"en": "Rawh from Ya‘qub", "ru": "Раух от Якуб"}, "روح": {"en": "Rawh", "ru": "Раух"}, "خلف العاشر": {"en": "Khalaf al-‘Ashir", "ru": "Халяф аль-Ашир"}, "إسحاق عن خلف العاشر": {"en": "Ishaq from Khalaf al-‘Ashir", "ru": "Исхак от Халяф аль-Ашир"}, "إسحاق": {"en": "Ishaq", "ru": "Исхак"}, "إدريس عن خلف العاشر": {"en": "Idris from Khalaf al-‘Ashir", "ru": "Идрис от Халяф аль-Ашир"}, "إدريس": {"en": "Idris", "ru": "Идрис"}, "متتالية": {"en": "in a row", "ru": "подряд"}, "صفحة سمّعتها اليوم": {"en": "pages recited today", "ru": "стр. прочитано наизусть"}, "تُحسب كل صفحة قرأتها مرة واحدة": {"en": "Each page you read counts once", "ru": "Каждая страница считается один раз"}, "ختمة جديدة": {"en": "New khatma", "ru": "Новый хатм"}, "هدف الحفظ": {"en": "Memorization goal", "ru": "Цель заучивания"}, "هدف المراجعة": {"en": "Review goal", "ru": "Цель повторения"}, "وجهان": {"en": "two pages", "ru": "две страницы"}, "وجه": {"en": "page", "ru": "страница"}, "ربع الحزب": {"en": "quarter hizb", "ru": "четверть хизба"}, "نصف الحزب": {"en": "half hizb", "ru": "полхизба"}, "ربع جزء": {"en": "quarter juz'", "ru": "четверть джуза"}, "نصف جزء": {"en": "half juz'", "ru": "полджуза"}, "جزءان": {"en": "two juz'", "ru": "два джуза"}, "يومًا": {"en": "days", "ru": "дней"}, "لا موقف": {"en": "No stop", "ru": "Без остановки"}, "بلا علامة": {"en": "No mark", "ru": "Без отметки"}, "تدبر": {"en": "Reflection", "ru": "Размышление"}, "يبحث في نص": {"en": "Searches the text of", "ru": "Поиск в тексте"}, "مسودة للمراجعة، لم تعتمدها اللجنة العلمية بعد.": {"en": "Draft for review, not yet approved by the scholarly committee.", "ru": "Черновик, ещё не утверждён научным комитетом."}, "مسودة لم تعتمدها اللجنة العلمية بعد": {"en": "draft not yet approved by the scholarly committee", "ru": "черновик, не утверждён комитетом"}, "مشروع تنزيل": {"en": "Tanzil project", "ru": "проект Tanzil"}, "النص": {"en": "Text", "ru": "Текст"}, "برواية": {"en": "in the riwaya of", "ru": "в риваяте"}, "الاختبار": {"en": "the test", "ru": "тест"}, "مكية": {"en": "Makki", "ru": "мекканская"}, "مدنية": {"en": "Madani", "ru": "мединская"}, "اضغط رقم أي آية لحفظ موقف عندها. غيّر اللون من الدائرة. ولحذف موقف اسحبه إلى اليسار.": {"en": "Tap any ayah number to save a stop there. Change the color from the circle. Swipe a stop left to delete it.", "ru": "Нажмите номер аята, чтобы сохранить остановку. Цвет — в кружке. Чтобы удалить, смахните влево."}, "إثن": {"en": "Mon", "ru": "Пн"}, "ثلا": {"en": "Tue", "ru": "Вт"}, "أرب": {"en": "Wed", "ru": "Ср"}, "خمي": {"en": "Thu", "ru": "Чт"}, "جمع": {"en": "Fri", "ru": "Пт"}, "سبت": {"en": "Sat", "ru": "Сб"}, "أحد": {"en": "Sun", "ru": "Вс"}, "ربع": {"en": "quarter", "ru": "четверть"}, "القراءة": {"en": "Reading", "ru": "Чтение"}, "الورد اليومي": {"en": "Daily portion", "ru": "Дневная порция"}, "البحث والفهرس": {"en": "Search & index", "ru": "Поиск и оглавление"}, "إرشادات الاستخدام": {"en": "User guide", "ru": "Руководство"}, "فهرس الإرشادات": {"en": "Guide contents", "ru": "Содержание"}, "السابق": {"en": "Previous", "ru": "Назад"}, "إنهاء": {"en": "Finish", "ru": "Готово"}, "عاجي غامق": {"en": "Dark ivory", "ru": "Тёмная слоновая кость"}, "الكل مع حفص": {"en": "All vs Hafs", "ru": "Все против Хафса"}, "حركة تقليب الصفحة": {"en": "Page-turn animation", "ru": "Анимация листания"}, "انزلاق": {"en": "Slide", "ru": "Сдвиг"}, "طيّ كالكتاب": {"en": "Book fold", "ru": "Как в книге"}, "بلا حركة": {"en": "None", "ru": "Без анимации"}};
const UIK = Object.keys(UIT).sort((a, b) => b.length - a.length);
const UISEL = '#modes > button, #bot > button, #bot .kcrow span, #sheet .sh h2, #sheet .acch span, #sheet .mcard b, #sheet .mcard small, #sheet .mh2t b, #sheet .mh2b button, #sheet .mgrid b, #sheet h3, #sheet .tabs button, #sheet [data-act="about"]';
// ترجمة عبارة: كل عبارة معروفة كاملة (لا جزء كلمة)، الأطول أولًا
function uiStr(v, l) {
  if (!l || l === 'ar' || !/[\u0621-\u064A]/.test(v)) return v;
  for (const k of UIK) { let i = v.indexOf(k); while (i >= 0) { const a = v[i - 1], b = v[i + k.length];
      if ((i === 0 || !/[\u0621-\u064A\u064B-\u0670]/.test(a)) && (b === undefined || !/[\u0621-\u064A\u064B-\u0670]/.test(b))) { v = v.slice(0, i) + UIT[k][l] + v.slice(i + k.length); i = v.indexOf(k, i + UIT[k][l].length); }
      else i = v.indexOf(k, i + 1); } }
  return v;
}
// النوافذ الداخلية كلها بلغة التطبيق، عدا نص القرآن والأبيات والكلمات القرآنية وما كتبه المستخدم
const UISKIP = '.qtt,.qtr,.mtt,.mzt,.lines,.tx,.sht,.shw-w,.shr>b,.printEntry>b,.fxr em,.tfx,.tqc,.hzgap,textarea,input,[data-notr]';
function uiTr(root) {
  const l = typeof SET !== 'undefined' ? SET.tlang : 'ar';
  const fix = (n) => { if (n.__ar === undefined) { if (!n.nodeValue.trim()) return; n.__ar = n.nodeValue; } if (/^\s*سُورَةُ/.test(n.__ar) || (n.__ar.match(/[\u064B-\u0652]/g) || []).length > n.__ar.length * 0.2) return; /* أسماء السور والنص المشكول لا تُترجم */ const v = uiStr(n.__ar, l); if (n.nodeValue !== v) n.nodeValue = v; };
  (root || document).querySelectorAll(UISEL).forEach((el) => { for (const n of el.childNodes) if (n.nodeType === 3) fix(n); });
  const sh = root && root.id === 'sheet' ? root : !root ? $('sheet') : null; if (!sh) return;
  const w = document.createTreeWalker(sh, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest(UISKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  for (let n = w.nextNode(); n; n = w.nextNode()) fix(n);
  sh.querySelectorAll('[placeholder]').forEach((e) => { if (e.__arp === undefined) e.__arp = e.placeholder; e.placeholder = uiStr(e.__arp, l); });
  sh.querySelectorAll('[title]').forEach((e) => { if (e.closest(UISKIP)) return; if (e.__art === undefined) e.__art = e.title; e.title = uiStr(e.__art, l); });
}
// ===== شاشة البداية: لغة التطبيق (هي لغة التفسير والعناوين) واختيار المصحف، أول فتح فقط =====
// Q10-GATEWAY-CAROUSEL v1 — replaces only the old start-screen handlers.
const STT = { lang:['لغة التطبيق','App language','Язык приложения'],pick:['اختر المصحف','Choose the Mushaf','Выберите мусхаф'],hafs:['مصحف رواية حفص','Mushaf of Hafs','Мусхаф Хафса'],solo:['اختر الراوي','Choose the narrator','Выберите передатчика'],ashr:['الجمع بين الروايات','Combined riwayat','Сравнение риваятов'],ten:['مصحف القراءات العشر','Mushaf of the Ten Qira’at','Мусхаф десяти чтений'],soon:['قريبًا','Coming soon','Скоро'],rev:['قيد التحقق','Under review','На проверке'],own:['يحتاج نصًا مستقلًا','Needs its own text','Нужен отдельный текст'],go:['دخول المصحف','Enter the Mushaf','Открыть мусхаф'],swipe:['اسحب لأعلى ولأسفل','Swipe up or down','Листайте вверх и вниз'],loading:['جارٍ تحميل الروايات','Loading riwayat','Загрузка риваятов'],blocked:['هذه الرواية غير متاحة الآن','This riwayah is not available','Этот риваят недоступен'] };
let STQ = 'hafs', STRW = null, stFocus = null;
function stLi(){const l=$('stLang').value;return l==='en'?1:l==='ru'?2:0;}
function stText(){const i=stLi();document.querySelectorAll('#start [data-st]').forEach(e=>{if(STT[e.dataset.st])e.textContent=STT[e.dataset.st][i];});$('start').querySelector('.stIn').dir=i?'ltr':'rtl';stRwList();}
function stFlag(q){const key={hafs:'gw_hafs',solo:'gw_solo',ashr:'gw_jam',ten:'gw_ten'}[q];return !!key&&!document.documentElement.classList.contains('q10-off-'+key);}
function stRwList(){
 const w=$('stRw'),i=stLi(); if(!w)return;
 const rs=[...RWS.values()].filter(r=>r.q), previous=stFocus||STRW||rs[0]?.id;
 w.innerHTML='<div class="stRwTitle">'+STT.solo[i]+'</div><div class="stRailWrap"><div class="stRail" role="group" aria-label="'+STT.solo[i]+'">'+rs.map(r=>{const ok=soloOk(r),tag=SOLO_NOTEXT(r)?STT.own[i]:!ok||window.Q10_PREVIEW&&r.solo!==true&&!rwOn(r.id)?STT.rev[i]:'';return '<button type="button" class="stR" data-rw="'+esc(r.id)+'" aria-disabled="'+(!ok)+'" aria-pressed="'+(STQ==='solo'&&STRW===r.id)+'" aria-checked="'+(STQ==='solo'&&STRW===r.id)+'"'+ '><span class="stImam">'+esc(r.q)+'</span><b>'+esc(r.n)+'</b>'+(tag?'<small>'+tag+'</small>':'')+'</button>';}).join('')+'</div></div><div class="stNav"><button type="button" data-step="-1" aria-label="Previous">›</button><span class="stHint">'+(rs.length?STT.swipe[i]:STT.loading[i])+'</span><button type="button" data-step="1" aria-label="Next">‹</button></div>';
 const rail=w.querySelector('.stRail'); if(!rs.length)return;
 const cards=[...rail.querySelectorAll('.stR')];
 const center=(b,smooth=false)=>{if(!b)return;const rr=rail.getBoundingClientRect(),br=b.getBoundingClientRect();rail.scrollBy({top:br.top+br.height/2-rr.top-rr.height/2,behavior:'instant'});};
 const nearest=()=>{const rect=rail.getBoundingClientRect(),x=rect.top+rect.height/2;return cards.reduce((a,b)=>Math.abs(b.getBoundingClientRect().top+b.offsetHeight/2-x)<Math.abs(a.getBoundingClientRect().top+a.offsetHeight/2-x)?b:a,cards[0]);};
 requestAnimationFrame(()=>center(cards.find(b=>b.dataset.rw===previous)||cards[0]));
 let timer;rail.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(()=>{stFocus=nearest().dataset.rw;},100);},{passive:true});
 w.onclick=e=>{const step=e.target.closest('[data-step]');if(step){const n=cards.indexOf(nearest());const b=cards[Math.max(0,Math.min(cards.length-1,n+Number(step.dataset.step)))];center(b,true);return;}const b=e.target.closest('.stR');if(!b)return;stFocus=b.dataset.rw;center(b,true);if(!stFlag('solo')||!soloOk(soloE(stFocus)))return toast(b.querySelector('small')?.textContent||STT.blocked[i]);STRW=stFocus;stPick('solo');stEnter();};
}
function stPick(q){if(!stFlag(q))return;STQ=q;document.querySelectorAll('#start .stO').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.q===q)));$('stRw').querySelectorAll('.stR').forEach(b=>{const v=String(q==='solo'&&b.dataset.rw===STRW);b.setAttribute('aria-checked',v);b.setAttribute('aria-pressed',v);});}
function stShow(){const el=$('start');$('stLang').value=SET.tlang||'ar';el.hidden=false;el.classList.remove('out');STRW=SOLO||null;stFocus=STRW||stFocus;stText();const q=SOLO&&soloOk(soloE(SOLO))?'solo':QIR?'ashr':'hafs';if(stFlag(q))stPick(q);else{const next=['hafs','ashr','ten'].find(stFlag);if(next)stPick(next);else STQ=null;}}
$('stLang').onchange=stText;
document.querySelectorAll('#start .stO').forEach(b=>{b.onclick=()=>{if(stEntering||!stFlag(b.dataset.q))return;stPick(b.dataset.q);return stEnter();};});
let stEntering=false;
const stEnter=async()=>{
 if(stEntering)return;
 const i=stLi();if(!stFlag(STQ))return toast(STT.blocked[i]);if(!RWV||!B)return toast(STT.loading[i]);
 if(STQ==='solo'&&!soloOk(soloE(STRW)))return toast(STT.blocked[i]);
 SET.tlang=$('stLang').value;LS.set('tlang',SET.tlang);tfUI();tfLoad(SET.tlang).catch(()=>{});
 const button=$('stGo');stEntering=true;button.disabled=true;
 try{if(STQ==='solo')await openSolo(STRW);else if(STQ==='ashr'||STQ==='ten'){if(!QIR||SOLO)await setQir(true);if(RWS.get('ashr')&&RWV.id!=='ashr')await openRw('ashr');}else if(QIR||SOLO||RWV.id!=='hafs')await setQir(false);
 LS.set('started',true);if(/start/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);const el=$('start');el.classList.add('out');el.hidden=true;
 }catch(e){toast(STT.blocked[i]);}finally{stEntering=false;button.disabled=false;}
};
// Q10-PIN: لمسة تدخل المصحف؛ ضغط مطوّل ٣ ثوانٍ يثبّته فلا يظهر في الشاشة الرئيسية غيره؛ والزر الأصفر يصير «العودة إلى المصاحف»
STT.back=['العودة إلى المصاحف','Back to all Mushafs','Ко всем мусхафам'];STT.go=['','',''];// الزر الأصفر بلا كتابة ولا عمل إلا عند التثبيت
let PIN=LS.get('pin',null),stLP=false;
function stPinView(){const s=$('start'),p=PIN||'';s.classList.toggle('pinO',!!p&&!p.startsWith('solo:'));s.classList.toggle('pinR',p.startsWith('solo:'));s.querySelectorAll('.stO').forEach(b=>b.classList.toggle('pin',p===b.dataset.q));s.querySelectorAll('.stR').forEach(b=>b.classList.toggle('pin',p==='solo:'+b.dataset.rw));const g=$('stGo').querySelector('[data-st]');if(g)g.textContent=p?STT.back[stLi()]:'وقف لله تعالى';}
{const _rl=stRwList;stRwList=function(){_rl();stPinView();};}
$('stGo').onclick=()=>{if(PIN){PIN=null;LS.set('pin',null);stPinView();}};
(function(){const s=$('start');let t=null,x0=0,y0=0;const end=()=>{clearTimeout(t);t=null;};
 s.addEventListener('pointerdown',e=>{const b=e.target.closest('.stO,.stR');if(!b||b.getAttribute('aria-disabled')==='true')return;x0=e.clientX;y0=e.clientY;end();t=setTimeout(()=>{t=null;const k=b.classList.contains('stR')?'solo:'+b.dataset.rw:b.dataset.q;if(!stFlag(k.startsWith('solo:')?'solo':k))return;stLP=true;PIN=k;LS.set('pin',k);stPinView();toast('ثُبِّت هذا المصحف، فيظهر وحده في كل مرة. وللعودة اضغط «العودة إلى المصاحف».',4000);try{navigator.vibrate&&navigator.vibrate(40);}catch(x){}},3000);});
 s.addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-x0,e.clientY-y0)>12)end();});
 ['pointerup','pointercancel'].forEach(n=>s.addEventListener(n,end));
 s.addEventListener('click',e=>{if(stLP){stLP=false;e.stopPropagation();e.preventDefault();}},true);
 s.addEventListener('contextmenu',e=>{if(e.target.closest('.stO,.stR'))e.preventDefault();});})();
// Refresh after the existing asynchronous registry finishes; no new network calls.
setTimeout(()=>{try{if(/start/.test(location.hash)||!/(rw|page)=/.test(location.hash))stShow();/* الشاشة الرئيسية عند كل دخول للرابط، إلا الروابط المباشرة لصفحة أو رواية */}catch(e){}},0);

// ===== الرسائل =====
let toastT;
// ما يُضاف إلى النافذة بعد فتحها (نتائج البحث، المحتوى المحمّل لاحقًا) يُترجم أيضًا
try { let q = 0; new MutationObserver(() => { if (q || SET.tlang === 'ar') return; q = requestAnimationFrame(() => { q = 0; try { uiTr($('sheet')); } catch (e) {} }); }).observe($('sheet'), { childList: true, subtree: true }); } catch (e) {}
function toast(t, ms = 1600) { const e = $('toast'); try { t = uiStr(String(t), SET.tlang); } catch (er) {} e.textContent = t; e.classList.add('show'); clearTimeout(toastT); if (ms) toastT = setTimeout(hideToast, ms); }
function hideToast() { $('toast').classList.remove('show'); }

// ===== النوافذ السفلية =====
/* Q10_DRAWER_PATCH */
function openSheet(html) { closePop(); const drawer = html.startsWith('<div class="mn">'); $('sheet').classList.toggle('q10-drawer', drawer); $('scrim').classList.toggle('q10-drawer-scrim', drawer); $('bMenu').setAttribute('aria-expanded', String(drawer)); $('sheet').innerHTML = '<div class="grab"></div>' + html; try { uiTr($('sheet')); } catch (e) {} $('sheet').classList.add('show'); $('scrim').classList.add('show'); $('sheet').scrollTop = 0; document.body.classList.add('lock'); fitVerses(); }
// البيت في سطر واحد: يُصغَّر الخط حتى يتسع له عرض النافذة
function fitVerses() { requestAnimationFrame(() => document.querySelectorAll('#sheet .sht').forEach((e) => { let f = 18; e.style.fontSize = f + 'px'; while (e.scrollWidth > e.clientWidth && f > 10) { f -= 0.5; e.style.fontSize = f + 'px'; } })); }
function closeSheet() { sheetBack = null; $('bMenu').setAttribute('aria-expanded','false'); $('scrim').classList.remove('q10-drawer-scrim'); $('sheet').classList.remove('show'); $('scrim').classList.remove('show'); document.body.classList.remove('lock'); }
$('scrim').onclick = () => { closeSheet(); closePop(); };
let sheetBack = null;
const head = (t) => '<div class="sh">' + (sheetBack ? '<button class="x bk" data-back aria-label="رجوع"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>رجوع</button>' : '') + '<h2>' + t + '</h2><button class="x" data-close aria-label="إغلاق"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';

// أيقونات الواجهة
const ic = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
const IC = {
  mhs: '<path d="M4 4.5h11a3 3 0 0 1 3 3V20H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h11"/><path d="M8.5 8h6M8.5 10.8h4"/>',
  book: '<path d="M3 5.5c3-1.6 6-1.6 9 0v13.5c-3-1.6-6-1.6-9 0z"/><path d="M21 5.5c-3-1.6-6-1.6-9 0v13.5c3-1.6 6-1.6 9 0z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.3" class="f"/><circle cx="4.5" cy="12" r="1.3" class="f"/><circle cx="4.5" cy="18" r="1.3" class="f"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  quiz: '<path d="M9 4.5h6M9.5 3h5a1 1 0 0 1 1 1v1.5h-7V4a1 1 0 0 1 1-1z"/><rect x="5" y="4.5" width="14" height="17" rx="2.5"/><path d="M8.5 11l1.6 1.6 3-3M8.5 16.5l1.6 1.6 3-3M15 11.5h1M15 17h1"/>',
  spk: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>',
  chL: '<path d="M15 6l-6 6 6 6"/>', chD: '<path d="M6 9l6 6 6-6"/>',
  dl: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', star: '<path d="M12 2.5l2.6 3.2 4.1-.4-.4 4.1 3.2 2.6-3.2 2.6.4 4.1-4.1-.4L12 21.5l-2.6-3.2-4.1.4.4-4.1L2.5 12l3.2-2.6-.4-4.1 4.1.4z"/><circle cx="12" cy="12" r="3"/>',
};
async function sheetRiwayat() {
  let h = '<div class="rws">' + head('اختر المصحف');
  for (const r of REG.extra || []) { const m = r.title.match(/^(.*?)\s*\((.*)\)$/); h += '<button class="rwbn' + (r.id === RWV.id ? ' sel' : '') + '" data-rw="' + r.id + '"><b>' + esc(m ? m[1] : r.title) + '</b>' + (m ? '<span><i></i>' + esc(m[2]) + '<i></i></span>' : '') + '</button>'; }
  for (const q of REG.qurra) {
    h += '<div class="qrow"><b>' + esc(q.q) + '</b>';
    for (const r of q.r) {
      if (r.status !== 'ready') { h += '<button class="rbtn off" disabled><span class="rn"><b>' + esc(r.n) + '</b><small>قريبًا</small></span></button>'; continue; }
      const saved = r.mushaf === 'base' || mushafCache[r.mushaf] || (await isSaved('data/m/' + r.mushaf + '.json')), sel = r.id === RWV.id;
      h += '<button class="rbtn' + (sel ? ' sel' : '') + (saved ? ' sv' : '') + '" data-rw="' + r.id + '" aria-label="' + esc(r.n + (saved ? '، جاهزة دون اتصال' : '، تُنزَّل عند الفتح')) + '"><span class="rn"><b>' + esc(r.n) + '</b>' + (sel ? '<small>' + (saved ? 'جاهزة دون اتصال' : 'تُنزَّل عند الفتح') + '</small>' : '') + '</span>' + ic(saved ? IC.ok : IC.dl) + '</button>';
    }
    h += '</div>';
  }
  h += '<button class="dlall" data-dlall>' + ic(IC.dl) + '<span>تنزيل الروايات الجاهزة</span></button></div>';
  openSheet(h);
}
async function downloadAll() {
  const names = [...new Set([...RWS.values()].filter((r) => r.status === 'ready' && r.mushaf !== 'base').map((r) => r.mushaf))];
  let i = 0; for (const n of names) { toast('تنزيل ' + ar(++i) + ' من ' + ar(names.length) + '…', 0); try { mushafCache[n] = mushafCache[n] || (await getJSON('data/m/' + n + '.json')); } catch (e) {} }
  toast('اكتمل التنزيل ✓'); sheetRiwayat();
}
async function openRw(id) {
  const r = RWS.get(id); if (!r || r.status !== 'ready') return;
  try { const m = await loadMushaf(r.mushaf); RWV = r; useMarginView = true; if (r.mushaf !== 'base') { M = m; indexM(); skL = new Set(M.skB || []); } LS.set('rw', id); closeSheet(); st.revealed.clear(); render(); }
  catch (e) { hideToast(); toast('تعذّر تنزيل المصحف، تحقق من الاتصال'); }
}

const SET = { mhs: LS.get('mhs', true), col: LS.get('col', true), big: LS.get('big', false), bg: LS.get('bg', 'green'), wake: LS.get('wake', true), layout: LS.get('layout', 'v2'), auto: false, autoSec: LS.get('autoSec', 60), edge: LS.get('edge', false), vflip: false, anim: LS.get('anim', 'slide'), cont: false, theme: LS.get('theme', 'manual'), tap: LS.get('tap', 'one') === 'long' ? 'one' : LS.get('tap', 'one'), qAlert: LS.get('qAlert', false), shw: SHWON, tips: LS.get('tips', true), openTan: LS.get('openTan3', true), vcmd: LS.get('vcmd', true), tlang: LS.get('tlang', 'ar'), font: LS.get('font', 'HafsV22') === 'sys' ? 'HafsV22' : LS.get('font', 'HafsV22') === 'AQ' ? 'AM' : LS.get('font', 'AM') };
// Migrate legacy edition preferences without modifying Quran data.
if (SET.layout === 'v1') { SET.layout = 'v2'; LS.set('layout', 'v2'); }
if (SET.font === 'QCF1') { SET.font = 'QCF2'; LS.set('font', 'QCF2'); }
// حُذف خط أميري من الخيارات (v272): من اختاره ينتقل إلى الخط العثماني
if (SET.font === 'AM') { SET.font = 'HafsV22'; LS.set('font', 'HafsV22'); }
const BGS = [['green', '#eef4f7', 'أزرق فاتح'], ['white', '#ffffff', 'أبيض'], ['sand', '#fbf6ea', 'عاجي'], ['ivory', '#f3e8cf', 'عاجي غامق'], ['night', '#000000', 'داكن']];
function cycleBg() { const i = BGS.findIndex((b) => b[0] === SET.bg); SET.bg = BGS[(i + 1) % BGS.length][0]; LS.set('bg', SET.bg); applySet(); toast('الخلفية: ' + BGS.find((b) => b[0] === SET.bg)[2]); }
function applySet() { document.body.style.setProperty('--qf', SET.font === 'sys' ? "'Noto Naskh Arabic','Geeza Pro','Traditional Arabic',serif" : SET.font === 'HafsV22' || /^QCF/.test(SET.font) ? 'HafsV22,AM,serif' : SET.font); if (/^QCF/.test(SET.font)) qcfLoad(); document.body.classList.toggle('nocol', !SET.col); document.body.classList.toggle('big', SET.big); document.body.classList.toggle('novc', !SET.vcmd); if (typeof tfUI === 'function') try { tfUI(); } catch (e) {} document.body.classList.remove('bg-white', 'bg-sand', 'bg-ivory', 'bg-night'); if (SET.bg !== 'green') document.body.classList.add('bg-' + SET.bg); kcUI(); }
let MENU_OPEN = null; // القسم المفتوح في القائمة
function reMenu() { const y = $('sheet').scrollTop; sheetMenu(); $('sheet').scrollTop = y; }
function sheetMenu() { sheetBack = null;
  const t = ACT[day()] || { r: [], m: [] }, pct = Math.round(KH.length / 6.04);
  const chk = (k, label) => '<label class="opt">' + label + '<input type="checkbox" data-set="' + k + '"' + (SET[k] ? ' checked' : '') + '></label>';
  const sec = (id, title, body) => { const o = MENU_OPEN === id; return '<div class="acc' + (o ? ' on' : '') + '"><button class="acch" data-acc="' + id + '" aria-expanded="' + o + '"><span>' + title + '</span>' + ic(o ? IC.chD : IC.chL) + '</button>' + (o ? '<div class="accb">' + body + '</div>' : '') + '</div>'; };
  let h = '<div class="mn">' + head('القائمة');
  h += QIR ? sec('readers', 'القراءات العشر', '<button class="mcard" data-act="rw"><span class="mi">' + ic(IC.book) + '</span><span class="mtx"><b>القراءات العشر</b><small>اختيار الرواية وتنزيلها</small></span>' + ic(IC.chL) + '</button>')

    : '';
  h += sec('daily', 'الورد اليومي', '<div class="mh2"><div class="mh2t"><b>الورد اليوم</b><span>' + ar(t.r.length) + ' صفحة اليوم</span></div><div class="mbar"><i style="width:' + Math.min(100, pct) + '%"></i></div><div class="mpct">الختمة ' + ar(pct) + '٪</div>'
    + '<div class="mh2b"><button data-act="prog">التقدم</button><button data-act="marks">العلامات<b>' + ar(Object.keys(MK.marks).length) + '</b></button><button data-act="marks">الملاحظات<b>' + ar(Object.keys(MK.notes).length) + '</b></button></div></div>');
  const menuGrid = rows => '<div class="mgrid">' + rows.map(([k,i,n]) => '<button data-act="' + k + '"><span class="mi">' + ic(i) + '</span><b>' + n + '</b></button>').join('') + '</div>';
  h += sec('find','البحث والفهرس',menuGrid([['search',IC.search,'البحث'],['farsh',IC.star,'الفرش'],['idx',IC.list,'الفهرس']]));
  h += '<button class="acch solo" data-encyclopedia style="width:100%;display:flex;align-items:center;gap:10px"><span>الموسوعة القرآنية</span>' + ic(IC.chL) + '</button>';
  h += sec('learn','الحفظ والمراجعة',menuGrid([['prog',IC.cal,'الحفظ والنشاط'],['mem',IC.spk,'التسميع'],['test',IC.quiz,'اختبار الحفظ']]));
  let qs = chk('shw', 'إضافة الشواهد من الشاطبية والدرّة') + (featureOn('shawahid_mohaisen') ? chk('mhs', 'إضافة شواهد الإرشادات الجلية (محيسن)') : '') + chk('col', 'ألوان الأحكام') + chk('openTan', 'التنوين المتتابع كما في المطبوع (يحتاج خطًا يدعمه)')
    + '<div class="opt"><span>فتح نافذة الكلمة</span><select data-k="tap">' + [['one', 'نقرة واحدة'], ['off', 'إيقاف']].map(([k, n]) => '<option value="' + k + '"' + (SET.tap === k ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>';
  if (RWV.mushaf !== 'base' && M.legend) {
    const C = { m: '#c000c0', b: '#1747c9', r: '#e00000', c: '#00a3cc', g: '#1a9e1a', l: '#3366ff', o: '#e06400', y: '#7a9e00', n: '#c000c0' };
    qs += '<div class="opt" style="display:block"><span>مفتاح الألوان · ' + esc(RWV.n) + '</span><div class="legend">' + Object.entries(M.legend).map(([k, t]) => '<span><i style="background:' + (C[k] || '#888') + '"></i>' + esc(t.split(':')[0]) + '</span>').join('') + '</div></div>';
  }
  qs += '<button class="opt" data-act="mushafs"><span>المصاحف ومصادرها</span>' + ic(IC.chL) + '</button>';
  h += '<button class="acch solo" data-usul style="width:100%;display:flex;align-items:center;gap:10px"><span>أصول الرواية</span>' + ic(IC.chL) + '</button>';
  h += sec('qr', 'القراءات والشواهد', qs);
  h += sec('look', 'الخط والمظهر',
    '<div class="opt"><span>ترتيب الأسطر</span><select data-layout>' + [['v2', 'طبعة المجمع ١٤٢١'], ['flow', 'نص يلتف مع الشاشة']].filter(([k]) => k === 'flow' || (B.lines && B.lines[k])).map(([k, n]) => '<option value="' + k + '"' + (SET.layout === k ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
    '<div class="opt"><span>نوع الخط</span><select data-font>' + [['HafsV22', 'الخط العثماني (جميع الروايات)'], ['QCF2', 'خط صفحات مصحف المدينة ١٤٢١ (حفص)']].map(([k, n]) => '<option value="' + k + '"' + (SET.font === k ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
    chk('big', 'تكبير الخط (يلتف النص مع الشاشة)') + chk('vcmd', 'إظهار زر الأوامر الصوتية (المايك)') +
    '<div class="opt"><span>المظهر</span><select data-k="theme">' + [['manual', 'حسب الخلفية'], ['auto', 'تلقائي (حسب الجوال)']].map(([k, n]) => '<option value="' + k + '"' + (SET.theme === k ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
    '<div class="opt bgo"><span>لون الخلفية</span><div class="swl">' + BGS.map(([k, c, n]) => '<button data-bg="' + k + '" class="' + (SET.bg === k ? 'on' : '') + '" aria-label="' + n + '"><i style="background:' + c + '">' + (SET.bg === k ? ic(IC.ok) : '') + '</i><span>' + n + '</span></button>').join('') + '</div></div>');
  h += sec('flip', 'تقليب الصفحات والشاشة', '<div class="opt"><span>حركة تقليب الصفحة</span><select id="animSel">' + [['slide', 'انزلاق'], ['fold', 'طيّ كالكتاب'], ['none', 'بلا حركة']].map(([v, n]) => '<option value="' + v + '"' + (SET.anim === v ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' + chk('edge', 'تقليب الصفحة بلمس حافتي الشاشة') + 
    '<div class="opt"><label style="display:flex;gap:8px;align-items:center">تقليب تلقائي<input type="checkbox" data-set="auto"' + (SET.auto ? ' checked' : '') + '></label><span>كل <select data-k="autoSec">' + [20, 30, 45, 60, 90, 120].map((n) => '<option value="' + n + '"' + (SET.autoSec == n ? ' selected' : '') + '>' + ar(n) + '</option>').join('') + '</select> ثانية</span></div>' +
    chk('wake', 'إبقاء الشاشة مضيئة') + '<button class="opt" data-act="tj"><span>وضع التهجد (تمرير متصل)</span>' + ic(IC.chL) + '</button>');
  h += sec('tf', 'لغة التفسير', '<div class="opt"><span>اللغة</span><select data-k="tlang">' + TF.map(([k, n]) => '<option value="' + k + '"' + (SET.tlang === k ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div><p class="note" style="padding:0 14px">اضغط على الآية ضغطًا مطولًا (ثانية واحدة) لعرض تفسيرها باللغة المختارة. المصدر: مجمع الملك فهد لطباعة المصحف الشريف.</p>');
  h += sec('alert', 'التنبيهات', chk('qAlert', 'تنبيه عند بداية الحزب وأرباعه') + chk('tips', 'نصيحة يومية'));
  const tt = RWV.title.match(/^(.*?)\s*\((.*)\)$/), sub = tt ? tt[2] : RWV.mushaf === 'base' && !RWV.plain ? 'حفص وعليه الخلاف' : RWV.q ? 'قراءة ' + RWV.q : '';
  h += '<button class="acch solo" data-act="guide"><span>إرشادات الاستخدام</span>' + ic(IC.chL) + '</button>';
  h += sec('about', 'عن المصحف', '<div class="abt"><div class="abt1">' + esc(tt ? tt[1] : RWV.title) + '</div>' + (sub ? '<div class="abt2">' + esc(sub) + '</div>' : '') + '<p>النص كما رُسم في مصدره، والألوان كما في مفتاحه.</p><p class="mt">' + esc(RWV.plain ? 'النص: مشروع تنزيل' : RWV.mushaf === 'base' ? 'النص: مشروع تنزيل · الفرش: مصحف الراجح' : M.foot || '') + ' · مسودة لم تعتمدها اللجنة العلمية بعد.</p><button class="btn o" data-act="about">المصدر والمنهج</button></div>');
  h += '<button class="acch solo" data-fb="menu"><span>أرسل ملاحظة</span>' + ic(IC.chL) + '</button>';
  h += '<button class="acch solo" data-act="start"><span>شاشة البداية</span>' + ic(IC.chL) + '</button>';
  h += '<button class="acch solo" data-act="news"><span>ما الجديد</span>' + ic(IC.chL) + '</button>';
  if (!window.Q10_STORE) h += '<button class="acch solo" data-admin-entry><span>دخول الأدمن</span>' + ic(IC.chL) + '</button>';   // نسخة المتجر: لا دخول للإدارة
  openSheet(h + '</div>');
}
$('sheet').addEventListener('click', (e) => {
  const t = e.target;
  if (t.closest('[data-close]')) return closeSheet();
  if (t.closest('[data-back]')) { const f = sheetBack; sheetBack = null; return f(); }
  const rw = t.closest('[data-rw]'); if (rw) return openRw(rw.dataset.rw);
  if (t.closest('[data-dlall]')) return downloadAll();
  if (t.closest('[data-mk]')) { const k = mkKey(); if (MK.marks[k]) delete MK.marks[k]; else MK.marks[k] = Date.now(); LS.set('marks', MK.marks); markUI(); return sheetMarks(); }
  if (t.closest('[data-ntsave]')) { const v = $('ntx').value.trim(), k = mkKey(); if (v) MK.notes[k] = v; else delete MK.notes[k]; LS.set('notes', MK.notes); toast('حُفظت الملاحظة'); return sheetMarks(); }
  const mg = t.closest('[data-mkgo]'); if (mg) { const [rw, p] = mg.dataset.mkgo.split(':'); closeSheet(); st.page = +p; if (rw !== RWV.id) return openRw(rw); return go(+p); }
  if (t.closest('[data-khreset]')) { KH = []; LS.set('khatma', KH); return sheetProgress(); }
  const tb = t.closest('[data-tab]'); if (tb) return sheetIndex(tb.dataset.tab);
  const rg = t.closest('[data-rwgo]'); if (rg && rg.dataset.rwgo !== RWV.id) { st.page = +rg.dataset.go; closeSheet(); return openRw(rg.dataset.rwgo); }
  const g = t.closest('[data-go]'); if (g) { closeSheet(); if (st.mode === 'tj') { st.page = +g.dataset.go; render(); scrollTo(0, 0); } else go(+g.dataset.go); return; }
  const bg = t.closest('[data-bg]'); if (bg) { SET.bg = bg.dataset.bg; LS.set('bg', SET.bg); applySet(); return reMenu(); }
  const ac = t.closest('[data-acc]'); if (ac) { MENU_OPEN = MENU_OPEN === ac.dataset.acc ? null : ac.dataset.acc; return reMenu(); }
  const a = t.closest('[data-act]'); if (a) { const k = a.dataset.act; if (k === 'start') { closeSheet(); return stShow(); } if (k === 'guide') { closeSheet(); return guideOpen(); } if ($('sheet').querySelector('.mn') && k !== 'rw') sheetBack = sheetMenu; if (k === 'qir' || k === 'hafs') { closeSheet(); return setQir(k === 'qir'); } if (k === 'rw') return sheetRiwayat(); if (k === 'idx') return sheetIndex(); if (k === 'search') return sheetSearch(); if (k === 'farsh') return sheetIndex('farsh'); if (k === 'marks') return sheetMarks(); if (k === 'prog') return sheetHifz(); if (k === 'prog2') return sheetProgress(); if (k === 'test') return sheetTest(); if (k === 'about') return sheetAbout(); if (k === 'mushafs') return sheetMushafs(); if (k === 'news') return sheetNews(); closeSheet(); setMode(k); }
});
$('sheet').addEventListener('change', (e) => { if (e.target.id === 'animSel') { SET.anim = e.target.value; LS.set('anim', SET.anim); return; } const k = e.target.dataset.set; if (k) { SET[k] = e.target.checked; LS.set(k === 'openTan' ? 'openTan3' : k, SET[k]); applySet(); if (k === 'openTan') render(); if (k === 'auto') autoFlip(); if (k === 'big' || k === 'col') render(); if (k === 'col') kcUI(); if (k === 'shw') { SHWON = SET.shw; render(); } if (k === 'mhs') render(); if (k === 'wake') { if (SET.wake) wake(); else if (wl) { wl.release(); wl = null; } } } });
// ===== قائمة القراء المنسدلة من زر الرواية في الشريط العلوي: القارئ ثم راوياه =====
let RWQ = null; // القارئ المفتوح في القائمة
async function rwDrop() {
  const d = $('rwDrop'), cur = RWS.get(RWV.id) || {}; if (RWQ === null) RWQ = cur.q || '';
  let h = '';
  for (const r of REG.extra || []) { const m = r.title.match(/^(.*?)\s*\((.*)\)$/); h += '<button class="rdx' + (r.id === RWV.id ? ' sel' : '') + '" data-rwd="' + r.id + '"><b>' + esc(m ? m[1] : r.title) + '</b>' + (m ? '<small>' + esc(m[2]) + '</small>' : '') + '</button>'; }
  for (const q of REG.qurra) {
    const o = q.q === RWQ, has = q.r.some((r) => r.id === RWV.id);
    h += '<button class="rdq' + (o ? ' on' : '') + (has ? ' cur' : '') + '" data-rdq="' + esc(q.q) + '" aria-expanded="' + o + '"><span>' + esc(q.q) + '</span>' + ic(o ? IC.chD : IC.chL) + '</button>';
    if (o) { h += '<div class="rdr">';
      for (const r of q.r) {
        if (r.status !== 'ready') { h += '<button class="off" disabled><b>' + esc(r.n) + '</b><small>قريبًا</small></button>'; continue; }
        const saved = r.mushaf === 'base' || mushafCache[r.mushaf] || (await isSaved('data/m/' + r.mushaf + '.json'));
        h += '<button class="' + (r.id === RWV.id ? 'sel' : '') + '" data-rwd="' + r.id + '"><b>' + esc(r.n) + '</b><small>' + (r.id === RWV.id ? 'المفتوح الآن' : saved ? 'جاهزة دون اتصال' : 'تُنزَّل عند الفتح') + '</small></button>';
      }
      h += '</div>'; }
  }
  h += '<button class="rdm" data-rdmore>' + ic(IC.dl) + '<span>تنزيل الروايات وإدارتها</span></button>';
  d.innerHTML = h;
  const b = $('bRw').getBoundingClientRect(), top = $('modes').getBoundingClientRect().bottom + 6;
  d.style.top = top + 'px'; d.classList.add('show'); const vw = document.documentElement.clientWidth || innerWidth; d.style.left = Math.max(8, Math.min(b.left + b.width / 2 - d.offsetWidth / 2, vw - d.offsetWidth - 8)) + 'px'; $('bRw').setAttribute('aria-expanded', 'true');
}
function rwDropClose() { $('rwDrop').classList.remove('show'); $('bRw').setAttribute('aria-expanded', 'false'); RWQ = null; }
$('bRw').onclick = () => { if ($('rwDrop').classList.contains('show')) rwDropClose(); else { closePop(); rwDrop(); } };
$('rwDrop').addEventListener('click', (e) => {
  const q = e.target.closest('[data-rdq]'); if (q) { RWQ = RWQ === q.dataset.rdq ? '' : q.dataset.rdq; const y = $('rwDrop').scrollTop; return rwDrop().then(() => { $('rwDrop').scrollTop = y; }); }
  const r = e.target.closest('[data-rwd]'); if (r) { rwDropClose(); return openRw(r.dataset.rwd); }
  if (e.target.closest('[data-rdmore]')) { rwDropClose(); sheetRiwayat(); }
});
// اللمس خارج القائمة يغلقها فقط
document.addEventListener('click', (e) => { if (!$('rwDrop').classList.contains('show') || e.target.closest('#rwDrop,#bRw')) return; rwDropClose(); e.stopPropagation(); e.preventDefault(); }, true);
addEventListener('resize', rwDropClose); document.addEventListener('click', (e) => { if (e.target.closest('[data-hidx]')) sheetIndex(); else if (e.target.closest('[data-hsrch]')) sheetSearch(); }); $('bMenu').setAttribute('aria-controls','sheet'); $('bMenu').setAttribute('aria-expanded','false');
$('bMenu').onclick = () => { if ($('sheet').classList.contains('show') && $('sheet').classList.contains('q10-drawer')) return closeSheet(); MENU_OPEN = null; sheetMenu(); };
document.addEventListener('keydown', e => { if(e.key==='Escape' && $('sheet').matches('.q10-drawer.show')) {closeSheet(); $('bMenu').focus();} });
let q10Swipe=null;
$('sheet').addEventListener('touchstart',e=>{const t=e.touches[0]; q10Swipe=$('sheet').matches('.q10-drawer.show')&&e.touches.length===1&&!e.target.closest('input,select,textarea,button')?[t.clientX,t.clientY]:null;},{passive:true});
$('sheet').addEventListener('touchend',e=>{if(!q10Swipe)return;const t=e.changedTouches[0],dx=t.clientX-q10Swipe[0],dy=t.clientY-q10Swipe[1];q10Swipe=null;if(dx>55&&dx>Math.abs(dy)*1.6)closeSheet();},{passive:true});
$('sheet').addEventListener('touchcancel',()=>{q10Swipe=null;},{passive:true});
$('prev').onclick = () => go(st.page - 1); $('next').onclick = () => go(st.page + 1);
$('pnum').onchange = (e) => { const n = parseInt(e.target.value.replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))); if (n) go(n); };

// ===== المراجعة العلمية (قاعدة بيانات الصفحة إن وُجدت) =====
const R = { db: null, user: null, can: false, rev: {}, state: 'off' };
const approvedAll = (D, ids) => ids.every((i) => (R.rev[D.sites[i].id] || {}).status === 'approved');
function reviewRow(id) {
  if (R.state === 'off') return '';
  const r = R.rev[id]; let h = '<div class="rv" data-id="' + esc(id) + '">';
  if (R.state === 'loading') h += '<span class="s">جارٍ تحميل حالة المراجعة…</span>';
  else if (R.state === 'slow') h += '<span class="s">تعذّر الوصول إلى بيانات المراجعة الآن</span>';
  else if (!r) h += '<span class="s">لم يُراجع</span>';
  else if (r.status === 'approved') h += '<span class="s ok">✓ معتمد</span>';
  else h += '<span class="s nt">ملاحظة: ' + esc(r.note || '') + '</span>';
  if (R.can && R.state === 'ready') { if (!r || r.status !== 'approved') h += '<button class="a" data-act="ok">اعتماد</button>'; h += '<button data-act="note">' + (r && r.status === 'note' ? 'تعديل الملاحظة' : 'ملاحظة') + '</button>'; if (r) h += '<button data-act="clear">إلغاء</button>'; }
  return h + '</div>';
}
async function writeReview(id, body) {
  const ref = R.db.collection('reviews').doc(id);
  try { if (body === null) await ref.delete(); else { body.by = (await R.user?.id?.()) || ''; body.at = new Date().toISOString(); await ref.set(body); } }
  catch (e) { if (e && e.code === 'invalid_argument') { R.can = false; toast('ليست لديك صلاحية المراجعة'); } else toast('تعذّر الحفظ، حاول مرة أخرى'); }
}
pop.addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-act]'); if (!b) return;
  const row = b.closest('.rv'), id = row.dataset.id, act = b.dataset.act;
  if (act === 'ok') writeReview(id, { status: 'approved', note: '' });
  else if (act === 'clear') writeReview(id, null);
  else if (act === 'note') { row.innerHTML = '<textarea placeholder="اكتب ملاحظتك على هذا الموضع">' + esc((R.rev[id] || {}).note || '') + '</textarea><button class="a" data-act="save">حفظ</button><button data-act="cancel">تراجع</button>'; row.querySelector('textarea').focus(); }
  else if (act === 'save') { const t = row.querySelector('textarea').value.trim(); if (t) writeReview(id, { status: 'note', note: t }); }
  else if (act === 'cancel') refreshOpen();
});
function refreshOpen() {
  document.querySelectorAll('.v').forEach((e) => e.classList.toggle('ok', e.dataset.q ? approvedAll(M, M.ws[e.dataset.w]) : approvedAll(B, B.wordSites[e.dataset.w])));
  if (!pop.classList.contains('show') || !pop.dataset.w || pop.querySelector('textarea')) return;
  const el = document.querySelector('.v.sel,.u.sel'); if (el) { const sc = pop.scrollTop; openWord(el); pop.scrollTop = sc; }
}
(async () => {
  if (typeof claude === 'undefined' || !claude.use) return;
  try { R.db = await claude.use('db'); } catch (e) { R.db = null; } if (!R.db) return;
  try { R.user = await claude.use('user'); } catch (e) { R.user = null; }
  let w = null; try { w = R.user ? await R.user.can('data.write') : null; } catch (e) {}
  R.can = w !== false; R.state = 'loading';
  const timer = setTimeout(() => { if (R.state === 'loading') { R.state = 'slow'; refreshOpen(); } }, 10000);
  R.db.collection('reviews').onSnapshot((snap) => { const m = {}; snap.docs.forEach((d) => { if (d.exists) m[d.id] = d.data(); }); R.rev = m; clearTimeout(timer); R.state = 'ready'; refreshOpen(); }, () => { clearTimeout(timer); R.state = 'slow'; refreshOpen(); });
})();

// ===== نافذة الكلمة =====
const skel = (w) => String(w).replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[اٱأإآ]/g, '').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ة/g, 'ه').replace(/[ءئ]/g, '');
function hl(text, word) { const k = skel(word); return esc(text).replace(/﴿([^﴾]+)﴾/g, (m, t) => (t.split(/\s*[،,]\s*/).some((p) => skel(p.replace(/\s+/g, '')) === k || p.split(/\s+/).some((q) => skel(q) === k)) ? '<b>﴿' + t + '﴾</b>' : m)); }
function closePop() { pop.classList.remove('show'); pop.dataset.w = ''; document.querySelectorAll('.v.sel,.u.sel,.qr.sel').forEach((e) => e.classList.remove('sel')); }
function showPop(h, w) { pop.innerHTML = '<div class="grab"></div>' + h; pop.dataset.w = w || ''; pop.classList.add('show'); pop.scrollTop = 0; }
let POPTAB = 'v';
const ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'];
const vCard = (i, body) => '<div class="vj"><span class="vl">الوجه ' + (ORD[i] || ar(i + 1)) + '</span><div class="vc">' + body + '</div></div>';
// مذكرة الموضع الملوّن من أسفل الصفحة: أوجه القراءة، والشاهد من الشاطبية والدرّة
function witnessTabs(faces, witness, tab, extra) {
  if (!featureOn('shawahid') && !extra) return faces || '<p class="note">الشواهد غير متاحة حاليًا.</p>';
  if (!faces) return '<div class="pv">' + witness + '</div>';
  return '<div class="seg" role="tablist"><button role="tab" data-pt="v"' + (tab === 'v' ? ' class="on"' : '') + '>أوجه القراءة</button><button role="tab" data-pt="s"' + (tab === 's' ? ' class="on"' : '') + '>الشاهد</button></div>' +
    '<div class="pv" data-pv="v"' + (tab === 'v' ? '' : ' hidden') + '>' + faces + '</div><div class="pv" data-pv="s"' + (tab === 's' ? '' : ' hidden') + '>' + witness + '</div>';
}
function wordSheet(k, text, body, warn, w) {
  const [s, a] = k.split(':');
  let h = '<div class="psh"><div><h2>شواهد القراءات</h2><div class="ref">' + B.suras[s - 1].name + ' · الآية ' + ar(a) + (RWV.mushaf !== 'base' && M.count ? ' (' + esc(M.count) + ')' : '') + '</div></div><button class="x" data-pclose aria-label="إغلاق">' + ic(IC.x) + '</button></div>';
  const mw = mhsWord(k, text);
  h += witnessTabs(body, (featureOn('shawahid') && (SHWON || !mw) ? shwWord(k, text) : '') + mw, POPTAB, !!mw);
  h += '<div class="pfoot"><i></i><span>قيد المراجعة العلمية</span><i></i></div><p class="pwarn">' + esc(warn) + '</p>';
  h += '<button class="btn o fbw" data-fb="' + esc(k) + '" data-fbw="' + esc(text) + '">أرسل ملاحظة على هذا الموضع</button>';
  showPop(h, w);
}
function wordFarshEntries(key, token) {
  const form = farshKey(qd(token));
  return (shwOf(key) || []).filter(entry => !entry.rule && !entry.w.startsWith('أصول') &&
    [entry.w, ...entry.r.map(face => face[0].split(' (')[0])].some(word => farshKey(word) === form));
}
function baseFaces(ids) {
  let h = '';
  for (const id of ids) { const x = B.sites[id]; if (x.sc) h += '<div class="ref">الموضع ' + esc(x.sc) + '</div>';
    x.v.forEach(([w, who, nt], i) => { h += vCard(i, '<div class="w">﴿' + esc(w) + '﴾' + (who === 'الباقون' ? '<span class="tag">الباقون</span>' : '') + '</div><div class="who">' + esc(who) + '</div>' + (nt ? '<div class="nt">' + esc(nt) + '</div>' : '')); });
    if (x.st === 'shifted' || x.st === 'multiple') h += '<div class="chk">الموضع يحتاج مراجعة</div>'; h += reviewRow(x.id); }
  return h;
}
function plainFarsh(tk, w, key) {
  const ids = B.wordSites[w] || [];
  const k = kcAttr(w, false);
  if (!QIR || !ids.some(id => B.sites[id].k !== 'usul')) return k ? '<span class="kcw' + k.cls + '"' + k.st + ' data-w="' + w + '" data-k="' + key + '">' + markedWord(tk) + '</span>' : markedWord(tk);
  return '<button class="v plainFarsh' + (k ? k.cls : '') + '"' + (k ? k.st : '') + ' data-w="' + w + '" data-k="' + key + '">' + markedWord(tk) + '</button>';
}
function openWord(el) {
  closePop();
  const k = el.dataset.k;
  if (el.dataset.q) {
    const ids = soloWs(M.ws[el.dataset.w]) || []; el.classList.add('sel'); let n = 0, h = '';
    if (M.main) h += vCard(n++, '<div class="w">﴿' + esc(el.textContent) + '﴾</div><div class="who">' + esc(M.main) + '</div>');
    for (const i of ids) { const x = M.sites[i]; h += vCard(n++, '<div class="w">﴿' + esc(x.w) + '﴾</div><div class="who">' + esc(x.r) + '</div>' + (x.n ? '<div class="nt">' + esc(x.n) + '</div>' : '')) + (x.st === 'multiple' ? '<div class="chk">الموضع يحتاج مراجعة</div>' : '') + reviewRow(x.id); }
    const entries = wordFarshEntries(k, el.textContent);
    if (entries.length) h += shwItems(entries);
    return wordSheet(k, el.textContent, h, M.warn || 'مسودة لم يعتمدها المراجع العلمي بعد.', el.dataset.w);
  }
  const ids = B.wordSites[el.dataset.w] || [], uls = B.wordUsul[el.dataset.w] || [];
  const same = ids.length ? [...document.querySelectorAll('.v')].filter((e) => (B.wordSites[e.dataset.w] || []).some((x) => ids.includes(x)) && e.dataset.k === el.dataset.k) : [el];
  same.forEach((e) => e.classList.add('sel'));
  let h = '';
  h += baseFaces(ids);
  if (uls.length) { h += '<div class="uh">الأصول</div>'; for (const li of uls) { const [, hd, text] = B.usulLines[li]; h += '<div class="ul"><span class="hd2">' + esc(hd) + ':</span> ' + hl(text, el.textContent) + '</div>'; } }
  wordSheet(k, same.map((e) => e.textContent).join(' '), h, 'مسودة مستخرجة من مصحف الراجح، لم يعتمدها المراجع العلمي بعد.', el.dataset.w);
}
function selectWitnessTab(panel, button) {
  const tab = button.dataset.pt;
  panel.querySelectorAll('[data-pt]').forEach(b => b.classList.toggle('on', b === button));
  panel.querySelectorAll('[data-pv]').forEach(v => { v.hidden = v.dataset.pv !== tab; });
  if (tab === 's') requestAnimationFrame(() => panel.querySelectorAll('.sht').forEach((e) => { let f = 18; e.style.fontSize = f + 'px'; while (e.scrollWidth > e.clientWidth && f > 10) { f -= 0.5; e.style.fontSize = f + 'px'; } }));
}
pop.addEventListener('click', (ev) => {
  if (ev.target.closest('[data-pclose]')) return closePop();
  const button = ev.target.closest('[data-pt]'); if (!button) return;
  POPTAB = button.dataset.pt;
  selectWitnessTab(pop, button);
});
$('sheet').addEventListener('click', (ev) => {
  const button = ev.target.closest('[data-pt]');
  if (button) selectWitnessTab($('sheet'), button);
});
function openUsul() { let h = '<h2 style="font-family:AM;font-size:22px;color:#1b4357">أصول الصفحة ' + ar(st.page) + '</h2>'; for (const [k, v] of Object.entries(B.usul[st.page])) h += '<h4>' + esc(k) + '</h4>' + v.map((x) => '<p>' + esc(x) + '</p>').join(''); showPop(h + '<div class="warn">مسودة لم يعتمدها المراجع العلمي بعد.</div>'); }
function openQUsul() { const md = (t) => t.split(/\n\n+/).map((b) => (b.startsWith('## ') ? '<h4>' + esc(b.slice(3)) + '</h4>' : b.startsWith('# ') ? '<h4>' + esc(b.slice(2)) + '</h4>' : '<p>' + esc(b).replace(/\n/g, '<br>') + '</p>')).join(''); showPop(M.usul.map(md).join('') + '<div class="warn">مسودة لم يعتمدها المراجع العلمي بعد.</div>'); }
document.addEventListener('click', (ev) => {
  const t = ev.target;
  // التهجد: لمس المصحف يملأ الشاشة ويخفي الأيقونات أو يعيدها (والغطاء يبقى)
  if (st.mode === 'tj' && t.closest('#pages') && !t.closest('button,a,input') && !pop.classList.contains('show')) { document.body.classList.toggle('zen'); requestAnimationFrame(placeCover); ev.stopPropagation(); return; }
  const printLink = t.closest('[data-print-key],[data-print-farsh],#page .editionPage');
  const witness = t.closest('[data-sample-witness]');
  if (witness) {
    ev.stopImmediatePropagation();
    openKufiWitness(witness.dataset.sampleWitness, '', '', null);
    return;
  }

  if (t.closest('[data-sample-copy]')) {
    const p = st.page;
    const [surah, firstAyah] = B.pageStarts[p - 1];
    navigator.clipboard.writeText((firstAyah === 1 && surah !== 1 && surah !== 9 ? [sampleAt(1)[0], ...sampleAt(p)] : sampleAt(p)).join('\n'))
      .then(() => toast('نُسخ نص الصفحة')).catch(() => toast('يمكنك تحديد النص ونسخه'));
    return;
  }
  if (printLink && printLink.matches('.mfarsh')) { ev.stopImmediatePropagation(); mPageFarsh(); return; }
  if (printLink && (usingPrint() || sampleAt(st.page))) {
    ev.stopImmediatePropagation();
    printedFarsh(printLink.dataset.printKey, Number(printLink.dataset.printIndex));
    return;
  }
  const differingWord = t.closest('.differs[data-sample-key]');
  if (differingWord) {
    ev.stopImmediatePropagation();
    openKufiWitness(differingWord.dataset.sampleKey, differingWord.textContent.trim(), '', null);
    return;
  }
  if (pop.contains(t) || $('sheet').contains(t)) return;
  const farsh = t.closest('[data-farsh-word]');
  if (farsh) {
    const entries = wordFarshEntries(farsh.dataset.k, farsh.dataset.farshWord);
    if (entries.length) wordSheet(farsh.dataset.k, farsh.dataset.farshWord, shwItems(entries), 'قيد المراجعة العلمية');
    return;
  }
  const qr = t.closest('.qr'); if (qr) { closePop(); qr.classList.add('sel'); wordSheet(qr.dataset.k, qr.textContent, vCard(0, '<div class="w">﴿' + esc(qr.textContent) + '﴾</div><div class="who">' + esc(RWV.n) + '</div><div class="nt">الكلمة ملوّنة في المصحف المطبوع لمخالفتها رواية حفص، وليس عليها ملاحظة في الهامش.</div>'), 'مسودة لم يعتمدها المراجع العلمي بعد.'); return; }
  const w = t.closest('.v,.u'); if (w) { if (SET.tap === 'one') openWord(w); return; }
  const kw = !soloX() && t.closest('.kcw'); if (kw) { const hk = kw.dataset.hk || kw.dataset.k, hw = +(kw.dataset.hw || kw.dataset.w), i = ayahIdx.get(hk), p = hw - ayahStart[i], L = (SHD.ayat[hk] || []).filter((e) => e.p === p).map((e) => (e.rule && SHD.rules && SHD.rules[e.rule] ? Object.assign({}, SHD.rules[e.rule], e) : e)); if (L.length && !QIR) { // مصحف حفص وحده: اسم الحكم ووجه حفص فقط، بلا شواهد ولا ذكر لغيره من القراء
    const F = [...new Set(L.map((e) => { const f = (e.r || []).find((x) => x[1].includes('hafs')); return f ? f[0] : ''; }).filter(Boolean))];
    closePop(); openSheet(head('حكم الكلمة') + '<div class="kcn">' + (kcCats(hw) || []).map((c) => '<span><i style="background:var(--k-' + c + ')"></i>' + esc(KCN[c]) + '</span>').join('') + '</div>' + (F.length ? '<p class="note" style="padding:0 14px 12px">حفص: ' + esc(F.join('، ')) + '</p>' : ''));
    return; }
  if (L.length) { closePop(); wordSheet(kw.dataset.k, kw.textContent, '<div class="kcn">' + (kcCats(hw) || []).map((c) => '<span><i style="background:var(--k-' + c + ')"></i>' + esc(KCN[c]) + '</span>').join('') + '</div>' + shwItems(L), 'قيد المراجعة العلمية'); } return; }
  if (t.id === 'usb') return openUsul(); if (t.id === 'qusb') return openQUsul();
  const hd = t.closest('.hid'); if (hd) { reveal(hd.dataset.k); return; }
  if (pop.classList.contains('show') && !t.closest('#scrim')) { closePop(); ev.stopPropagation(); }
  else if (t.closest('#pages') && st.mode !== 'tj' && !t.closest('button,a,input,.hd')) document.body.classList.toggle('zen');
}, true);
document.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowLeft') go(st.page + 1); if (e.key === 'ArrowRight') go(st.page - 1); if (e.key === 'Escape') { closePop(); closeSheet(); } });
// سحب الصفحة يمينًا ويسارًا للتقليب (في القراءة والتسميع)
// السحب العمودي: للأعلى عند آخر الصفحة يفتح التالية، وللأسفل عند أولها يفتح السابقة (طرف الصفحة يُحفظ عند بدء اللمس كي لا يقلب التمرير العادي)
// التقليب بالسحب مع حركة سلسة: الصفحة تتبع الإصبع، ثم تنزلق خارجًا وتدخل التالية من الجهة المقابلة
// العمودي: للأعلى عند آخر الصفحة (أو قريبًا منه) يفتح التالية، وللأسفل عند أولها يفتح السابقة
let tx0 = null, txAx = 0;
const pgEl = () => $('pages');
// التقليب الأفقي بطيّ الصفحة كالكتاب: تدور الصفحة الحالية حول حافتها وتنطوي، ثم تنفتح التالية من الحافة المقابلة
const curPg = () => ($('page') && $('page').closest('.pg')) || pgEl();
function foldTo(n, sg) {
  const P = pgEl(), E = curPg(); P.style.transform = ''; P.style.perspective = '1600px';
  if (n < 1 || n > 604) { E.style.transition = 'transform .2s ease'; E.style.transform = ''; return; }
  E.style.transformOrigin = (sg > 0 ? 'right' : 'left') + ' center'; E.style.transition = 'transform .26s ease-in, box-shadow .26s'; E.style.boxShadow = '0 0 40px rgba(0,0,0,.25)'; E.style.transform = 'rotateY(' + (sg > 0 ? -88 : 88) + 'deg)';
  setTimeout(() => { go(n); const N = curPg(); N.style.transformOrigin = (sg > 0 ? 'left' : 'right') + ' center'; N.style.transition = 'none'; N.style.transform = 'rotateY(' + (sg > 0 ? 88 : -88) + 'deg)';
    requestAnimationFrame(() => requestAnimationFrame(() => { N.style.transition = 'transform .3s cubic-bezier(.2,.8,.2,1)'; N.style.transform = ''; setTimeout(() => { N.style.transition = ''; N.style.transformOrigin = ''; P.style.perspective = ''; }, 330); })); }, 260);
}
function flipTo(n, ax, sg) { // ax: 'x'|'y'، sg: اتجاه الخروج
  if (SET.anim === 'none') return go(n);
  if (ax === 'x' && SET.anim === 'fold') return foldTo(n, sg);
  const P = pgEl(); if (n < 1 || n > 604) { P.style.transition = 'transform .2s ease'; P.style.transform = ''; return; }
  const T = (v) => (ax === 'x' ? 'translateX(' + v + ')' : 'translateY(' + v + ')');
  P.style.transition = 'transform .16s ease-in'; P.style.transform = T(sg * 100 + '%');
  setTimeout(() => { go(n); if (ax === 'y') scrollTo(0, sg < 0 ? 0 : document.documentElement.scrollHeight);
    P.style.transition = 'none'; P.style.transform = T(-sg * 100 + '%');
    requestAnimationFrame(() => requestAnimationFrame(() => { P.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)'; P.style.transform = ''; P.style.opacity = ''; setTimeout(() => { P.style.transition = ''; P.style.transform = ''; }, 260); })); }, 160);
}
document.addEventListener('touchstart', (e) => { tx0 = st.mode === 'tj' || $('sheet').classList.contains('show') || e.target.closest('[data-stop]') || e.target.closest('#hzBar') ? null : [e.touches[0].clientX, e.touches[0].clientY, scrollY + innerHeight >= document.documentElement.scrollHeight - 40, scrollY <= 40, Date.now()]; txAx = 0; }, { passive: true });
document.addEventListener('touchmove', (e) => { if (!tx0 || e.touches.length > 1) return; const dx = e.touches[0].clientX - tx0[0], dy = e.touches[0].clientY - tx0[1];
  if (!txAx && Math.hypot(dx, dy) > 12) txAx = Math.abs(dx) > 1.5 * Math.abs(dy) ? 'x' : Math.abs(dy) > 1.5 * Math.abs(dx) ? 'y' : 'n';
  const P = pgEl();
  if (txAx === 'x' && SET.anim === 'slide') { P.style.transition = 'none'; P.style.transform = 'translateX(' + dx * 0.45 + 'px)'; }
  else if (txAx === 'x' && SET.anim === 'fold') { const E = curPg(); P.style.perspective = '1600px'; E.style.transition = 'none'; E.style.transformOrigin = (dx > 0 ? 'right' : 'left') + ' center'; E.style.transform = 'rotateY(' + (dx > 0 ? -1 : 1) * Math.min(70, Math.abs(dx) / innerWidth * 110) + 'deg)'; }
  else if (txAx === 'y' && SET.vflip && !CONT() && ((dy < 0 && tx0[2]) || (dy > 0 && tx0[3] && st.page > 1))) { P.style.transition = 'none'; P.style.transform = 'translateY(' + dy * 0.35 + 'px)'; }
}, { passive: true });
document.addEventListener('touchend', (e) => { if (!tx0) return; const dx = e.changedTouches[0].clientX - tx0[0], dy = e.changedTouches[0].clientY - tx0[1], dt = Math.max(1, Date.now() - tx0[4]), P = pgEl();
  const fast = (d) => Math.abs(d) / dt > 0.45; // سحبة سريعة قصيرة تكفي
  if (txAx === 'x' && (Math.abs(dx) > 60 || (fast(dx) && Math.abs(dx) > 25))) flipTo(st.page + (dx > 0 ? 1 : -1), 'x', dx > 0 ? 1 : -1);
  else if (txAx === 'y' && SET.vflip && !CONT() && dy < 0 && tx0[2] && (dy < -60 || (fast(dy) && dy < -25))) flipTo(st.page + 1, 'y', -1);
  else if (txAx === 'y' && SET.vflip && !CONT() && dy > 0 && tx0[3] && st.page > 1 && (dy > 60 || (fast(dy) && dy > 25))) flipTo(st.page - 1, 'y', 1);
  else { const E = curPg(); if (E.style.transform) { E.style.transition = 'transform .2s ease'; E.style.transform = ''; } if (P.style.transform) { P.style.transition = 'transform .2s ease, opacity .2s ease'; P.style.transform = ''; P.style.opacity = ''; } }
  tx0 = null; txAx = 0; }, { passive: true });
document.addEventListener('touchcancel', () => { const P = pgEl(); if (P && P.style.transform) { P.style.transition = 'transform .2s ease'; P.style.transform = ''; P.style.opacity = ''; } tx0 = null; txAx = 0; }, { passive: true });


// ===== البحث في نص المصحف المفتوح =====
const norm = (t) => skel(qd(t)).replace(/[^ء-ي ]/g, '');
function pageOfQ(i) { const w = qStart[i]; let lo = 0, hi = 603; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (M.pages[m] <= w) lo = m; else hi = m - 1; } return lo + 1; }
function sheetSearch(q = '') {
  let h = head('البحث') + '<input class="srch" id="sq" placeholder="اكتب كلمة أو جزءًا من آية" value="' + esc(q) + '"><p class="note">يبحث في نص ' + esc(printedEditions[RWV.id] ? 'الصفحات ' + sampleCoverage(RWV.id) + ' برواية ' + RWV.n + '، وفي متن قالون لبقية الصفحات' : RWV.title) + '.</p><div class="lst res">';
  const k = norm(q).trim();
  if (k.length >= 2) {
    const A = RWV.mushaf === 'base' ? B.ayahs : M.ayahs; let n = 0;
    if (jaafarSamples[RWV.id]) jaafarSamples[RWV.id].forEach((verses,p) => verses.forEach((v,a) => {
      if (norm(v).includes(k)) { n++; h += '<button class="it" data-go="' + (p+1) + '"><span class="no">' + ar(B.pageStarts[p][1]+a) +
        '</span><span>' + esc(v) + '</span><small>' + esc(RWV.n) + ' · ص ' + ar(p+1) + '</small></button>'; }
    }));
    for (let i = 0; i < A.length && n < 80; i++) { const [s, a, t] = A[i]; if (jaafarSamples[RWV.id] && sampleAt(pageOfQ(i))) continue; if (!norm(t).includes(k)) continue; n++;
      const p = RWV.mushaf === 'base' ? pageOfAyah(i) : pageOfQ(i);
      h += '<button class="it" data-go="' + p + '"><span class="no">' + ar(a) + '</span><span><span class="mt">سورة ' + esc(B.suras[s - 1].name) + '</span><br><span class="nm">' + esc(qd(t).split(' ').slice(0, 12).join(' ')) + '</span></span><span class="mt">ص ' + ar(p) + '</span></button>'; }
    h += n ? '' : '<p class="note">لا نتائج.</p>';
    if (n === 80) h += '<p class="note">تظهر أول ٨٠ نتيجة؛ زد كلمات البحث لتضييقها.</p>';
  }
  openSheet(h + '</div>');
  const si = $('sq'); si.focus(); si.setSelectionRange(q.length, q.length);
  let tmr; si.oninput = () => { clearTimeout(tmr); tmr = setTimeout(() => sheetSearch(si.value), 350); };
}


// ===== العلامات والملاحظات (على الجهاز) =====
const MK = { marks: LS.get('marks', {}), notes: LS.get('notes', {}) }; // المفتاح: الرواية:الصفحة
const mkKey = () => RWV.id + ':' + st.page;
function markUI() { $('bMark').classList.toggle('on', !!MK.marks[mkKey()]); }
function sheetMarks() {
  const k = mkKey(), on = !!MK.marks[k];
  let h = head('العلامات والملاحظات') + stopsHTML() + '<div class="grp"><h3>هذه الصفحة · ' + ar(st.page) + ' · ' + esc(RWV.n) + '</h3><div class="opt"><span>' + (on ? 'عليها علامة' : 'بلا علامة') + '</span><button class="btn' + (on ? ' o' : '') + '" data-mk>' + (on ? 'إزالة العلامة' : 'ضع علامة') + '</button></div>' +
    '<div class="opt" style="display:block"><textarea class="nt" id="ntx" placeholder="ملاحظتك على هذه الصفحة">' + esc(MK.notes[k] || '') + '</textarea><button class="btn" data-ntsave style="margin-top:6px">حفظ الملاحظة</button></div></div>';
  const all = [...new Set([...Object.keys(MK.marks), ...Object.keys(MK.notes)])].sort((a, b) => +a.split(':')[1] - +b.split(':')[1]);
  h += '<div class="grp"><h3>كل العلامات والملاحظات</h3><div class="lst">';
  for (const x of all) { const [rw, p] = x.split(':'); const r = RWS.get(rw); if (!r) continue;
    h += '<button class="it" data-mkgo="' + x + '"><span class="no">' + (MK.marks[x] ? '●' : '✎') + '</span><span>صفحة ' + ar(p) + ' · ' + esc(r.n) + (MK.notes[x] ? '<br><span class="mt">' + esc(MK.notes[x].slice(0, 60)) + '</span>' : '') + '</span><span class="mt"></span></button>'; }
  openSheet(h + (all.length ? '' : '<p class="note" style="padding:0 14px">لا شيء بعد.</p>') + '</div></div>');
}
$('bMark').onclick = sheetMarks;

// ===== الحفظ والنشاط (على الجهاز) =====
const day = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const ACT = LS.get('act', {}); // يوم -> {r:[صفحات القراءة], m:[صفحات التسميع]}
let KH = LS.get('khatma', []); const GOAL = LS.get('goal', { hifz: 1, rev: 20 });
function track() {
  if (!B) return; const d = day(), a = (ACT[d] = ACT[d] || { r: [], m: [] }), f = st.mode === 'mem' ? 'm' : 'r';
  if (!a[f].includes(st.page)) { a[f].push(st.page); LS.set('act', ACT); }
  if (st.mode !== 'mem' && !KH.includes(st.page)) { KH.push(st.page); LS.set('khatma', KH); }
}
function streak() { let n = 0; const d = new Date(); if (!ACT[day(d)]) d.setDate(d.getDate() - 1); while (ACT[day(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
function sheetProgress() {
  const t = ACT[day()] || { r: [], m: [] }, pct = Math.round(KH.length / 6.04);
  let h = head('الحفظ والنشاط') + '<div class="stat"><div><b>' + ar(streak()) + '</b><span>أيام متتالية</span></div><div><b>' + ar(t.r.length) + '</b><span>صفحة قرأتها اليوم</span></div><div><b>' + ar(t.m.length) + '</b><span>صفحة سمّعتها اليوم</span></div></div>';
  h += '<div class="grp"><h3>الختمة الحالية · ' + ar(pct) + '٪ (' + ar(KH.length) + ' من ٦٠٤ صفحة)</h3><div class="prog"><i style="width:' + Math.min(100, pct) + '%"></i></div><div class="opt"><span class="mt">تُحسب كل صفحة قرأتها مرة واحدة</span><button class="btn o" data-khreset>ختمة جديدة</button></div></div>';
  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const a = ACT[day(d)] || { r: [], m: [] }; days.push([d, a.r.length + a.m.length]); }
  const mx = Math.max(1, ...days.map((x) => x[1]));
  h += '<div class="grp"><h3>الصفحات · آخر ٧ أيام</h3><div class="bar7">' + days.map(([d, v]) => '<div>' + ar(v) + '<i style="height:' + Math.round((v / mx) * 70) + 'px"></i>' + ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'][d.getDay()] + '</div>').join('') + '</div></div>';
  const sel = (k, opts) => '<select data-goal="' + k + '">' + opts.map(([v, n]) => '<option value="' + v + '"' + (GOAL[k] == v ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>';
  h += '<div class="grp"><h3>الأهداف اليومية</h3><div class="opt"><span>هدف الحفظ (التسميع) · أنجزت ' + ar(t.m.length) + (t.m.length >= GOAL.hifz ? ' ✓' : '') + '</span>' + sel('hifz', [[1, 'وجه'], [2, 'وجهان'], [5, 'ربع حزب'], [10, 'نصف جزء']]) + '</div>' +
    '<div class="opt"><span>هدف المراجعة (القراءة) · أنجزت ' + ar(t.r.length) + (t.r.length >= GOAL.rev ? ' ✓' : '') + '</span>' + sel('rev', [[5, 'ربع جزء'], [10, 'نصف جزء'], [20, 'جزء'], [40, 'جزءان']]) + '</div></div>';
  h += '<button class="btn" data-act="mem" style="width:100%">ابدأ التسميع</button>';
  openSheet(h);
}
$('sheet').addEventListener('change', (e) => { const dk = e.target.dataset.k; if (dk) { SET[dk] = dk === 'autoSec' ? +e.target.value : e.target.value; LS.set(dk, SET[dk]); if (dk === 'tlang') { tfUI(); uiTr($('sheet')); } if (dk === 'theme') { applySet(); autoTheme(); } autoFlip(); return; } if (e.target.hasAttribute('data-font')) { SET.font = e.target.value; LS.set('font', SET.font); applySet(); render(); return; } if (e.target.hasAttribute('data-layout')) { SET.layout = e.target.value; LS.set('layout', SET.layout); edPages(); render(); return; } const g = e.target.dataset.goal; if (g) { GOAL[g] = +e.target.value; LS.set('goal', GOAL); sheetProgress(); } });

// ===== عن المصحف =====
function sheetAbout() {
  const src = RWV.plain ? 'النص: مشروع تنزيل (tanzil.net) برواية حفص عن عاصم.' : RWV.mushaf === 'base' ? 'النص: مشروع تنزيل · مواضع الخلاف والأصول: مصحف الراجح (الشاطبية والدرة).' : M.foot || '';
  let h = head('عن المصحف') + '<div class="grp"><h3>' + esc(RWV.title) + '</h3><div class="opt" style="display:block;line-height:1.9">' + esc(src) + (M && RWV.mushaf !== 'base' && M.count ? '<br>العدّ: ' + esc(M.count) : '') + '</div></div>';
  h += '<div class="grp"><h3>منهج المصحف</h3><div class="opt" style="display:block;line-height:1.9">النص كما رُسم في مصدره دون تغيير أو زيادة أو نقص، وألوان الكلمات كما في مفتاح ألوان المصدر، وملاحظات الهامش منقولة من المصحف المطبوع ومربوطة بكلماتها. وما خالف المصدر فبقرار من المشرف مسجّل.</div></div>';
  h += '<div class="grp"><h3>الحالة</h3><div class="opt" style="display:block;line-height:1.9">مسودة للمراجعة، لم تعتمدها اللجنة العلمية بعد.</div></div>';
  openSheet(h);
}

// ===== إبقاء الشاشة مضيئة =====
let wl = null;
async function wake() { if (!SET.wake || !('wakeLock' in navigator) || document.hidden) return; try { wl = await navigator.wakeLock.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', wake);


// ===== مميزات إضافية: آخر القراءة، الفهرس الكامل، التقليب التلقائي، اللمس =====
let RECENT = LS.get('recent', []);
function pushRecent() { const s = firstSura(st.page); RECENT = [{ p: st.page, s, rw: RWV.id }].concat(RECENT.filter((x) => !(x.p === st.page && x.rw === RWV.id))).slice(0, 6); LS.set('recent', RECENT); }
const farshKey = text => text.normalize('NFD').replace(/ٰ/g, 'ا').replace(/[\p{M}ـ]/gu, '').replace(/ٱ/g, 'ا').replace(/ى/g, 'ي').trim();
let farshEntries;
// البحث بالكلمة في فرش القرآن كله، لا يتعلق براوٍ: لكل موضع أوجهه كلها ومن قرأ بكل وجه (data/farsh-index.json من الشواهد)
function bindFarshSearch(query) {
  const field = $('farshQuery'), results = $('farshResults');
  field.value = query; field.placeholder = 'اكتب الكلمة، مثل: هيت';
  async function update() {
    const q = farshKey(field.value || ''); results.replaceChildren();
    if (!q) { results.innerHTML = '<p class="note">اكتب كلمة فيظهر فرشها عند جميع القرّاء في كل مواضعها.</p>'; return; }
    if (!FIX) { results.textContent = 'جارٍ التحميل…'; try { FIX = await getJSON('data/farsh-index.json'); } catch (e) { results.textContent = 'تعذّر التحميل'; return; } }
    if (farshKey(field.value || '') !== q) return;
    const nm = (n) => hzName(FIX.ids[n]);
    const m = FIX.e.filter(([, w, r]) => farshKey(w).includes(q) || r.some(([fc]) => farshKey(fc).includes(q)));
    results.innerHTML = '<p class="note">' + (m.length ? 'المواضع: ' + ar(m.length) : 'لا مواضع مطابقة') + '</p>';
    let shown = 0;
    const more = () => {
      const html = m.slice(shown, shown + 30).map(([kk, w, r], i) => { const [s, a] = kk.split(':');
        return '<button class="printEntry fxe" data-fx="' + (shown + i) + '"><small>' + esc(B.suras[s - 1].name) + ' · الآية ' + ar(a) + '</small><b>' + esc(w) + '</b>' +
          r.map(([fc, ids]) => '<span class="fxr"><em>' + esc(fc) + '</em>: ' + ids.map(nm).map(esc).join('، ') + '</span>').join('') + '</button>'; }).join('');
      results.insertAdjacentHTML('beforeend', html); shown = Math.min(m.length, shown + 30);
      results.querySelector('.fxmore')?.remove();
      if (shown < m.length) results.insertAdjacentHTML('beforeend', '<button class="btn fxmore" style="width:100%">عرض المزيد</button>');
    };
    more();
    results.onclick = (e) => {
      if (e.target.closest('.fxmore')) { e.stopPropagation(); return more(); }
      const b = e.target.closest('[data-fx]'); if (!b) return; e.stopPropagation();
      const [kk, w, r] = m[+b.dataset.fx], saved = field.value;
      openKufiWitness(kk, w, shwItems([{ w, r: r.map(([fc, x]) => [fc, x.map((n) => FIX.ids[n])]) }]), () => sheetIndex('farsh', saved));
    };
  }
  field.oninput = update;
  update();
}
function sheetIndex(tab = 'sura', q = '') {
  if(tab==='farsh'&&!featureOn('farsh')) tab='sura';
  const T = [['sura', 'السور'], ['juz', 'الأجزاء'], ['hizb', 'الأحزاب'], ['page', 'الصفحات'], ['farsh', 'فرش الكلمات']];
  let h = head('الفهرس');
  h += '<div class="tabs t4">' + T.map(([k, n]) => '<button data-tab="' + k + '" class="' + (tab === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div><div class="lst">';
  const pg = (s, a) => pageOfAyah(ayahIdx.get(s + ':' + a));
  if (tab === 'farsh') {
    openSheet(h + pairControls() + '<input type="search" class="srch" id="farshQuery" aria-label="بحث في فرش الكلمات" placeholder="ابحث بالكلمة أو بأحد أوجهها"><div id="farshResults"></div></div>');
    bindPairControls();
    bindFarshSearch(q);
    return;
  }
  if (tab === 'sura') {
    h += '<input class="srch" id="srch" placeholder="اسم السورة أو رقمها أو مكية/مدنية" value="' + esc(q) + '">';
    const qq = q.trim().replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
    B.suras.forEach((s, i) => { if (qq && !(String(i + 1) === qq || s.name.includes(qq) || (s.t || '').includes(qq))) return; const p = pg(i + 1, 1);
      h += '<button class="it" data-go="' + p + '"><span class="no">' + ar(i + 1) + '</span><span><span class="nm sn">سُورَةُ ' + esc(s.name) + '</span><br><span class="mt">' + esc(s.t || '') + ' · ' + ar(s.ayahs) + ' آية</span></span><span class="mt">ص ' + ar(p) + '</span></button>'; });
  } else if (tab === 'juz') {
    B.juzStarts.forEach(([s, a], k) => { const p = pg(s, a); h += '<button class="it" data-go="' + p + '"><span class="no">' + ar(k + 1) + '</span><span>الجزء ' + ar(k + 1) + '<br><span class="mt">' + esc(B.suras[s - 1].name) + ' · آية ' + ar(a) + '</span></span><span class="mt">ص ' + ar(p) + '</span></button>'; });
  } else if (tab === 'hizb') {
    (B.hizbQ || []).forEach(([s, a], k) => { const p = pg(s, a), q4 = k % 4; h += '<button class="it" data-go="' + p + '"><span class="no">' + ar(Math.floor(k / 4) + 1) + '</span><span>' + ['الحزب ' + ar(Math.floor(k / 4) + 1), 'ربع الحزب', 'نصف الحزب', 'ثلاثة أرباع الحزب'][q4] + '<br><span class="mt">' + esc(B.suras[s - 1].name) + ' · آية ' + ar(a) + '</span></span><span class="mt">ص ' + ar(p) + '</span></button>'; });
  } else {
    h += '<div class="pgrid">'; for (let p = 1; p <= 604; p++) h += '<button data-go="' + p + '">' + ar(p) + '</button>'; h += '</div>';
  }
  openSheet(h + '</div>');
  const si = $('srch'); if (si) { si.oninput = () => { const v = si.value; sheetIndex('sura', v); const n = $('srch'); n.focus(); n.setSelectionRange(v.length, v.length); }; }
}
// التقليب التلقائي
let autoT = null;
function autoFlip() { clearInterval(autoT); autoT = null; if (SET.auto && st.mode === 'show') autoT = setInterval(() => { if (!$('sheet').classList.contains('show') && !pop.classList.contains('show')) go(st.page + 1); }, SET.autoSec * 1000); }
// لمس حافتي الشاشة
document.addEventListener('click', (e) => {
  if (!SET.edge || st.mode === 'tj' || !e.target.closest('#pages') || e.target.closest('.v,.u,button,a,.hid,[data-stop]')) return;
  const x = e.clientX, W = innerWidth;
  if (x > W * 0.85) { e.stopImmediatePropagation(); go(st.page - 1); } else if (x < W * 0.15) { e.stopImmediatePropagation(); go(st.page + 1); }
}, true);
// المظهر التلقائي
function autoTheme() { if (SET.theme === 'auto') { const d = matchMedia('(prefers-color-scheme: dark)').matches; document.body.classList.toggle('bg-night', d); } }
matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', autoTheme);


// ===== الأرباع، الأجزاء الجانبية، المصاحف، ما الجديد، نصيحة اليوم =====
function quartersOn(p) { // أرباع الأحزاب التي تبدأ في هذه الصفحة (حسب طبعة حفص)
  const out = []; (B.hizbQ || []).forEach(([s, a], k) => { if (pageOfAyah(ayahIdx.get(s + ':' + a)) === p) out.push(k); }); return out;
}
const qName = (k) => (k % 4 === 0 ? 'الحزب ' + ar(k / 4 + 1) : ['', 'ربع', 'نصف', 'ثلاثة أرباع'][k % 4] + ' الحزب ' + ar(Math.floor(k / 4) + 1));
function decoratePage() {
  const hd = document.querySelector('#page .hd'); if (!hd) return;
  const q = RWV.mushaf === 'base' || RWV.plain ? quartersOn(st.page) : [];
  if (q.length) { const s = document.createElement('span'); s.className = 'qtr'; s.textContent = q.map(qName).join(' · '); hd.appendChild(s); if (SET.qAlert) toast('بداية ' + qName(q[0])); }
  document.querySelector('#page').classList.toggle('marked', !!MK.marks[mkKey()]);
}
const NEWS = [
  ['٢٥ نوفمبر ٢٠٢٦', 'أسطر طبعة المجمع ١٤٢١ و١٤٠٥ لمصحف حفص، وفهرس السور والأجزاء والأحزاب، والتقليب التلقائي، وإعدادات اللمس.'],
  ['٢٥ نوفمبر ٢٠٢٦', 'هامش مصحف ورش المطبوع كاملًا (٦٠٤ صفحة)، ووضع التهجد، والتسميع، والعلامات والملاحظات، والبحث.'],
  ['٢٤ نوفمبر ٢٠٢٦', 'مصحف ورش عن نافع، ومصحف ابن عامر (هشام وفي هامشه ابن ذكوان).'],
];
const TIPS = ['المس الصفحة مرة لتختفي الأزرار وتبقى صفحة المصحف وحدها.', 'المس الكلمة الملوّنة لترى حكمها وهامش المطبوع.', 'في التسميع: «أظهر الآية التالية» يكشف الآيات واحدة واحدة.', 'من القائمة تختار طبعة المجمع ١٤٢١ أو النص الملتف.', 'وضع التهجد يمرّر الصفحات تلقائيًا بالسرعة التي تختارها.', 'الروايات تُنزَّل مرة واحدة ثم تعمل دون اتصال.'];
function dailyTip() { const d = day(); if (!SET.tips || !featureOn('ui_tips') || LS.get('tipDay', '') === d) return; LS.set('tipDay', d); setTimeout(() => toast('هل تعلم؟ ' + TIPS[new Date().getDate() % TIPS.length], 5000), 1500); }
function sheetNews() { openSheet(head('ما الجديد') + NEWS.map(([d, t]) => '<div class="grp"><h3>' + d + '</h3><div class="opt" style="display:block;line-height:1.9">' + esc(t) + '</div></div>').join('')); }
async function sheetMushafs() {
  const seen = new Set(); let h = head('المصاحف');
  const all = [...(REG.extra || []).map((r) => ({ ...r })), ...[...RWS.values()].filter((r) => r.status === 'ready')];
  for (const r of all) {
    const key = r.mushaf + (r.plain ? '-p' : ''); if (seen.has(key) || r.id === 'ashr' && seen.has('base-x')) continue; seen.add(key); if (r.id === 'ashr') seen.add('base-x');
    const saved = r.mushaf === 'base' || mushafCache[r.mushaf] || (await isSaved('data/m/' + r.mushaf + '.json'));
    const src = r.mushaf === 'base' ? (r.plain ? 'نص مشروع تنزيل · أسطر طبعة المجمع' : 'نص تنزيل · الخلاف من مصحف الراجح (الشاطبية والدرة)') : r.mushaf === 'sila' ? 'نص قالون الرقمي (المجمع) · هامش مصحف أصحاب الصلة' : r.mushaf === 'warsh' ? 'هامش مصحف ورش المطبوع (الأزرق)' : r.mushaf === 'hisham' ? 'هامش مصحف ابن عامر' : '';
    h += '<div class="mc"><div class="mct"><b>' + esc(r.mushaf === 'sila' ? 'مصحف أصحاب الصلة' : r.mushaf === 'hisham' ? 'مصحف ابن عامر' : r.title) + '</b><span class="tag">' + (saved ? 'محفوظ دون اتصال' : 'يُنزَّل عند الفتح') + '</span></div>' +
      '<div class="mcs"><span><b>٦٠٤</b>صفحة</span><span><b>' + (r.mushaf === 'base' ? '١٥' : '—') + '</b>سطرًا</span><span><b>مسودة</b>الحالة</span></div><div class="mt">' + esc(src) + '</div><button class="btn" data-rw="' + r.id + '" style="margin-top:8px;width:100%">افتح</button></div>';
  }
  openSheet(h);
}
function jumpJuz() { let h = '<div class="jz">'; for (let k = 1; k <= 30; k++) { const [s, a] = B.juzStarts[k - 1]; h += '<button data-go="' + pageOfAyah(ayahIdx.get(s + ':' + a)) + '">' + ar(k) + '</button>'; } return h + '</div>'; }

// ===== البدء: حفص دائمًا عند الفتح =====
(async () => {
  applySet();
  try {
    REG = await getJSON('data/riwayat.json');
    REG.qurra.forEach((q) => q.r.forEach((r) => RWS.set(r.id, { ...r, q: q.q })));
    (REG.extra || []).forEach((r) => RWS.set(r.id, { ...r, q: '' }));
    if (!$('start').hidden) stRwList();
    B = await getJSON('data/m/base.json'); indexBase();
    if (PAIR) pairData().then((d) => { pairBuild(d); render(); }).catch(() => {});
    RWV = RWS.get(REG.home || 'hafs');
    const hp = location.hash.match(/page=(\d+)/); if (hp) st.page = +hp[1];
    if (!(st.page >= 1 && st.page <= 604)) st.page = 1;
    const hr = location.hash.match(/rw=([\w-]+)/); if (hr && RWS.get(hr[1])?.status === 'ready') { if (hr[1] !== 'hafs' && !QIR) { QIR = true; document.body.classList.remove('hafsOnly'); $('bQir').textContent = 'حفص'; } await openRw(hr[1]); return; }
    if (SOLO && !QIR) { if (soloOk(soloE(SOLO))) { soloUI(); await openRw(SOLO); return; } SOLO = null; LS.set('solo', null); }
    render(); wake(); autoTheme(); dailyTip();
    { const last = Object.keys(STOPS).filter((id) => STOPS[id]).sort((x, y) => STOPS[y].t - STOPS[x].t)[0];
      if (last) { const e = $('toast'); e.innerHTML = 'موقف «' + sName(last) + '»: ' + stopLabel(STOPS[last]) + ' <button id="stopGo" class="stpgo">انتقل إليه</button>'; e.classList.add('show'); setTimeout(hideToast, 7000); $('stopGo').onclick = () => goStop(last); } }
  } catch (e) { $('pages').innerHTML = '<div class="pg"><div class="in"><p class="ld">تعذّر تحميل المصحف. تحقق من الاتصال ثم أعد فتح الصفحة.</p></div></div>'; }
})();
function setQir(on) {
  if (SOLO) { SOLO = null; LS.set('solo', null); soloUI(); }
  QIR = on; LS.set('qir', on); document.body.classList.toggle('hafsOnly', !on); $('bQir').textContent = on ? 'حفص' : 'البوابة'; try { uiTr($('modes')); } catch (e) {} $('bQir').setAttribute('aria-label', on ? 'العودة إلى مصحف حفص فقط' : 'العودة إلى بوابة المصاحف');
  if (!on && RWV && RWV.id !== 'hafs') return openRw('hafs');
  if (B) render();
  if (on) toast('مصحف القراءات العشر: اختر الرواية من الأعلى');
}
document.body.classList.toggle('hafsOnly', !QIR);
$('bQir').onclick = () => (SOLO || !QIR ? stShow() : setQir(false)); // حفص مستقل: الزر يعود إلى البوابة
if (!QIR && !SOLO) { $('bQir').textContent = 'البوابة'; $('bQir').setAttribute('aria-label', 'العودة إلى بوابة المصاحف'); }
if (QIR) { $('bQir').textContent = 'حفص'; $('bQir').setAttribute('aria-label', 'العودة إلى مصحف حفص فقط'); }
window.__app = { st, go, setMode, openRw };

// ===== اختبار الحفظ: آيات عشوائية من جزء أو سورة، تُعرض بدايتها ويُكمل الحافظ =====
let QT = Object.assign({ by: 'juz', j: 1, s: 1, n: 10 }, LS.get('qt', {}));
const qtSave = () => LS.set('qt', { by: QT.by, j: QT.j, s: QT.s, n: QT.n });
function qtRange() {
  if (QT.by === 'juz') { const a = ayahIdx.get(B.juzStarts[QT.j - 1].join(':')), b = QT.j < 30 ? ayahIdx.get(B.juzStarts[QT.j].join(':')) : B.ayahs.length; return [a, b]; }
  const a = ayahIdx.get(QT.s + ':1'); return [a, a + B.suras[QT.s - 1].ayahs];
}
function qtWords(i) { const [s, a, t] = B.ayahs[i]; let w = t.split(' ').filter((x) => x && !QM.test(x)); if (a === 1 && s !== 1 && s !== 9) w = w.slice(4); return w; }
function sheetTest() {
  let h = head('اختبار الحفظ') + '<div class="qt"><div class="tabs"><button data-qt="by:juz" class="' + (QT.by === 'juz' ? 'on' : '') + '">حسب الجزء</button><button data-qt="by:sura" class="' + (QT.by === 'sura' ? 'on' : '') + '">حسب السورة</button></div>';
  if (QT.by === 'juz') { h += '<div class="jz">'; for (let k = 1; k <= 30; k++) h += '<button data-qt="j:' + k + '" class="' + (QT.j === k ? 'on' : '') + '">' + ar(k) + '</button>'; h += '</div>'; }
  else h += '<select id="qtS" class="qts">' + B.suras.map((x, i) => '<option value="' + (i + 1) + '"' + (QT.s === i + 1 ? ' selected' : '') + '>' + ar(i + 1) + ' · ' + esc(x.name) + '</option>').join('') + '</select>';
  h += '<div class="qtl">عدد الأسئلة</div><div class="qtnb">' + [5, 10, 20].map((n) => '<button data-qt="n:' + n + '" class="' + (QT.n === n ? 'on' : '') + '">' + ar(n) + '</button>').join('') + '</div>';
  h += '<button class="btn qtgo" data-qt="start">ابدأ الاختبار</button><div class="qth">تظهر لك بداية آية عشوائية، فأكملها من حفظك ثم اكشفها وقيّم نفسك.</div></div>';
  openSheet(h);
}
function qtStart(list) {
  let q = list;
  if (!q) { const [a, b] = qtRange(); q = []; for (let i = a; i < b; i++) if (qtWords(i).length >= 2) q.push(i);
    for (let i = q.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [q[i], q[r]] = [q[r], q[i]]; } q = q.slice(0, QT.n); }
  Object.assign(QT, { q, k: 0, ok: 0, bad: [] }); qtShow(false);
}
function qtShow(rev) {
  const i = QT.q[QT.k], [s, a] = B.ayahs[i], w = qtWords(i), c = Math.min(3, w.length - 1);
  let h = head('اختبار الحفظ') + '<div class="qt"><div class="qtp">السؤال ' + ar(QT.k + 1) + ' من ' + ar(QT.q.length) + '<span>صحيح ' + ar(QT.ok) + '</span></div>';
  h += '<div class="qtsr">سورة ' + esc(B.suras[s - 1].name) + (rev ? ' · الآية ' + ar(a) : '') + '</div><div class="qtc">أكمل الآية:</div>';
  h += '<div class="qtt">' + esc(w.slice(0, c).join(' ')) + (rev ? ' <span class="qtr">' + esc(w.slice(c).join(' ')) + '</span>' : ' …') + '</div>';
  h += rev ? '<div class="qtb"><button class="btn" data-qt="ok">' + ic(IC.ok) + ' أصبت</button><button class="btn qtx" data-qt="bad">' + ic(IC.x) + ' أخطأت</button></div>'
    : '<button class="btn qtgo" data-qt="show">أظهر الآية</button>';
  openSheet(h + '</div>');
}
function qtEnd() {
  const n = QT.q.length;
  let h = head('نتيجة الاختبار') + '<div class="qt"><div class="qtres">' + ar(QT.ok) + ' / ' + ar(n) + '</div><div class="qtsr">' + (QT.ok === n ? 'ممتاز، أتقنت الآيات كلها' : QT.ok >= n * 0.8 ? 'جيد جدًا' : 'يحتاج مراجعة') + '</div>';
  if (QT.bad.length) { h += '<div class="qtl">آيات تحتاج مراجعة</div><div class="lst">';
    for (const i of QT.bad) { const [s, a] = B.ayahs[i]; h += '<button class="it" data-go="' + pageOfAyah(i) + '"><span>سورة ' + esc(B.suras[s - 1].name) + ' · الآية ' + ar(a) + '</span><span class="mt">ص ' + ar(pageOfAyah(i)) + '</span></button>'; }
    h += '</div><button class="btn qtgo" data-qt="redo">أعد اختبار ما أخطأت فيه</button>'; }
  openSheet(h + '<button class="btn o qtgo" data-qt="new">اختبار جديد</button></div>');
}
$('sheet').addEventListener('click', (e) => {
  const b = e.target.closest('[data-qt]'); if (!b) return; e.stopImmediatePropagation();
  const [k, v] = b.dataset.qt.split(':');
  if (k === 'by') { QT.by = v; qtSave(); return sheetTest(); }
  if (k === 'j') { QT.j = +v; qtSave(); return sheetTest(); }
  if (k === 'n') { QT.n = +v; qtSave(); return sheetTest(); }
  if (k === 'start') return qtStart();
  if (k === 'show') return qtShow(true);
  if (k === 'ok' || k === 'bad') { if (k === 'ok') QT.ok++; else QT.bad.push(QT.q[QT.k]); QT.k++; return QT.k < QT.q.length ? qtShow(false) : qtEnd(); }
  if (k === 'redo') return qtStart(QT.bad.slice());
  if (k === 'new') return sheetTest();
}, true);
$('sheet').addEventListener('change', (e) => { if (e.target.id === 'qtS') { QT.s = +e.target.value; qtSave(); } });

// ===== نظام الحفظ والمراجعة (المرحلة الأولى: المحرك والخطط والجدولة) =====
// محرك واحد لكل الروايات؛ بيانات كل رواية مستقلة في LS «hz»: {prof:{<rid>:{plans, seg, log, days}}}
// المقادير تُحسب من صفحات مصحف الرواية نفسها (M.pages)، ولا يُكرَّر نص القرآن في بيانات المستخدم: المواضع أرقام آيات في مصحف الرواية
const HZ = LS.get('hz', { prof: {}, cur: null }); const hzSave = () => LS.set('hz', HZ);
const HZ_INT = [0, 1, 3, 7, 14, 30]; // الربط والتثبيت: يوم الحفظ، ثم بعد ١، ٣، ٧، ١٤، ٣٠ يومًا من تاريخ الحفظ
const HZ_LV = [['لم يحفظ', '#9aa3ab'], ['ضعيف', '#c0392b'], ['يحتاج إلى تثبيت', '#e67e22'], ['جيد', '#2e6fd0'], ['متقن', '#1f8a4c']];
const HZ_PR = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
const HZ_UN = [['ayah', 'آيات'], ['half', 'أنصاف أوجه'], ['page', 'صفحات'], ['rub', 'أرباع'], ['hizb', 'أحزاب'], ['juz', 'أجزاء']];
const HZ_WD = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const hzD = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const hzAdd = (ds, n) => { const d = new Date(ds + 'T12:00:00'); d.setDate(d.getDate() + n); return hzD(d); };
const hzDiff = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const hzProf = (rid) => (HZ.prof[rid] ||= { plans: [], seg: [], log: [], days: {} });
const hzRids = () => [...RWS.values()].filter((r) => r.status === 'ready' && r.id !== 'ashr' && (QIR || r.id === (SOLO ? soloRid() : 'hafs')));
const hzName = (rid) => (RWS.get(rid) || {}).n || rid;

// هندسة مصحف الرواية: الآيات وصفحاتها وبدايات الأرباع والأجزاء (من مواضعها بالسورة والآية)
const HZG = {};
async function hzGeo(rid) {
  if (HZG[rid]) return HZG[rid];
  const r = RWS.get(rid), m = await loadMushaf(r.mushaf), base = r.mushaf === 'base';
  const ay = base ? B.ayahs : m.ayahs, n = ay.length, pg = new Int16Array(n), ps = [];
  let qs = null; if (!base) { qs = []; let w = 0; for (const [, , t] of ay) { qs.push(w); for (const tk of t.split(' ')) if (!QM.test(tk)) w++; }
    const at = (x) => { let lo = 0, hi = n - 1; while (lo < hi) { const mm = (lo + hi + 1) >> 1; if (qs[mm] <= x) lo = mm; else hi = mm - 1; } return lo; };
    for (let p = 0; p < 604; p++) ps.push(at(m.pages[p])); }
  if (base) for (let p = 0; p < 604; p++) ps.push(pageFirst[p]);
  for (let p = 0; p < 604; p++) { const e = p < 603 ? ps[p + 1] : n; for (let i = ps[p]; i < e; i++) pg[i] = p + 1; }
  const idx = (s, a) => { let lo = 0, hi = n - 1; while (lo < hi) { const mm = (lo + hi) >> 1; const [s2, a2] = ay[mm]; if (s2 < s || (s2 === s && a2 < a)) lo = mm + 1; else hi = mm; } return lo; };
  const rub = (B.hizbQ || []).map(([s, a]) => idx(s, a)), juz = B.juzStarts.map(([s, a]) => idx(s, a));
  const wt = new Float32Array(n); for (let i = 0; i < n; i++) wt[i] = 0; // وزن الآية بالصفحات: نصيبها من صفحتها
  { const cnt = {}; for (let i = 0; i < n; i++) cnt[pg[i]] = (cnt[pg[i]] || 0) + 1; for (let i = 0; i < n; i++) wt[i] = 1 / cnt[pg[i]]; }
  return (HZG[rid] = { rid, ay, n, pg, qs, rub, juz, wt, idx, sura: (i) => ay[i][0], key: (i) => ay[i][0] + ':' + ay[i][1],
    suraRange: (s) => { const a = idx(s, 1); let b = a; while (b < n && ay[b][0] === s) b++; return [a, b]; } });
}
const hzPages = (g, a, b) => { let w = 0; for (let i = a; i < b; i++) w += g.wt[i]; return w; };
const hzLbl = (g, a, b) => { const [s1, a1] = g.ay[a], [s2, a2] = g.ay[b - 1]; return B.suras[s1 - 1].name + ' ' + ar(a1) + (s1 === s2 ? '–' + ar(a2) : ' ← ' + B.suras[s2 - 1].name + ' ' + ar(a2)); };
// مسار الحفظ الجديد: من أول المصحف، أو من آخره (السور من الناس إلى البقرة وكل سورة من أولها)، أو من موضع
function hzPath(g, dir, from) {
  if (dir !== 'back') { const o = []; for (let i = dir === 'from' ? from : 0; i < g.n; i++) o.push(i); return o; }
  const o = []; for (let s = 114; s >= 1; s--) { const [a, b] = g.suraRange(s); for (let i = a; i < b; i++) o.push(i); } return o;
}
// المقدار التالي من المسار بوحدة الخطة، ولا يتجاوز آخر السورة إن كان الحفظ من آخر المصحف
function hzCut(g, path, pos, unit, amt, known) {
  const out = []; let units = 0, pages = 0, i0 = null;
  for (let k = pos; k < path.length; k++) {
    const i = path[k]; if (known(i)) { if (out.length) break; pos = k + 1; continue; }
    if (out.length && i !== out[out.length - 1] + 1) break; // غير متصل: يقف المقطع
    out.push(i); if (i0 == null) i0 = i;
    const nx = path[k + 1];
    if (unit === 'ayah') units++;
    else if (unit === 'half') { pages += g.wt[i]; if (pages >= amt * 0.5 - 0.05) units = amt; } // نصف وجه: بالوزن الفعلي للآيات في صفحتها
    else if (unit === 'page') { if (nx == null || g.pg[nx] !== g.pg[i]) units++; }
    else { const L = unit === 'juz' ? g.juz : unit === 'hizb' ? g.rub.filter((_, q) => q % 4 === 0) : g.rub; if (nx == null || L.includes(nx)) units++; }
    if (units >= amt) break;
  }
  return out.length ? [out[0], out[out.length - 1] + 1] : null;
}
const hzKnown = (P) => { const R = (P.known || []).concat(P.seg || [] ).map((x) => (Array.isArray(x) ? x : [x.a, x.b])); return (i) => R.some(([a, b]) => i >= a && i < b); };
function hzMerge(R) { R = R.filter(Boolean).map((x) => x.slice()).sort((x, y) => x[0] - y[0]); const o = []; for (const r of R) { const l = o[o.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else o.push(r); } return o; }

// الواجب اليومي: يُبنى مرة واحدة لليوم ويُحفظ، فلا يتكرر بفتح التطبيق مرات
async function hzToday(rid, force) {
  const P = hzProf(rid), d = hzD(); if (P.days[d] && !force) return P.days[d];
  const g = await hzGeo(rid), plan = P.plans.find((x) => !x.paused), tasks = [];
  if (!plan) return (P.days[d] = { tasks, note: '' });
  const wd = new Date().getDay(), rest = !plan.week.includes(wd);
  const add = (type, a, b, extra) => tasks.push(Object.assign({ id: type + ':' + a + '-' + b, type, a, b, pages: +hzPages(g, a, b).toFixed(2), done: false }, extra || {}));
  // ١) الضعيف والأخطاء المستحقة ٢) الربط والتثبيت
  const cap0 = (plan.min || 60) / (plan.mpp || 8); let ld = 0;
  const due = P.seg.filter((s) => s.step < HZ_INT.length && s.next <= d).sort((x, y) => x.lvl - y.lvl || (x.next < y.next ? -1 : 1));
  for (const s of due) { const pp = hzPages(g, s.a, s.b); if (ld && ld + pp > cap0) break; ld += pp; add(s.lvl <= 1 ? 'weak' : 'rabt', s.a, s.b, { sid: s.id }); } // ما زاد على الوقت يبقى مستحقًا للأيام التالية
  if (plan.noNewAuto && !P.seg.some((s) => s.step < HZ_INT.length && s.next < d)) { plan.noNew = false; plan.noNewAuto = false; } // استقرت المراجعة: يعود الحفظ الجديد
  // ٣) المراجعة الدورية: نصيب اليوم من المحفوظ القديم بالصفحات الفعلية
  const old = hzMerge((plan.known || []).concat(P.seg.filter((s) => s.step >= HZ_INT.length).map((s) => [s.a, s.b])));
  if (!rest && old.length) {
    const tot = old.reduce((x, [a, b]) => x + hzPages(g, a, b), 0), share = tot / plan.cycle; let need = share, pos = plan.cyc || 0, wrapped = false;
    const flat = []; for (const [a, b] of old) for (let i = a; i < b; i++) flat.push(i);
    if (pos >= flat.length) { pos = 0; wrapped = true; }
    let s0 = pos; while (pos < flat.length && need > 0.001) { need -= g.wt[flat[pos]]; pos++; if (pos < flat.length && flat[pos] !== flat[pos - 1] + 1) { add('mur', flat[s0], flat[pos - 1] + 1, { to: pos }); s0 = pos; } }
    // يُكمل إلى آخر الصفحة كي لا يُقطع الوجه
    while (pos < flat.length && flat[pos] === flat[pos - 1] + 1 && g.pg[flat[pos]] === g.pg[flat[pos - 1]]) pos++;
    if (pos > s0) add('mur', flat[s0], flat[pos - 1] + 1, { to: pos });
    if (wrapped) plan.cycN = (plan.cycN || 0) + 1;
  }
  // ٤) الحفظ الجديد: إن لم يزد المتراكم على الوقت المتاح
  let note = '';
  const load = tasks.reduce((x, t) => x + t.pages, 0), cap = (plan.min || 60) / (plan.mpp || 8);
  if (plan.kind === 'new' && !rest && !plan.noNew) {
    if (load > cap) note = 'المراجعة المستحقة (' + ar(+load.toFixed(1)) + ' صفحة) أكثر من وقتك اليوم؛ أُوقف الحفظ الجديد اليوم حتى تستقر المراجعة';
    else { const path = hzPath(g, plan.dir, plan.from || 0), c = hzCut(g, path, plan.pos || 0, plan.unit, plan.amt, hzKnown({ known: plan.known, seg: P.seg }));
      if (c) add('new', c[0], c[1]); else note = 'اكتمل مسار الحفظ الجديد في هذه الخطة'; }
  }
  // التوزيع على الصلوات بالصفحات الفعلية
  if (plan.pray && plan.pray.length) { const tot = tasks.reduce((x, t) => x + t.pages, 0), per = tot / plan.pray.length; let acc = 0;
    for (const t of tasks) { t.pr = plan.pray[Math.min(plan.pray.length - 1, Math.floor((acc + 0.001) / (per || 1)))]; acc += t.pages; } }
  P.days[d] = { tasks, note, plan: plan.id };
  for (const k of Object.keys(P.days)) if (hzDiff(k, d) > 60) delete P.days[k]; // يُحتفظ بشهرين من الواجبات
  hzSave(); return P.days[d];
}
// نتيجة المهمة بتقييم صريح (٠–٤): لا يرتفع الإتقان بمجرد القراءة أو السماع
function hzRate(rid, t, r) {
  const P = hzProf(rid), d = hzD(), plan = P.plans.find((x) => x.id === (P.days[d] || {}).plan) || P.plans[0];
  if (t.type === 'new') { P.seg.push({ id: Date.now().toString(36), a: t.a, b: t.b, born: d, step: 1, lvl: r, next: hzAdd(d, r <= 1 ? 1 : HZ_INT[1]), n: 1 });
    if (plan) { const g = HZG[rid], path = hzPath(g, plan.dir, plan.from || 0), k = path.indexOf(t.b - 1); if (k >= 0) plan.pos = k + 1; } }
  else if (t.type === 'mur') {
    if (plan) plan.cyc = t.to;
    if (r <= 1) P.seg.push({ id: Date.now().toString(36), a: t.a, b: t.b, born: d, step: 1, lvl: r, next: hzAdd(d, 1), n: 1, back: 1 }); // نُسي: يعود إلى التثبيت
    for (const s of P.seg) if (s.step >= HZ_INT.length && s.a < t.b && s.b > t.a) s.lvl = r;
  } else { const s = P.seg.find((x) => x.id === t.sid); if (s) { s.n++; s.lvl = r;
    if (r >= 3) { s.step++; s.next = s.step < HZ_INT.length ? hzAdd(s.born, Math.max(HZ_INT[s.step], hzDiff(s.born, d) + 1)) : d; }
    else if (r === 2) s.next = hzAdd(d, 1); else { s.step = 1; s.born = d; s.next = hzAdd(d, 1); } } }
  t.done = true; t.r = r; P.log.push([d, t.type, t.a, t.b, r]); if (P.log.length > 3000) P.log.splice(0, P.log.length - 3000); hzSave();
}
async function hzOpen(rid, t) {
  closeSheet(); if (RWV.id !== rid) await openRw(rid);
  const g = await hzGeo(rid); HZ.cur = { rid, id: t.id }; hzSave();
  setMode('show'); go(g.pg[t.a]); hzBegin(rid, t);
}
function hzStats(rid, g) {
  const P = hzProf(rid), plan = P.plans[0], R = hzMerge(((plan && plan.known) || []).concat(P.seg.map((s) => [s.a, s.b])));
  const ay = R.reduce((x, [a, b]) => x + b - a, 0), lv = [0, 0, 0, 0, 0]; for (const s of P.seg) lv[s.lvl] += s.b - s.a;
  const kn = ay - P.seg.reduce((x, s) => x + s.b - s.a, 0); if (kn > 0) lv[3] += kn; // المحفوظ السابق يُعدّ «جيدًا» حتى يُقيَّم
  const avg = ay ? lv.reduce((x, v, i) => x + v * i, 0) / ay / 4 : 0;
  return { ay, pct: g ? (ay / g.n) * 100 : 0, lv, avg, pages: g ? R.reduce((x, [a, b]) => x + hzPages(g, a, b), 0) : 0 };
}

// ===== لوحة الحفظ =====
async function sheetHifz(rid) {
  if (!featureOn('memorization')) { return toast('هذه الميزة غير متاحة حاليًا'); }
  rid = rid || HZ.rid || (RWV && RWV.id) || 'hafs'; if (!hzRids().some((r) => r.id === rid)) rid = 'hafs'; HZ.rid = rid; sheetBack = null;
  openSheet(head('الحفظ والمراجعة') + '<div id="hzL">جارٍ التحميل…</div>');
  let g; try { g = await hzGeo(rid); } catch (e) { $('hzL').textContent = 'تعذّر تحميل مصحف الرواية'; return; }
  const P = hzProf(rid), plan = P.plans.find((x) => !x.paused), T = await hzToday(rid), S = hzStats(rid, g);
  const done = T.tasks.filter((t) => t.done).length, nT = T.tasks.length;
  let h = head('الحفظ والمراجعة') + '<div class="hz">';
  h += '<div class="hzr"><span>الرواية</span><select id="hzRw">' + hzRids().map((r) => '<option value="' + r.id + '"' + (r.id === rid ? ' selected' : '') + '>' + esc(r.n) + '</option>').join('') + '</select></div>';
  h += '<div class="stat"><div><b>' + ar(Math.round(S.pct)) + '٪</b><span>المحفوظ</span></div><div><b>' + ar(Math.round(S.avg * 100)) + '٪</b><span>الإتقان</span></div><div><b>' + ar(S.ay) + '</b><span>آية</span></div></div>';
  h += '<div class="hzlv">' + S.lv.map((v, i) => v ? '<i style="flex:' + v + ';background:' + HZ_LV[i][1] + '" title="' + HZ_LV[i][0] + '"></i>' : '').join('') + '</div>';
  const gap = hzGap(rid), ED = hzErrDue(rid), MD = Object.values(P.mt || {}).filter((x) => !x.next || x.next <= hzD()).length;
  if (plan && gap >= 3) h += '<div class="grp hzgapb"><h3>انقطعت ' + ar(gap) + ' أيام — لم يُحذف شيء من إنجازك</h3><div class="opt hzn">رُتّبت المراجعة بحسب الضعف وتُوزَّع على الأيام القادمة بقدر وقتك. خطة الاستعادة المقترحة: إيقاف الحفظ الجديد حتى تستقر المراجعة، ثم يعود تلقائيًا.</div><div class="opt"><button class="btn" data-hz="rec:stop">أوقف الجديد مؤقتًا</button><button class="btn o" data-hz="rec:ext">مدّد دورة المراجعة</button></div></div>';
  if (P.tTest) h += '<button class="opt hzcard hzt2" data-hz="ttest"><span><b>اختبار من المعلم</b><small>' + esc((HZ_TT.find((x) => x[0] === P.tTest.type) || ['', ''])[1]) + ' · ' + ar(P.tTest.n) + ' أسئلة</small></span>' + ic(IC.chL) + '</button>';
  if ((P.teacher || []).length) h += '<div class="grp"><h3>ملاحظات المعلم</h3>' + P.teacher.slice(-3).reverse().map((n) => '<div class="opt"><span>' + esc(n.t) + '<small style="display:block;color:var(--mu);font-size:12px">' + esc(n.d) + '</small></span></div>').join('') + '</div>';
  if (ED.length) h += '<button class="opt hzcard" data-hz="errs"><span><b>الأخطاء المستحقة</b><small>' + ar(ED.length) + ' موضعًا بأعلى أولوية</small></span>' + ic(IC.chL) + '</button>';
  h += '<div class="hzgrid"><button data-hz="test">' + ic(IC.quiz) + '<b>الاختبارات</b></button><button data-hz="mt">' + ic(IC.list) + '<b>المتشابهات' + (MD ? ' · ' + ar(MD) : '') + '</b></button><button data-hz="stats">' + ic(IC.cal) + '<b>الإحصائيات</b></button><button data-hz="diff">' + ic(IC.book) + '<b>فروق القراءات</b></button><button data-hz="jam">' + ic(IC.star) + '<b>الجمع والأوجه</b></button><button data-hz="matn">' + ic(IC.list) + '<b>الشاطبية والدرّة</b></button></div><button class="btn o" data-hz="sync" style="width:100%;margin-bottom:6px">النسخ الاحتياطي والمزامنة والمعلم</button>';
  if (!plan) h += '<div class="grp"><h3>لا توجد خطة نشطة لهذه الرواية</h3><div class="opt"><span>أنشئ خطة حفظ أو مراجعة</span><button class="btn" data-hz="new">خطة جديدة</button></div></div>';
  else {
    h += '<div class="grp"><h3>واجب اليوم · ' + ar(done) + ' من ' + ar(nT) + '</h3><div class="prog"><i style="width:' + (nT ? Math.round((done / nT) * 100) : 0) + '%"></i></div>';
    if (T.note) h += '<div class="opt hzn">' + esc(T.note) + '</div>';
    if (!nT) h += '<div class="opt"><span>' + (plan.week.includes(new Date().getDay()) ? 'لا واجب اليوم' : 'يوم راحة') + '</span></div>';
    const NM = { weak: 'مراجعة الضعيف', rabt: 'الربط والتثبيت', mur: 'المراجعة الدورية', new: 'الحفظ الجديد' };
    let lastPr = null;
    T.tasks.forEach((t, k) => {
      if (t.pr && t.pr !== lastPr) { lastPr = t.pr; h += '<div class="hzpr">' + HZ_PR.find((x) => x[0] === t.pr)[1] + '</div>'; }
      h += '<div class="opt hzt' + (t.done ? ' ok' : '') + '"><span><b>' + NM[t.type] + '</b><small>' + esc(hzLbl(g, t.a, t.b)) + ' · ' + ar(+t.pages.toFixed(1)) + ' صفحة · ص ' + ar(g.pg[t.a]) + '</small></span>' +
        (t.done ? '<em style="color:' + HZ_LV[t.r][1] + '">' + HZ_LV[t.r][0] + '</em>' : '<span class="hzb"><button class="btn" data-hz="go:' + k + '">ابدأ</button><button class="btn o" data-hz="rate:' + k + '">قيّم</button></span>') + '</div>';
    });
    h += '</div>';
    h += '<div class="grp"><h3>الخطة</h3><div class="opt"><span>' + esc(hzPlanTxt(plan)) + '</span><span class="hzb"><button class="btn o" data-hz="edit:' + plan.id + '">تعديل</button><button class="btn o" data-hz="pause:' + plan.id + '">إيقاف مؤقت</button></span></div></div>';
  }
  const paused = P.plans.filter((x) => x.paused);
  if (paused.length) h += '<div class="grp"><h3>خطط موقوفة</h3>' + paused.map((x) => '<div class="opt"><span>' + esc(hzPlanTxt(x)) + '</span><span class="hzb"><button class="btn o" data-hz="resume:' + x.id + '">استئناف</button><button class="btn o" data-hz="del:' + x.id + '">حذف</button></span></div>').join('') + '</div>';
  const ER = Object.values(P.err || {}).sort((x, y) => y.n - x.n);
  if (ER.length) h += '<div class="grp"><h3>مراجعة الأخطاء · ' + ar(ER.length) + '</h3>' + ER.slice(0, 12).map((E) => { const [s, a] = E.k.split(':'); return '<button class="opt" data-hzg="' + E.k + '"><span>' + esc(B.suras[s - 1].name) + ' · الآية ' + ar(a) + '<small style="display:block;color:var(--mu);font-size:12.5px">' + E.t.map((i) => HZ_ERR[i]).join('، ') + '</small></span><em style="font-style:normal">×' + ar(E.n) + '</em></button>'; }).join('') + '</div>';
  if (plan) h += '<button class="btn o" data-hz="new" style="width:100%;margin-top:6px">خطة أخرى</button>';
  h += '<button class="btn o" data-act="prog2" style="width:100%;margin-top:6px">النشاط والختمة</button></div>';
  openSheet(h);
}
function hzPlanTxt(p) {
  const u = p.amt === 1 ? { ayah: 'آية', half: 'نصف وجه', page: 'صفحة', rub: 'ربع', hizb: 'حزب', juz: 'جزء' }[p.unit] : HZ_UN.find((x) => x[0] === p.unit)[1];
  return (p.kind === 'new' ? 'حفظ ' + ar(p.amt) + ' ' + u + ' يوميًا · ' : 'مراجعة فقط · ') + 'دورة المراجعة ' + ar(p.cycle) + ' يومًا · ' + ar(p.week.length) + ' أيام في الأسبوع' + (p.pray && p.pray.length ? ' · على ' + ar(p.pray.length) + ' صلوات' : '');
}
function hzRateSheet(rid, k) {
  sheetBack = () => sheetHifz(rid);
  openSheet(head('تقييم الحفظ') + '<div class="hz"><p class="note">قيّم تسميعك لهذا المقدار بصدق؛ عليه تُجدول المراجعة التالية. القراءة أو السماع وحدهما لا يرفعان الإتقان.</p>' +
    HZ_LV.map(([n, c], i) => '<button class="opt hzrt" data-hz="r:' + k + ':' + i + '"><span><i style="background:' + c + '"></i>' + ['نسيته', 'ضعيف: أخطاء كثيرة', 'يحتاج إلى تثبيت: أخطاء قليلة', 'جيد: خطأ أو تردد يسير', 'متقن: بلا خطأ'][i] + '</span></button>').join('') + '</div>');
}
// معالج إنشاء الخطة وتعديلها
let HZW = null;
async function hzWizard(rid, id) {
  const P = hzProf(rid), g = await hzGeo(rid), o = id ? P.plans.find((x) => x.id === id) : null;
  HZW = o ? JSON.parse(JSON.stringify(o)) : { id: Date.now().toString(36), rid, kind: 'new', unit: 'page', amt: 1, dir: 'back', from: 0, pos: 0, known: [], week: [0, 1, 2, 3, 4, 6], cycle: 7, pray: [], min: 60, mpp: 8, reps: 5, cyc: 0 };
  HZW.kj = HZW.kj || []; HZW.ks = HZW.ks || [];
  hzWizDraw(g);
}
function hzWizDraw(g) {
  const w = HZW, sel = (k, o) => '<select data-hzw="' + k + '">' + o.map(([v, n]) => '<option value="' + v + '"' + (String(w[k]) === String(v) ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>';
  let h = head('خطة ' + hzName(w.rid)) + '<div class="hz">';
  h += '<div class="grp"><h3>نوع الخطة</h3><div class="opt"><span>النوع</span>' + sel('kind', [['new', 'حفظ جديد ومراجعة'], ['review', 'المراجعة فقط']]) + '</div></div>';
  h += '<div class="grp"><h3>المحفوظ سابقًا</h3><details class="hzdd"><summary><span>الأجزاء</span><b id="hzjN">' + (w.kj.length ? ar(w.kj.length) + ' محدد' : 'اختر') + '</b></summary><div class="jz hzj">' + Array.from({ length: 30 }, (_, k) => '<button data-hzj="' + (k + 1) + '" class="' + (w.kj.includes(k + 1) ? 'on' : '') + '">' + ar(k + 1) + '</button>').join('') + '</div></details>' +
    '<details class="hzdd"><summary><span>السور</span><b id="hzsN">' + (w.ks.length ? ar(w.ks.length) + ' محددة' : 'اختر') + '</b></summary><div class="jz hzs">' + B.suras.map((s, k) => '<button data-hzs="' + (k + 1) + '" class="' + (w.ks.includes(k + 1) ? 'on' : '') + '" title="' + esc(s.name) + '">' + esc(s.name) + '</button>').join('') + '</div></details></div>';
  if (w.kind === 'new') {
    h += '<div class="grp"><h3>الحفظ الجديد</h3><div class="opt"><span>الاتجاه</span>' + sel('dir', [['back', 'من آخر المصحف'], ['fwd', 'من أول المصحف'], ['from', 'من موضع معيّن']]) + '</div>';
    if (w.dir === 'from') h += '<div class="opt"><span>البداية</span><span><select data-hzw="fs">' + B.suras.map((s, k) => '<option value="' + (k + 1) + '"' + (g.ay[w.from || 0][0] === k + 1 ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select> آية <input type="number" min="1" data-hzw="fa" value="' + g.ay[w.from || 0][1] + '" style="width:60px"></span></div>';
    h += '<div class="opt"><span>المقدار اليومي</span><span><input type="number" min="1" max="60" data-hzw="amt" value="' + w.amt + '" style="width:60px"> ' + sel('unit', HZ_UN) + '</span></div></div>';
  }
  h += '<div class="grp"><h3>المراجعة والوقت</h3><div class="opt"><span>دورة المراجعة</span>' + sel('cycle', [1, 3, 5, 7, 10, 14, 21, 28, 30, 60].map((n) => [n, ar(n) + ' ' + (n === 1 ? 'يوم' : n <= 10 ? 'أيام' : 'يومًا')])) + '</div>' +
    '<div class="opt"><span>أيام الحفظ والمراجعة</span><span class="hzd">' + HZ_WD.map((n, k) => '<button data-hzd="' + k + '" class="' + (w.week.includes(k) ? 'on' : '') + '">' + n.replace('ال', '').slice(0, 3) + '</button>').join('') + '</span></div>' +
    '<div class="opt"><span>الوقت المتاح يوميًا (دقيقة)</span><input type="number" min="10" max="600" data-hzw="min" value="' + w.min + '" style="width:70px"></div>' +
    '<div class="opt"><span>دقائق تسميع الصفحة الواحدة</span><input type="number" min="2" max="30" data-hzw="mpp" value="' + w.mpp + '" style="width:60px"></div>' +
    '<div class="opt"><span>التوزيع على الصلوات</span><span class="hzd">' + HZ_PR.map(([k, n]) => '<button data-hzp="' + k + '" class="' + (w.pray.includes(k) ? 'on' : '') + '">' + n + '</button>').join('') + '</span></div></div>';
  w.steps = Object.assign({}, HZ_STD, w.steps || {});
  h += '<div class="grp"><h3>عدد التكرارات في جلسة الحفظ</h3>' + HZ_ST.map(([k, n]) => '<div class="opt"><span>' + n + '</span><input type="number" min="0" max="50" data-hzst="' + k + '" value="' + w.steps[k] + '" style="width:60px"></div>').join('') + '</div>';
  h += '<button class="btn" data-hz="save" style="width:100%">حفظ الخطة</button></div>';
  sheetBack = () => sheetHifz(w.rid); openSheet(h);
}
function hzWizKnown(g) { const R = []; for (const j of HZW.kj) R.push([g.juz[j - 1], j < 30 ? g.juz[j] : g.n]); for (const s of HZW.ks) R.push(g.suraRange(s)); return hzMerge(R); }
$('sheet').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-hz],[data-hzj],[data-hzs],[data-hzd],[data-hzp],[data-hzg]'); if (!b) return; e.stopImmediatePropagation();
  if (b.dataset.hzg) { const rid = HZ.rid, g = await hzGeo(rid), [s, a] = b.dataset.hzg.split(':').map(Number); closeSheet(); if (RWV.id !== rid) await openRw(rid); setMode('show'); return go(g.pg[g.idx(s, a)]); }
  const rid = HZ.rid, g = HZG[rid] || await hzGeo(rid), P = hzProf(rid);
  if (b.dataset.hzj) { const v = +b.dataset.hzj, L = HZW.kj, i = L.indexOf(v); i < 0 ? L.push(v) : L.splice(i, 1); b.classList.toggle('on'); $('hzjN').textContent = L.length ? ar(L.length) + ' محدد' : 'اختر'; return; }
  if (b.dataset.hzs) { const v = +b.dataset.hzs, L = HZW.ks, i = L.indexOf(v); i < 0 ? L.push(v) : L.splice(i, 1); b.classList.toggle('on'); $('hzsN').textContent = L.length ? ar(L.length) + ' محددة' : 'اختر'; return; }
  if (b.dataset.hzd) { const v = +b.dataset.hzd, L = HZW.week, i = L.indexOf(v); i < 0 ? L.push(v) : L.splice(i, 1); b.classList.toggle('on'); return; }
  if (b.dataset.hzp) { const v = b.dataset.hzp, L = HZW.pray, i = L.indexOf(v); i < 0 ? L.push(v) : L.splice(i, 1); b.classList.toggle('on'); HZW.pray = HZ_PR.map((x) => x[0]).filter((x) => L.includes(x)); return; }
  const [k, v, x] = b.dataset.hz.split(':');
  if (k === 'new') return hzWizard(rid);
  if (k === 'test') return sheetHzTest(rid);
  if (k === 'mt') return sheetHzMt(rid);
  if (k === 'stats') return sheetHzStats(rid);
  if (k === 'diff') { if (QS.to === QS.from || !QIR) { QS.from = 'hafs'; QS.to = rid !== 'hafs' ? rid : QS.to; } return sheetHzDiff(); }
  if (k === 'jam') return sheetHzJam();
  if (k === 'matn') return sheetHzMatn();
  if (k === 'sync') return sheetHzSync();
  if (k === 'ttest') { Object.assign(HZT, { type: P.tTest.type, n: P.tTest.n, scope: 'mem' }); delete P.tTest; hzSave(); return hzTestStart(rid); }
  if (k === 'errs') { const Q = []; for (const E of hzErrDue(rid)) { const [s, a] = E.k.split(':').map(Number), i = g.idx(s, a); if (g.key(i) === E.k) Q.push({ t: 'err', i, E }); } if (!Q.length) return toast('لا أخطاء مستحقة'); HQ = { rid, Q, k: 0, ok: 0, bad: [] }; HZT.type = 'err'; return hzQShow(false); }
  if (k === 'rec') { const p = P.plans.find((y) => !y.paused); if (!p) return; if (v === 'stop') { p.noNew = true; p.noNewAuto = true; toast('أُوقف الحفظ الجديد حتى تستقر المراجعة'); } else { p.cycle = Math.round(p.cycle * 1.5); toast('صارت دورة المراجعة ' + ar(p.cycle) + ' يومًا'); } delete P.days[hzD()]; hzSave(); return sheetHifz(rid); }
  if (k === 'rr') { hzRateRange(rid, +v, +x, +b.dataset.r); toast('سُجّلت نتيجة التسميع'); return sheetHifz(rid); }
  if (k === 'edit') return hzWizard(rid, v);
  if (k === 'pause' || k === 'resume') { const p = P.plans.find((y) => y.id === v); if (k === 'resume') P.plans.forEach((y) => (y.paused = y.id !== v)); else p.paused = true; delete P.days[hzD()]; hzSave(); return sheetHifz(rid); }
  if (k === 'del') { P.plans = P.plans.filter((y) => y.id !== v); hzSave(); return sheetHifz(rid); }
  if (k === 'save') {
    if (!HZW.week.length) return toast('اختر يومًا واحدًا على الأقل');
    HZW.known = hzWizKnown(g); HZW.week.sort();
    const i = P.plans.findIndex((y) => y.id === HZW.id); P.plans.forEach((y) => (y.paused = true)); HZW.paused = false;
    if (i >= 0) P.plans[i] = HZW; else P.plans.unshift(HZW);
    delete P.days[hzD()]; hzSave(); toast('حُفظت الخطة'); return sheetHifz(rid);
  }
  const T = P.days[hzD()]; if (!T) return;
  if (k === 'go') return hzOpen(rid, T.tasks[+v]);
  if (k === 'rate') return hzRateSheet(rid, +v);
  if (k === 'r') { hzRate(rid, T.tasks[+v], +x); return sheetHifz(rid); }
}, true);
$('sheet').addEventListener('change', async (e) => {
  const t = e.target; if (t.id === 'hzRw') return sheetHifz(t.value);
  if (t.dataset.hzst && HZW) { HZW.steps[t.dataset.hzst] = Math.max(0, +t.value || 0); return; }
  const k = t.dataset.hzw; if (!k || !HZW) return; const g = await hzGeo(HZW.rid);
  if (k === 'fs' || k === 'fa') { const s = k === 'fs' ? +t.value : g.ay[HZW.from || 0][0], a = k === 'fa' ? Math.max(1, +t.value) : 1; HZW.from = g.idx(s, a); HZW.pos = 0; if (k === 'fs') hzWizDraw(g); return; }
  HZW[k] = ['amt', 'cycle', 'min', 'mpp'].includes(k) ? Math.max(1, +t.value || 1) : t.value;
  if (k === 'dir') { HZW.pos = 0; HZW.from = 0; } if (k === 'kind' || k === 'dir') hzWizDraw(g);
}, true);

// ===== المرحلة الثانية: وضع الحفظ داخل صفحة المصحف نفسه =====
// HS (var: تُقرأ أثناء الرسم الأول قبل تعريفها) — جلسة واحدة: مقطع الواجب [a,b) في مصحف الرواية، والآية الحالية، والمرحلة وعدّادها
var HS = null;
const HZ_ST = [['listen', 'الاستماع'], ['read', 'القراءة بالنظر'], ['recite', 'التسميع غيبًا'], ['link', 'ربط الآيات'], ['full', 'تسميع المقطع كاملًا']];
const HZ_STD = { listen: 3, read: 5, recite: 3, link: 3, full: 3 };
const HZ_ERR = ['نسيان الكلمة', 'استبدال كلمة', 'إسقاط كلمة', 'تقديم أو تأخير', 'تكرار كلمة', 'خطأ في الحركة', 'خطأ تجويدي', 'خطأ في الرواية', 'خطأ في المتشابهات', 'خطأ في ربط الآيات', 'ملاحظة خاصة'];
// غلاف كل كلمة أثناء الجلسة: ما خارج المقطع خافت، والمخفي يُكشف بالتلميح أو بلمسه
function hzW(key, w, html, tk) {
  if (!HS || !HS.on) return html;
  if (!HS.set.has(key)) return '<span class="hzdim">' + html + '</span>';
  const cur = key === HS.keys[HS.i - HS.a], hid = HS.hid.has(key) && !HS.rev.has(w);
  const c = 'hzw' + (cur ? ' hzc' : '') + (HS.err.has(key + '|' + w) ? ' hze' : '');
  if (!hid) return '<span class="' + c + '" data-hw="' + w + '" data-k="' + key + '">' + html + '</span>';
  if (HS.h1.has(w) && tk) return '<span class="' + c + ' hzh1" data-hw="' + w + '" data-k="' + key + '">' + esc(farshKey(tk).replace(/[^ء-ي]/g, '').charAt(0)) + 'ـ</span>';
  return '<span class="' + c + ' hzh" data-hw="' + w + '" data-k="' + key + '">' + html + '</span>';
}
async function hzBegin(rid, t) {
  const g = await hzGeo(rid), plan = hzProf(rid).plans.find((x) => !x.paused) || {}, keys = [];
  for (let i = t.a; i < t.b; i++) keys.push(g.key(i));
  HS = { on: true, rid, t, a: t.a, b: t.b, i: t.a, keys, set: new Set(keys), hid: new Set(), rev: new Set(), h1: new Set(), err: new Set(), hints: [0, 0, 0], errs: 0,
    steps: Object.assign({}, HZ_STD, plan.steps || {}), stage: t.type === 'new' ? 'listen' : 'full', cnt: 0, rec: null };
  if (HS.stage === 'listen' && !audOn()) HS.stage = 'read';
  hzStage(HS.stage); hzBar();
}
function hzStage(s) {
  HS.stage = s; HS.cnt = 0; HS.rev.clear(); HS.h1.clear(); audStop();
  const cur = HS.keys[HS.i - HS.a];
  HS.hid = new Set(s === 'recite' ? [cur] : s === 'link' ? HS.keys.slice(0, HS.i - HS.a + 1) : s === 'full' ? HS.keys : []);
  const k0 = s === 'full' || s === 'link' ? HS.keys[0] : cur, p = HZG[HS.rid].pg[HZG[HS.rid].idx(...k0.split(':').map(Number))];
  if (p !== st.page) go(p); else render();
  if (s === 'listen') hzListen();
  hzBar();
}
function hzListen(all) {
  if (!audOn()) return toast('لا تلاوة مسجّلة لهذه الرواية في التطبيق');
  const k = all ? HS.keys[0] : HS.keys[HS.i - HS.a], [s, a] = k.split(':').map(Number), [, a2] = (all ? HS.keys[HS.keys.length - 1] : k).split(':').map(Number);
  AUD.s = s; AUD.f = a; AUD.t = s === +HS.keys[HS.keys.length - 1].split(':')[0] ? a2 : nAy(s); AUD.rep = HS.stage === 'listen' ? Math.max(1, HS.steps.listen - HS.cnt) : 1; audStart(k);
}
// كل انتهاء لآخر ملف من الآية في مرحلة الاستماع يُعدّ مرة
[AUD.a, AUD.b].forEach((x) => x.addEventListener('ended', () => { if (HS && HS.on && HS.stage === 'listen' && AUD.i === AUD.L.length - 1) setTimeout(() => hzCount(), 0); }));
function hzCount() { HS.cnt++; if (HS.cnt >= HS.steps[HS.stage]) return hzNextStage(); hzBar(); }
function hzNextStage() {
  const order = HS.t.type === 'new' ? ['listen', 'read', 'recite', 'link'] : [], last = HS.i === HS.b - 1;
  if (HS.stage === 'full') return hzFinish();
  let k = order.indexOf(HS.stage) + 1;
  while (k < order.length && ((order[k] === 'link' && HS.i === HS.a) || (order[k] === 'listen' && !audOn()))) k++;
  if (k < order.length) return hzStage(order[k]);
  if (!last) { HS.i++; return hzStage(audOn() ? 'listen' : 'read'); }
  hzStage('full');
}
function hzMove(d) { const i = HS.i + d; if (i < HS.a || i >= HS.b) return; HS.i = i; hzStage(HS.t.type === 'new' ? (audOn() ? 'listen' : 'read') : HS.stage); }
// التلميحات: ١ الحرف الأول من الكلمة التالية المخفية، ٢ الكلمة نفسها، ٣ الآية كاملة
function hzHint(lv) {
  const ws = [...document.querySelectorAll('#page .hzh, #page .hzh1')]; if (!ws.length) return toast('لا كلمات مخفية');
  const first = ws.find((e) => HS.keys.indexOf(e.dataset.k) >= 0); const w = +first.dataset.hw, k = first.dataset.k;
  HS.hints[lv - 1]++;
  if (lv === 1) { if (HS.h1.has(w)) HS.rev.add(w); else HS.h1.add(w); }
  else if (lv === 2) HS.rev.add(w);
  else document.querySelectorAll('#page [data-k="' + k + '"][data-hw]').forEach((e) => HS.rev.add(+e.dataset.hw));
  render(); hzBar();
}
document.addEventListener('click', (e) => {
  if (!HS || !HS.on) return; const x = e.target.closest('#page .hzh, #page .hzh1'); if (!x) return;
  e.stopImmediatePropagation(); e.preventDefault(); HS.rev.add(+x.dataset.hw); HS.hints[1]++; render(); hzBar();
}, true);
// تسجيل الخطأ بالضغط المطوّل على الكلمة
let HZLP = null, HZLPF = 0;
document.addEventListener('click', (e) => { if (Date.now() - HZLPF < 700 && e.target.closest && e.target.closest('#page')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
document.addEventListener('pointerdown', (e) => {
  if (!HS || !HS.on) return; const x = e.target.closest && e.target.closest('#page [data-hw]'); if (!x) return;
  const p0 = [e.clientX, e.clientY]; clearTimeout(HZLP);
  HZLP = setTimeout(() => { HZLP = null; HZLPF = Date.now(); if (navigator.vibrate) navigator.vibrate(15); hzErrSheet(x.dataset.k, +x.dataset.hw); }, 600);
  const stop = (ev) => { if (ev.type !== 'pointermove' || Math.hypot(ev.clientX - p0[0], ev.clientY - p0[1]) > 10) { clearTimeout(HZLP); ['pointerup', 'pointercancel', 'pointermove'].forEach((t) => document.removeEventListener(t, stop)); } };
  ['pointerup', 'pointercancel', 'pointermove'].forEach((t) => document.addEventListener(t, stop));
});
function hzErrSheet(k, w) {
  const [s, a] = k.split(':');
  openSheet(head('تسجيل خطأ') + '<div class="hz"><p class="note">' + esc(B.suras[s - 1].name) + ' · الآية ' + ar(a) + ' · ' + esc(hzName(HS.rid)) + '</p>' +
    HZ_ERR.map((n, i) => '<button class="opt" data-hze="' + k + '|' + w + '|' + i + '"><span>' + n + '</span></button>').join('') + '</div>');
}
$('sheet').addEventListener('click', (e) => {
  const b = e.target.closest('[data-hze]'); if (!b) return; e.stopImmediatePropagation();
  const [k, w, ty] = b.dataset.hze.split('|'), P = hzProf(HS.rid), id = k + '|' + w, d = hzD();
  const E = (P.err ||= {})[id] ||= { k, w: +w, t: [], n: 0, first: d, lvl: 1 };
  E.n++; E.last = d; E.lvl = 1; E.next = hzAdd(d, 1); if (!E.t.includes(+ty)) E.t.push(+ty);
  HS.err.add(id); HS.errs++; hzSave(); closeSheet(); render(); hzBar(); toast('سُجّل الخطأ: ' + HZ_ERR[+ty]);
}, true);
// تسجيل صوت المستخدم: آخر تسجيل لكل آية محفوظ على الجهاز (IndexedDB) ولا يُرفع إلى أي خدمة
const hzDB = () => new Promise((ok, no) => { const r = indexedDB.open('q10', 1); r.onupgradeneeded = () => r.result.createObjectStore('rec'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function hzRecPut(id, blob) { const db = await hzDB(); return new Promise((ok) => { const tx = db.transaction('rec', 'readwrite'); blob ? tx.objectStore('rec').put(blob, id) : tx.objectStore('rec').delete(id); tx.oncomplete = ok; tx.onerror = ok; }); }
async function hzRecGet(id) { const db = await hzDB(); return new Promise((ok) => { const r = db.transaction('rec').objectStore('rec').get(id); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); }
const hzRecId = () => HS.rid + '|' + (HS.stage === 'full' ? HS.keys[0] + '-' + HS.keys[HS.keys.length - 1] : HS.keys[HS.i - HS.a]);
async function hzRec() {
  if (HS.rec) { HS.rec.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) return toast('التسجيل غير مدعوم في هذا المتصفح');
  try { const sm = await navigator.mediaDevices.getUserMedia({ audio: true }), mr = new MediaRecorder(sm), ch = [], id = hzRecId();
    mr.ondataavailable = (e) => ch.push(e.data);
    mr.onstop = async () => { sm.getTracks().forEach((t) => t.stop()); HS.rec = null; await hzRecPut(id, new Blob(ch, { type: mr.mimeType || 'audio/webm' })); toast('حُفظ تسجيلك'); hzBar(); };
    audStop(); mr.start(); HS.rec = mr; hzBar();
  } catch (e) { toast('اسمح باستخدام الميكروفون ثم أعد المحاولة'); }
}
async function hzRecPlay() { const b = await hzRecGet(hzRecId()); if (!b) return toast('لا تسجيل لهذا الموضع بعد'); const u = URL.createObjectURL(b), x = new Audio(u); x.onended = () => URL.revokeObjectURL(u); x.play().catch(() => toast('تعذّر التشغيل')); }
async function hzRecDel() { await hzRecPut(hzRecId(), null); toast('حُذف التسجيل'); }
// اقتراح التقييم من الأخطاء والتلميحات، والتقييم نفسه صريح من المستخدم
function hzFinish() {
  audStop(); const H = HS.hints[0] * 0.5 + HS.hints[1] + HS.hints[2] * 3, x = HS.errs + H, sug = x === 0 ? 4 : x <= 1 ? 3 : x <= 3 ? 2 : x <= 6 ? 1 : 0;
  const T = hzProf(HS.rid).days[hzD()], k = T ? T.tasks.findIndex((t) => t.id === HS.t.id && !t.done) : -1, rid = HS.rid;
  HS.on = false; hzBar(); render();
  if (HS.t.type === 'test') { sheetBack = () => sheetHifz(rid); openSheet(head('نتيجة التسميع') + '<div class="hz"><p class="note">' + esc(hzLbl(HZG[rid], HS.a, HS.b)) + ' · أخطاء ' + ar(HS.errs) + ' · تلميحات ' + ar(HS.hints.reduce((p, q) => p + q, 0)) + '</p>' + HZ_LV.map(([n, c], i) => '<button class="opt hzrt' + (i === sug ? ' sug' : '') + '" data-hz="rr:' + HS.a + ':' + HS.b + '" data-r="' + i + '"><span><i style="background:' + c + '"></i>' + n + '</span></button>').join('') + '</div>'); return; }
  if (k < 0) return toast('انتهت الجلسة');
  hzRateSheet(rid, k); const b = document.querySelector('#sheet [data-hz="r:' + k + ':' + sug + '"]'); if (b) { b.classList.add('sug'); b.insertAdjacentHTML('beforeend', '<small>مقترح: أخطاء ' + ar(HS.errs) + ' · تلميحات ' + ar(HS.hints.reduce((p, q) => p + q, 0)) + '</small>'); }
}
function hzBar() {
  let bar = $('hzBar'); if (!HS || !HS.on) { if (bar) bar.remove(); document.body.classList.remove('hzOn'); return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'hzBar'; document.body.append(bar); }
  document.body.classList.add('hzOn');
  const g = HZG[HS.rid], nm = HZ_ST.find((x) => x[0] === HS.stage)[1], n = HS.steps[HS.stage], k = HS.keys[HS.i - HS.a], [s, a] = k.split(':');
  const sp = [0.75, 1, 1.25, 1.5].map((v) => '<option value="' + v + '"' + (AUD.rate === v ? ' selected' : '') + '>' + ar(v) + '×</option>').join('');
  bar.innerHTML = '<div class="hzb1"><b>' + nm + '</b><span>' + (HS.stage === 'full' ? esc(hzLbl(g, HS.a, HS.b)) : esc(B.suras[s - 1].name) + ' ' + ar(a) + ' · ' + ar(HS.i - HS.a + 1) + '/' + ar(HS.b - HS.a)) + '</span><span class="hzct">' + ar(HS.cnt) + ' / ' + ar(n) + '</span><button data-hb="x" aria-label="إغلاق">×</button></div>' +
    '<div class="hzb2"><button data-hb="prev" aria-label="الآية السابقة">‹</button><button class="pri" data-hb="cnt">' + (HS.stage === 'listen' ? 'استمعت +١' : 'تمّت +١') + '</button><button data-hb="next" aria-label="الآية التالية">›</button><button data-hb="redo">أعد</button><button data-hb="skip">تخطَّ</button><button data-hb="end">إنهاء</button></div>' +
    '<div class="hzb2">' + (audOn() ? '<button data-hb="play">▶ الآية</button><button data-hb="playall">▶ المقطع</button><select data-hb="rate">' + sp + '</select>' : '') +
    '<button data-hb="h1">حرف</button><button data-hb="h2">كلمة</button><button data-hb="h3">آية</button><button data-hb="hide">' + (HS.hid.size ? 'أظهر' : 'أخفِ') + '</button>' +
    '<button data-hb="rec" class="' + (HS.rec ? 'on' : '') + '">' + (HS.rec ? '■ إيقاف' : '● سجّل') + '</button><button data-hb="me">تسجيلي</button><button data-hb="del">حذف</button><button data-hb="col" class="' + (SET.col ? 'on' : '') + '">الألوان</button></div>' +
    '<div class="hzb3">اضغط مطوّلًا على كلمة لتسجيل خطأ · المسها لكشفها</div>';
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('#hzBar [data-hb]'); if (!b || b.tagName === 'SELECT') return; const k = b.dataset.hb;
  if (k === 'x') { HS.on = false; audStop(); hzBar(); return render(); }
  if (k === 'cnt') return hzCount();
  if (k === 'next' || k === 'prev') return hzMove(k === 'next' ? 1 : -1);
  if (k === 'redo') return hzStage(HS.stage);
  if (k === 'skip') return hzNextStage();
  if (k === 'end') return hzFinish();
  if (k === 'play' || k === 'playall') return hzListen(k === 'playall');
  if (/^h[123]$/.test(k)) return hzHint(+k[1]);
  if (k === 'hide') { HS.hid = HS.hid.size ? new Set() : new Set(HS.stage === 'full' || HS.stage === 'link' ? HS.keys.slice(0, HS.stage === 'full' ? HS.keys.length : HS.i - HS.a + 1) : [HS.keys[HS.i - HS.a]]); HS.rev.clear(); render(); return hzBar(); }
  if (k === 'rec') return hzRec();
  if (k === 'me') return hzRecPlay();
  if (k === 'del') return hzRecDel();
  if (k === 'col') { SET.col = !SET.col; LS.set('col', SET.col); try { kcUI(); } catch (er) {} render(); return hzBar(); }
});
document.addEventListener('change', (e) => { if (e.target.matches && e.target.matches('#hzBar select[data-hb="rate"]')) { AUD.rate = +e.target.value; LS.set('arate', AUD.rate); AUD.a.playbackRate = AUD.rate; } });

// ===== المرحلة الثالثة: الاختبارات، مراجعة الأخطاء، المتشابهات، الإحصائيات والخريطة، الانقطاع، التذكير =====
// كلمات الآية للعرض (بلا علامات الوقف ولا البسملة المضمومة) وموضع أول كلمة منها بترقيم كلمات المصحف
function hzToks(g, i) {
  const [s, a, t] = g.ay[i], base = g.ay === B.ayahs, re = base ? MARK : QM, skip = a === 1 && s !== 1 && s !== 9 && (base || (mushafCache[RWS.get(g.rid).mushaf] || {}).bsmInText) ? 4 : 0;
  const L = []; let n = 0; for (const tk of t.split(' ')) { if (!tk || re.test(tk)) continue; if (n++ < skip) continue; L.push(tk); }
  return { L, w0: (base ? ayahStart[i] : g.qs[i]) + skip };
}
const hzTx = (g, i) => esc(hzToks(g, i).L.join(' '));
// مستوى كل آية: −١ غير محفوظة، والمحفوظ سابقًا «جيد» حتى يُقيَّم، والمقاطع بمستواها
function hzLevels(rid, g) {
  const P = hzProf(rid), L = new Int8Array(g.n).fill(-1);
  for (const p of P.plans) for (const [a, b] of p.known || []) for (let i = a; i < b; i++) L[i] = 3;
  for (const s of P.seg) for (let i = s.a; i < s.b; i++) L[i] = s.lvl;
  return L;
}
// تخفيض المستوى بنتيجة اختبار أو تسميع: النسيان يعيد المقطع إلى التثبيت
function hzRateRange(rid, a, b, r) {
  const P = hzProf(rid), d = hzD(); let hit = false;
  for (const s of P.seg) if (s.a < b && s.b > a) { hit = true; s.lvl = r; if (r <= 1) { s.step = 1; s.born = d; s.next = hzAdd(d, 1); } else if (r === 2 && s.next > hzAdd(d, 1)) s.next = hzAdd(d, 1); }
  if (!hit && r <= 1) P.seg.push({ id: Date.now().toString(36), a, b, born: d, step: 1, lvl: r, next: hzAdd(d, 1), n: 1, back: 1 });
  hzSave();
}
// ----- الاختبارات -----
const HZ_TT = [['complete', 'إكمال الآية'], ['missing', 'إكمال الكلمات الناقصة'], ['next', 'معرفة الآية التالية'], ['prev', 'معرفة الآية السابقة'], ['page', 'بدايات الصفحات'], ['sura', 'بدايات السور'], ['rub', 'بدايات الأرباع والأحزاب'],
  ['random', 'مواضع عشوائية من المحفوظ'], ['mt', 'المتشابهات اللفظية'], ['err', 'مواضع الأخطاء السابقة'], ['all', 'اختبار شامل'], ['rec', 'تسميع (آية، مقطع، صفحة، سورة، جزء)']];
const HZT = LS.get('hzt', { type: 'complete', scope: 'mem', n: 10, lv: 2, recU: 'page' });
async function sheetHzTest(rid) {
  if (!featureOn('memorization')) { return toast('هذه الميزة غير متاحة حاليًا'); }
  const g = await hzGeo(rid), sel = (k, o) => '<select data-hzt="' + k + '">' + o.map(([v, n]) => '<option value="' + v + '"' + (String(HZT[k]) === String(v) ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>';
  sheetBack = () => sheetHifz(rid);
  let h = head('اختبار الحفظ · ' + esc(hzName(rid))) + '<div class="hz"><div class="grp"><div class="opt"><span>نوع الاختبار</span>' + sel('type', HZ_TT.filter(([k]) => k !== 'mt' || mtOk())) + '</div>';
  h += '<div class="opt"><span>النطاق</span>' + sel('scope', [['mem', 'المحفوظ كله'], ['weak', 'الضعيف فقط']].concat(Array.from({ length: 30 }, (_, k) => ['j' + (k + 1), 'الجزء ' + ar(k + 1)])).concat(B.suras.map((s, k) => ['s' + (k + 1), 'سورة ' + s.name]))) + '</div>';
  if (HZT.type === 'rec') h += '<div class="opt"><span>مقدار التسميع</span>' + sel('recU', [['ayah', 'آية'], ['seg', 'خمس آيات'], ['page', 'صفحة'], ['sura', 'سورة'], ['juz', 'جزء']]) + '</div>';
  else h += '<div class="opt"><span>عدد الأسئلة</span>' + sel('n', [[5, '٥'], [10, '١٠'], [20, '٢٠'], [30, '٣٠']]) + '</div><div class="opt"><span>الصعوبة</span>' + sel('lv', [[1, 'سهل'], [2, 'متوسط'], [3, 'صعب']]) + '</div>';
  h += '</div><button class="btn" data-hzq="start" style="width:100%">ابدأ</button><p class="note">تُقدَّم المواضع التي كثر فيها خطؤك. أجب من حفظك ثم اكشف وقيّم نفسك.</p></div>';
  openSheet(h);
}
const mtOk = () => typeof mtFind === 'function';
function hzScope(rid, g) {
  const L = hzLevels(rid, g), out = [], sc = HZT.scope;
  let a = 0, b = g.n; if (sc[0] === 'j') { const j = +sc.slice(1); a = g.juz[j - 1]; b = j < 30 ? g.juz[j] : g.n; } else if (sc[0] === 's') [a, b] = g.suraRange(+sc.slice(1));
  for (let i = a; i < b; i++) if (sc === 'mem' ? L[i] >= 0 : sc === 'weak' ? L[i] >= 0 && L[i] <= 2 : true) out.push(i);
  return out;
}
function hzPick(rid, list, n) { // سحب موزون: مواضع الأخطاء والضعيف أولى
  const P = hzProf(rid), g = HZG[rid], L = hzLevels(rid, g), E = new Set(Object.values(P.err || {}).map((e) => e.k)), w = list.map((i) => 1 + (E.has(g.key(i)) ? 4 : 0) + (L[i] >= 0 && L[i] <= 2 ? 2 : 0)), out = [];
  const pool = list.slice(), ww = w.slice(); while (out.length < n && pool.length) { let t = Math.random() * ww.reduce((x, y) => x + y, 0), k = 0; while ((t -= ww[k]) > 0 && k < ww.length - 1) k++; out.push(pool[k]); pool.splice(k, 1); ww.splice(k, 1); }
  return out;
}
let HQ = null;
async function hzTestStart(rid) {
  const g = await hzGeo(rid), sc = hzScope(rid, g), P = hzProf(rid);
  if (HZT.type === 'rec') { // تسميع داخل المصحف بجلسة الحفظ نفسها
    if (!sc.length) return toast('لا محفوظ في هذا النطاق');
    const i = sc[Math.floor(Math.random() * sc.length)], u = HZT.recU; let a = i, b = i + 1;
    if (u === 'seg') b = Math.min(g.n, i + 5); else if (u === 'page') { a = i; while (a > 0 && g.pg[a - 1] === g.pg[i]) a--; b = i; while (b < g.n && g.pg[b] === g.pg[i]) b++; }
    else if (u === 'sura') [a, b] = g.suraRange(g.sura(i)); else if (u === 'juz') { let j = 0; g.juz.forEach((x, k) => { if (x <= i) j = k; }); a = g.juz[j]; b = j < 29 ? g.juz[j + 1] : g.n; }
    closeSheet(); if (RWV.id !== rid) await openRw(rid); setMode('show'); go(g.pg[a]);
    return hzBegin(rid, { type: 'test', id: 'test:' + a + '-' + b, a, b });
  }
  const T = HZT.type === 'all' ? null : HZT.type, Q = [], types = ['complete', 'missing', 'next', 'prev', 'random'].concat(mtOk() ? ['mt'] : []);
  if (T === 'err') { for (const E of Object.values(P.err || {}).sort((x, y) => y.n - x.n)) { const [s, a] = E.k.split(':').map(Number), i = g.idx(s, a); if (g.key(i) === E.k) Q.push({ t: 'err', i, E }); } Q.splice(HZT.n); }
  else if (T === 'mt') { const L0 = hzPick(rid, sc, Math.min(sc.length, 300)); for (const i of L0) { if (hzMtOf(g, i) != null) Q.push({ t: 'mt', i }); if (Q.length >= HZT.n) break; } }
  else if (T === 'page' || T === 'sura' || T === 'rub') {
    const S = new Set(sc), st0 = T === 'sura' ? Array.from({ length: 114 }, (_, k) => g.suraRange(k + 1)[0]) : T === 'rub' ? g.rub : Array.from({ length: 604 }, (_, p) => { for (let i = 0; i < g.n; i++) if (g.pg[i] === p + 1) return i; return -1; });
    const c = []; st0.forEach((i, k) => { if (i >= 0 && S.has(i)) c.push([i, k]); }); for (const x of c.sort(() => Math.random() - 0.5).slice(0, HZT.n)) Q.push({ t: T, i: x[0], k: x[1] });
  } else for (const i of hzPick(rid, sc, HZT.n)) { const t = T || types[Math.floor(Math.random() * types.length)]; Q.push({ t, i }); }
  const ok = Q.filter((q) => (q.t !== 'next' || q.i + 1 < g.n) && (q.t !== 'prev' || q.i > 0) && (q.t !== 'mt' || hzMtOf(g, q.i)));
  if (!ok.length) return toast(sc.length ? 'لا أسئلة مناسبة في هذا النطاق' : 'لا محفوظ في هذا النطاق؛ حدّد المحفوظ في الخطة أو اختر جزءًا أو سورة');
  HQ = { rid, Q: ok, k: 0, ok: 0, bad: [], hint: 0 }; hzQShow(false);
}
const hzMtW = (hi) => { const V = vFlat(); return V.w.slice(V.st[hi], hi + 1 < V.st.length ? V.st[hi + 1] : V.w.length); };
function hzMtOf(g, i) { if (g.ay !== B.ayahs && !ayahIdx.has(g.key(i))) return null; const hi = ayahIdx.get(g.key(i)), R = mtFind(hzMtW(hi), hi); return R.length ? R[0][0] : null; }
function hzQShow(rev) {
  const { rid, Q, k } = HQ, g = HZG[rid], q = Q[k], [s, a] = g.ay[q.i], nm = B.suras[s - 1].name, lv = HZT.lv, T = hzToks(g, q.i);
  let ask = '', ans = '';
  const part = (n) => esc(T.L.slice(0, n).join(' '));
  if (q.t === 'complete') { const n = Math.max(1, Math.min(T.L.length - 1, [4, 2, 1][lv - 1])); ask = 'أكمل الآية: ' + nm + ' ' + ar(a); ans = '<div class="qtt">' + part(n) + ' <span class="qtr">' + (rev ? esc(T.L.slice(n).join(' ')) : '…') + '</span></div>'; }
  else if (q.t === 'missing') { q.m ||= T.L.map((_, j) => j > 0 && Math.random() < [0.25, 0.4, 0.6][lv - 1]); ask = 'أكمل الكلمات الناقصة: ' + nm + ' ' + ar(a); ans = '<div class="qtt">' + T.L.map((x, j) => (q.m[j] ? (rev ? '<span class="qtr">' + esc(x) + '</span>' : '<span class="hzgap">……</span>') : esc(x))).join(' ') + '</div>'; }
  else if (q.t === 'next' || q.t === 'prev') { const o = q.i + (q.t === 'next' ? 1 : -1), [s2, a2] = g.ay[o]; ask = (q.t === 'next' ? 'ما الآية التالية؟ ' : 'ما الآية السابقة؟ ') + nm + ' ' + ar(a); ans = '<div class="qtt">' + hzTx(g, q.i) + '</div>' + (rev ? '<div class="qtt qtr">' + hzTx(g, o) + '<small> (' + esc(B.suras[s2 - 1].name) + ' ' + ar(a2) + ')</small></div>' : ''); }
  else if (q.t === 'page' || q.t === 'sura' || q.t === 'rub') { ask = q.t === 'page' ? 'بداية الصفحة ' + ar(g.pg[q.i]) : q.t === 'sura' ? 'بداية سورة ' + nm : (q.k % 4 ? ['', 'ربع', 'نصف', 'ثلاثة أرباع'][q.k % 4] + ' الحزب ' : 'الحزب ') + ar(Math.floor(q.k / 4) + 1); ans = rev ? '<div class="qtt">' + hzTx(g, q.i) + '<small> (' + nm + ' ' + ar(a) + ')</small></div>' : '<div class="qtt">…</div>'; }
  else if (q.t === 'random') { ask = 'من حفظك: أكمل من هذا الموضع'; ans = '<div class="qtt">' + hzTx(g, q.i) + '<small> (' + nm + ' ' + ar(a) + ')</small></div>' + (rev ? '<div class="qtt qtr">' + [1, 2].filter((d) => q.i + d < g.n).map((d) => hzTx(g, q.i + d)).join(' ۝ ') + '</div>' : ''); }
  else if (q.t === 'mt') { const j = hzMtOf(g, q.i), [s2, a2, t2] = B.ayahs[j]; ask = 'المتشابه: ميّز آية ' + nm + ' ' + ar(a) + ' عن نظيرتها في ' + B.suras[s2 - 1].name; ans = rev ? '<div class="qtt">' + hzTx(g, q.i) + '</div><div class="qtt">' + esc(qtWords(j).join(' ')) + '<small> (' + esc(B.suras[s2 - 1].name) + ' ' + ar(a2) + ')</small></div>' : '<div class="qtt">' + part(2) + ' …</div>'; }
  else if (q.t === 'err') { const r = q.E.w - T.w0; ask = 'موضع خطأ سابق (' + q.E.t.map((x) => HZ_ERR[x]).join('، ') + '): ' + nm + ' ' + ar(a); ans = '<div class="qtt">' + T.L.map((x, j) => (j === r && !rev ? '<span class="hzgap">……</span>' : j === r ? '<span class="qtr">' + esc(x) + '</span>' : esc(x))).join(' ') + '</div>'; }
  let h = head('اختبار الحفظ') + '<div class="qt"><div class="qtp">السؤال ' + ar(k + 1) + ' من ' + ar(Q.length) + '<span>صحيح ' + ar(HQ.ok) + '</span></div><div class="qtc">' + esc(ask) + '</div>' + ans;
  h += rev ? '<div class="qtb"><button class="btn" data-hzq="ok">أصبت</button><button class="btn qtx" data-hzq="bad">أخطأت</button></div>' : '<button class="btn qtgo" data-hzq="show">أظهر الجواب</button>';
  sheetBack = () => sheetHzTest(rid); openSheet(h + '</div>');
}
function hzQEnd() {
  const { rid, Q } = HQ, g = HZG[rid], P = hzProf(rid);
  (P.tests ||= []).push([hzD(), HZT.type, Q.length, HQ.ok]); if (P.tests.length > 500) P.tests.shift(); hzSave();
  let h = head('نتيجة الاختبار') + '<div class="qt"><div class="qtres">' + ar(HQ.ok) + ' / ' + ar(Q.length) + '</div>';
  if (HQ.bad.length) h += '<div class="qtl">مواضع تحتاج مراجعة (خُفّض مستواها وجُدولت غدًا)</div><div class="lst">' + HQ.bad.map((i) => { const [s, a] = g.ay[i]; return '<button class="it" data-hzg="' + s + ':' + a + '"><span>' + esc(B.suras[s - 1].name) + ' · الآية ' + ar(a) + '</span><span class="mt">ص ' + ar(g.pg[i]) + '</span></button>'; }).join('') + '</div>';
  sheetBack = () => sheetHifz(rid); openSheet(h + '<button class="btn o qtgo" data-hzq="again">اختبار آخر</button></div>');
}
$('sheet').addEventListener('click', (e) => {
  const b = e.target.closest('[data-hzq]'); if (!b) return; e.stopImmediatePropagation(); const k = b.dataset.hzq, rid = HZ.rid;
  if (k === 'start') return hzTestStart(rid);
  if (k === 'again') return sheetHzTest(rid);
  if (k === 'show') return hzQShow(true);
  if (k === 'ok' || k === 'bad') { const q = HQ.Q[HQ.k];
    if (k === 'ok') { HQ.ok++; if (q.t === 'mt') hzMtRate(rid, q.i, true); if (q.t === 'err') hzErrRate(rid, q.E, true); }
    else { HQ.bad.push(q.i); hzRateRange(rid, q.i, q.i + 1, 2); if (q.t === 'mt') hzMtRate(rid, q.i, false); if (q.t === 'err') hzErrRate(rid, q.E, false); }
    HQ.k++; return HQ.k < HQ.Q.length ? hzQShow(false) : hzQEnd(); }
}, true);
$('sheet').addEventListener('change', (e) => { const k = e.target.dataset && e.target.dataset.hzt; if (!k) return; HZT[k] = /^(n|lv)$/.test(k) ? +e.target.value : e.target.value; LS.set('hzt', HZT); if (k === 'type') sheetHzTest(HZ.rid); }, true);
// ----- مراجعة الأخطاء بجدول مستقل: تصحيح متكرر يباعد الموعد، والخطأ يقرّبه -----
const HZ_EI = [1, 1, 3, 7, 14, 30];
function hzErrRate(rid, E, ok) { const d = hzD(); if (ok) { E.lvl = Math.min(4, (E.lvl || 1) + 1); E.fix = d; E.next = hzAdd(d, HZ_EI[E.lvl + 1] || 30); } else { E.n++; E.last = d; E.lvl = 1; E.next = hzAdd(d, 1); } hzSave(); }
const hzErrDue = (rid) => Object.values(hzProf(rid).err || {}).filter((E) => !E.next || E.next <= hzD()).sort((x, y) => y.n - x.n);
// ----- المتشابهات: قائمة شخصية بجدول مراجعة مستقل (على نص حفص؛ في غيره بمواضعه نفسها) -----
function hzMtRate(rid, i, ok) { const P = hzProf(rid), k = HZG[rid].key(i); if (ok && !(P.mt && P.mt[k])) return; const M0 = (P.mt ||= {})[k] ||= { add: hzD(), lvl: 1, n: 0 }; M0.n++; M0.lvl = ok ? Math.min(4, M0.lvl + 1) : 1; M0.next = hzAdd(hzD(), ok ? HZ_EI[M0.lvl + 1] || 30 : 1); hzSave(); }
async function sheetHzMt(rid) {
  if (!featureOn('similarities')) { return toast('هذه الميزة غير متاحة حاليًا'); }
  const g = await hzGeo(rid), P = hzProf(rid), L = hzLevels(rid, g), mine = Object.entries(P.mt || {});
  sheetBack = () => sheetHifz(rid);
  let h = head('المتشابهات اللفظية') + '<div class="hz">';
  if (mine.length) h += '<div class="grp"><h3>قائمتي · ' + ar(mine.length) + '</h3>' + mine.map(([k, M0]) => { const [s, a] = k.split(':'); return '<div class="opt"><span>' + esc(B.suras[s - 1].name) + ' ' + ar(a) + '<small style="display:block;color:' + HZ_LV[M0.lvl][1] + '">' + HZ_LV[M0.lvl][0] + (M0.next ? ' · المراجعة ' + M0.next : '') + '</small></span><span class="hzb"><button class="btn o" data-hzm="go:' + k + '">قارن</button><button class="btn o" data-hzm="rm:' + k + '">إزالة</button></span></div>'; }).join('') + '</div>';
  h += '<button class="btn" data-hzm="test" style="width:100%">اختبرني في المتشابهات</button><div class="grp"><h3>مقترحة من محفوظك (المواضع التي أخطأت فيها أولًا)</h3><div id="hzMtS" class="opt">جارٍ البحث…</div></div></div>';
  openSheet(h);
  setTimeout(() => { const E = new Set(Object.values(P.err || {}).filter((x) => x.t.includes(8)).map((x) => x.k)), C = [];
    const mem = []; for (let i = 0; i < g.n; i++) if (L[i] >= 0) mem.push(i); mem.sort((x, y) => (E.has(g.key(y)) ? 1 : 0) - (E.has(g.key(x)) ? 1 : 0));
    for (const i of mem.slice(0, 400)) { if (P.mt && P.mt[g.key(i)]) continue; const j = hzMtOf(g, i); if (j != null) C.push([i, j]); if (C.length >= 25) break; }
    const box = $('hzMtS'); if (!box) return;
    box.outerHTML = C.length ? C.map(([i, j]) => { const [s, a] = g.ay[i], [s2, a2] = B.ayahs[j]; return '<div class="opt"><span>' + esc(B.suras[s - 1].name) + ' ' + ar(a) + ' ↔ ' + esc(B.suras[s2 - 1].name) + ' ' + ar(a2) + '</span><span class="hzb"><button class="btn o" data-hzm="go:' + s + ':' + a + '">قارن</button><button class="btn" data-hzm="add:' + s + ':' + a + '">أضف</button></span></div>'; }).join('') : '<div class="opt">لا متشابهات في المحفوظ الحالي</div>';
  }, 50);
}
$('sheet').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-hzm]'); if (!b) return; e.stopImmediatePropagation(); const [k, ...r] = b.dataset.hzm.split(':'), key = r.join(':'), rid = HZ.rid, P = hzProf(rid), g = await hzGeo(rid);
  if (k === 'add') { (P.mt ||= {})[key] = { add: hzD(), lvl: 1, n: 0, next: hzD() }; hzSave(); return sheetHzMt(rid); }
  if (k === 'rm') { delete P.mt[key]; hzSave(); return sheetHzMt(rid); }
  if (k === 'test') { const ks = Object.keys(P.mt || {}); if (!ks.length) return toast('أضف متشابهات إلى قائمتك أولًا'); HQ = { rid, Q: ks.map((x) => ({ t: 'mt', i: g.idx(...x.split(':').map(Number)) })).filter((q) => hzMtOf(g, q.i) != null).sort(() => Math.random() - 0.5), k: 0, ok: 0, bad: [] }; HZT.type = 'mt'; return HQ.Q.length ? hzQShow(false) : toast('لا نظائر لها'); }
  if (k === 'go') { const i = g.idx(...key.split(':').map(Number)), hi = ayahIdx.get(g.key(i)); const R = hi != null ? mtFind(hzMtW(hi), hi).slice(0, 6) : [];
    openSheet(head('المقارنة') + '<div class="mtl"><div class="mtr"><small>' + esc(B.suras[g.ay[i][0] - 1].name) + ' ' + ar(g.ay[i][1]) + ' · ' + esc(hzName(rid)) + '</small><span class="mtt">' + hzTx(g, i) + '</span></div>' + R.map(([j]) => { const qs = new Set(hzToks(g, i).L.map((x) => vLoose(vNorm(x)))); return '<button class="mtr" data-mti="' + j + '"><small>' + esc(B.suras[B.ayahs[j][0] - 1].name) + ' ' + ar(B.ayahs[j][1]) + ' · حفص</small><span class="mtt">' + qtWords(j).map((x) => (qs.has(vLoose(vNorm(x))) ? esc(x) : '<b>' + esc(x) + '</b>')).join(' ') + '</span></button>'; }).join('') + '</div>');
    sheetBack = () => sheetHzMt(rid); return; }
}, true);
// ----- الإحصائيات والخريطة اللونية (ألوان الإتقان منفصلة عن ألوان الأحكام) -----
async function sheetHzStats(rid) {
  const g = await hzGeo(rid), P = hzProf(rid), L = hzLevels(rid, g), S = hzStats(rid, g), plan = P.plans.find((x) => !x.paused) || P.plans[0];
  const col = (v) => (v < 0 ? '#e3e8ec' : HZ_LV[Math.round(v)][1]);
  const avg = (a, b) => { let n = 0, t = 0, m = 0; for (let i = a; i < b; i++) { n++; if (L[i] >= 0) { m++; t += L[i]; } } return m ? (m / n >= 0.5 ? t / m : Math.min(1, t / m)) : -1; };
  const suras = Array.from({ length: 114 }, (_, k) => { const [a, b] = g.suraRange(k + 1); let m = 0; for (let i = a; i < b; i++) if (L[i] >= 0) m++; return [k + 1, avg(a, b), m === b - a]; });
  const juzs = Array.from({ length: 30 }, (_, k) => { const a = g.juz[k], b = k < 29 ? g.juz[k + 1] : g.n; let m = 0; for (let i = a; i < b; i++) if (L[i] >= 0) m++; return [k + 1, avg(a, b), m === b - a]; });
  const days = new Set(P.log.map((x) => x[0])), sess = P.log.length, newPg = P.seg.filter((s) => !s.back).reduce((x, s) => x + hzPages(g, s.a, s.b), 0);
  const todayMur = (P.days[hzD()] || { tasks: [] }).tasks.filter((t) => t.type !== 'new').reduce((x, t) => x + t.pages, 0);
  let eta = '';
  if (plan && plan.kind === 'new') { const per = { ayah: 0.13, half: 0.5, page: 1, rub: 2.5, hizb: 10, juz: 20 }[plan.unit] * plan.amt * (plan.week.length / 7); const rem = 604 - S.pages; if (per > 0) { const dd = new Date(); dd.setDate(dd.getDate() + Math.ceil(rem / per)); eta = hzD(dd); } }
  let exp = ''; if (plan && plan.kind === 'new') { const st0 = new Date(parseInt(plan.id, 36)), el = Math.max(1, Math.floor((Date.now() - st0) / 864e5) + 1), want = el * (plan.week.length / 7) * ({ ayah: 0.13, half: 0.5, page: 1, rub: 2.5, hizb: 10, juz: 20 }[plan.unit] * plan.amt); exp = ar(Math.round((newPg / Math.max(0.01, want)) * 100)) + '٪ من المخطط'; }
  const weak = P.seg.filter((s) => s.lvl <= 1).slice(0, 8);
  sheetBack = () => sheetHifz(rid);
  let h = head('الإحصائيات · ' + esc(hzName(rid))) + '<div class="hz"><div class="stat"><div><b>' + ar(Math.round(S.pct)) + '٪</b><span>المحفوظ</span></div><div><b>' + ar(Math.round(S.avg * 100)) + '٪</b><span>الإتقان</span></div><div><b>' + ar(S.ay) + '</b><span>آية</span></div></div>';
  h += '<div class="stat"><div><b>' + ar(suras.filter((x) => x[2]).length) + '</b><span>سورة مكتملة</span></div><div><b>' + ar(juzs.filter((x) => x[2]).length) + '</b><span>جزء مكتمل</span></div><div><b>' + ar(days.size) + '</b><span>يوم التزام</span></div></div>';
  h += '<div class="stat"><div><b>' + ar(+newPg.toFixed(1)) + '</b><span>صفحة حفظ جديد</span></div><div><b>' + ar(+todayMur.toFixed(1)) + '</b><span>صفحة مراجعة اليوم</span></div><div><b>' + ar(sess) + '</b><span>جلسة</span></div></div>';
  h += '<div class="grp"><h3>الخطة</h3>' + (exp ? '<div class="opt"><span>الإنجاز مقارنة بالمخطط</span><b>' + exp + '</b></div>' : '') + (eta ? '<div class="opt"><span>التاريخ المتوقع لإتمام الحفظ</span><b>' + eta + '</b></div>' : '') + '<div class="opt"><span>الأخطاء المسجّلة</span><b>' + ar(Object.keys(P.err || {}).length) + '</b></div><div class="opt"><span>متشابهات في قائمتي</span><b>' + ar(Object.keys(P.mt || {}).length) + '</b></div></div>';
  h += '<div class="grp"><h3>خريطة الأجزاء</h3><div class="hzmap j">' + juzs.map(([k, v]) => '<i style="background:' + col(v) + '" title="الجزء ' + k + '">' + ar(k) + '</i>').join('') + '</div><h3>خريطة السور</h3><div class="hzmap">' + suras.map(([k, v]) => '<i style="background:' + col(v) + '" title="' + esc(B.suras[k - 1].name) + '" data-hzg="' + k + ':1"></i>').join('') + '</div>';
  h += '<div class="hzkey">' + HZ_LV.map(([n, c]) => '<span><i style="background:' + c + '"></i>' + n + '</span>').join('') + '</div></div>';
  if (weak.length) h += '<div class="grp"><h3>المواضع الأضعف</h3>' + weak.map((s) => '<button class="opt" data-hzg="' + g.key(s.a) + '"><span>' + esc(hzLbl(g, s.a, s.b)) + '</span><em style="font-style:normal;color:' + HZ_LV[s.lvl][1] + '">' + HZ_LV[s.lvl][0] + '</em></button>').join('') + '</div>';
  openSheet(h + '</div>');
}
// ----- الانقطاع: لا يُحذف شيء، ويُقترح الاستعادة التدريجية -----
function hzGap(rid) { const P = hzProf(rid), last = P.log.length ? P.log[P.log.length - 1][0] : null; return last ? hzDiff(last, hzD()) : 0; }
// ----- التذكير داخل التطبيق مرة في اليوم -----
setTimeout(async () => { try { const rid = HZ.rid; if (!rid || !hzProf(rid).plans.some((p) => !p.paused) || LS.get('hzRem', '') === hzD()) return; const T = await hzToday(rid), n = T.tasks.filter((t) => !t.done).length, e = hzErrDue(rid).length;
  if (n || e) { LS.set('hzRem', hzD()); toast('واجب الحفظ اليوم: ' + ar(n) + ' مهام' + (e ? ' و' + ar(e) + ' أخطاء للمراجعة' : '') + ' — من القائمة: الحفظ والنشاط', 5000); } } catch (er) {} }, 4000);

// ===== المرحلة الرابعة: الفروق بين الروايات، الجمع والأوجه، حفظ الشاطبية والدرّة =====
// البيانات من الشواهد نفسها (data/qiraat-index.json و data/mutun.json تُبنى منها عند النشر)، ولا تُنشأ بيانات بديلة
let QX = null, MTN = null;
const qxLoad = async () => QX || (QX = await getJSON('data/qiraat-index.json'));
const mtnLoad = async () => MTN || (MTN = await getJSON('data/mutun.json'));
const qxFace = (e, rid) => { const i = QX.ids.indexOf(rid), f = e[2].find(([, x]) => x.includes(i)); return f ? f[0] : null; };
const qxCat = (e) => (e[4] === 'f' ? 'الفرش' : e[1].replace(/^أصول:\s*/, '').split(/[«(:]/)[0].trim());
const qxWho = (ids) => ids.map((i) => hzName(QX.ids[i])).join('، ');
const qxId = (e) => e[0] + '|' + e[1];
const QS = LS.get('hzq', { from: 'hafs', to: 'warsh', scope: 'all', cat: 'all', per: 10, mtn: 'الشاطبية', mper: 3 });
const qsSave = () => LS.set('hzq', QS);
function qxScope(e) {
  const [s] = e[0].split(':').map(Number), sc = QS.scope;
  if (sc === 'all') return true; if (sc[0] === 's') return s === +sc.slice(1);
  if (sc[0] === 'j') { const j = +sc.slice(1), i = ayahIdx.get(e[0]); if (i == null) return false; return juzOf(i) === j; }
  return true;
}
const qxCatOk = (e) => QS.cat === 'all' || (QS.cat === 'f') === (e[4] === 'f');
const scopeOpts = () => [['all', 'القرآن كله']].concat(Array.from({ length: 30 }, (_, k) => ['j' + (k + 1), 'الجزء ' + ar(k + 1)])).concat(B.suras.map((s, k) => ['s' + (k + 1), 'سورة ' + s.name]));
const qsel = (k, o) => '<select data-qs="' + k + '">' + o.map(([v, n]) => '<option value="' + v + '"' + (String(QS[k]) === String(v) ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>';
const rwOpts = () => [...RWS.values()].filter((r) => r.status === 'ready' && r.id !== 'ashr').map((r) => [r.id, r.n]);
// ----- الوضع الثاني: حفظ الفروق بين روايتين -----
async function sheetHzDiff() {
  if (!featureOn('comparison')) { return toast('هذه الميزة غير متاحة حاليًا'); }
  openSheet(head('حفظ فروق القراءات') + '<div id="hzL">جارٍ التحميل…</div>'); sheetBack = () => sheetHifz(HZ.rid);
  try { await qxLoad(); } catch (e) { $('hzL').textContent = 'تعذّر التحميل'; return; }
  const L = QX.e.filter((e) => qxScope(e) && qxCatOk(e) && qxFace(e, QS.from) !== qxFace(e, QS.to) && qxFace(e, QS.to));
  const P = hzProf(QS.to), D = (P.qd ||= {}), d = hzD(), due = L.filter((e) => D[qxId(e)] && D[qxId(e)].next <= d), fresh = L.filter((e) => !D[qxId(e)]), known = L.length - fresh.length;
  let h = head('حفظ فروق القراءات') + '<div class="hz"><div class="grp"><div class="opt"><span>الرواية التي تحفظها</span>' + qsel('from', rwOpts()) + '</div><div class="opt"><span>الرواية التي تتعلمها</span>' + qsel('to', rwOpts()) + '</div>' +
    '<div class="opt"><span>النطاق</span>' + qsel('scope', scopeOpts()) + '</div><div class="opt"><span>النوع</span>' + qsel('cat', [['all', 'الأصول والفرش'], ['f', 'فرش الحروف'], ['u', 'الأصول (قاعدة لكل باب)']]) + '</div>' +
    '<div class="opt"><span>مواضع جديدة يوميًا</span>' + qsel('per', [[5, '٥'], [10, '١٠'], [20, '٢٠'], [40, '٤٠']]) + '</div></div>';
  h += '<div class="stat"><div><b>' + ar(L.length) + '</b><span>موضع خلاف</span></div><div><b>' + ar(known) + '</b><span>تعلّمتها</span></div><div><b>' + ar(due.length) + '</b><span>مستحقة</span></div></div>';
  h += '<div class="hzgrid"><button data-qx="learn">' + ic(IC.book) + '<b>تعلّم ' + ar(Math.min(QS.per, fresh.length)) + '</b></button><button data-qx="due">' + ic(IC.cal) + '<b>راجع ' + ar(due.length) + '</b></button><button data-qx="test">' + ic(IC.quiz) + '<b>اختبرني</b></button></div>';
  h += '<div class="grp"><h3>المواضع (' + esc(hzName(QS.from)) + ' ← ' + esc(hzName(QS.to)) + ')</h3>' + L.slice(0, 60).map((e) => { const [s, a] = e[0].split(':'), m = D[qxId(e)];
    return '<button class="printEntry" data-qxe="' + QX.e.indexOf(e) + '"><small>' + esc(B.suras[s - 1].name) + ' · ' + ar(a) + ' · ' + esc(qxCat(e)) + (e[5] > 1 ? ' · ' + ar(e[5]) + ' موضعًا' : '') + '</small><b>' + esc(e[1].replace(/^أصول:\s*/, '')) + '</b><span>' + esc(hzName(QS.from)) + ': ' + esc(qxFace(e, QS.from) || '—') + '<br>' + esc(hzName(QS.to)) + ': <b>' + esc(qxFace(e, QS.to)) + '</b>' + (m ? ' · <em style="color:' + HZ_LV[m.lvl][1] + '">' + HZ_LV[m.lvl][0] + '</em>' : '') + '</span></button>'; }).join('') + (L.length > 60 ? '<p class="note">أول ٦٠ موضعًا؛ ضيّق النطاق لرؤية غيرها</p>' : '') + '</div></div>';
  openSheet(h); HQX = { L, fresh, due };
}
let HQX = null;
// بطاقة الموضع: الوجهان والقاعدة والشاهد والاستماع وفتح الموضع في مصحف الرواية
function qxCard(e, back) {
  const [s, a] = e[0].split(':'), i = QX.ids.indexOf(QS.to);
  let h = head('وجه الخلاف') + '<div class="hz"><p class="note">' + esc(B.suras[s - 1].name) + ' · الآية ' + ar(a) + ' · ' + esc(qxCat(e)) + (e[5] > 1 ? ' · يطّرد في ' + ar(e[5]) + ' موضعًا' : '') + '</p><div class="qtt" style="font-size:24px">' + esc(e[1].replace(/^أصول:\s*/, '')) + '</div>';
  h += e[2].map(([f, ids]) => '<div class="opt' + (ids.includes(i) ? ' hzme' : '') + '"><span><b>' + esc(f) + '</b><small style="display:block;color:var(--mu);font-size:12.5px">' + esc(qxWho(ids)) + '</small></span></div>').join('');
  h += '<div class="hzb" style="margin-top:8px;flex-wrap:wrap"><button class="btn o" data-qxs="' + QX.e.indexOf(e) + '">الشاهد والقاعدة</button><button class="btn o" data-qxo="' + e[0] + '">افتح في مصحف ' + esc(hzName(QS.to)) + '</button>' + (AUD_RW[QS.to] ? '<button class="btn o" data-qxp="' + e[0] + '">استمع</button>' : '') + '</div></div>';
  sheetBack = back; openSheet(h);
}
// اختبار وجه القراءة: اختيار من متعدد، والنتيجة تجدول الموضع (لكل رواية مستقلًا)
function qxQuiz(list, title, mode) {
  if (!list.length) return toast('لا مواضع');
  HQX.q = list.sort(() => Math.random() - 0.5).slice(0, 20).map((e) => qxMake(e, mode)).filter(Boolean); HQX.k = 0; if (!HQX.q.length) return toast('لا أسئلة في هذا النطاق'); HQX.ok = 0; HQX.title = title; HQX.mode = mode; qxShow();
}
function qxMake(e, mode) {
  const ids = QX.ids, gs = e[2]; if (gs.length < 2) return null;
  const pick = (L) => L[Math.floor(Math.random() * L.length)];
  let t = mode;
  if (mode === 'mix') t = pick(['face', 'who', 'agree', 'shahid']);
  if (mode === 'diff') t = 'face';
  if (t === 'shahid' && !(e[3] || []).length) t = 'face';
  if (t === 'face') { const r = mode === 'diff' ? QS.to : ids[pick(pick(gs)[1])]; const right = qxFace(e, r); return { e, t, r, ask: 'كيف قرأ ' + hzName(r) + '؟', opts: gs.map((g) => g[0]), right }; }
  if (t === 'who') { const g = pick(gs); return { e, t, ask: 'من قرأ: «' + g[0] + '»؟', opts: gs.map((x) => qxWho(x[1])), right: qxWho(g[1]) }; }
  if (t === 'agree') { const a = ids[pick(pick(gs)[1])], b = ids[pick(pick(gs)[1])]; if (a === b) return qxMake(e, 'face'); const same = qxFace(e, a) === qxFace(e, b); return { e, t, ask: 'هل يتفق ' + hzName(a) + ' و' + hzName(b) + '؟', opts: ['يتفقان', 'يختلفان'], right: same ? 'يتفقان' : 'يختلفان' }; }
  if (t === 'shahid') { const others = QX.e.filter((x) => x !== e && x[4] === e[4]).sort(() => Math.random() - 0.5).slice(0, 3); return { e, t, ask: 'هذا الشاهد لأيّ موضع؟', verse: e[3][0], opts: [e].concat(others).map((x) => x[1].replace(/^أصول:\s*/, '') + ' (' + B.suras[x[0].split(':')[0] - 1].name + ' ' + ar(x[0].split(':')[1]) + ')').sort(() => Math.random() - 0.5), right: e[1].replace(/^أصول:\s*/, '') + ' (' + B.suras[e[0].split(':')[0] - 1].name + ' ' + ar(e[0].split(':')[1]) + ')' }; }
}
async function qxShow(ans) {
  const q = HQX.q[HQX.k], [s, a] = q.e[0].split(':'); let vt = '';
  if (q.verse) { const M0 = await mtnLoad(), v = M0[q.verse]; vt = v ? '<div class="qtt" style="font-size:19px">' + esc(v.t) + '<small> (' + esc(v.src) + ' ' + ar(v.n) + ')</small></div>' : ''; }
  let h = head(HQX.title) + '<div class="qt"><div class="qtp">السؤال ' + ar(HQX.k + 1) + ' من ' + ar(HQX.q.length) + '<span>صحيح ' + ar(HQX.ok) + '</span></div>';
  if (q.t !== 'shahid' && q.t !== 'bayt') h += '<div class="qtsr">' + esc(B.suras[s - 1].name) + ' · الآية ' + ar(a) + ' · ' + esc(qxCat(q.e)) + '</div><div class="qtt" style="font-size:24px">' + esc(q.e[1].replace(/^أصول:\s*/, '')) + '</div>';
  h += vt + '<div class="qtc">' + esc(q.ask) + '</div><div class="lst">' + q.opts.map((o, k) => '<button class="it' + (ans != null ? (o === q.right ? ' qok' : k === ans ? ' qno' : '') : '') + '" data-qxa="' + k + '">' + esc(o) + '</button>').join('') + '</div>';
  if (ans != null) h += '<button class="btn qtgo" data-qx="nx">' + (HQX.k + 1 < HQX.q.length ? 'التالي' : 'النتيجة') + '</button>' + (QX && QX.e.indexOf(q.e) >= 0 ? '<button class="btn o qtgo" data-qxs="' + QX.e.indexOf(q.e) + '">الشاهد والقاعدة</button>' : '');
  sheetBack = HQX.mode === 'mtn' ? () => sheetHzMatn() : HQX.mode === 'diff' ? () => sheetHzDiff() : () => sheetHzJam(); openSheet(h + '</div>');
}
function qxRate(e, ok, rid) { const D = (hzProf(rid).qd ||= {}), id = qxId(e), d = hzD(), m = D[id] ||= { add: d, lvl: 1, n: 0 }; m.n++; m.lvl = ok ? Math.min(4, m.lvl + 1) : 1; m.next = hzAdd(d, ok ? HZ_EI[m.lvl + 1] || 30 : 1); hzSave(); }
$('sheet').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-qx],[data-qxe],[data-qxs],[data-qxo],[data-qxp],[data-qxa],[data-mz]'); if (!b) return; e.stopImmediatePropagation(); const ds = b.dataset;
  if (ds.qxe) return qxCard(QX.e[+ds.qxe], () => sheetHzDiff());
  if (ds.qxs) { const x = QX.e[+ds.qxs], sh = $('sheet').innerHTML, back = sh.includes('data-qxa') ? () => qxShow(HQX.ans) : sh.includes('data-qx="lnext"') ? () => qxLearn() : () => qxCard(x, () => sheetHzDiff()); return openKufiWitness(x[0], x[1], shwItems([{ w: x[1], r: x[2].map(([f, ids]) => [f, ids.map((n) => QX.ids[n])]), v: x[3] }]), back); }
  if (ds.qxo || ds.qxp) { const k = ds.qxo || ds.qxp, [s, a] = k.split(':').map(Number); closeSheet(); if (RWV.id !== QS.to) await openRw(QS.to); const g = await hzGeo(QS.to); setMode('show'); go(g.pg[g.idx(s, a)]); if (ds.qxp) audPlay(k); return; }
  if ('qxa' in ds) { if (HQX.ans != null) return; const q = HQX.q[HQX.k], ok = q.opts[+ds.qxa] === q.right; HQX.ans = +ds.qxa; if (ok) HQX.ok++;
    if (HQX.mode === 'diff') qxRate(q.e, ok, QS.to); else if (HQX.mode !== 'mtn') qxRate(q.e, ok, 'jam'); return qxShow(HQX.ans); }
  if (ds.mz) return mzClick(ds.mz, b);
  const k = ds.qx;
  if (k === 'learn') { if (!HQX.fresh.length) return toast('تعلّمت كل مواضع هذا النطاق'); const L = HQX.fresh.slice(0, QS.per); for (const x of L) qxRate(x, true, QS.to); HQX.learn = L; HQX.li = 0; return qxLearn(); }
  if (k === 'lnext') { HQX.li++; return HQX.li < HQX.learn.length ? qxLearn() : qxQuiz(HQX.learn.slice(), 'اختبار ما تعلّمته', 'diff'); }
  if (k === 'due') return qxQuiz(HQX.due.slice(), 'مراجعة الفروق', 'diff');
  if (k === 'test') return qxQuiz(HQX.L.slice(), 'اختبار وجه القراءة', 'diff');
  if (k === 'nx') { HQX.ans = null; HQX.k++; if (HQX.k < HQX.q.length) return qxShow(); sheetBack = HQX.mode === 'diff' ? () => sheetHzDiff() : () => sheetHzJam(); return openSheet(head('النتيجة') + '<div class="qt"><div class="qtres">' + ar(HQX.ok) + ' / ' + ar(HQX.q.length) + '</div><p class="note">جُدولت مراجعة ما أخطأت فيه غدًا</p></div>'); }
  if (k === 'jgo') { await qxLoad(); const L = QX.e.filter((x) => qxScope(x) && qxCatOk(x)); HQX = { L }; return qxQuiz(L.slice(), 'الجمع والأوجه', QS.jt || 'mix'); }
}, true);
function qxLearn() { const e = HQX.learn[HQX.li]; qxCard(e, () => sheetHzDiff()); const sh = $('sheet').querySelector('.hz'); sh.insertAdjacentHTML('beforeend', '<p class="note">الموضع ' + ar(HQX.li + 1) + ' من ' + ar(HQX.learn.length) + '</p><button class="btn" data-qx="lnext" style="width:100%">' + (HQX.li + 1 < HQX.learn.length ? 'التالي' : 'اختبرني فيها') + '</button>'); }
$('sheet').addEventListener('change', (e) => { const k = e.target.dataset && e.target.dataset.qs; if (!k) return; QS[k] = /^(per|mper)$/.test(k) ? +e.target.value : e.target.value; qsSave(); if (k === 'mtn' || k === 'mper') sheetHzMatn(); else if ($('sheet').querySelector('[data-qx="jgo"]')) sheetHzJam(); else sheetHzDiff(); }, true);
// ----- الوضع الثالث: الجمع بين القراءات (المتفقون والمختلفون، الأوجه، النسبة، الشاهد) -----
async function sheetHzJam() {
  sheetBack = () => sheetHifz(HZ.rid); await qxLoad().catch(() => {}); const R = hzProf('jam').qd || {}, n = Object.keys(R).length, good = Object.values(R).filter((m) => m.lvl >= 3).length;
  openSheet(head('الجمع والأوجه') + '<div class="hz"><div class="grp"><div class="opt"><span>نوع الأسئلة</span>' + qsel('jt', [['mix', 'متنوعة'], ['face', 'وجه قراءة الراوي'], ['who', 'نسبة القراءة إلى القرّاء'], ['agree', 'المتفقون والمختلفون'], ['shahid', 'معرفة الشاهد']]) + '</div>' +
    '<div class="opt"><span>النطاق</span>' + qsel('scope', scopeOpts()) + '</div><div class="opt"><span>النوع</span>' + qsel('cat', [['all', 'الأصول والفرش'], ['f', 'فرش الحروف'], ['u', 'أصول القراءات']]) + '</div></div>' +
    '<div class="stat"><div><b>' + ar(n) + '</b><span>موضعًا تدرّبت عليه</span></div><div><b>' + ar(good) + '</b><span>أتقنتها</span></div><div><b>' + ar(n - good) + '</b><span>تحتاج مراجعة</span></div></div>' +
    '<button class="btn" data-qx="jgo" style="width:100%">ابدأ التدريب</button><p class="note">الأوجه كما في طرق التطبيق المعتمدة (الشاطبية والدرّة)، وإتقان رواية لا يُحسب لغيرها.</p></div>');
}
// ----- حفظ الشاطبية والدرّة: خطة مستقلة للمتن، بالأبيات الموجودة في قاعدة الشواهد -----
const MZ = () => (HZ.matn ||= {});
// ترتيب أبواب المتن: الأصول بترتيبها في الشاطبية (والدرّة على ترتيبها)، ثم الفرش بترتيب السور، ثم رقم البيت في بابه
const MZ_U = ['البسملة', 'أم القرآن', 'الإدغام الكبير', 'الحرفين المتقاربين', 'هاء الكناية', 'المد والقصر', 'الهمزتين من كلمة', 'الهمزتان من كلمة', 'الهمزتين من كلمتين', 'الهمزتان من كلمتين', 'الهمز المفرد', 'النقل', 'نقل حركة', 'وقف حمزة', 'ذال إذ', 'دال قد', 'تاء التأنيث', 'لام هل', 'الإدغام الصغير', 'الفتح والإمالة', 'هاء التأنيث', 'الراءات', 'اللامات', 'الوقف على أواخر', 'مرسوم الخط', 'ياءات الإضافة', 'الزوائد'];
function mzOrd(v) { const b = v.bab; let k = MZ_U.findIndex((x) => b.includes(x)); if (k < 0) { k = 999; B.suras.forEach((x, i) => { if (b.includes(x.name) && 100 + i < k) k = 100 + i; }); } return k * 1000 + v.n; }
async function sheetHzMatn() {
  sheetBack = () => sheetHifz(HZ.rid); openSheet(head('حفظ الشاطبية والدرّة') + '<div id="hzL">جارٍ التحميل…</div>');
  const M0 = await mtnLoad(), all = Object.entries(M0).filter(([, v]) => v.src === QS.mtn).sort((x, y) => mzOrd(x[1]) - mzOrd(y[1])), Z = MZ(), d = hzD();
  const mine = all.filter(([id]) => Z[id]), due = mine.filter(([id]) => Z[id].next <= d), next = all.filter(([id]) => !Z[id]).slice(0, QS.mper);
  let h = head('حفظ الشاطبية والدرّة') + '<div class="hz"><div class="grp"><div class="opt"><span>المتن</span>' + qsel('mtn', [['الشاطبية', 'الشاطبية'], ['الدرّة', 'الدرّة']]) + '</div><div class="opt"><span>أبيات جديدة يوميًا</span>' + qsel('mper', [[1, '١'], [2, '٢'], [3, '٣'], [5, '٥'], [10, '١٠']]) + '</div></div>';
  h += '<div class="stat"><div><b>' + ar(mine.length) + '</b><span>بيتًا محفوظًا</span></div><div><b>' + ar(due.length) + '</b><span>مستحقة</span></div><div><b>' + ar(all.length) + '</b><span>في القاعدة</span></div></div>';
  h += '<div class="hzgrid"><button data-mz="new">' + ic(IC.book) + '<b>احفظ ' + ar(next.length) + '</b></button><button data-mz="due">' + ic(IC.cal) + '<b>راجع ' + ar(due.length) + '</b></button><button data-mz="quiz">' + ic(IC.quiz) + '<b>اختبرني</b></button></div>';
  h += '<p class="note">تُعرض الأبيات المستشهد بها في التطبيق فقط (' + ar(all.length) + ' بيتًا من ' + (QS.mtn === 'الشاطبية' ? '١١٧٣' : '٢٤٠') + ')، بترتيب أبواب المتن، وهي قيد المراجعة العلمية؛ وأرقام الأبيات كما في قاعدة الشواهد.</p>';
  if (mine.length) h += '<div class="grp"><h3>محفوظي</h3>' + mine.slice(-30).reverse().map(([id, v]) => '<div class="opt"><span>' + esc(v.t.split(' ... ')[0]) + '…<small style="display:block;color:' + HZ_LV[Z[id].lvl][1] + '">' + ar(v.n) + ' · ' + esc(v.bab) + ' · ' + HZ_LV[Z[id].lvl][0] + '</small></span></div>').join('') + '</div>';
  openSheet(h + '</div>'); HMZ = { all, due, next };
}
let HMZ = null;
// جلسة البيت: يُكرَّر بالنظر، ثم يُخفى عجزه فيُكمَل، ثم يُخفى كله، ثم يُقيَّم؛ مع القارئ المقصود ومواضعه
function mzShow() {
  const [id, v] = HMZ.L[HMZ.i], [sadr, ajz] = v.t.split(' ... '), st0 = HMZ.st, reps = 3;
  const show = st0 === 0 ? esc(sadr) + ' <span class="hzsep">…</span> ' + esc(ajz || '') : st0 === 1 ? esc(sadr) + ' <span class="hzsep">…</span> <span class="hzgap">' + (HMZ.rev ? esc(ajz || '') : '……………') + '</span>' : '<span class="hzgap">' + (HMZ.rev ? esc(v.t) : '……………… … ………………') + '</span>';
  const links = (v.k || []).slice(0, 6).map((k) => { const [s, a] = k.split(':'); return '<button class="btn o" data-mz="go:' + k + '">' + esc(B.suras[s - 1].name) + ' ' + ar(a) + '</button>'; }).join('');
  let h = head(QS.mtn) + '<div class="hz"><p class="note">' + esc(v.bab) + ' · رقم ' + ar(v.n) + ' · ' + ar(HMZ.i + 1) + ' من ' + ar(HMZ.L.length) + ' · ' + ['القراءة بالنظر', 'أكمل البيت', 'سمّع البيت غيبًا'][st0] + (st0 === 0 ? ' (' + ar(HMZ.c) + ' / ' + ar(reps) + ')' : '') + '</p><div class="qtt mzt">' + show + '</div>';
  if (st0 === 0) h += '<button class="btn" data-mz="rep" style="width:100%">قرأته +١</button>';
  else if (!HMZ.rev) h += '<button class="btn" data-mz="rev" style="width:100%">أظهر</button>';
  else h += st0 === 1 ? '<button class="btn" data-mz="st2" style="width:100%">التالي: التسميع غيبًا</button>' : '<div class="grp"><h3>قيّم حفظك للبيت</h3>' + HZ_LV.map(([n, c], i) => '<button class="opt hzrt" data-mz="r:' + i + '"><span><i style="background:' + c + '"></i>' + n + '</span></button>').join('') + '</div>';
  if (links) h += '<div class="grp"><h3>مواضعه في القرآن</h3><div class="hzb" style="flex-wrap:wrap;padding:8px">' + links + '</div></div>';
  sheetBack = () => sheetHzMatn(); openSheet(h + '</div>');
}
async function mzClick(k, b) {
  const Z = MZ(), d = hzD();
  if (k === 'new' || k === 'due') { const L = k === 'new' ? HMZ.next : HMZ.due; if (!L.length) return toast(k === 'new' ? 'لا أبيات جديدة' : 'لا مراجعة مستحقة'); HMZ.L = L; HMZ.i = 0; HMZ.st = k === 'new' ? 0 : 2; HMZ.c = 0; HMZ.rev = false; HMZ.mode = k; return mzShow(); }
  if (k === 'rep') { HMZ.c++; if (HMZ.c >= 3) { HMZ.st = 1; HMZ.rev = false; } return mzShow(); }
  if (k === 'rev') { HMZ.rev = true; return mzShow(); }
  if (k === 'st2') { HMZ.st = 2; HMZ.rev = false; return mzShow(); }
  if (k.startsWith('r:')) { const r = +k.slice(2), [id] = HMZ.L[HMZ.i], m = Z[id] ||= { add: d, lvl: 0, n: 0 }; m.n++; m.lvl = r; m.next = hzAdd(d, r <= 1 ? 1 : r === 2 ? 2 : HZ_EI[Math.min(5, m.n + 1)]); hzSave();
    HMZ.i++; if (HMZ.i < HMZ.L.length) { HMZ.st = HMZ.mode === 'new' ? 0 : 2; HMZ.c = 0; HMZ.rev = false; return mzShow(); } toast('انتهت الجلسة'); return sheetHzMatn(); }
  if (k.startsWith('go:')) { const key = k.slice(3), [s, a] = key.split(':').map(Number); closeSheet(); const i = ayahIdx.get(key); if (RWV.mushaf === 'base' && i != null) go(pageOfAyah(i)); else { const g = await hzGeo(RWV.id); go(g.pg[g.idx(s, a)]); } return; }
  if (k === 'quiz') { // إكمال البيت، والحكم المستفاد، والقارئ المقصود، وربط البيت بموضعه
    await qxLoad(); const mine = Object.keys(Z).filter((id) => MTN[id] && MTN[id].src === QS.mtn); if (!mine.length) return toast('احفظ أبياتًا أولًا');
    const byV = {}; for (const e of QX.e) for (const v of e[3] || []) (byV[v] ||= []).push(e);
    const Q = []; for (const id of mine.sort(() => Math.random() - 0.5).slice(0, 15)) { const E = byV[id] || []; const t = E.length && Math.random() < 0.6 ? 'shahid' : 'bayt';
      if (t === 'shahid') { const q = qxMake(E[0], Math.random() < 0.5 ? 'who' : 'shahid'); if (q) { q.verse = id; Q.push(q); continue; } }
      const v = MTN[id], [sd, aj] = v.t.split(' ... '); if (!aj) continue; const others = Object.values(MTN).filter((x) => x.src === v.src && x !== v).sort(() => Math.random() - 0.5).slice(0, 3).map((x) => x.t.split(' ... ')[1]).filter(Boolean);
      Q.push({ e: E[0] || ['1:1', '', [], [], 'f', 1, []], t: 'bayt', ask: 'أكمل البيت: «' + sd + '»', opts: [aj].concat(others).sort(() => Math.random() - 0.5), right: aj }); }
    HQX = { q: Q, k: 0, ok: 0, title: 'اختبار ' + QS.mtn, mode: 'mtn' }; if (!Q.length) return toast('لا أسئلة'); return qxShow(); }
}

// ===== المرحلة الخامسة: النسخ الاحتياطي والمزامنة بالملفات، المعلم والطالب، التقارير =====
// بلا خادم ولا خدمات مدفوعة: البيانات تبقى على الجهاز، وتُنقل بملفات يرسلها صاحبها بإذنه (مشاركة أو تنزيل)
const HZ_SID = LS.get('hzSid', '') || (() => { const v = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); LS.set('hzSid', v); return v; })();
async function hzFile(name, obj) {
  const f = new File([JSON.stringify(obj)], name, { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
function hzOpenFile(cb) { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { const f = i.files[0]; if (!f) return; try { cb(JSON.parse(await f.text())); } catch (e) { toast('الملف غير صالح'); } }; i.click(); }
async function hzRecAll() { const db = await hzDB(); return new Promise((ok) => { const out = {}, r = db.transaction('rec').objectStore('rec').openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return ok(out); out[c.key] = c.value; c.continue(); }; r.onerror = () => ok(out); }); }
const b64 = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
const unb64 = async (u) => (await fetch(u)).blob();
// دمج بلا تكرار ولا ضياع: الخطط والمقاطع بمعرّفها (الأكثر تقدمًا يبقى)، والسجل اتحاد، والأخطاء بأكبر عدد وأحدث تاريخ
function hzMergeProf(A, Bp) {
  const by = (L, k) => new Map(L.map((x) => [x[k], x]));
  const P = by(A.plans || [], 'id'); for (const p of Bp.plans || []) if (!P.has(p.id)) A.plans.push(Object.assign(p, { paused: true }));
  const S = by(A.seg || [], 'id'); for (const s of Bp.seg || []) { const o = S.get(s.id); if (!o) A.seg.push(s); else if ((s.n || 0) > (o.n || 0)) Object.assign(o, s); }
  const L = new Set((A.log || []).map((x) => JSON.stringify(x))); for (const x of Bp.log || []) if (!L.has(JSON.stringify(x))) A.log.push(x); A.log.sort((x, y) => (x[0] < y[0] ? -1 : 1));
  for (const key of ['err', 'mt', 'qd']) { const a = (A[key] ||= {}); for (const [k, v] of Object.entries(Bp[key] || {})) { const o = a[k]; if (!o || (v.n || 0) > (o.n || 0) || (v.last || v.next || '') > (o.last || o.next || '')) a[k] = Object.assign({}, o, v, { t: [...new Set([...(o && o.t) || [], ...(v.t || [])])] }); } }
  A.tests = (A.tests || []).concat((Bp.tests || []).filter((t) => !(A.tests || []).some((x) => JSON.stringify(x) === JSON.stringify(t))));
  if (Bp.teacher) A.teacher = (A.teacher || []).concat(Bp.teacher.filter((n) => !(A.teacher || []).some((x) => x.id === n.id)));
}
async function hzExport(withRec) {
  const o = { kind: 'q10-hifz', v: 1, at: new Date().toISOString(), sid: HZ_SID, hz: HZ };
  if (withRec) { const R = await hzRecAll(); o.rec = {}; for (const [k, b] of Object.entries(R)) o.rec[k] = await b64(b); }
  await hzFile('hifz-backup-' + hzD() + '.json', o);
}
function hzImport(o) {
  if (!o || o.kind !== 'q10-hifz') return toast('هذا ليس ملف نسخة احتياطية للحفظ');
  for (const [rid, p] of Object.entries(o.hz.prof || {})) { const A = hzProf(rid); hzMergeProf(A, p); }
  for (const [k, v] of Object.entries(o.hz.matn || {})) { const a = (HZ.matn ||= {}); if (!a[k] || (v.n || 0) > (a[k].n || 0)) a[k] = v; }
  hzSave(); (async () => { for (const [k, u] of Object.entries(o.rec || {})) if (!(await hzRecGet(k))) await hzRecPut(k, await unb64(u)); })();
  toast('دُمجت البيانات دون حذف شيء'); sheetHzSync();
}
function sheetHzSync() {
  sheetBack = () => sheetHifz(HZ.rid);
  openSheet(head('النسخ الاحتياطي والمزامنة') + '<div class="hz"><p class="note">بيانات الحفظ محفوظة على جهازك وتعمل دون اتصال. لنقلها إلى جهاز آخر صدّرها هنا ثم استوردها هناك: يُدمج الملف مع الموجود دون تكرار ولا حذف.</p>' +
    '<div class="grp"><div class="opt"><span>تصدير بيانات الحفظ</span><button class="btn" data-h5="exp">تصدير</button></div><div class="opt"><span>تصدير مع تسجيلاتي الصوتية</span><button class="btn o" data-h5="expr">تصدير</button></div><div class="opt"><span>استيراد ودمج</span><button class="btn o" data-h5="imp">استيراد</button></div></div>' +
    '<div class="grp"><h3>المعلم والطالب</h3><div class="opt"><span>اسمي عند المعلم</span><input id="hzNm" value="' + esc(LS.get('hzName', '')) + '" placeholder="الاسم" style="width:140px"></div>' +
    '<div class="opt"><span>أرسل تقريري إلى المعلم</span><button class="btn" data-h5="rep">إرسال</button></div><div class="opt"><span>أرسل تقريري مع تسجيلاتي</span><button class="btn o" data-h5="repr">إرسال</button></div>' +
    '<div class="opt"><span>استيراد ملف من المعلم (خطة، ملاحظات، اختبار)</span><button class="btn o" data-h5="timp">استيراد</button></div><div class="opt"><span>لوحة المعلم</span><button class="btn o" data-h5="tch">فتح</button></div></div>' +
    '<div class="grp"><div class="opt"><span>طباعة تقرير الحفظ</span><button class="btn o" data-h5="print">طباعة</button></div></div></div>');
}
// ----- الطالب: تقرير يرسله بإذنه، واستيراد ما يرسله المعلم -----
async function hzReport(withRec) {
  const nm = ($('hzNm') && $('hzNm').value.trim()) || LS.get('hzName', ''); if (!nm) return toast('اكتب اسمك أولًا'); LS.set('hzName', nm);
  const o = { kind: 'q10-student', v: 1, at: new Date().toISOString(), sid: HZ_SID, name: nm, prof: HZ.prof, matn: HZ.matn || {} };
  if (withRec) { const R = await hzRecAll(); o.rec = {}; for (const [k, b] of Object.entries(R)) o.rec[k] = await b64(b); }
  await hzFile('report-' + nm.replace(/\s+/g, '_') + '-' + hzD() + '.json', o);
}
function hzTeacherIn(o) {
  if (!o || o.kind !== 'q10-teacher') return toast('هذا ليس ملفًا من المعلم');
  if (o.to && o.to !== HZ_SID) return toast('هذا الملف لطالب آخر');
  const rid = o.rid || HZ.rid, P = hzProf(rid), d = hzD();
  for (const n of o.notes || []) if (!(P.teacher ||= []).some((x) => x.id === n.id)) P.teacher.push(n);
  for (const E of o.errs || []) { const id = E.k + '|' + E.w, a = (P.err ||= {}); a[id] = Object.assign(a[id] || { n: 0, t: [], first: d }, { k: E.k, w: E.w, lvl: 1, next: d, last: d, byT: 1 }); a[id].n++; if (!a[id].t.includes(E.t)) a[id].t.push(E.t); }
  for (const A of o.approve || []) for (const s of P.seg) if (s.a < A.b && s.b > A.a) { s.lvl = A.lvl; s.tApp = d; if (A.lvl >= 4 && s.step < HZ_INT.length) s.step = HZ_INT.length; }
  if (o.plan) { o.plan.id = o.plan.id || Date.now().toString(36); if (!P.plans.some((p) => p.id === o.plan.id)) { P.plans.forEach((p) => (p.paused = true)); o.plan.paused = false; P.plans.unshift(o.plan); delete P.days[d]; } }
  if (o.test) P.tTest = o.test;
  hzSave(); toast('استُلم ما أرسله المعلم'); sheetHifz(rid);
}
// ----- المعلم: طلابه على جهازه من تقاريرهم، يقيّم ويكتب الملاحظات ويعتمد الإتقان ويُعدّ الخطة والاختبار، ثم يرسل ملفًا للطالب -----
const HZT5 = LS.get('hzTeach', { st: {} }); const htSave = () => LS.set('hzTeach', HZT5);
function hzTeachIn(o) {
  if (!o || o.kind !== 'q10-student') return toast('هذا ليس تقرير طالب');
  const S = (HZT5.st[o.sid] ||= { name: o.name, out: { notes: [], errs: [], approve: [] } }); S.name = o.name; S.at = o.at; S.prof = o.prof; S.matn = o.matn; htSave();
  (async () => { for (const [k, u] of Object.entries(o.rec || {})) await hzRecPut('T|' + o.sid + '|' + k, await unb64(u)); })();
  toast('أضيف تقرير ' + o.name); sheetHzTeach();
}
function sheetHzTeach() {
  sheetBack = () => sheetHzSync(); const L = Object.entries(HZT5.st);
  openSheet(head('لوحة المعلم') + '<div class="hz"><p class="note">أضف تقارير طلابك (يرسلونها من «أرسل تقريري إلى المعلم»). بياناتهم تبقى على جهازك، ولا تُرسل إلى أي جهة.</p><button class="btn" data-h5="tadd" style="width:100%">إضافة تقرير طالب</button>' +
    (L.length ? '<div class="grp"><h3>الطلاب · ' + ar(L.length) + '</h3>' + L.map(([sid, S]) => { const rs = Object.keys(S.prof || {}).filter((r) => r !== 'jam'); return '<button class="opt" data-h5="st:' + sid + '"><span>' + esc(S.name) + '<small style="display:block;color:var(--mu);font-size:12.5px">' + rs.map(hzName).join('، ') + ' · آخر تقرير ' + esc((S.at || '').slice(0, 10)) + '</small></span>' + ic(IC.chL) + '</button>'; }).join('') + '</div>' : '') + '</div>');
}
async function sheetHzStudent(sid, rid) {
  const S = HZT5.st[sid]; rid = rid || Object.keys(S.prof).find((r) => r !== 'jam') || 'hafs'; const P = S.prof[rid] || { plans: [], seg: [], log: [] }, g = await hzGeo(rid);
  const save = HZ.prof[rid]; HZ.prof[rid] = P; const St = hzStats(rid, g); const ER = Object.values(P.err || {}).sort((x, y) => y.n - x.n).slice(0, 12); HZ.prof[rid] = save; // الحساب بمحرك الحفظ نفسه على بيانات الطالب
  const recs = Object.keys(await hzRecAll()).filter((k) => k.startsWith('T|' + sid + '|' + rid + '|'));
  sheetBack = () => sheetHzTeach();
  let h = head(esc(S.name)) + '<div class="hz"><div class="hzr"><span>الرواية</span><select id="h5rw" data-sid="' + sid + '">' + Object.keys(S.prof).filter((r) => r !== 'jam').map((r) => '<option value="' + r + '"' + (r === rid ? ' selected' : '') + '>' + esc(hzName(r)) + '</option>').join('') + '</select></div>';
  h += '<div class="stat"><div><b>' + ar(Math.round(St.pct)) + '٪</b><span>المحفوظ</span></div><div><b>' + ar(Math.round(St.avg * 100)) + '٪</b><span>الإتقان</span></div><div><b>' + ar(new Set(P.log.map((x) => x[0])).size) + '</b><span>يوم التزام</span></div></div>';
  h += '<div class="grp"><h3>المقاطع واعتماد الإتقان</h3>' + P.seg.slice(-15).reverse().map((s) => '<div class="opt"><span>' + esc(hzLbl(g, s.a, s.b)) + '<small style="display:block;color:' + HZ_LV[s.lvl][1] + '">' + HZ_LV[s.lvl][0] + (s.tApp ? ' · معتمد' : '') + '</small></span><select data-h5ap="' + s.a + ':' + s.b + '"><option value="">تقييم المعلم</option>' + HZ_LV.map(([n], i) => '<option value="' + i + '">' + n + '</option>').join('') + '</select></div>').join('') + '</div>';
  if (ER.length) h += '<div class="grp"><h3>أخطاؤه</h3>' + ER.map((E) => { const [s, a] = E.k.split(':'); return '<div class="opt"><span>' + esc(B.suras[s - 1].name) + ' ' + ar(a) + '<small style="display:block;color:var(--mu)">' + E.t.map((i) => HZ_ERR[i]).join('، ') + '</small></span><em style="font-style:normal">×' + ar(E.n) + '</em></div>'; }).join('') + '</div>';
  if (recs.length) h += '<div class="grp"><h3>تسجيلاته · ' + ar(recs.length) + '</h3>' + recs.map((k) => '<div class="opt"><span>' + esc(k.split('|').slice(3).join(' ')) + '</span><button class="btn o" data-h5="play:' + encodeURIComponent(k) + '">استمع</button></div>').join('') + '</div>';
  const out = S.out;
  h += '<div class="grp"><h3>للطالب</h3><div class="opt" style="display:block"><textarea id="h5note" rows="3" style="width:100%;font:inherit" placeholder="ملاحظة للطالب"></textarea><button class="btn o" data-h5="note:' + sid + ':' + rid + '">أضف الملاحظة</button></div>' +
    '<div class="opt"><span>تسجيل خطأ: سورة <input id="h5s" type="number" min="1" max="114" style="width:52px"> آية <input id="h5a" type="number" min="1" style="width:52px"> كلمة <input id="h5w" type="number" min="1" value="1" style="width:44px"></span><select id="h5t">' + HZ_ERR.map((n, i) => '<option value="' + i + '">' + n + '</option>').join('') + '</select><button class="btn o" data-h5="err:' + sid + ':' + rid + '">أضف</button></div>' +
    '<div class="opt"><span>خطة: ' + '<input id="h5amt" type="number" min="1" value="1" style="width:44px"> <select id="h5u">' + HZ_UN.map(([k, n]) => '<option value="' + k + '"' + (k === 'page' ? ' selected' : '') + '>' + n + '</option>').join('') + '</select> يوميًا، دورة <input id="h5c" type="number" min="1" value="7" style="width:44px"> يومًا</span><button class="btn o" data-h5="plan:' + sid + ':' + rid + '">أعدّها</button></div>' +
    '<div class="opt"><span>اختبار: <select id="h5qt">' + HZ_TT.filter(([k]) => k !== 'rec').map(([k, n]) => '<option value="' + k + '">' + n + '</option>').join('') + '</select> <select id="h5qn"><option>5</option><option selected>10</option><option>20</option></select></span><button class="btn o" data-h5="test:' + sid + ':' + rid + '">أعدّه</button></div>' +
    '<p class="note">في الملف: ' + ar(out.notes.length) + ' ملاحظة، ' + ar(out.errs.length) + ' خطأ، ' + ar(out.approve.length) + ' اعتماد' + (out.plan ? '، خطة' : '') + (out.test ? '، اختبار' : '') + '</p><button class="btn" data-h5="send:' + sid + ':' + rid + '" style="width:100%">أرسل الملف إلى الطالب</button></div>';
  h += '<button class="btn o" data-h5="tprint:' + sid + ':' + rid + '" style="width:100%;margin-top:6px">طباعة تقرير الطالب</button></div>';
  openSheet(h);
}
// ----- التقرير المطبوع (ورقة واحدة للطباعة أو الحفظ PDF) -----
async function hzPrint(P, rid, name) {
  const g = await hzGeo(rid), save = HZ.prof[rid]; HZ.prof[rid] = P; const St = hzStats(rid, g), L = hzLevels(rid, g); HZ.prof[rid] = save;
  const su = Array.from({ length: 114 }, (_, k) => { const [a, b] = g.suraRange(k + 1); let m = 0, t = 0; for (let i = a; i < b; i++) if (L[i] >= 0) { m++; t += L[i]; } return [k + 1, m, b - a, m ? t / m : -1]; }).filter((x) => x[1]);
  const ER = Object.values(P.err || {}).sort((x, y) => y.n - x.n).slice(0, 20), days = new Set((P.log || []).map((x) => x[0])).size;
  let h = '<h1>تقرير الحفظ والمراجعة</h1><p>' + esc(name || '') + ' · رواية ' + esc(hzName(rid)) + ' · ' + hzD() + '</p><table><tr><th>المحفوظ</th><th>الإتقان</th><th>الآيات</th><th>أيام الالتزام</th><th>الجلسات</th><th>الأخطاء</th></tr><tr><td>' + ar(Math.round(St.pct)) + '٪</td><td>' + ar(Math.round(St.avg * 100)) + '٪</td><td>' + ar(St.ay) + '</td><td>' + ar(days) + '</td><td>' + ar((P.log || []).length) + '</td><td>' + ar(Object.keys(P.err || {}).length) + '</td></tr></table>';
  h += '<h2>السور المحفوظة</h2><table><tr><th>السورة</th><th>المحفوظ</th><th>المستوى</th></tr>' + su.map(([s, m, n, v]) => '<tr><td>' + esc(B.suras[s - 1].name) + '</td><td>' + ar(m) + ' / ' + ar(n) + '</td><td>' + (v >= 0 ? HZ_LV[Math.round(v)][0] : '') + '</td></tr>').join('') + '</table>';
  if (ER.length) h += '<h2>أكثر الأخطاء</h2><table><tr><th>الموضع</th><th>النوع</th><th>التكرار</th></tr>' + ER.map((E) => { const [s, a] = E.k.split(':'); return '<tr><td>' + esc(B.suras[s - 1].name) + ' ' + ar(a) + '</td><td>' + E.t.map((i) => HZ_ERR[i]).join('، ') + '</td><td>' + ar(E.n) + '</td></tr>'; }).join('') + '</table>';
  if ((P.teacher || []).length) h += '<h2>ملاحظات المعلم</h2>' + P.teacher.map((n) => '<p>' + esc(n.d) + ': ' + esc(n.t) + '</p>').join('');
  let box = $('hzPrint'); if (!box) { box = document.createElement('div'); box.id = 'hzPrint'; document.body.append(box); }
  box.innerHTML = h; document.body.classList.add('hzPrinting'); closeSheet();
  const done = () => { document.body.classList.remove('hzPrinting'); removeEventListener('afterprint', done); }; addEventListener('afterprint', done); setTimeout(() => { try { window.print(); } catch (e) {} setTimeout(done, 1500); }, 100);
}
$('sheet').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-h5]'); if (!b) return; e.stopImmediatePropagation(); const [k, x, y] = b.dataset.h5.split(':'), d = hzD();
  if (k === 'exp' || k === 'expr') return hzExport(k === 'expr');
  if (k === 'imp') return hzOpenFile(hzImport);
  if (k === 'rep' || k === 'repr') return hzReport(k === 'repr');
  if (k === 'timp') return hzOpenFile(hzTeacherIn);
  if (k === 'tch') return sheetHzTeach();
  if (k === 'tadd') return hzOpenFile(hzTeachIn);
  if (k === 'st') return sheetHzStudent(x);
  if (k === 'print') return hzPrint(hzProf(HZ.rid), HZ.rid, LS.get('hzName', ''));
  if (k === 'tprint') return hzPrint(HZT5.st[x].prof[y], y, HZT5.st[x].name);
  if (k === 'play') { const bl = await hzRecGet(decodeURIComponent(x)); if (!bl) return toast('لا تسجيل'); const u = URL.createObjectURL(bl), a = new Audio(u); a.play().catch(() => {}); return; }
  const S = HZT5.st[x]; if (!S) return; const O = S.out;
  if (k === 'note') { const t = $('h5note').value.trim(); if (!t) return; O.notes.push({ id: Date.now().toString(36), d, t }); htSave(); toast('أضيفت الملاحظة'); return sheetHzStudent(x, y); }
  if (k === 'err') { const g = await hzGeo(y), s = +$('h5s').value, a = +$('h5a').value, w = Math.max(1, +$('h5w').value); if (!s || !a) return toast('حدّد السورة والآية'); const i = g.idx(s, a); if (g.key(i) !== s + ':' + a) return toast('لا توجد هذه الآية في مصحف الرواية'); O.errs.push({ k: s + ':' + a, w: hzToks(g, i).w0 + w - 1, t: +$('h5t').value }); htSave(); toast('أضيف الخطأ'); return sheetHzStudent(x, y); }
  if (k === 'plan') { O.plan = { id: Date.now().toString(36), rid: y, kind: 'new', unit: $('h5u').value, amt: Math.max(1, +$('h5amt').value), dir: 'back', from: 0, pos: 0, known: ((S.prof[y] || {}).plans || [])[0]?.known || [], week: [0, 1, 2, 3, 4, 6], cycle: Math.max(1, +$('h5c').value), pray: [], min: 60, mpp: 8, cyc: 0, byT: 1 }; htSave(); toast('أُعدّت الخطة'); return sheetHzStudent(x, y); }
  if (k === 'test') { O.test = { type: $('h5qt').value, n: +$('h5qn').value, d }; htSave(); toast('أُعدّ الاختبار'); return sheetHzStudent(x, y); }
  if (k === 'send') { await hzFile('to-' + S.name.replace(/\s+/g, '_') + '-' + d + '.json', Object.assign({ kind: 'q10-teacher', v: 1, to: x, rid: y, at: new Date().toISOString() }, O)); S.out = { notes: [], errs: [], approve: [] }; htSave(); return sheetHzStudent(x, y); }
}, true);
$('sheet').addEventListener('change', (e) => {
  const t = e.target; if (t.id === 'hzNm') LS.set('hzName', t.value.trim());
  if (t.id === 'h5rw') return sheetHzStudent(t.dataset.sid, t.value);
  if (t.dataset && t.dataset.h5ap && t.value !== '') { const sid = $('h5rw').dataset.sid, [a, b] = t.dataset.h5ap.split(':').map(Number); HZT5.st[sid].out.approve.push({ a, b, lvl: +t.value }); htSave(); toast('سُجّل التقييم، ويصل الطالب مع الملف'); }
}, true);

// ===== إرشادات الاستخدام المصوّرة: جولة فوق عناصر الواجهة الحقيقية (تبرز الزر وتشرحه)، لا صور مولّدة ولا تغطية للآيات =====
const GUIDE = [
  ['#bMenu', 'القائمة', 'منها كل الأقسام: القراءات العشر وتنزيل الروايات، والورد اليومي والعلامات، والبحث والفهرس، والحفظ والمراجعة، والخط والمظهر، والتقليب، ولغة التفسير، والتنبيهات. المس العنوان لينسدل ما تحته.'],
  ['#hSura', 'السور والأجزاء والصفحات', 'افتح الفهرس واختر سورة أو جزءًا أو حزبًا أو صفحة، وفيه أيضًا «فرش الكلمات».'],
  ['[data-hsrch]', 'البحث', 'ابحث بكلمة أو جزء آية، أو باسم السورة أو رقمها.'],
  ['#bQir', 'حفص والقراءات العشر', 'للتبديل بين مصحف حفص وحده ومصحف القراءات العشر بالرواة العشرين.'],
  ['#bRw', 'الراوي', 'اختر الراوي الذي تقرأ بروايته. الروايات الجاهزة تُنزّل من القائمة لتعمل دون اتصال.'],
  ['#topFarsh', 'فرش الكلمات', 'اكتب كلمة (مثل: هيت) فيظهر فرشها عند جميع القرّاء في كل مواضعها، مع الشاهد. وأسفل كل صفحة رواية زر «فرش الصفحة · ما يخالف حفص».'],
  ['#page .kcw, #page .v', 'الكلمات الملوّنة والشواهد', 'كل كلمة ملوّنة فيها حكم أو خلاف. المسها لترى تبويب «أوجه القراءة» ومن قرأ بكل وجه، وتبويب «الشاهد» من الشاطبية والدرّة.'],
  ['#bTf', 'التفسير', 'اختر لغة التفسير (العربية: الميسّر، والإنجليزية، والروسية)، ثم اضغط مطوّلًا على أي آية ثانية واحدة ليظهر تفسيرها.'],
  ['#bCover', 'الغطاء', 'يغطي السطور لتراجع حفظك وتكشفها سطرًا بعد سطر.'],
  ['#bVcmd', 'الأوامر الصوتية', 'تكلّم: اسم سورة، أو «متشابه» مع الآية، أو موضوعًا؛ ويعمل مع مصحف حفص.'],
  ['#bTools', 'أدوات الاستماع والتنقل', 'تُظهر الشريط السفلي: السورة والقارئ، ومن آية إلى آية، والتكرار، والسرعة، والتنقل بين الصفحات.', () => { if (!document.body.classList.contains('botOn')) $('bTools').click(); }],
  ['#bMark', 'العلامات والملاحظات', 'ضع علامة على الصفحة أو اكتب ملاحظة، وتجدها كلها في القائمة: الورد اليومي.'],
  ['#bCol', 'ألوان الأحكام', 'تشغيل ألوان الأحكام وإيقافها، وزر اللوحة بجانبه يشرح معنى كل لون.'],
  ['[data-m="tj"]', 'وضع التهجد', 'تمرير تلقائي هادئ للقراءة في الليل، تتحكم في سرعته وإيقافه.'],
  ['[data-m="mem"]', 'التسميع', 'تُخفى الآيات وتكشفها آية بعد آية، وتعلّم الخطأ والتردد. ومع حفص يمكنك التسميع بصوتك فيتابعك التطبيق.'],
  ['#bMenu', 'الحفظ والمراجعة', 'من القائمة: «الحفظ والنشاط» لخطة الحفظ والواجب اليومي والاختبارات والمتشابهات وفروق القراءات والجمع وحفظ الشاطبية والدرّة، والنسخ الاحتياطي ولوحة المعلم.'],
  ['#bBg', 'الخلفية', 'تغيير لون خلفية الصفحة، ومنه الوضع الليلي.'],
  ['#bMenu', 'الإعدادات', 'من القائمة: «الخط والمظهر» لنوع الخط وحجمه، و«تقليب الصفحات والشاشة» للسحب الأفقي والعمودي ولمس الحافتين، و«التنبيهات».'],
];
let GI = 0;
function guideVisible(sel) { for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); if (r.width && r.height && getComputedStyle(e).visibility !== 'hidden') return e; } return null; }
function guideOpen(i) { GI = i || 0; let o = $('guide'); if (!o) { o = document.createElement('div'); o.id = 'guide'; o.innerHTML = '<div class="gspot"></div><div class="gbox" role="dialog" aria-live="polite"></div>'; document.body.append(o); } o.hidden = false; guideShow(); }
function guideClose() { const o = $('guide'); if (o) o.hidden = true; }
function guideShow(dir = 1) {
  const o = $('guide'), sp = o.querySelector('.gspot'), bx = o.querySelector('.gbox');
  let st0 = GUIDE[GI]; if (st0[3]) try { st0[3](); } catch (e) {}
  let el = guideVisible(st0[0]); // خطوة عنصرها غير ظاهر في الحالة الحالية تُتخطّى
  if (!el && GI > 0 && GI < GUIDE.length - 1) { GI += dir; return guideShow(dir); }
  if (el) { el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); Object.assign(sp.style, { display: 'block', left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 10 + 'px', height: r.height + 10 + 'px' });
    const below = r.bottom + 230 < innerHeight; bx.style.top = below ? r.bottom + 14 + 'px' : ''; bx.style.bottom = below ? '' : innerHeight - r.top + 14 + 'px'; }
  else { sp.style.display = 'none'; bx.style.top = '30%'; bx.style.bottom = ''; }
  bx.dir = gDir(); bx.innerHTML = '<div class="gh"><b>' + esc(gtr(st0, 0)) + '</b><span>' + gn(GI + 1) + ' / ' + gn(GUIDE.length) + '</span><button data-g="x" aria-label="إغلاق">×</button></div><p>' + esc(gtr(st0, 1)) + '</p>' +
    '<div class="gb"><button data-g="p"' + (GI ? '' : ' disabled') + '>' + uiStr('السابق', SET.tlang) + '</button><button data-g="i">' + uiStr('الفهرس', SET.tlang) + '</button><button data-g="n" class="pri">' + uiStr(GI < GUIDE.length - 1 ? 'التالي' : 'إنهاء', SET.tlang) + '</button></div>';
  try { uiTr(bx); } catch (e) {}
}
document.addEventListener('click', (e) => {
  const o = $('guide'); if (!o || o.hidden || !o.contains(e.target)) return; e.stopPropagation();
  const b = e.target.closest('[data-g],[data-gi]'); if (!b) return;
  if (b.dataset.gi) { GI = +b.dataset.gi; return guideShow(); }
  const k = b.dataset.g;
  if (k === 'x') return guideClose();
  if (k === 'p' && GI > 0) { GI--; return guideShow(-1); }
  if (k === 'n') { if (GI < GUIDE.length - 1) { GI++; return guideShow(1); } return guideClose(); }
  if (k === 'i') { const bx = o.querySelector('.gbox'); o.querySelector('.gspot').style.display = 'none'; bx.style.top = '12%'; bx.style.bottom = '';
    bx.dir = gDir(); bx.innerHTML = '<div class="gh"><b>' + uiStr('فهرس الإرشادات', SET.tlang) + '</b><button data-g="x" aria-label="إغلاق">×</button></div><div class="gl">' + GUIDE.map((g, i) => '<button data-gi="' + i + '">' + gn(i + 1) + '. ' + esc(gtr(g, 0)) + '</button>').join('') + '</div>'; try { uiTr(bx); } catch (er) {} }
}, true);
document.addEventListener('keydown', (e) => { const o = $('guide'); if (o && !o.hidden && e.key === 'Escape') guideClose(); });
addEventListener('resize', () => { const o = $('guide'); if (o && !o.hidden) guideShow(); });

/* v243: محاذاة زر الراوي (bRw) تحت زر القراءات (bQir) في الجوال */
(function(){
  function alignRw(){
    const Q=document.getElementById('bQir'), R=document.getElementById('bRw'); if(!Q||!R) return;
    R.style.transform=''; R.style.minWidth='';
    if(innerWidth>480||!Q.offsetParent||!R.offsetParent) return;
    R.style.minWidth=Q.offsetWidth+'px';
    const q=Q.getBoundingClientRect(), r=R.getBoundingClientRect();
    if(r.top<=q.top+2) return;
    R.style.transform='translateX('+((q.left+q.width/2)-(r.left+r.width/2))+'px)';
  }
  let t; const go=()=>{clearTimeout(t);t=setTimeout(alignRw,30);};
  addEventListener('resize',go); addEventListener('load',go);
  const M=document.getElementById('modes');
  if(M) new MutationObserver(go).observe(M,{childList:true,characterData:true,subtree:true});
  new MutationObserver(go).observe(document.body,{attributes:true,attributeFilter:['class']});
  go();
})();

// ===== أرسل ملاحظة (واتساب، بلا خادم) v246 =====
const FB_WA = '966555151590';
Object.assign(UIT, {
  'أصول الرواية': { en: 'Recitation rules', ru: 'Правила чтения' },
  'أصول رواية': { en: 'Recitation rules:', ru: 'Правила чтения:' },
  'أرسل ملاحظة': { en: 'Send feedback', ru: 'Отправить замечание' },
  'أرسل ملاحظة على هذا الموضع': { en: 'Send a note about this place', ru: 'Замечание об этом месте' },
  'اكتب ملاحظتك هنا': { en: 'Write your note here', ru: 'Напишите замечание' },
  'إرسال عبر واتساب': { en: 'Send via WhatsApp', ru: 'Отправить через WhatsApp' },
  'تُفتح رسالة جاهزة في واتساب، ثم تضغط «إرسال» منه.': { en: 'A ready message opens in WhatsApp; tap Send there.', ru: 'Готовое сообщение откроется в WhatsApp; нажмите «Отправить».' },
  'اكتب الملاحظة أولًا': { en: 'Write the note first', ru: 'Сначала напишите замечание' }
});
let FBC = { k: '', w: '' };
function fbVer() { try { const s = [...document.scripts].map((x) => x.src).find((x) => /app\.js/.test(x)) || ''; const m = s.match(/[?&]v=(\d+)/); return m ? 'v' + m[1] : ''; } catch (e) { return ''; } }
function fbLines(k, w) {
  const L = ['المصحف: ' + RWV.title];
  if (k) { const [s, a] = k.split(':'); try { L.push('الموضع: ' + B.suras[s - 1].name + ' · الآية ' + ar(a) + (w ? ' · الكلمة: ' + w : '')); } catch (e) { L.push('الموضع: ' + k); } }
  L.push('الصفحة: ' + ar(st.page));
  const v = fbVer(); if (v) L.push('الإصدار: ' + v);
  return L;
}
function fbOpen(k, w, fromMenu) {
  FBC = { k: k || '', w: w || '' };
  sheetBack = fromMenu ? sheetMenu : null;
  openSheet(head('أرسل ملاحظة') + '<div class="grp"><div class="opt" style="display:block;line-height:1.9">' + fbLines(FBC.k, FBC.w).map(esc).join('<br>') + '</div>' +
    '<div class="opt" style="display:block"><textarea class="nt" id="fbx" placeholder="اكتب ملاحظتك هنا"></textarea><button class="btn" data-fbsend style="margin-top:6px">إرسال عبر واتساب</button></div>' +
    '<p class="note" style="padding:0 14px">تُفتح رسالة جاهزة في واتساب، ثم تضغط «إرسال» منه.</p></div>');
}
function fbSend() {
  const t = ($('fbx') || {}).value || ''; if (!t.trim()) return toast('اكتب الملاحظة أولًا');
  const msg = 'ملاحظة على «مصحف القراءات العشر»\n' + fbLines(FBC.k, FBC.w).join('\n') + '\n—\n' + t.trim();
  window.open('https://wa.me/' + FB_WA + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-fb]');
  if (b) { e.preventDefault(); const m = b.dataset.fb === 'menu'; return fbOpen(m ? '' : b.dataset.fb, b.dataset.fbw || '', m); }
  if (e.target.closest && e.target.closest('[data-fbsend]')) fbSend();
});

// ===== ترجمة إرشادات الاستخدام v247: #guide خارج #sheet فلا تصله uiTr، فلها قاموسها (العنوان والفقرة لكل خطوة) =====
const GUT = {
  "القائمة": { en: ["Menu", "All sections are here: the Ten Qira’at and riwaya downloads, daily portion and bookmarks, search and index, memorization and review, font and appearance, page turning, tafsir language, and alerts. Tap a heading to expand what is under it."], ru: ["Меню", "Здесь все разделы: десять чтений и загрузка риваятов, дневная порция и закладки, поиск и оглавление, заучивание и повторение, шрифт и вид, листание, язык тафсира и уведомления. Нажмите на заголовок, чтобы раскрыть раздел."] },
  "السور والأجزاء والصفحات": { en: ["Surahs, juz’ and pages", "Open the index and choose a surah, juz’, hizb or page. It also has “Word variants”."], ru: ["Суры, джузы и страницы", "Откройте оглавление и выберите суру, джуз, хизб или страницу. Там же есть «Разночтения»."] },
  "البحث": { en: ["Search", "Search by a word or part of an ayah, or by surah name or number."], ru: ["Поиск", "Ищите по слову или части аята, по названию суры или её номеру."] },
  "حفص والقراءات العشر": { en: ["Hafs and the Ten Qira’at", "Switch between the Hafs-only mushaf and the Ten Qira’at mushaf with all twenty narrators."], ru: ["Хафс и десять чтений", "Переключение между мусхафом одного Хафса и мусхафом десяти чтений с двадцатью передатчиками."] },
  "الراوي": { en: ["Narrator", "Choose the narrator whose riwaya you read. Ready riwayat are downloaded from the menu to work offline."], ru: ["Передатчик", "Выберите передатчика, по риваяту которого читаете. Готовые риваяты загружаются из меню для работы без интернета."] },
  "فرش الكلمات": { en: ["Word variants", "Type a word (e.g. هيت) to see its variants for all readers in every place, with the evidence. At the bottom of each riwaya page there is a “Page variants · differences from Hafs” button."], ru: ["Разночтения слов", "Введите слово (например, هيت) — увидите его варианты у всех чтецов во всех местах, с доводом. Внизу каждой страницы риваята есть кнопка «Разночтения страницы · отличия от Хафса»."] },
  "الكلمات الملوّنة والشواهد": { en: ["Coloured words and evidence", "Every coloured word has a ruling or a difference. Tap it to see the “Reading variants” tab with who read each variant, and the “Evidence” tab from al-Shatibiyya and al-Durra."], ru: ["Цветные слова и доводы", "В каждом цветном слове есть правило или расхождение. Нажмите на него: во вкладке «Варианты чтения» видно, кто как читал, а во вкладке «Довод» — строки из «Шатибии» и «Дурры»."] },
  "التفسير": { en: ["Tafsir", "Choose the tafsir language (Arabic: al-Muyassar, English, Russian), then press and hold any ayah for one second to see its tafsir."], ru: ["Тафсир", "Выберите язык тафсира (арабский — аль-Муяссар, английский, русский), затем удерживайте любой аят одну секунду, чтобы увидеть его тафсир."] },
  "الغطاء": { en: ["Cover", "Covers the lines so you can review your memorization and uncover them line by line."], ru: ["Шторка", "Закрывает строки, чтобы вы проверяли заученное и открывали их строка за строкой."] },
  "الأوامر الصوتية": { en: ["Voice commands", "Speak a surah name, “similar” with an ayah, or a topic; works with the Hafs mushaf."], ru: ["Голосовые команды", "Произнесите название суры, «похожие» с аятом или тему; работает с мусхафом Хафса."] },
  "أدوات الاستماع والتنقل": { en: ["Listening and navigation tools", "Shows the bottom bar: surah and reciter, ayah to ayah, repeat, speed, and moving between pages."], ru: ["Прослушивание и навигация", "Показывает нижнюю панель: сура и чтец, от аята к аяту, повтор, скорость и переход между страницами."] },
  "العلامات والملاحظات": { en: ["Bookmarks and notes", "Bookmark a page or write a note; you will find them all in the menu under Daily portion."], ru: ["Закладки и заметки", "Поставьте закладку на странице или напишите заметку; все они в меню, в разделе «Дневная порция»."] },
  "ألوان الأحكام": { en: ["Ruling colours", "Turn ruling colours on or off; the panel button beside it explains each colour."], ru: ["Цвета правил", "Включение и выключение цветов правил; кнопка панели рядом объясняет каждый цвет."] },
  "وضع التهجد": { en: ["Tahajjud mode", "Calm automatic scrolling for night reading; you control its speed and stopping."], ru: ["Режим тахаджуда", "Спокойная автопрокрутка для ночного чтения; вы управляете скоростью и остановкой."] },
  "التسميع": { en: ["Recitation", "Ayahs are hidden and you reveal them one by one, marking mistakes and hesitation. With Hafs you can recite aloud and the app follows you."], ru: ["Чтение наизусть", "Аяты скрыты, вы открываете их по одному и отмечаете ошибки и колебания. С Хафсом можно читать вслух — приложение следует за вами."] },
  "الحفظ والمراجعة": { en: ["Memorization and review", "From the menu: “Activity” for the memorization plan, daily tasks, tests, similar verses, reading differences, combining, memorizing al-Shatibiyya and al-Durra, backup and the teacher dashboard."], ru: ["Заучивание и повторение", "В меню: «Активность» — план заучивания, ежедневные задания, тесты, похожие аяты, различия чтений, совмещение, заучивание «Шатибии» и «Дурры», резервная копия и панель учителя."] },
  "الخلفية": { en: ["Background", "Change the page background colour, including night mode."], ru: ["Фон", "Смена цвета фона страницы, включая ночной режим."] },
  "الإعدادات": { en: ["Settings", "From the menu: “Font & appearance” for font type and size, “Page turning & screen” for horizontal and vertical swipe and edge taps, and “Alerts”."], ru: ["Настройки", "В меню: «Шрифт и вид» — тип и размер шрифта, «Листание и экран» — горизонтальное и вертикальное смахивание и касание краёв, и «Уведомления»."] }
};
function gtr(g, i) { const l = SET.tlang; if (!l || l === 'ar') return g[i + 1]; const t = GUT[g[1]]; return t && t[l] ? t[l][i] : g[i + 1]; }
function gn(n) { return SET.tlang && SET.tlang !== 'ar' ? String(n) : ar(n); }
function gDir() { return SET.tlang && SET.tlang !== 'ar' ? 'ltr' : 'rtl'; }

// Isolated encyclopedia navigation; no change to recitation.
document.addEventListener('click',e=>{if(e.target.closest('[data-encyclopedia]')&&featureOn('encyclopedia')){window.location.assign('https://ymail90-svg.github.io/aat10-site/encyclopedia/');}});

// Independent administration entry.
document.addEventListener('click',e=>{if(e.target.closest('[data-admin-entry]'))window.location.assign('https://ymail90-svg.github.io/aat10-site/admin/');});

addEventListener('q10-features-changed',()=>{if(!featureOn('recitation')&&VZ.on)vStop('');if(!featureOn('voice_search')&&VCR){try{VCR.abort()}catch{}VCR=null;}if(!featureOn('memorization')&&st.mode==='mem')setMode('show');if(!featureOn('comparison')){marginRevision++;if($('pairMargin'))$('pairMargin').hidden=true;fitPair();}if(B&&RWV){closePop();closeSheet();render();}});

// البوابة: تثبيت الشاشة على مقاس الجوال دون تمرير (14/12/2026)
(() => { const st = document.getElementById('start'); if (!st) return; const inn = st.querySelector('.stIn'); if (!inn) return;
  const fit = () => { if (st.hidden) return; inn.style.zoom = 1; const h = inn.scrollHeight, H = st.clientHeight || innerHeight; inn.style.zoom = h > H ? (H / h).toFixed(3) : 1; };
  addEventListener('resize', fit); [0, 300, 1200, 2500].forEach((t) => setTimeout(fit, t)); })();

// أصول الرواية (بيانات مستخرجة غير محققة، تُعرض بتنبيه): من القائمة قبل «القراءات والشواهد»
// لا تُطبَّق أي قاعدة على النص، ولا يُعرض فرش الأمثلة هنا
// المرجع: مذكرة أبي حكيم (22 ديسمبر 2026) — مشترك الإمام + خاص الراوي، مرتبة على أبواب الأصول الموحدة؛ لا تُطبَّق على النص
const rmz = (s) => '<b class="rmz">(' + esc(s) + ')</b>';
function usulFor(D, rid) {
  if (!D || !rid) return null;
  for (const r of D.readers) { const n = r.narrators.find((x) => x.rid === rid); if (!n) continue;
    const items = r.common.map(([c, t]) => ({ c, t, w: 'i' })).concat(n.rules.map(([c, t]) => ({ c, t, w: 'n' })));
    items.sort((x, y) => x.c - y.c);   // ترتيب ثابت: مشترك الإمام قبل خاص الراوي داخل الباب
    return { imam: r, nar: n, items }; }
  return null;
}
let USUL_D = null;
async function openRwUsul() {
  try { if (!USUL_D) USUL_D = await (await fetch('data/usul/Q10-usul.json?v=2')).json(); } catch (e) { return toast('تعذّر تحميل الأصول'); }
  const rid = SOLO || (RWV && RWV.id), x = usulFor(USUL_D, rid), en = typeof SET !== 'undefined' && SET.tlang && SET.tlang !== 'ar';
  let h = head('أصول رواية ' + esc(x ? x.nar.name : (RWV && RWV.n) || '')) + '<div class="usulp" dir="rtl" data-notr><p class="usw">خلاصة مرجعية من مذكرة الأصول، تحتاج تحقيقًا بالشاهد قبل الاعتماد</p>';
  if (en) h += '<p class="usw" dir="ltr">Source content is in Arabic; no approved translation yet.</p>';
  if (!x) h += '<p>لا تتوفر أصول لهذه الرواية</p>';
  else {
    h += '<p class="usid">' + esc(x.nar.name) + ' ' + rmz(x.nar.sym) + ' عن الإمام ' + esc(x.imam.name) + ' ' + rmz(x.imam.sym) + ' · ' + esc(x.imam.matn) + (x.nar.note ? ' · ' + esc(x.nar.note) : '') + '</p>';
    let last = 0; for (const u of x.items) { if (u.c !== last) { h += '<h4>' + esc(USUL_D.chapters[u.c - 1]) + '</h4>'; last = u.c; }
      h += '<div class="usr"><p>' + esc(u.t) + '</p><small>' + (u.w === 'i' ? 'مشترك للإمام ' + rmz(x.imam.sym) : 'خاص بالراوي ' + rmz(x.nar.sym)) + '</small></div>'; }
  }
  openSheet(h + '</div>');
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-usul]')) openRwUsul(); });
