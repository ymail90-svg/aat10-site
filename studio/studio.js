'use strict';
// الاستوديو الصوتي — المرحلة الأولى: الدخول والصلاحيات، اختيار المصحف الصوتي، عرض الصفحة، التسجيل والاستماع والحفظ المحلي
const URL_BASE = 'https://cowwnxqtannupskqhyml.supabase.co', KEY = 'sb_publishable_M0jtqZnv2ONRuUt50fkvlw_16HUa4p7';
const $ = (id) => document.getElementById(id), SR = 48000;
// قالون وورش كلٌّ مصحف مستقل، والبقية بالجمع بين الراويين (تصحيح المالك 11/12)
const MUSHAFS = [
  ['qalun', 'قالون عن نافع', [['qalun', 'قالون']]],
  ['warsh', 'ورش عن نافع', [['warsh', 'ورش']]],
  ['ibn_kathir', 'ابن كثير', [['bazzi', 'البزي'], ['qunbul', 'قنبل']]],
  ['abu_amr', 'أبو عمرو', [['duri-abuamr', 'الدوري'], ['susi', 'السوسي']]],
  ['ibn_amir', 'ابن عامر', [['hisham', 'هشام'], ['ibndhakwan', 'ابن ذكوان']]],
  ['asim', 'عاصم', [['shuba', 'شعبة'], ['hafs', 'حفص']]],
  ['hamza', 'حمزة', [['khalaf-hamza', 'خلف'], ['khallad', 'خلاد']]],
  ['al_kisai', 'الكسائي', [['abulharith', 'أبو الحارث'], ['duri-kisai', 'الدوري']]],
  ['abu_jafar', 'أبو جعفر', [['ibnwardan', 'ابن وردان'], ['ibnjammaz', 'ابن جماز']]],
  ['yaqub', 'يعقوب', [['ruways', 'رويس'], ['rawh', 'روح']]],
  ['khalaf_al_ashir', 'خلف العاشر', [['ishaq', 'إسحاق'], ['idris', 'إدريس']]],
];
let session = null, staff = null, owner = false, META = null, view = 0, dirHandle = null, PHONE = false;

// ===== Supabase =====
async function req(path, opt = {}) {
  const headers = { apikey: KEY, 'Content-Type': 'application/json', ...opt.headers };
  if (session) headers.Authorization = 'Bearer ' + session.access_token;
  const r = await fetch(URL_BASE + path, { ...opt, headers, cache: 'no-store' });
  const raw = await r.text(); let d = null; try { d = JSON.parse(raw); } catch {}
  if (!r.ok) throw Error((d && (d.msg || d.message || d.error_description || d.error)) || ('HTTP ' + r.status));
  return d;
}
async function signIn(body, grant) {
  session = null;
  const s = await req('/auth/v1/token?grant_type=' + grant, { method: 'POST', body: JSON.stringify(body) });
  session = s; try { sessionStorage.setItem('q10.studio.rt', s.refresh_token); if (localStorage.getItem('q10.admin.session.v1')) localStorage.setItem('q10.admin.session.v1', JSON.stringify({ refresh_token: s.refresh_token })); } catch {}
  setTimeout(() => signIn({ refresh_token: session.refresh_token }, 'refresh_token').catch(() => {}), Math.max(60, (s.expires_in || 3600) - 120) * 1000);
}
const rpc = (fn, args) => req('/rest/v1/rpc/' + fn, { method: 'POST', body: JSON.stringify(args || {}) });
async function enter() {
  owner = await rpc('audio_is_owner').catch(() => false);
  const can = {};
  for (const p of ['record', 'edit', 'review', 'publish']) can[p] = await rpc('audio_can', { p }).catch(() => false);
  if (!owner && !can.record) throw Error('هذا الحساب ليست له صلاحية الاستوديو، أو الاستوديو موقوف من لوحة الإدارة.');
  const rows = await req('/rest/v1/audio_staff?select=display_name&user_id=eq.' + session.user.id).catch(() => []);
  staff = { name: (rows[0] && rows[0].display_name) || (owner ? 'المدير' : session.user.email), can };
  $('reciter').textContent = staff.name;
  $('perm').textContent = [owner && 'مالك', can.record && 'تسجيل', can.edit && 'تعديل', can.review && 'مراجعة', can.publish && 'اعتماد ونشر'].filter(Boolean).join(' · ');
  try { localStorage.setItem('q10.studio.offline', JSON.stringify({ uid: session.user.id, name: staff.name, can, owner, at: Date.now() })); } catch {}
  $('login').hidden = true; $('app').hidden = false;
  await setup();
}
if ($('signin')) $('signin').onclick = async () => {
  $('loginMsg').textContent = '…';
  try { await signIn({ email: $('email').value.trim(), password: $('password').value }, 'password'); await enter(); }
  catch (e) { if (!navigator.onLine || /fetch/i.test(e.message)) { try { if (await offlineEnter()) return; } catch {} } $('loginMsg').textContent = 'تعذّر الدخول: ' + e.message; }
};
$('signout').onclick = () => { try { sessionStorage.removeItem('q10.studio.rt'); } catch {} location.reload(); };
// دون اتصال: يُسمح بالتسجيل والمعالجة والحفظ المحلي لمن دخل على هذا الجهاز خلال ١٤ يومًا؛ القاعدة تُحدَّث عند عودة الاتصال
async function offlineEnter() {
  const o = JSON.parse(localStorage.getItem('q10.studio.offline') || 'null'); if (!o || Date.now() - o.at > 14 * 864e5) return false;
  session = { user: { id: o.uid }, access_token: '' }; owner = o.owner; staff = { name: o.name, can: o.can };
  $('reciter').textContent = o.name; $('perm').textContent = 'دون اتصال — الحفظ على الكمبيوتر فقط';
  $('login').hidden = true; $('app').hidden = false; await setup(); return true;
}
(async () => {
  try { let rt = sessionStorage.getItem('q10.studio.rt'); if (!rt) { try { rt = JSON.parse(localStorage.getItem('q10.admin.session.v1') || 'null')?.refresh_token || null; } catch {} } if (rt) { await signIn({ refresh_token: rt }, 'refresh_token'); await enter(); return; } } catch { session = null; }
  if (!navigator.onLine) try { await offlineEnter(); } catch {}
})();

// ===== الاختيار وعرض الصفحة =====
const opt = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; return o; };
const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
function pageOf(s, a) { let p = 1; META.pageStarts.forEach(([ps, pa], i) => { if (ps < s || (ps === s && pa <= a)) p = i + 1; }); return p; }
function startOfPage(p) { return META.pageStarts[p - 1]; }
async function setup() {
  META = await (await fetch('meta.json')).json();
  MUSHAFS.forEach(([id, n]) => $('mushaf').append(opt(id, n)));
  META.suras.forEach(([n], i) => $('sura').append(opt(i + 1, ar(i + 1) + ' ' + n)));
  META.juzStarts.forEach((_, i) => $('juz').append(opt(i + 1, 'الجزء ' + ar(i + 1))));
  try { const last = JSON.parse(localStorage.getItem('q10.studio.pos') || 'null'); if (last) { $('mushaf').value = last.m; $('sura').value = last.s; $('ayah').value = last.a; $('scope').value = last.sc; } } catch {}
  $('mushaf').onchange = () => { view = 0; refresh(); };
  $('sura').onchange = () => { $('ayah').value = 1; refresh(); };
  $('ayah').onchange = refresh;
  $('juz').onchange = () => { const [s, a] = META.juzStarts[$('juz').value - 1]; $('sura').value = s; $('ayah').value = a; refresh(); };
  $('page').onchange = () => { const p = Math.min(604, Math.max(1, +$('page').value || 1)), [s, a] = startOfPage(p); $('sura').value = s; $('ayah').value = a; refresh(); };
  $('scope').onchange = refresh;
  $('showR1').onclick = () => { view = 0; refresh(); }; $('showR2').onclick = () => { view = 1; refresh(); };
  dirHandle = await idbGet('dir').catch(() => null);
  // الجوال: لا يدعم اختيار مجلد، فتُحفظ التسجيلات في ذاكرة المتصفح الدائمة على الجهاز بالترتيب نفسه (المصحف/الرواية)، مع نسخة في التنزيلات
  if (!dirHandle && !window.showDirectoryPicker && navigator.storage?.getDirectory && window.FileSystemFileHandle?.prototype.createWritable) { try { dirHandle = await navigator.storage.getDirectory(); PHONE = true; navigator.storage.persist?.().catch(() => {}); } catch { dirHandle = null; } }
  try { const ps = await req('/rest/v1/audio_presets?select=name,params&reciter_id=eq.' + session.user.id); if (ps.length) { const m = JSON.parse(localStorage.getItem('q10.studio.presets') || '{}'); for (const x of ps) m[x.name] = x.params; localStorage.setItem('q10.studio.presets', JSON.stringify(m)); } } catch {}
  refresh(); loadProgress(); checkDraft();
}
function cur() {
  const m = MUSHAFS.find((x) => x[0] === $('mushaf').value), s = +$('sura').value, max = META.suras[s - 1][1];
  const a = Math.min(max, Math.max(1, +$('ayah').value || 1)); $('ayah').max = max; $('ayah').value = a;
  const p = pageOf(s, a); let j = 1; META.juzStarts.forEach(([js, ja], i) => { if (js < s || (js === s && ja <= a)) j = i + 1; });
  return { m, s, a, p, j, scope: $('scope').value };
}
function refresh() {
  const c = cur(), [r1, r2] = c.m[2];
  $('r1').textContent = r1[1]; $('r2').textContent = r2 ? r2[1] : ''; $('r2').hidden = !r2;
  $('showR1').textContent = 'متن ' + r1[1]; $('showR2').textContent = r2 ? 'متن ' + r2[1] : ''; $('showR2').hidden = !r2;
  if (!r2) view = 0; $('showR1').classList.toggle('on', view === 0); $('showR2').classList.toggle('on', view === 1);
  $('page').value = c.p; $('juz').value = c.j;
  $('pageInfo').textContent = META.suras[c.s - 1][0] + ' — الآية ' + ar(c.a) + ' · صفحة ' + ar(c.p);
  const key = c.m[2][view][0] + '|' + c.p;
  // الاستعلام المتغيّر يفرض تحميل الإطار من جديد؛ تغيير الوسم (#) وحده لا يُعيد عرض الصفحة
  if ($('mushafFrame').dataset.k !== key) { $('mushafFrame').dataset.k = key; $('mushafFrame').src = '../index.html?studio=' + Date.now() + '#rw=' + c.m[2][view][0] + '&page=' + c.p + (r2 ? '&pair=' + r1[0] + ',' + r2[0] : ''); }
  try { localStorage.setItem('q10.studio.pos', JSON.stringify({ m: c.m[0], s: c.s, a: c.a, sc: c.scope })); } catch {}
}
async function loadProgress() {
  try {
    const rows = await req('/rest/v1/audio_sessions?select=mushaf,status');
    const c = cur().m[0], mine = rows.filter((r) => r.mushaf === c);
    $('progress').textContent = mine.length ? ar(mine.filter((r) => r.status === 'approved' || r.status === 'published').length) + ' معتمد / ' + ar(mine.length) + ' جلسة' : 'لا تسجيلات بعد';
  } catch { $('progress').textContent = '—'; }
}

// ===== التسجيل =====
let ctx = null, node = null, stream = null, analyser = null, recording = false, paused = false;
let chunks = [], total = 0, marks = [], peaks = [], take = 1, dirty = false, saved = [];
let audioEl = null, playUrl = null, playPos = 0, maxPeak = 0, draftAt = 0;
const status = (t) => { $('status').textContent = t; };
function btns() {
  const has = total > 0;
  $('rec').textContent = recording ? (paused ? '● استئناف' : '● جارٍ التسجيل') : '● تسجيل'; $('rec').classList.toggle('on', recording && !paused);
  $('rec').disabled = recording && !paused;
  $('pause').disabled = !recording || paused; $('stop').disabled = !recording;
  for (const b of ['play', 'back5', 'fwd5', 'save', 'retake']) $(b).disabled = !has || (recording && !paused);
  $('undo').disabled = !has || marks.length === 0 || (recording && !paused);
}
async function startMic() {
  stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false, sampleRate: SR } });
  if (!ctx) ctx = new AudioContext({ sampleRate: SR });
  await ctx.audioWorklet.addModule('rec-worklet.js');
  const src = ctx.createMediaStreamSource(stream);
  node = new AudioWorkletNode(ctx, 'rec-tap', { channelCount: 1, channelCountMode: 'explicit' });
  analyser = ctx.createAnalyser(); analyser.fftSize = 2048;
  src.connect(node); src.connect(analyser);
  node.port.onmessage = (e) => push(e.data);
  const tr = stream.getAudioTracks()[0], st = tr.getSettings ? tr.getSettings() : {};
  $('fmt').textContent = 'WAV · ' + ctx.sampleRate + ' Hz · أحادي · الأصل يُحفظ 24-bit' + (st.sampleRate && st.sampleRate !== ctx.sampleRate ? ' (الميكروفون ' + st.sampleRate + ' Hz)' : '');
  meterLoop();
}
function push(f) {
  chunks.push(f); total += f.length; dirty = true;
  for (let i = 0; i < f.length; i += 480) { let mx = 0; for (let k = i; k < Math.min(f.length, i + 480); k++) { const v = Math.abs(f[k]); if (v > mx) mx = v; } peaks.push(mx); if (mx > maxPeak) maxPeak = mx; }
  $('timer').textContent = hms(total / SR); drawWave();
  if (Date.now() - draftAt > 5000) saveDraft();
}
const hms = (t) => [t / 3600, (t / 60) % 60, t % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':');
function meterLoop() {
  if (!analyser) return; const b = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(b);
  let mx = 0; for (const v of b) if (Math.abs(v) > mx) mx = Math.abs(v);
  const db = mx > 0 ? 20 * Math.log10(mx) : -60; $('lvl').style.width = Math.max(0, Math.min(100, (db + 60) / 60 * 100)) + '%';
  $('peak').textContent = (db <= -60 ? '-∞' : db.toFixed(1)) + ' dBFS' + (db > -6 ? ' — مرتفع' : db < -30 ? ' — منخفض' : '');
  requestAnimationFrame(meterLoop);
}
function drawWave() {
  const c = $('wave'), w = c.clientWidth || 800; if (c.width !== w * 2) { c.width = w * 2; } const g = c.getContext('2d'), H = c.height, W = c.width;
  g.clearRect(0, 0, W, H); if (!peaks.length) return;
  const per = Math.max(1, peaks.length / W); g.fillStyle = '#275D77';
  for (let x = 0; x < Math.min(W, peaks.length / per); x++) { let mx = 0; for (let k = Math.floor(x * per); k < Math.floor((x + 1) * per); k++) mx = Math.max(mx, peaks[k] || 0); const h = Math.max(1, mx * H); g.fillRect(x, (H - h) / 2, 1, h); }
  g.fillStyle = '#C9A24A'; for (const m of marks) g.fillRect((m / 480) / per, 0, 2, H);
  if (audioEl || playPos) { g.fillStyle = '#b3261e'; g.fillRect(((audioEl ? audioEl.currentTime : playPos) * SR / 480) / per, 0, 2, H); }
}
$('wave').onclick = (e) => { if (!total) return; const r = e.target.getBoundingClientRect(), x = (r.right - e.clientX) / r.width; playPos = Math.max(0, Math.min(1, 1 - x)) * total / SR; if (audioEl) audioEl.currentTime = playPos; drawWave(); };
window.addEventListener('error', (e) => status('خطأ: ' + e.message)); window.addEventListener('unhandledrejection', (e) => status('خطأ: ' + (e.reason?.message || e.reason)));
$('rec').onclick = async () => {
  try {
    status('…');
    if (!ctx) ctx = new AudioContext({ sampleRate: SR }); if (ctx.state !== 'running') ctx.resume().catch(() => {}); if (!node) await Promise.race([startMic(), new Promise((_, no) => setTimeout(() => no(new Error('لم يستجب الميكروفون خلال ١٠ ثوانٍ — افتح الاستوديو من Safari مباشرة واسمح بالميكروفون')), 10000))]);
    stopPlay(); if (total > 0 && !(recording && !paused)) marks.push(total);
    recording = true; paused = false; node.port.postMessage('on'); status('التسجيل جارٍ — ' + META.suras[cur().s - 1][0] + ' من الآية ' + ar(cur().a)); btns();
  } catch (e) { status('تعذّر فتح الميكروفون: ' + e.message); }
};
$('pause').onclick = () => { node.port.postMessage('off'); paused = true; status('موقوف مؤقتًا. «تراجع» يحذف آخر مقطع منذ آخر إيقاف لإعادة الموضع الذي أخطأت فيه.'); saveDraft(); btns(); };
$('stop').onclick = () => { node.port.postMessage('off'); recording = false; paused = false; status('انتهى التسجيل (' + hms(total / SR) + '). استمع ثم احفظ.'); saveDraft(); btns(); };
$('undo').onclick = () => {
  const m = marks.pop(); if (m == null) return;
  chunks = [flat().slice(0, m)]; total = m; peaks = peaks.slice(0, Math.ceil(m / 480)); maxPeak = peaks.reduce((x, y) => Math.max(x, y), 0);
  $('timer').textContent = hms(total / SR); drawWave(); saveDraft(); status('حُذف آخر مقطع. اضغط «استئناف» لإعادة تسجيله.'); btns();
};
$('retake').onclick = () => { if (dirty && !confirm('حذف التسجيل غير المحفوظ والبدء من جديد؟')) return; resetRec(); take++; status('لقطة جديدة رقم ' + ar(take) + '.'); };
function resetRec() { stopPlay(); if (window.EDIT) EDIT.reset(); chunks = []; total = 0; marks = []; peaks = []; maxPeak = 0; dirty = false; recording = false; paused = false; playPos = 0; $('timer').textContent = hms(0); drawWave(); idbDel('draft'); btns(); }
function flat() { if (chunks.length === 1) return chunks[0]; const a = new Float32Array(total); let o = 0; for (const c of chunks) { a.set(c, o); o += c.length; } chunks = [a]; return a; }

// ===== الاستماع =====
function stopPlay() { if (audioEl) { playPos = audioEl.currentTime; audioEl.pause(); audioEl = null; } if (playUrl) { URL.revokeObjectURL(playUrl); playUrl = null; } $('play').textContent = '▶ استماع'; }
$('play').onclick = () => {
  if (audioEl) { stopPlay(); drawWave(); return; }
  playUrl = URL.createObjectURL(new Blob([wav(flat(), 16)], { type: 'audio/wav' })); audioEl = new Audio(playUrl);
  audioEl.currentTime = playPos >= total / SR ? 0 : playPos; audioEl.play(); $('play').textContent = '■ إيقاف';
  const tick = () => { if (!audioEl) return; drawWave(); if (audioEl.ended) { playPos = 0; stopPlay(); drawWave(); } else requestAnimationFrame(tick); }; tick();
};
const seek = (d) => { playPos = Math.max(0, Math.min(total / SR, (audioEl ? audioEl.currentTime : playPos) + d)); if (audioEl) audioEl.currentTime = playPos; drawWave(); };
$('back5').onclick = () => seek(-5); $('fwd5').onclick = () => seek(5);

// ===== WAV =====
function wav(f, bits) {
  const bps = bits / 8, n = f.length, buf = new ArrayBuffer(44 + n * bps), v = new DataView(buf); let o = 0;
  const s = (t) => { for (const ch of t) v.setUint8(o++, ch.charCodeAt(0)); }, u32 = (x) => { v.setUint32(o, x, true); o += 4; }, u16 = (x) => { v.setUint16(o, x, true); o += 2; };
  s('RIFF'); u32(36 + n * bps); s('WAVE'); s('fmt '); u32(16); u16(1); u16(1); u32(SR); u32(SR * bps); u16(bps); u16(bits); s('data'); u32(n * bps);
  for (let i = 0; i < n; i++) {
    const x = Math.max(-1, Math.min(1, f[i]));
    if (bits === 16) { v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; }
    else { const y = Math.round(x < 0 ? x * 0x800000 : x * 0x7fffff); v.setUint8(o, y & 255); v.setUint8(o + 1, (y >> 8) & 255); v.setUint8(o + 2, (y >> 16) & 255); o += 3; }
  }
  return buf;
}

// ===== الحفظ =====
$('folder').onclick = async () => {
  if (!window.showDirectoryPicker) { status('هذا المتصفح لا يدعم اختيار مجلد؛ سيُنزَّل الملف بدلًا من ذلك. استخدم Chrome أو Edge على الكمبيوتر للحفظ المباشر.'); return; }
  try { dirHandle = await showDirectoryPicker({ id: 'q10-audio', mode: 'readwrite' }); await idbSet('dir', dirHandle); status('مجلد الحفظ: ' + dirHandle.name); } catch {}
};
async function subdir(root, parts) { let d = root; for (const p of parts) d = await d.getDirectoryHandle(p, { create: true }); return d; }
async function writeFile(dir, name, data) { const fh = await dir.getFileHandle(name, { create: true }), w = await fh.createWritable(); await w.write(data); await w.close(); }
$('save').onclick = async () => {
  stopPlay(); const c = cur(), f = EDIT.raw || flat(); if (!f.length) return;
  $('save').disabled = true; status('جارٍ الحفظ…');
  try {
    const data = wav(f, 24), hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19), uid = session.user.id;
    const base = c.m[0] + '_s' + String(c.s).padStart(3, '0') + 'a' + String(c.a).padStart(3, '0') + '_' + c.scope + '_' + ts + '_t' + take;
    const rel = ['audio', uid, c.m[0]], meta = {
      mushaf: c.m[0], imam: c.m[1], rawis: c.m[2].map((r) => r[1]), reciter: { id: uid, name: staff.name }, scope: c.scope,
      surah: c.s, ayah: c.a, juz: c.j, page: c.p, take, segments: marks.map((m) => +(m / SR).toFixed(3)),
      duration_sec: +(f.length / SR).toFixed(3), sample_rate: SR, bit_depth: 24, channels: 1, peak_dbfs: maxPeak > 0 ? +(20 * Math.log10(maxPeak)).toFixed(2) : null,
      sha256: hash, recorded_at: new Date().toISOString(), status: 'saved', ...EDIT.meta(),
    };
    let where;
    if (dirHandle && (PHONE || (await dirHandle.requestPermission({ mode: 'readwrite' })) === 'granted')) {
      await writeFile(await subdir(dirHandle, [...rel, 'original']), base + '.wav', data);
      await writeFile(await subdir(dirHandle, [...rel, 'metadata']), base + '.json', JSON.stringify(meta, null, 1));
      await EDIT.writeExtra((parts) => subdir(dirHandle, [...rel, ...parts]), base, writeFile);
      where = (PHONE ? 'ذاكرة الجوال' : dirHandle.name) + '/' + rel.join('/') + '/original/' + base + '.wav';
      if (PHONE) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'audio/wav' })); a.download = base + '.wav'; a.click(); const b = document.createElement('a'); b.href = URL.createObjectURL(new Blob([JSON.stringify(meta, null, 1)], { type: 'application/json' })); b.download = base + '.json'; b.click(); where += ' + نسخة في التنزيلات'; }
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'audio/wav' })); a.download = base + '.wav'; a.click();
      const b = document.createElement('a'); b.href = URL.createObjectURL(new Blob([JSON.stringify(meta, null, 1)], { type: 'application/json' })); b.download = base + '.json'; b.click(); EDIT.downloadExtra(base);
      where = 'التنزيلات/' + base + '.wav';
    }
    let dbNote = '';
    try {
      const [sess] = await req('/rest/v1/audio_sessions', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ reciter_id: uid, mushaf: c.m[0], scope: c.scope, surah: c.s, ayah: c.a, juz: c.j, page: c.p, status: 'saved' }) });
      await req('/rest/v1/audio_recordings', { method: 'POST', body: JSON.stringify({ session_id: sess.id, reciter_id: uid, kind: 'original', take, local_path: where, sha256: hash, duration_sec: meta.duration_sec, sample_rate: SR, bit_depth: 24, peak_dbfs: meta.peak_dbfs }) });
      await EDIT.dbExtra(sess.id);
    } catch (e) { dbNote = '\n(لم تُسجَّل بيانات الجلسة في القاعدة: ' + e.message + ')'; }
    saved.push({ where, dur: meta.duration_sec }); const li = document.createElement('li'); li.textContent = where + ' — ' + hms(meta.duration_sec); $('takes').append(li);
    dirty = false; idbDel('draft'); status('حُفظ: ' + where + dbNote); loadProgress();
  } catch (e) { status('تعذّر الحفظ: ' + e.message); }
  btns();
};

// ===== الاستيراد =====
$('import').onchange = async (e) => {
  const file = e.target.files[0]; if (!file) return; if (dirty && !confirm('استبدال التسجيل غير المحفوظ بالملف المستورد؟')) return;
  status('جارٍ قراءة الملف…');
  try {
    const raw = await new AudioContext().decodeAudioData(await file.arrayBuffer());
    const off = new OfflineAudioContext(1, Math.ceil(raw.duration * SR), SR), src = off.createBufferSource(); src.buffer = raw; src.connect(off.destination); src.start();
    const out = (await off.startRendering()).getChannelData(0);
    resetRec(); push(out.slice()); status('استُورد ' + file.name + ' (' + hms(out.length / SR) + ') — حُوِّل إلى 48000 Hz أحادي.'); btns();
  } catch (err) { status('تعذّر قراءة الملف: ' + err.message); }
  e.target.value = '';
};

// ===== الحفظ التلقائي والاستعادة (IndexedDB) =====
function idb() { return new Promise((ok, no) => { const r = indexedDB.open('q10-studio', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
async function idbOp(mode, fn) { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction('kv', mode), r = fn(t.objectStore('kv')); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); }
const idbGet = (k) => idbOp('readonly', (s) => s.get(k)), idbSet = (k, v) => idbOp('readwrite', (s) => s.put(v, k)), idbDel = (k) => idbOp('readwrite', (s) => s.delete(k)).catch(() => {});
function saveDraft() { draftAt = Date.now(); if (!total) return; const c = cur(); idbSet('draft', { pcm: flat(), marks, take, pos: { m: c.m[0], s: c.s, a: c.a, sc: c.scope }, at: Date.now() }).catch(() => {}); }
async function checkDraft() {
  const d = await idbGet('draft').catch(() => null); if (!d || !d.pcm || !d.pcm.length) return;
  if (!confirm('يوجد تسجيل غير محفوظ (' + hms(d.pcm.length / SR) + ') من ' + new Date(d.at).toLocaleString('ar') + '. استعادته؟')) { idbDel('draft'); return; }
  $('mushaf').value = d.pos.m; $('sura').value = d.pos.s; $('ayah').value = d.pos.a; $('scope').value = d.pos.sc; refresh();
  push(d.pcm); marks = d.marks || []; take = d.take || 1; status('استُعيد التسجيل. يمكنك المتابعة أو الاستماع أو الحفظ.'); recording = true; paused = true; btns();
}
window.addEventListener('beforeunload', (e) => { if (dirty) { saveDraft(); e.preventDefault(); e.returnValue = ''; } });

// ===== الوضع الليلي =====
try { if (localStorage.getItem('q10.studio.night') === '1') document.body.classList.add('night'); } catch {}
$('night').onclick = () => { const on = document.body.classList.toggle('night'); try { localStorage.setItem('q10.studio.night', on ? '1' : '0'); } catch {} };
window.addEventListener('resize', drawWave);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
btns();
