// يمرّر عينات الميكروفون (Float32 أحادي) إلى الصفحة دون ضغط ولا معالجة
class RecTap extends AudioWorkletProcessor {
  constructor() { super(); this.on = false; this.buf = new Float32Array(4800); this.n = 0; this.port.onmessage = (e) => { this.on = e.data === 'on'; if (!this.on) this.flush(); }; }
  flush() { if (this.n) { this.port.postMessage(this.buf.slice(0, this.n)); this.n = 0; } }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (ch && this.on) for (let i = 0; i < ch.length; i++) { this.buf[this.n++] = ch[i]; if (this.n === this.buf.length) this.flush(); }
    return true;
  }
}
registerProcessor('rec-tap', RecTap);
