/**
 * Lightweight procedural Web Audio synthesizer for the Nimalane intro ad.
 * Produces a subtle warm cinematic riser and title-reveal chord with zero external audio files.
 */
export class CinemaAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private isMuted = true;
  private revealPlayed = false;

  setMuted(muted: boolean) {
    this.isMuted = muted;
    if (!muted) {
      this.ensureContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    }
    if (this.master && this.ctx) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(muted ? 0 : 0.18, this.ctx.currentTime, 0.08);
    }
  }

  private ensureContext() {
    if (this.ctx || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.isMuted ? 0 : 0.18;
    this.master.connect(this.ctx.destination);
  }

  triggerIntroPulse() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.master) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(55, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 3.6);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, now);
    filter.frequency.exponentialRampToValueAtTime(920, now + 3.5);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.26, now + 1.8);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 4.1);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    osc.start(now);
    osc.stop(now + 4.2);
  }

  triggerTitleReveal() {
    if (this.isMuted || this.revealPlayed) return;
    this.revealPlayed = true;
    this.ensureContext();
    if (!this.ctx || !this.master) return;

    const now = this.ctx.currentTime;
    const notes = [110, 164.81, 220, 329.63, 440]; // A minor / open fifth cinema chord
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.master) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.35 : 0.14, now + 0.12 + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 3.3);
    });
  }

  reset() {
    this.revealPlayed = false;
  }

  dispose() {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.master = null;
    }
  }
}
