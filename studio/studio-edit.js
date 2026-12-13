'use strict';
// المرحلة الثانية والثالثة: التحديد اليدوي (الكحة ونحوها) والكتم والحذف، المؤثرات والإعدادات المحفوظة، التقطيع بالآيات مع مراعاة الجمع
window.EDIT = (() => {
  let sel = null, drag = null, hist = [], raw = null, proc = null, procInfo = null, segs = [], ayahMarks = [], abEl = null, abUrl = null;
  const W = () => $('wave'), F = ['nr', 'hpf', 'eqLow', 'eqMid', 'eqHigh', 'comp', 'thr', 'ratio', 'att', 'rel', 'rev', 'decay', 'pre', 'wet', 'lufs', 'tp'];
  const busy = () => recording && !paused;
  const per = () => Math.max(1, peaks.length / W().width);
  const t2x = (t) => (t * SR / 480) / per(), x2t = (x) => Math.max(0, Math.min(total / SR, x * per() * 480 / SR));
  const evX = (e) => { const r = W().getBoundingClientRect(); return (e.clientX - r.left) * (W().width / r.width); };
  function rebuild(f) { chunks = [f]; total = f.length; peaks = []; maxPeak = 0; for (let i = 0; i < f.length; i += 480) { let m = 0; for (let k = i; k < Math.min(f.length, i + 480); k++) { const v = Math.abs(f[k]); if (v > m) m = v; } peaks.push(m); if (m > maxPeak) maxPeak = m; } $('timer').textContent = hms(total / SR); }
  // ---- الرسم فوق الموجة ----
  const base = drawWave;
  drawWave = function () {
    base(); const c = W(), g = c.getContext('2d'), H = c.height;
    g.fillStyle = 'rgba(31,95,191,.85)'; g.font = '20px system-ui';
    segs.forEach((s, i) => { const x = t2x(s.s); g.fillRect(x, 0, 2, H); g.fillText(String(i + 1), x + 4, 18); });
    if (sel) { g.fillStyle = 'rgba(201,162,74,.35)'; const a = t2x(sel.a), b = t2x(sel.b); g.fillRect(Math.min(a, b), 0, Math.abs(b - a), H); }
  };
  W().onclick = null;
  W().onmousedown = (e) => { if (!total || busy()) return; drag = x2t(evX(e)); sel = null; };
  window.addEventListener('mousemove', (e) => { if (drag == null) return; const t = x2t(evX(e)); sel = Math.abs(t - drag) > 0.02 ? { a: Math.min(drag, t), b: Math.max(drag, t) } : null; drawWave(); ui(); });
  window.addEventListener('mouseup', (e) => {
    if (drag == null) return; const t = x2t(evX(e));
    if (!sel) { playPos = t; if (audioEl) audioEl.currentTime = t; }
    drag = null; drawWave(); ui();
  });
  function ui() {
    const has = total > 0, b = busy();
    for (const id of ['selPlay', 'selMute', 'selCut']) $(id).disabled = !sel || b;
    $('selInfo').textContent = sel ? hms(sel.a) + ' → ' + hms(sel.b) + ' (' + (sel.b - sel.a).toFixed(2) + 'ث)' : '';
    $('edUndo').disabled = !hist.length || b; $('fxRun').disabled = !has || b; $('fxAB').disabled = !proc || b; $('fxOff').disabled = !proc || b;
    $('markAyah').disabled = !(recording && !paused); $('autoSeg').disabled = !has || b; $('segClear').disabled = !segs.length || b;
  }
  const baseBtns = btns; btns = function () { baseBtns(); ui(); };
  // ---- الكتم والحذف مع تلاشٍ 10ms، والتراجع ----
  function snap() { const f = flat(); if (!raw) raw = f.slice(); hist.push({ f: f.slice(), segs: JSON.parse(JSON.stringify(segs)), marks: marks.slice() }); if (hist.length > 6) hist.shift(); proc = null; }
  $('selMute').onclick = () => {
    stopPlay(); snap(); const f = flat(), a = Math.round(sel.a * SR), b = Math.round(sel.b * SR), fd = SR / 100;
    for (let i = a; i < b; i++) { const k = Math.min(1, (i - a) / fd, (b - i) / fd); f[i] *= 1 - Math.max(0, k); }
    rebuild(f); status('كُتم المقطع ' + hms(sel.a) + '–' + hms(sel.b) + '. الأصل محفوظ دون تعديل.'); sel = null; drawWave(); saveDraft(); btns();
  };
  $('selCut').onclick = () => {
    stopPlay(); snap(); const f = flat(), a = Math.round(sel.a * SR), b = Math.round(sel.b * SR), fd = Math.min(SR / 100, a, f.length - b), d = (b - a) / SR;
    const out = new Float32Array(f.length - (b - a)); out.set(f.subarray(0, a)); out.set(f.subarray(b), a);
    for (let i = 0; i < fd; i++) { const w = i / fd; out[a - fd + i] = f[a - fd + i] * (1 - w) + f[b - fd + i] * w; }
    const sh = (t) => (t >= sel.b ? t - d : t > sel.a ? sel.a : t);
    segs = segs.map((s) => ({ ...s, s: sh(s.s), e: sh(s.e) })).filter((s) => s.e - s.s > 0.05); marks = marks.map((m) => Math.round(sh(m / SR) * SR)); ayahMarks = ayahMarks.map(sh).filter((m, i, A) => m > 0.2 && m < total / SR - d && A.indexOf(m) === i);
    rebuild(out); status('حُذف المقطع (' + d.toFixed(2) + 'ث) مع وصلٍ متدرّج. الأصل محفوظ دون تعديل.'); sel = null; table(); drawWave(); saveDraft(); btns();
  };
  $('edUndo').onclick = () => { const h = hist.pop(); if (!h) return; stopPlay(); rebuild(h.f); segs = h.segs; marks = h.marks; proc = null; if (!hist.length) raw = null; table(); drawWave(); status('تُرجع عن آخر تعديل.'); btns(); };
  $('selPlay').onclick = () => { stopPlay(); const f = flat().subarray(Math.round(sel.a * SR), Math.round(sel.b * SR)); playBuf(f); };
  function playBuf(f) { if (abEl) { abEl.pause(); URL.revokeObjectURL(abUrl); abEl = null; } abUrl = URL.createObjectURL(new Blob([wav(f, 16)], { type: 'audio/wav' })); abEl = new Audio(abUrl); abEl.play(); }
  // ---- المؤثرات والإعدادات ----
  const mine = () => { try { return JSON.parse(localStorage.getItem('q10.studio.presets') || '{}'); } catch { return {}; } };
  function presets() { const all = { ...DSP.PRESETS }; for (const [k, v] of Object.entries(mine())) all['u:' + k] = v; return all; }
  function fillPresets(pick) { const s = $('preset'); s.replaceChildren(); for (const [k, v] of Object.entries(presets())) s.append(opt(k, (k.startsWith('u:') ? '★ ' : '') + v.name)); s.value = pick || localStorage.getItem('q10.studio.preset') || 'studio'; if (!s.value) s.value = 'studio'; load(); }
  function load() { const p = presets()[$('preset').value] || DSP.PRESETS.studio; for (const k of F) { const el = $('p_' + k); if (el.type === 'checkbox') el.checked = !!p[k]; else el.value = p[k]; } try { localStorage.setItem('q10.studio.preset', $('preset').value); } catch {} }
  const params = () => { const p = {}; for (const k of F) { const el = $('p_' + k); p[k] = el.type === 'checkbox' ? el.checked : +el.value; } return p; };
  $('preset').onchange = load;
  $('fxSave').onclick = async () => {
    const name = prompt('اسم الإعداد:', staff ? 'إعداد ' + staff.name : 'إعدادي'); if (!name) return;
    const m = mine(); m[name] = { ...params(), name }; try { localStorage.setItem('q10.studio.presets', JSON.stringify(m)); } catch {}
    fillPresets('u:' + name); let note = '';
    try { await req('/rest/v1/audio_presets', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ reciter_id: session.user.id, name, params: m[name] }) }); } catch (e) { note = ' (محفوظ على هذا الجهاز فقط: ' + e.message + ')'; }
    status('حُفظ الإعداد «' + name + '» ويُطبَّق تلقائيًا على تسجيلاتك اللاحقة.' + note);
  };
  $('fxRun').onclick = async () => {
    stopPlay(); $('fxRun').disabled = true; const t0 = performance.now();
    try {
      const r = await DSP.process(flat(), params(), (t, f) => { $('fxInfo').textContent = t + (f != null ? ' ' + Math.round(f * 100) + '%' : ''); });
      proc = r.pcm; procInfo = { preset: $('preset').value, params: params(), in_lufs: +r.inLufs.toFixed(1), out_lufs: +r.outLufs.toFixed(1) };
      $('fxInfo').textContent = 'قبل ' + r.inLufs.toFixed(1) + ' LUFS ← بعد ' + r.outLufs.toFixed(1) + ' LUFS · ' + ((performance.now() - t0) / 1000).toFixed(1) + 'ث';
      status('انتهت المعالجة. استمع بزر «الأصلي ⇄ المعالج». الحفظ يكتب الأصل والمعالج كلًّا في مجلده.'); playBuf(proc); $('fxAB').textContent = '■ المعالج';
    } catch (e) { status('تعذّرت المعالجة: ' + e.message); }
    ui();
  };
  $('fxAB').onclick = () => { const onProc = $('fxAB').textContent.includes('المعالج') && abEl; const t = abEl ? abEl.currentTime : 0; if (onProc) { playBuf(flat()); $('fxAB').textContent = '■ الأصلي'; } else { playBuf(proc); $('fxAB').textContent = '■ المعالج'; } abEl.currentTime = t; };
  $('fxOff').onclick = () => { if (abEl) abEl.pause(); proc = null; procInfo = null; $('fxInfo').textContent = 'أُلغيت المؤثرات'; ui(); };
  // ---- التقطيع ----
  $('markAyah').onclick = () => { ayahMarks.push(total / SR); const s = cur().a; status('علامة نهاية آية ' + ar(s + ayahMarks.length - 1) + ' عند ' + hms(total / SR)); fromMarks(); };
  window.addEventListener('keydown', (e) => { if ((e.key === 'm' || e.key === 'M' || e.key === 'ب') && recording && !paused && !/INPUT|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('markAyah').click(); } });
  function fromMarks() {
    const c = cur(), b = [0, ...ayahMarks, total / SR]; segs = [];
    for (let i = 0; i + 1 < b.length; i++) if (b[i + 1] - b[i] > 0.2) segs.push({ s: b[i], e: b[i + 1], a1: c.a + i, a2: c.a + i, face: 'جمع' });
    table(); drawWave(); ui();
  }
  $('autoSeg').onclick = () => {
    const c = cur(), f = flat(), sil = DSP.silences(f), max = META.suras[c.s - 1][1];
    if (ayahMarks.length) { fromMarks(); status('التقطيع من علامات «نهاية آية» التي وضعتها أثناء التسجيل.'); return; }
    let cuts = sil.map((x) => (x.s + x.e) / 2).filter((t) => t > 1 && t < total / SR - 1);
    cuts = cuts.filter((t, i) => i === 0 || t - cuts[i - 1] > 1.5);
    const b = [0, ...cuts, total / SR]; segs = [];
    for (let i = 0; i + 1 < b.length; i++) { const a = Math.min(max, c.a + i); segs.push({ s: +b[i].toFixed(3), e: +b[i + 1].toFixed(3), a1: a, a2: a, face: 'جمع' }); }
    table(); drawWave(); ui();
    status('اقتراح من فترات الصمت: ' + ar(segs.length) + ' مقطعًا. راجع أرقام الآيات لكل مقطع: في الجمع تتكرر الآية أو تُوصل آيات، فعدّل «من آية/إلى آية» والوجه، وحرّك الحدود بالأرقام.');
  };
  $('segClear').onclick = () => { segs = []; ayahMarks = []; table(); drawWave(); ui(); };
  function table() {
    const tb = $('segs').querySelector('tbody'); tb.replaceChildren(); const c = cur(), [r1, r2] = c.m[2];
    segs.forEach((s, i) => {
      const tr = document.createElement('tr'), num = (k, step) => { const el = document.createElement('input'); el.type = 'number'; el.step = step; el.value = s[k]; el.onchange = () => { s[k] = +el.value; if (k === 's' || k === 'e') drawWave(); }; return el; };
      const face = document.createElement('select'); for (const v of ['جمع', r1[1], ...(r2 ? [r2[1]] : [])]) face.append(opt(v, v)); face.value = s.face; face.onchange = () => { s.face = face.value; };
      const play = document.createElement('button'); play.textContent = '▶'; play.onclick = () => playBuf(flat().subarray(Math.round(s.s * SR), Math.round(s.e * SR)));
      const del = document.createElement('button'); del.textContent = '×'; del.className = 'ghost'; del.onclick = () => { segs.splice(i, 1); table(); drawWave(); };
      const cells = [ar(i + 1), num('s', 0.01), num('e', 0.01), num('a1', 1), num('a2', 1), face, play, del];
      for (const x of cells) { const td = document.createElement('td'); typeof x === 'string' ? (td.textContent = x) : td.append(x); tr.append(td); } tb.append(tr);
    });
  }
  // ---- الحفظ: الأصل دون تعديل، والمعدَّل/المعالج في مجلد processed، والمقاطع في البيانات ----
  function meta() { return { edited: !!raw, processing: procInfo, segments: segs.map((s, i) => ({ idx: i + 1, start: +s.s.toFixed(3), end: +s.e.toFixed(3), ayah_from: s.a1, ayah_to: s.a2, face: s.face })) }; }
  const outPcm = () => proc || (raw ? flat() : null);
  async function writeExtra(dirFor, baseName, write) { const p = outPcm(); if (p) await write(await dirFor(['processed']), baseName + (proc ? '' : '_edited') + '.wav', wav(p, 24)); }
  function downloadExtra(baseName) { const p = outPcm(); if (!p) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([wav(p, 24)], { type: 'audio/wav' })); a.download = baseName + (proc ? '_processed' : '_edited') + '.wav'; a.click(); }
  async function dbExtra(sessionId) {
    if (!segs.length) return;
    await req('/rest/v1/audio_segments', { method: 'POST', body: JSON.stringify(segs.map((s, i) => ({ session_id: sessionId, reciter_id: session.user.id, idx: i + 1, start_sec: s.s, end_sec: s.e, surah: cur().s, ayah_from: s.a1, ayah_to: s.a2, face: s.face }))) });
  }
  function reset() { sel = null; hist = []; raw = null; proc = null; procInfo = null; segs = []; ayahMarks = []; table(); }
  // ---- المراجعة والاعتماد (الصلاحيات تُفرض في القاعدة) ----
  const ST = { saved: 'محفوظ', needs_review: 'بحاجة لمراجعة', approved: 'معتمد', published: 'منشور', failed: 'فشل', recording: 'جارٍ', processing: 'معالجة', alignment: 'محاذاة' };
  $('revLoad').onclick = async () => {
    const tb = $('revT').querySelector('tbody'); tb.replaceChildren();
    try {
      const rows = await req('/rest/v1/audio_sessions?select=id,mushaf,scope,surah,ayah,status,created_at&order=created_at.desc&limit=100');
      for (const r of rows) {
        const tr = document.createElement('tr'), m = MUSHAFS.find((x) => x[0] === r.mushaf);
        const cells = [m ? m[1] : r.mushaf, META.suras[r.surah - 1][0] + ' ' + ar(r.ayah), ST[r.status] || r.status, new Date(r.created_at).toLocaleDateString('ar')];
        for (const x of cells) { const td = document.createElement('td'); td.textContent = x; tr.append(td); }
        const td = document.createElement('td'), set = (stt, label, ok) => { if (!ok) return; const b = document.createElement('button'); b.textContent = label; b.onclick = async () => { try { await req('/rest/v1/audio_sessions?id=eq.' + r.id, { method: 'PATCH', body: JSON.stringify({ status: stt, updated_at: new Date().toISOString() }) }); $('revLoad').click(); } catch (e) { status('تعذّر: ' + e.message); } }; td.append(b); };
        const c = staff.can;
        set('needs_review', 'إرسال للمراجعة', r.status === 'saved');
        set('approved', 'اعتماد', r.status === 'needs_review' && (c.review || owner));
        set('saved', 'إعادة للقارئ', r.status === 'needs_review' && (c.review || owner));
        if (r.status === 'approved' && (c.publish || owner)) { const n = document.createElement('span'); n.className = 'muted'; n.textContent = 'النشر السحابي ينتظر ربط التخزين'; td.append(n); }
        tr.append(td); tb.append(tr);
      }
      if (!rows.length) status('لا جلسات بعد.');
    } catch (e) { status('تعذّر تحميل الجلسات: ' + e.message); }
  };
  // الإعداد المعتمد يُطبَّق تلقائيًا عند إنهاء كل تسجيل
  try { $('fxAuto').checked = localStorage.getItem('q10.studio.auto') !== '0'; } catch {}
  $('fxAuto').onchange = () => { try { localStorage.setItem('q10.studio.auto', $('fxAuto').checked ? '1' : '0'); } catch {} };
  const baseStop = $('stop').onclick; $('stop').onclick = (e) => { baseStop(e); if ($('fxAuto').checked && total) setTimeout(() => $('fxRun').click(), 50); };
  setTimeout(() => fillPresets(), 0);
  return { get raw() { return raw; }, meta, writeExtra, downloadExtra, dbExtra, reset, setSegs(l) { segs = l; table(); drawWave(); ui(); }, select(a, b) { sel = { a, b }; drawWave(); ui(); }, t2x };
})();

// ---- الاستماع لمدى من الآيات (من آية – إلى آية) بعد التقطيع ----
(() => {
  const anchor = $('segClear'); if (!anchor) return;
  const box = document.createElement('span'); box.style.cssText = 'display:inline-flex;gap:6px;align-items:center;margin-inline-start:8px';
  const inp = (ph) => { const el = document.createElement('input'); el.type = 'number'; el.min = 1; el.placeholder = ph; el.style.width = '70px'; return el; };
  const from = inp('من آية'), to = inp('إلى آية'), btn = document.createElement('button'); btn.textContent = '▶ استمع للمدى';
  box.append(from, to, btn); anchor.after(box);
  let el = null, url = null;
  const stop = () => { if (el) { el.pause(); el = null; } if (url) { URL.revokeObjectURL(url); url = null; } btn.textContent = '▶ استمع للمدى'; };
  btn.onclick = () => {
    if (el) return stop();
    const sg = EDIT.meta().segments, a = +from.value || 0, b = +to.value || a;
    if (!sg.length) return status('قطّع التسجيل أولًا («تقطيع آلي بالمحاذاة» أو «اقتراح من الصمت»).');
    const hit = sg.filter((s) => s.ayah_to >= a && s.ayah_from <= b);
    if (!a || !hit.length) return status('لا مقاطع لهذه الآيات في التقطيع الحالي.');
    const s0 = Math.min(...hit.map((s) => s.start)), e0 = Math.max(...hit.map((s) => s.end));
    if (typeof stopPlay === 'function') stopPlay();
    url = URL.createObjectURL(new Blob([wav(flat(), 16)], { type: 'audio/wav' })); el = new Audio(url); el.currentTime = s0; el.play(); btn.textContent = '■ إيقاف';
    status('الاستماع من الآية ' + ar(a) + ' إلى ' + ar(b) + '.');
    const tick = () => { if (!el) return; if (el.ended || el.currentTime >= e0) return stop(); requestAnimationFrame(tick); }; tick();
  };
})();
