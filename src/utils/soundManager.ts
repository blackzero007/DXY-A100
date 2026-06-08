class SoundManager {
  private audioContext: AudioContext | null = null;
  private rollingOscillator: OscillatorNode | null = null;
  private rollingGain: GainNode | null = null;
  private rollingInterval: number | null = null;

  private getAudioContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  playRollingSound(): void {
    this.stopRollingSound();

    const ctx = this.getAudioContext();

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0.15;
    gainNode.connect(ctx.destination);
    this.rollingGain = gainNode;

    const playTick = () => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.value = 80 + Math.random() * 120;

      oscGain.gain.setValueAtTime(0, ctx.currentTime);
      oscGain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.005);
      oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(oscGain);
      oscGain.connect(gainNode);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.05);
    };

    this.rollingInterval = window.setInterval(playTick, 60);
    playTick();
  }

  stopRollingSound(): void {
    if (this.rollingInterval) {
      clearInterval(this.rollingInterval);
      this.rollingInterval = null;
    }

    if (this.rollingGain) {
      this.rollingGain.gain.cancelScheduledValues(this.rollingGain.context.currentTime);
      this.rollingGain.disconnect();
      this.rollingGain = null;
    }

    if (this.rollingOscillator) {
      this.rollingOscillator.stop();
      this.rollingOscillator.disconnect();
      this.rollingOscillator = null;
    }
  }

  playCelebrateSound(): void {
    const ctx = this.getAudioContext();

    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    const startTime = ctx.currentTime;

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime + index * 0.12);

      gainNode.gain.setValueAtTime(0, startTime + index * 0.12);
      gainNode.gain.linearRampToValueAtTime(0.25, startTime + index * 0.12 + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + index * 0.12 + 0.4);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(startTime + index * 0.12);
      osc.stop(startTime + index * 0.12 + 0.4);
    });

    setTimeout(() => {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1046.50, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(1567.98, ctx.currentTime + 0.2);

      gain2.gain.setValueAtTime(0, ctx.currentTime);
      gain2.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.02);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc2.start(ctx.currentTime);
      osc2.stop(ctx.currentTime + 0.5);
    }, 700);
  }

  playClickSound(): void {
    const ctx = this.getAudioContext();

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = 800;

    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.005);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.08);
  }

  destroy(): void {
    this.stopRollingSound();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export const soundManager = new SoundManager();
