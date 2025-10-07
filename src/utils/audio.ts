// Web Audio API ambient noise & chime synthesizer - 100% client side, zero external files

class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private currentSource: AudioNode | null = null;
  private gainNode: GainNode | null = null;
  private isPlaying: boolean = false;
  private soundType: 'rain' | 'whitenoise' | 'binaural' | 'none' = 'none';

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playChime(success = true) {
    try {
      this.initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      if (success) {
        // Upward chord chime (C5 to G5 to C6)
        const now = this.ctx.currentTime;
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.12); // G5
        osc.frequency.exponentialRampToValueAtTime(1046.50, now + 0.25); // C6

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.8);
      } else {
        const now = this.ctx.currentTime;
        osc.frequency.setValueAtTime(330, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.2);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch (e) {
      console.warn('Audio chime error:', e);
    }
  }

  public startAmbience(type: 'rain' | 'whitenoise' | 'binaural', volume = 0.25) {
    try {
      this.stopAmbience();
      this.initContext();
      if (!this.ctx) return;

      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(volume, this.ctx.currentTime);
      this.gainNode.connect(this.ctx.destination);

      if (type === 'whitenoise') {
        const bufferSize = 2 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          // Pink noise filter
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          output[i] = (b0 + b1 + b2 + white * 0.5362) * 0.11;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;
        whiteNoise.connect(this.gainNode);
        whiteNoise.start(0);
        this.currentSource = whiteNoise;
      } else if (type === 'rain') {
        const bufferSize = 2 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = (Math.random() * 2 - 1) * 0.25;
        }

        const rainNoise = this.ctx.createBufferSource();
        rainNoise.buffer = noiseBuffer;
        rainNoise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, this.ctx.currentTime);

        rainNoise.connect(filter);
        filter.connect(this.gainNode);
        rainNoise.start(0);
        this.currentSource = rainNoise;
      } else if (type === 'binaural') {
        // 200 Hz carrier with 10 Hz Alpha wave offset (200Hz + 210Hz)
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.frequency.setValueAtTime(216, this.ctx.currentTime);
        osc2.frequency.setValueAtTime(226, this.ctx.currentTime);

        osc1.type = 'sine';
        osc2.type = 'sine';

        osc1.connect(this.gainNode);
        osc2.connect(this.gainNode);

        osc1.start();
        osc2.start();

        this.currentSource = osc1; // primary ref
      }

      this.isPlaying = true;
      this.soundType = type;
    } catch (e) {
      console.warn('Audio ambience error:', e);
    }
  }

  public setVolume(vol: number) {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime);
    }
  }

  public stopAmbience() {
    try {
      if (this.currentSource) {
        (this.currentSource as AudioScheduledSourceNode).stop?.();
        this.currentSource.disconnect();
        this.currentSource = null;
      }
      this.isPlaying = false;
      this.soundType = 'none';
    } catch (e) {
      console.warn('Stop ambience error:', e);
    }
  }

  public getStatus() {
    return { isPlaying: this.isPlaying, soundType: this.soundType };
  }
}

export const soundManager = new SoundSynthesizer();
