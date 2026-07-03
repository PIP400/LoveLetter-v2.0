/**
 * Synthesizes a soft, romantic, music-box / harp ambient chord progression
 * using Web Audio API to avoid network or CORS issues with external music files.
 */

class RomanticAmbiance {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private sequenceInterval: any = null;
  private currentStep = 0;

  // Romantic, dreamy chord progression in C/A minor:
  // Cmaj9 -> Am9 -> Fmaj7 -> G6 / G11
  private chords = [
    [60, 64, 67, 71, 74], // Cmaj9 (C4, E4, G4, B4, D5)
    [57, 60, 64, 67, 71], // Am9 (A3, C4, E4, G4, B4)
    [53, 57, 60, 64, 67], // Fmaj7 (F3, A3, C4, E4, G4)
    [55, 59, 62, 67, 69]  // G6 (G3, B3, D4, G4, A4)
  ];

  start() {
    if (this.isPlaying) return;

    try {
      // Initialize AudioContext
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      this.ctx = new AudioCtx();
      this.isPlaying = true;
      this.currentStep = 0;

      // Start loop
      this.playCycle();
      this.sequenceInterval = setInterval(() => {
        this.playCycle();
      }, 5000); // Trigger chord progression every 5 seconds
    } catch (e) {
      console.error("Failed to start procedural audio:", e);
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.sequenceInterval) {
      clearInterval(this.sequenceInterval);
      this.sequenceInterval = null;
    }
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }

  // Ensure AudioContext is ready for transient sound effects
  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Feature: Procedural Fountain Pen / Quill writing scratch sound
  playQuillScratch() {
    this.initContext();
    if (!this.ctx || this.ctx.state === 'suspended') return;

    try {
      const now = this.ctx.currentTime;
      
      // Create noise buffer
      const bufferSize = this.ctx.sampleRate * 0.08; // 80ms scratch
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1500 + Math.random() * 800, now);
      filter.Q.setValueAtTime(3, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.012, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      noiseNode.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noiseNode.start(now);
    } catch (e) {
      // Fail silently to avoid breaking execution
    }
  }

  // Feature: Procedural realistic wax seal cracking/breaking sound
  playSealCrack() {
    this.initContext();
    if (!this.ctx || this.ctx.state === 'suspended') return;

    try {
      const now = this.ctx.currentTime;
      
      // We will create 3 quick cracking pops
      for (let j = 0; j < 3; j++) {
        const popTime = now + (j * 0.04);
        
        // Low thump of wax breaking
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120, popTime);
        osc.frequency.exponentialRampToValueAtTime(30, popTime + 0.08);

        gain.gain.setValueAtTime(0.12, popTime);
        gain.gain.exponentialRampToValueAtTime(0.001, popTime + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(popTime);
        osc.stop(popTime + 0.08);

        // High frequency crackle noise
        const bufferSize = this.ctx.sampleRate * 0.03;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(2800, popTime);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.04, popTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, popTime + 0.03);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);

        noise.start(popTime);
      }
    } catch (e) {
      // Fail silently
    }
  }

  // Feature: Procedural Water drop/flower grow sparkle sound
  playWaterDrop() {
    this.initContext();
    if (!this.ctx || this.ctx.state === 'suspended') return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(500, now);
      // Fast pitch sweep upwards to sound like water droplet splashing/sparkling
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.15);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {
      // Fail silently
    }
  }

  private playCycle() {
    if (!this.ctx || this.ctx.state === 'suspended') return;

    const chord = this.chords[this.currentStep % this.chords.length];
    const now = this.ctx.currentTime;

    // Play a gentle ambient pad note (low root note)
    const rootMidi = chord[0] - 12; // One octave lower root note
    this.playTone(rootMidi, now, 4.0, 0.05, 'triangle');

    // Arpeggiate the high chord notes like a soft harp
    chord.slice(1).forEach((midi, index) => {
      // Stagger notes to sound like a plucked harp
      const delay = index * 0.25 + Math.random() * 0.05;
      const volume = 0.04 - (index * 0.005); // slightly softer for higher notes
      this.playTone(midi, now + delay, 3.0, volume, 'sine');
    });

    this.currentStep++;
  }

  private playTone(midi: number, startTime: number, duration: number, maxVolume: number, type: OscillatorType) {
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    // Calculate frequency
    const freq = Math.pow(2, (midi - 69) / 12) * 440;
    osc.frequency.setValueAtTime(freq, startTime);
    osc.type = type;

    // Filter to make it warmer and rounder (low-pass)
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(type === 'sine' ? 1200 : 600, startTime);
    filter.Q.setValueAtTime(1, startTime);

    // Sweet, soft attack and very long decay for a harp sound
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(maxVolume, startTime + 0.15);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    // Connect nodes
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    // Start and stop
    osc.start(startTime);
    osc.stop(startTime + duration);
  }
}

export const romanticAmbiance = new RomanticAmbiance();
