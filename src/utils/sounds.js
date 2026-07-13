// Simple Web Audio API Synthesizer for retro sounds
class SoundManager {
  constructor() {
    this.audioCtx = null;
    this.enabled = true;
  }

  init() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  toggle(isEnabled) {
    this.enabled = isEnabled;
  }

  playTone(frequency, type, duration, vol = 0.1) {
    if (!this.enabled) return;
    this.init();

    const oscillator = this.audioCtx.createOscillator();
    const gainNode = this.audioCtx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.audioCtx.currentTime);

    gainNode.gain.setValueAtTime(vol, this.audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(this.audioCtx.destination);

    oscillator.start();
    oscillator.stop(this.audioCtx.currentTime + duration);
  }

  playEat() {
    if (!this.enabled) return;
    this.init();
    
    const now = this.audioCtx.currentTime;
    
    const scheduleNote = (freq, startTime, duration) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(0.05, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
      
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    scheduleNote(600, now, 0.1);
    scheduleNote(800, now + 0.05, 0.1);
  }

  playGoldenEat() {
    if (!this.enabled) return;
    this.init();
    
    const now = this.audioCtx.currentTime;
    
    // Helper to schedule a note
    const scheduleNote = (freq, startTime, duration) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      
      osc.type = 'triangle'; // More audible than sine, less harsh than square
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(0.1, startTime); // Louder volume for golden
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
      
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    scheduleNote(400, now, 0.1);
    scheduleNote(600, now + 0.1, 0.1);
    scheduleNote(800, now + 0.2, 0.2);
  }

  playGameOver() {
    this.playTone(200, 'sawtooth', 0.3, 0.1);
    setTimeout(() => this.playTone(150, 'sawtooth', 0.4, 0.1), 200);
  }
}

export const soundManager = new SoundManager();
