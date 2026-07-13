/**
 * Simple Web Audio API Synthesizer for retro sounds.
 * Avoids the need for external static audio files.
 */
class SoundManager {
  constructor() {
    this.audioCtx = null;
    this.enabled = true;
  }

  /**
   * Initializes the AudioContext on first user interaction.
   * Lazily initialized to comply with browser autoplay policies.
   */
  init() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      } else {
        console.warn("Web Audio API is not supported in this browser.");
        this.enabled = false;
      }
    }
  }

  /**
   * Enable/Disable audio completely.
   */
  toggle(isEnabled) {
    this.enabled = isEnabled;
  }

  /**
   * Plays a synthesized frequency tone.
   *
   * @param {number} frequency Tone frequency in Hertz
   * @param {string} type Waveform type ('sine', 'square', 'sawtooth', 'triangle')
   * @param {number} duration Playback duration in seconds
   * @param {number} vol Volume multiplier (0.0 to 1.0)
   */
  playTone(frequency, type, duration, vol = 0.1) {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;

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

  /**
   * Synthesize a retro "eat" square wave arpeggio (two quick notes ascending).
   */
  playEat() {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;
    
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

  /**
   * Synthesize a longer golden apple eat tone (three notes).
   */
  playGoldenEat() {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;
    
    const now = this.audioCtx.currentTime;
    
    const scheduleNote = (freq, startTime, duration) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(0.1, startTime);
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

  /**
   * Synthesize descending sawtooth wave for game over alert.
   */
  playGameOver() {
    this.playTone(200, 'sawtooth', 0.3, 0.1);
    setTimeout(() => this.playTone(150, 'sawtooth', 0.4, 0.1), 200);
  }
}

export const soundManager = new SoundManager();
