/**
 * Liquid foley, synthesized with the Web Audio API. Zero audio files.
 * Off by default; enabled only after the visitor turns Sound on (a user gesture).
 */
type Kind = "plop" | "ripple" | "swell" | "click" | "pour" | "hud" | "rain" | "reveal" | "key";

class Foley {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private verb: ConvolverNode | null = null;
  enabled = false;

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0.55;
    const verb = ctx.createConvolver();
    verb.buffer = this.impulse(ctx, 2.4, 3);
    const wet = ctx.createGain();
    wet.gain.value = 0.28;
    verb.connect(wet).connect(master);
    master.connect(ctx.destination);
    this.ctx = ctx; this.master = master; this.verb = verb;
    return ctx;
  }

  private impulse(ctx: AudioContext, seconds: number, decay: number) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (on) { const ctx = this.ensure(); void ctx?.resume(); this.play("plop"); }
    else void this.ctx?.suspend();
  }

  private out(dry = 1) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.value = dry;
    g.connect(this.master!);
    g.connect(this.verb!);
    return g;
  }

  private noise(dur: number) {
    const ctx = this.ctx!;
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource();
    s.buffer = b;
    return s;
  }

  play(kind: Kind, intensity = 1) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const v = Math.max(0.05, Math.min(1, intensity));
    switch (kind) {
      case "plop": case "key": {
        // A droplet: a sine whose pitch sweeps up fast (the bubble resonance), short decay.
        const o = ctx.createOscillator(); const g = ctx.createGain();
        const base = kind === "key" ? 900 + Math.random() * 500 : 380 + Math.random() * 120;
        o.type = "sine";
        o.frequency.setValueAtTime(base, t);
        o.frequency.exponentialRampToValueAtTime(base * (kind === "key" ? 2.2 : 3.2), t + 0.08);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime((kind === "key" ? 0.12 : 0.5) * v, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === "key" ? 0.09 : 0.22));
        o.connect(g).connect(this.out());
        o.start(t); o.stop(t + 0.3);
        break;
      }
      case "ripple": {
        // A shimmer: three detuned sines with tremolo, filtered noise underneath.
        [660, 990, 1320].forEach((f, i) => {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = "sine"; o.frequency.value = f * (1 + (Math.random() - 0.5) * 0.01);
          const lfo = ctx.createOscillator(); const lg = ctx.createGain();
          lfo.frequency.value = 7 + i * 2; lg.gain.value = 0.03 * v;
          lfo.connect(lg).connect(g.gain);
          g.gain.setValueAtTime(0.0001, t + i * 0.04);
          g.gain.exponentialRampToValueAtTime(0.06 * v, t + i * 0.04 + 0.05);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
          o.connect(g).connect(this.out(0.6));
          o.start(t); lfo.start(t); o.stop(t + 1.3); lfo.stop(t + 1.3);
        });
        break;
      }
      case "swell": {
        const o = ctx.createOscillator(); const g = ctx.createGain(); const f = ctx.createBiquadFilter();
        o.type = "triangle"; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.6);
        f.type = "lowpass"; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1800, t + 0.5);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12 * v, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        o.connect(f).connect(g).connect(this.out(0.7));
        o.start(t); o.stop(t + 1);
        break;
      }
      case "click": {
        // Metallic liquid click: inharmonic partials, very short.
        [1870, 2710, 4130].forEach((fq) => {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = "sine"; o.frequency.value = fq;
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08 * v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
          o.connect(g).connect(this.out(0.8)); o.start(t); o.stop(t + 0.2);
        });
        break;
      }
      case "pour": case "rain": {
        const n = this.noise(1.6); const f = ctx.createBiquadFilter(); const g = ctx.createGain();
        f.type = "bandpass"; f.Q.value = kind === "pour" ? 1.2 : 0.6;
        f.frequency.setValueAtTime(kind === "pour" ? 500 : 2500, t);
        f.frequency.exponentialRampToValueAtTime(kind === "pour" ? 1400 : 3500, t + 1.2);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18 * v, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
        n.connect(f).connect(g).connect(this.out(0.7)); n.start(t); n.stop(t + 1.6);
        break;
      }
      case "hud": {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(1200, t); o.frequency.setValueAtTime(1800, t + 0.07);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        o.connect(g).connect(this.out(0.6)); o.start(t); o.stop(t + 0.3);
        break;
      }
      case "reveal": {
        [55, 110, 165, 220].forEach((fq, i) => {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = i === 0 ? "sine" : "triangle"; o.frequency.setValueAtTime(fq, t); o.frequency.exponentialRampToValueAtTime(fq * 1.5, t + 1.6);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08 * v, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
          o.connect(g).connect(this.out(0.6)); o.start(t); o.stop(t + 2.7);
        });
        break;
      }
    }
  }
}

export const foley = new Foley();
