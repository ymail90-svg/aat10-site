'use strict';
// معالجة الصوت محليًا في المتصفح (لا يُرسل شيء إلى أي خدمة): التنقية ← إزالة الترددات المنخفضة ← المعادل ← الضاغط ← الصدى ← توحيد الجهارة ← المحدِّد
const DSP = (() => {
  const SR = 48000;
  const PRESETS = {
    natural: { name: 'الصوت الطبيعي', nr: 0, hpf: 70, eqLow: 0, eqMid: 0, eqHigh: 0, comp: false, thr: -18, ratio: 2, att: 15, rel: 150, rev: false, decay: 1.2, pre: 20, wet: 0, lufs: -19, tp: -1 },
    studio: { name: 'استوديو قرآني', nr: 8, hpf: 70, eqLow: -2, eqMid: 0, eqHigh: 2, comp: true, thr: -18, ratio: 2, att: 15, rel: 150, rev: true, decay: 1.2, pre: 20, wet: 10, lufs: -19, tp: -1 },
    mosqueLight: { name: 'صدى مسجد خفيف', nr: 7, hpf: 70, eqLow: -1, eqMid: 0, eqHigh: 1.5, comp: true, thr: -18, ratio: 2, att: 15, rel: 150, rev: true, decay: 1.4, pre: 20, wet: 12, lufs: -19, tp: -1 },
    mosqueMed: { name: 'صدى مسجد متوسط', nr: 7, hpf: 70, eqLow: -1, eqMid: 0, eqHigh: 1.5, comp: true, thr: -18, ratio: 2, att: 15, rel: 150, rev: true, decay: 1.6, pre: 20, wet: 15, lufs: -19, tp: -1 },
  };

  // ---- FFT (radix-2) ----
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
    }
  }
  // ---- تنقية الضوضاء: بوابة طيفية بملف ضجيج من أهدأ نصف ثانية ----
  async function denoise(x, db, onp) {
    if (!db) return x;
    const N = 2048, H = 512, win = new Float64Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
    // أهدأ نافذة 0.5ث
    const L = SR / 2; let best = 0, bestE = Infinity;
    for (let s = 0; s + L <= x.length; s += L / 2) { let e = 0; for (let i = s; i < s + L; i += 4) e += x[i] * x[i]; if (e < bestE) { bestE = e; best = s; } }
    const noise = new Float64Array(N / 2 + 1), re = new Float64Array(N), im = new Float64Array(N); let nf = 0;
    for (let s = best; s + N <= best + L && s + N <= x.length; s += H) { for (let i = 0; i < N; i++) { re[i] = x[s + i] * win[i]; im[i] = 0; } fft(re, im); for (let k = 0; k <= N / 2; k++) noise[k] += Math.hypot(re[k], im[k]); nf++; }
    if (!nf) return x; for (let k = 0; k <= N / 2; k++) noise[k] /= nf;
    const floor = Math.pow(10, -db / 20), out = new Float32Array(x.length + N), g = new Float64Array(N / 2 + 1).fill(1);
    for (let s = 0, f = 0; s < x.length; s += H, f++) {
      for (let i = 0; i < N; i++) { re[i] = (x[s + i] || 0) * win[i]; im[i] = 0; } fft(re, im);
      for (let k = 0; k <= N / 2; k++) { const m = Math.hypot(re[k], im[k]), t = m > noise[k] * 2 ? 1 : floor; g[k] = t > g[k] ? 0.6 * t + 0.4 * g[k] : 0.15 * t + 0.85 * g[k]; }
      for (let k = 0; k <= N / 2; k++) { re[k] *= g[k]; im[k] *= g[k]; if (k && k < N / 2) { re[N - k] = re[k]; im[N - k] = -im[k]; } }
      for (let i = 0; i < N; i++) im[i] = -im[i]; fft(re, im);
      for (let i = 0; i < N; i++) out[s + i] += (re[i] / N) * win[i] / 1.5;
      if (onp && f % 400 === 0) { onp(s / x.length); await new Promise((r) => setTimeout(r)); }
    }
    return out.subarray(0, x.length);
  }
  // ---- صدى: استجابة نبضية متناقصة أسيًا ----
  function impulse(ctx, decay, preMs) {
    const pre = Math.round(SR * preMs / 1000), len = pre + Math.round(SR * decay), b = ctx.createBuffer(1, len, SR), d = b.getChannelData(0);
    let lp = 0; for (let i = pre; i < len; i++) { const t = (i - pre) / SR, n = Math.random() * 2 - 1; lp += (n - lp) * (0.35 - 0.25 * t / decay); d[i] = lp * Math.exp(-6.9 * t / decay); }
    return b;
  }
  async function chain(x, p) {
    const ctx = new OfflineAudioContext(1, x.length + (p.rev ? Math.round(SR * (p.decay + p.pre / 1000)) : 0), SR), b = ctx.createBuffer(1, x.length, SR); b.copyToChannel(x, 0);
    const src = ctx.createBufferSource(); src.buffer = b; let n = src;
    const biq = (type, f, gain, q) => { const z = ctx.createBiquadFilter(); z.type = type; z.frequency.value = f; if (gain != null) z.gain.value = gain; if (q) z.Q.value = q; n.connect(z); n = z; };
    if (p.hpf) biq('highpass', p.hpf, null, 0.707);
    if (p.eqLow) biq('lowshelf', 250, p.eqLow); if (p.eqMid) biq('peaking', 1200, p.eqMid, 1); if (p.eqHigh) biq('highshelf', 4000, p.eqHigh);
    if (p.comp) { const c = ctx.createDynamicsCompressor(); c.threshold.value = p.thr; c.ratio.value = p.ratio; c.attack.value = p.att / 1000; c.release.value = p.rel / 1000; c.knee.value = 6; n.connect(c); n = c; }
    if (p.rev && p.wet > 0) {
      const dry = ctx.createGain(), wet = ctx.createGain(), cv = ctx.createConvolver(), sum = ctx.createGain();
      cv.normalize = true; cv.buffer = impulse(ctx, p.decay, p.pre); dry.gain.value = 1 - p.wet / 100; wet.gain.value = p.wet / 100 * 2.5;
      n.connect(dry); n.connect(cv); cv.connect(wet); dry.connect(sum); wet.connect(sum); n = sum;
    }
    n.connect(ctx.destination); src.start();
    return (await ctx.startRendering()).getChannelData(0);
  }
  // ---- الجهارة ITU-R BS.1770 (أحادي، مع البوابتين) ----
  async function lufs(x) {
    const ctx = new OfflineAudioContext(1, x.length, SR), b = ctx.createBuffer(1, x.length, SR); b.copyToChannel(x, 0);
    const s = ctx.createBufferSource(); s.buffer = b; const f1 = ctx.createBiquadFilter(); f1.type = 'highshelf'; f1.frequency.value = 1681; f1.gain.value = 4;
    const f2 = ctx.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 38; f2.Q.value = 0.5; s.connect(f1); f1.connect(f2); f2.connect(ctx.destination); s.start();
    const k = (await ctx.startRendering()).getChannelData(0), B = SR * 0.4, step = SR * 0.1, ms = [];
    for (let i = 0; i + B <= k.length; i += step) { let e = 0; for (let j = i; j < i + B; j++) e += k[j] * k[j]; ms.push(e / B); }
    const L = (m) => -0.691 + 10 * Math.log10(m), a = ms.filter((m) => L(m) > -70); if (!a.length) return -70;
    const rel = L(a.reduce((p, q) => p + q, 0) / a.length) - 10, g = a.filter((m) => L(m) > rel);
    return L(g.reduce((p, q) => p + q, 0) / g.length);
  }
  // ---- محدِّد بنظرة مسبقة 5ms؛ القمة تُقدَّر بتقريب 4× بين العينات (تقريب لـ dBTP) ----
  function limit(x, ceilDb) {
    const c = Math.pow(10, ceilDb / 20), la = Math.round(SR * 0.005), rel = Math.exp(-1 / (SR * 0.05)), n = x.length, pk = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = x[i], b = x[i + 1] || 0; let m = Math.abs(a); for (let t = 1; t < 4; t++) m = Math.max(m, Math.abs(a + (b - a) * t / 4) * 1.0); pk[i] = m; }
    const out = new Float32Array(n); let g = 1; const dq = [];
    for (let i = 0; i < n + la; i++) {
      if (i < n) { while (dq.length && pk[dq[dq.length - 1]] <= pk[i]) dq.pop(); dq.push(i); }
      const j = i - la; if (j < 0) continue; while (dq[0] < j) dq.shift();
      const want = Math.min(1, c / Math.max(1e-9, pk[dq[0]])); g = want < g ? want : want - (want - g) * rel; out[j] = x[j] * g;
    }
    return out;
  }
  async function process(x, p, onp) {
    const say = (t, f) => onp && onp(t, f);
    say('تنقية الضوضاء…', 0); let y = await denoise(x, p.nr, (f) => say('تنقية الضوضاء…', f));
    say('المعادل والضاغط والصدى…'); y = await chain(y, p);
    say('قياس الجهارة…'); const m = await lufs(y), gain = Math.pow(10, (p.lufs - m) / 20);
    const z = new Float32Array(y.length); for (let i = 0; i < y.length; i++) z[i] = y[i] * gain;
    say('المحدِّد…'); const out = limit(z, p.tp - 0.2);
    // قصّ ذيل الصدى الصامت
    let end = out.length; while (end > x.length && Math.abs(out[end - 1]) < 1e-4) end--;
    return { pcm: out.subarray(0, end), inLufs: m, outLufs: await lufs(out.subarray(0, end)) };
  }
  // ---- تقطيع مقترح بفترات الصمت (لا يُعتمد وحده) ----
  function silences(x, minSil = 0.45, thrDb = -42) {
    const fr = SR * 0.02, th = Math.pow(10, thrDb / 20), res = []; let run = 0, start = 0, noiseRms = [];
    for (let i = 0; i + fr <= x.length; i += fr) { let e = 0; for (let j = i; j < i + fr; j++) e += x[j] * x[j]; noiseRms.push(Math.sqrt(e / fr)); }
    const sorted = [...noiseRms].sort((a, b) => a - b), base = sorted[Math.floor(sorted.length * 0.1)] || 0, t = Math.max(th, base * 3);
    noiseRms.forEach((r, i) => { if (r < t) { if (!run) start = i; run++; } else { if (run * 0.02 >= minSil) res.push({ s: start * 0.02, e: i * 0.02 }); run = 0; } });
    return res;
  }
  return { SR, PRESETS, process, lufs, silences };
})();
