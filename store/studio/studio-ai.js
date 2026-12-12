'use strict';
// اكتشاف الكحة والأصوات الخارجية (قواعد صوتية محلية) + المحاذاة الآلية بنموذج Whisper القرآني يعمل في المتصفح على جهاز القارئ مجانًا
// لا يُحذف شيء آليًا: كل موضع يُعرض للقارئ ليعتمد حذفه أو كتمه أو يتركه.
(() => {
  let flags = [];
  const base = drawWave;
  drawWave = function () { base(); if (!flags.length) return; const c = $('wave'), g = c.getContext('2d'); g.fillStyle = 'rgba(179,38,30,.28)'; for (const f of flags) if (!f.done) { const a = EDIT.t2x(f.a), b = EDIT.t2x(f.b); g.fillRect(a, 0, Math.max(2, b - a), c.height); } };
  const baseBtns = btns; btns = function () { baseBtns(); const ok = total > 0 && !(recording && !paused); $('aiScan').disabled = !ok; $('aiAlign').disabled = !ok; };

  // ---- الفحص: تشبّع، نقرات، دفعات ضجيج عريضة الطيف قصيرة (كحة/عطاس/حركة) ----
  function scan(x) {
    const out = [], fr = 960, N = 1024, re = new Float64Array(N), im = new Float64Array(N);
    // التشبّع
    for (let i = 0, run = 0; i < x.length; i++) { if (Math.abs(x[i]) >= 0.989) run++; else { if (run >= 3) out.push({ a: (i - run) / SR - 0.02, b: i / SR + 0.02, k: 'تشبّع' }); run = 0; } }
    const E = [], FL = [], ZC = [];
    for (let i = 0; i + N <= x.length; i += fr) {
      let e = 0, z = 0; for (let j = 0; j < N; j++) { const v = x[i + j]; e += v * v; if (j && (v >= 0) !== (x[i + j - 1] >= 0)) z++; re[j] = v * (0.5 - 0.5 * Math.cos(2 * Math.PI * j / N)); im[j] = 0; }
      E.push(10 * Math.log10(e / N + 1e-12)); ZC.push(z / N);
      fftq(re, im); let lg = 0, ar = 0, n = 0; for (let k = 4; k < N / 2; k++) { const m = re[k] * re[k] + im[k] * im[k] + 1e-14; lg += Math.log(m); ar += m; n++; } FL.push(Math.exp(lg / n) / (ar / n));
    }
    const srt = [...E].sort((a, b) => a - b), floor = srt[Math.floor(srt.length * 0.1)] || -80, speech = srt[Math.floor(srt.length * 0.7)] || -30;
    for (let i = 2; i < E.length; i++) {
      // بداية حادة (+12dB خلال 40ms) بطيف مسطّح (ضجيج لا نغمة صوتية)
      if (E[i] - Math.min(E[i - 1], E[i - 2]) < 12 || FL[i] < 0.25 || E[i] < floor + 18) continue;
      let j = i; while (j + 1 < E.length && E[j + 1] > floor + 10 && FL[j + 1] > 0.15 && j - i < 50) j++;
      const d = (j - i + 1) * fr / SR; if (d < 0.08 || d > 1) { i = j; continue; }
      const loud = E.slice(i, j + 1).reduce((p, q) => Math.max(p, q), -99);
      out.push({ a: Math.max(0, i * fr / SR - 0.03), b: (j + 1) * fr / SR + 0.05, k: loud > speech + 3 ? 'كحة/عطاس محتمل' : 'صوت خارجي محتمل' }); i = j;
    }
    return out.sort((p, q) => p.a - q.a).filter((f, i, A) => !i || f.a > A[i - 1].b);
  }
  function fftq(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const p = i + k, q = p + len / 2, vr = re[q] * cr - im[q] * ci, vi = re[q] * ci + im[q] * cr; re[q] = re[p] - vr; im[q] = im[p] - vi; re[p] += vr; im[p] += vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
  }
  function flagTable() {
    const tb = $('flags').querySelector('tbody'); tb.replaceChildren();
    flags.forEach((f) => {
      if (f.done) return; const tr = document.createElement('tr');
      const cell = (x) => { const td = document.createElement('td'); typeof x === 'string' ? (td.textContent = x) : td.append(x); tr.append(td); };
      const b = (t, fn, cls) => { const e = document.createElement('button'); e.textContent = t; if (cls) e.className = cls; e.onclick = fn; return e; };
      cell(f.k); cell(hms(f.a) + ' → ' + hms(f.b));
      cell(b('▶ استماع', () => { EDIT.select(Math.max(0, f.a - 0.4), Math.min(total / SR, f.b + 0.4)); $('selPlay').click(); EDIT.select(f.a, f.b); }));
      cell(b('حذف', () => apply(f, 'selCut'))); cell(b('كتم', () => apply(f, 'selMute'))); cell(b('ليس خطأ', () => { f.done = true; flagTable(); drawWave(); }, 'ghost'));
      tb.append(tr);
    });
  }
  function apply(f, btn) {
    const d = f.b - f.a; EDIT.select(f.a, f.b); $(btn).click(); f.done = true;
    if (btn === 'selCut') for (const g of flags) if (!g.done && g.a >= f.b) { g.a -= d; g.b -= d; }
    flagTable(); drawWave();
  }
  $('aiScan').onclick = () => {
    flags = scan(flat()); flagTable(); drawWave();
    status(flags.length ? 'وُجد ' + ar(flags.length) + ' موضعًا مشتبهًا (مظلّلة بالأحمر). استمع لكل موضع ثم اعتمد الحذف أو الكتم أو اتركه — لا يُحذف شيء دون اعتمادك. إن تداخلت الكحة مع التلاوة فأعد تسجيل الموضع.' : 'لم يُكتشف موضع مشتبه. الفحص الآلي مساعد، فاستمع للتسجيل قبل الاعتماد.');
  };

  // ---- المحاذاة الآلية ----
  let asr = null, TXT = null;
  const sk = (w) => w.replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-ي]/g, '').replace(/[اء]/g, '');
  function lev(a, b) { if (a === b) return 1; const m = a.length, n = b.length; if (!m || !n) return 0; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return 1 - p[n] / Math.max(m, n); }
  async function model(say) {
    if (asr) return asr;
    say('تحميل محرك التعرّف (مرة واحدة، نحو ١٠٠ ميغابايت، ثم يُحفظ في المتصفح)…');
    const T = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.1');
    const gpu = !!navigator.gpu;
    asr = await T.pipeline('automatic-speech-recognition', 'iqbalaesthetic/Basira', { device: gpu ? 'webgpu' : 'wasm', dtype: gpu ? 'q4' : 'q8', progress_callback: (p) => { if (p.status === 'progress' && p.total) say('تحميل المحرك: ' + Math.round(p.loaded / p.total * 100) + '% (' + (p.file || '') + ')'); } });
    return asr;
  }
  async function expected(c) {
    TXT ||= (await (await fetch('../data/m/base.json')).json()).ayahs;
    const MK = /^[ۖ-ۭ٠-٩]+$/, out = [];
    const endS = c.scope === 'ayah' ? c.s : c.scope === 'surah' ? c.s : 114;
    for (const [s, a, t] of TXT) {
      if (s < c.s || (s === c.s && a < c.a) || s > endS) continue;
      t.split(' ').forEach((w) => { if (w && !MK.test(w)) { const k = sk(w); if (k) out.push({ s, a, k }); } });
      if (out.length > 9000) break;
    }
    return out;
  }
  $('aiAlign').onclick = async () => {
    const c = cur(), say = (t) => { $('fxInfo').textContent = t; };
    $('aiAlign').disabled = true;
    try {
      const m = await model(say), f = flat();
      say('تحويل الصوت إلى 16kHz…');
      const off = new OfflineAudioContext(1, Math.ceil(f.length / 3), 16000), b = off.createBuffer(1, f.length, SR); b.copyToChannel(f, 0);
      const src = off.createBufferSource(); src.buffer = b; src.connect(off.destination); src.start(); const pcm = (await off.startRendering()).getChannelData(0);
      say('التعرّف على التلاوة… (قد يستغرق دقائق للتسجيلات الطويلة)'); const t0 = performance.now();
      const r = await m(pcm, { return_timestamps: true, chunk_length_s: 30, stride_length_s: 5, language: 'arabic', task: 'transcribe' });
      // كلمات مسموعة بأزمنة تقريبية داخل كل مقطع
      const heard = [];
      for (const ch of r.chunks || [{ text: r.text, timestamp: [0, f.length / SR] }]) {
        const [a, e] = ch.timestamp, ws = ch.text.trim().split(/\s+/).filter(Boolean), L = ws.reduce((p, w) => p + w.length, 0) || 1; let t = a;
        for (const w of ws) { const d = ((e ?? a + 2) - a) * w.length / L; heard.push({ k: sk(w), t0: t, t1: t + d }); t += d; }
      }
      const E = await expected(c); if (!E.length) throw Error('لا نص متوقع');
      // تتبّع الموضع في النص مع السماح بالرجوع (الجمع يكرر الكلمات والآيات)
      let p = 0; const hit = [];
      for (const h of heard) {
        if (!h.k) continue; let best = -1, bs = 0.55;
        for (let j = Math.max(0, p - 40); j < Math.min(E.length, p + 25); j++) { const s = lev(h.k, E[j].k) - (j < p ? 0.08 : 0) - Math.abs(j - p) * 0.004; if (s > bs) { bs = s; best = j; } }
        if (best >= 0) { hit.push({ ...h, j: best }); p = best + 1; }
      }
      if (hit.length < 3) throw Error('لم تُطابَق التلاوة بالنص (تأكد من السورة والآية المختارتين)');
      // مقطع جديد كلما تغيّرت الآية (تقدّمًا أو رجوعًا)
      const sil = DSP.silences(f, 0.25), snap = (t) => { let bt = t, bd = 0.8; for (const x of sil) { const m2 = (x.s + x.e) / 2, d = Math.abs(m2 - t); if (d < bd) { bd = d; bt = m2; } } return bt; };
      const segs = []; let cur0 = null;
      for (const h of hit) { const ay = E[h.j]; if (!cur0 || ay.s !== cur0.s || ay.a !== cur0.a1) { if (cur0) segs.push(cur0); cur0 = { s0: h.t0, e: h.t1, s: ay.s, a1: ay.a, a2: ay.a, n: 1 }; } else { cur0.e = h.t1; cur0.n++; } }
      if (cur0) segs.push(cur0);
      const out = []; segs.forEach((x, i) => { const st = i ? out[i - 1].e : 0, en = i + 1 < segs.length ? snap((x.e + segs[i + 1].s0) / 2) : f.length / SR; out.push({ s: +st.toFixed(3), e: +en.toFixed(3), a1: x.a1, a2: x.a2, face: 'جمع' }); });
      EDIT.setSegs(out.filter((x) => x.e - x.s > 0.3));
      say('اكتمل التعرّف في ' + ((performance.now() - t0) / 1000).toFixed(0) + 'ث · كلمات مطابقة ' + ar(hit.length) + ' من ' + ar(heard.length));
      status('اقتراح آلي: ' + ar(out.length) + ' مقطعًا، والآيات المكررة في الجمع تظهر مقاطع مستقلة بالرقم نفسه. راجع الحدود والآيات والوجه قبل الحفظ؛ يبقى التعديل اليدوي متاحًا.');
    } catch (e) { status('تعذّرت المحاذاة الآلية: ' + e.message + ' — استخدم «اقتراح من الصمت» أو علامات «نهاية آية».'); say(''); }
    btns();
  };
})();
