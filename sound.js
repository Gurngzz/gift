/**
 * card/sound.js - Dedicated Birthday Card Synth Engine
 * Optimized for maximum volume output, procedurally rendering beautiful tracks
 * and interactive sound effects (tear, pop, unwrap, blow, success arpeggio).
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.tempo = 115; // BPM
    this.currentInstrument = 'piano'; // Pastel theme default fits Magical Music Box perfectly!
    this.currentNoteIndex = 0;
    this.scheduleAheadTime = 0.1; // seconds
    this.nextNoteTime = 0.0;
    this.timerId = null;

    this.masterGain = null;

    // Happy Birthday in G-Major Melody Definition: [Note, Beats]
    this.melody = [
      ['D4', 0.75], ['D4', 0.25], ['E4', 1.0], ['D4', 1.0], ['G4', 1.0], ['F#4', 2.0],
      ['D4', 0.75], ['D4', 0.25], ['E4', 1.0], ['D4', 1.0], ['A4', 1.0], ['G4', 2.0],
      ['D4', 0.75], ['D4', 0.25], ['D5', 1.0], ['B4', 1.0], ['G4', 1.0], ['F#4', 1.0], ['E4', 2.0],
      ['C5', 0.75], ['C5', 0.25], ['B4', 1.0], ['G4', 1.0], ['A4', 1.0], ['G4', 2.0]
    ];

    this.notesMap = {
      'D4': 293.66, 'E4': 329.63, 'F#4': 369.99, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
      'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F#5': 739.99, 'G5': 783.99, 'A5': 880.00,
      'B5': 987.77, 'C6': 1046.50
    };
  }

  /**
   * Initialize AudioContext with max volume (approx. 0.95 gain)
   */
  init() {
    if (this.ctx) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();

    // Set to maximum volume
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.95, this.ctx.currentTime);

    // Disable delay line feedback loop to prevent music fluttering/echo bug
    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.setValueAtTime(0.38, this.ctx.currentTime);

    this.delayGain = this.ctx.createGain();
    this.delayGain.gain.setValueAtTime(0.0, this.ctx.currentTime); // Removed feedback

    this.masterGain.connect(this.ctx.destination);
    this.masterGain.connect(this.delayNode);
    this.delayNode.connect(this.delayGain);
    this.delayGain.connect(this.masterGain);
  }

  playMusicBoxNote(freq, startTime, duration) {
    const osc = this.ctx.createOscillator();
    const oscHarmonic = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const highpass = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 2, startTime); // Octave shift for beautiful chimes

    oscHarmonic.type = 'sine';
    oscHarmonic.frequency.setValueAtTime(freq * 3, startTime); // Quint overtone

    gainNode.gain.setValueAtTime(0.0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.35, startTime + 0.005);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 1.6);

    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(160, startTime);

    osc.connect(gainNode);

    // Feed overtone through a small volume damper
    const hGain = this.ctx.createGain();
    hGain.gain.setValueAtTime(0.15, startTime);
    oscHarmonic.connect(hGain);
    hGain.connect(gainNode);

    gainNode.connect(highpass);
    highpass.connect(this.masterGain);

    osc.start(startTime);
    oscHarmonic.start(startTime);

    osc.stop(startTime + duration * 1.7);
    oscHarmonic.stop(startTime + duration * 1.7);
  }

  playPianoNote(freq, startTime, duration) {
    const oscTriangle = this.ctx.createOscillator();
    const oscSine = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const lowpass = this.ctx.createBiquadFilter();

    oscTriangle.type = 'triangle';
    oscTriangle.frequency.setValueAtTime(freq, startTime);

    oscSine.type = 'sine';
    oscSine.frequency.setValueAtTime(freq * 2, startTime);

    const triGain = this.ctx.createGain();
    triGain.gain.setValueAtTime(0.25, startTime);

    const sineGain = this.ctx.createGain();
    sineGain.gain.setValueAtTime(0.08, startTime);

    oscTriangle.connect(triGain);
    oscSine.connect(sineGain);

    gainNode.gain.setValueAtTime(0.0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.4, startTime + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 1.8);

    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(900, startTime);

    triGain.connect(gainNode);
    sineGain.connect(gainNode);
    gainNode.connect(lowpass);
    lowpass.connect(this.masterGain);

    oscTriangle.start(startTime);
    oscSine.start(startTime);

    oscTriangle.stop(startTime + duration * 2.0);
    oscSine.stop(startTime + duration * 2.0);
  }

  playRetroNote(freq, startTime, duration) {
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();
    const lowpass = this.ctx.createBiquadFilter();

    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, startTime);

    lfo.frequency.setValueAtTime(8, startTime);
    lfoGain.gain.setValueAtTime(6, startTime);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0, startTime);
    gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1400, startTime);

    osc.connect(gain);
    gain.connect(lowpass);
    lowpass.connect(this.masterGain);

    lfo.start(startTime);
    osc.start(startTime);

    lfo.stop(startTime + duration + 0.1);
    osc.stop(startTime + duration + 0.1);
  }

  scheduler() {
    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.currentNoteIndex, this.nextNoteTime);
      this.advanceNote();
    }
    this.timerId = setTimeout(() => this.scheduler(), 25);
  }

  advanceNote() {
    const secondsPerBeat = 60.0 / this.tempo;
    const currentNoteBeats = this.melody[this.currentNoteIndex][1];

    this.nextNoteTime += currentNoteBeats * secondsPerBeat;
    this.currentNoteIndex = (this.currentNoteIndex + 1) % this.melody.length;
  }

  scheduleNote(index, time) {
    const noteData = this.melody[index];
    const noteName = noteData[0];
    const durationBeats = noteData[1];
    const secondsPerBeat = 60.0 / this.tempo;
    const noteDuration = durationBeats * secondsPerBeat * 0.95;

    const freq = this.notesMap[noteName];
    if (!freq) return;

    if (this.currentInstrument === 'musicBox') {
      this.playMusicBoxNote(freq, time, noteDuration);
    } else if (this.currentInstrument === 'retro') {
      this.playRetroNote(freq, time, noteDuration);
    } else if (this.currentInstrument === 'piano') {
      this.playPianoNote(freq, time, noteDuration);
    }
  }

  start() {
    this.init();
    if (this.isPlaying) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.isPlaying = true;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.currentNoteIndex = 0;
    
    // Clear any dangling timeout loops to strictly prevent double music playback
    clearTimeout(this.timerId);
    
    this.scheduler();
  }

  stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    clearTimeout(this.timerId);
  }

  /**
   * Sound Effects
   */

  // 1. Envelope tear
  playTearSFX() {
    this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const bufferSize = this.ctx.sampleRate * 0.35;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(3200, this.ctx.currentTime + 0.3);
    filter.Q.setValueAtTime(1.8, this.ctx.currentTime);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.0, this.ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.45, this.ctx.currentTime + 0.04);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    noise.start();
    noise.stop(this.ctx.currentTime + 0.4);
  }

  // 2. Balloon Pop
  playPopSFX() {
    this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.08);

    gainNode.gain.setValueAtTime(0.0, this.ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.7, this.ctx.currentTime + 0.002);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.09);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(650, this.ctx.currentTime);

    osc.connect(gainNode);
    gainNode.connect(lp);
    lp.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  // 3. Gift Unwrap Sparkle SFX: High-pass noise + fast sparkling chime sweep
  playUnwrapSFX() {
    this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const now = this.ctx.currentTime;

    // Frictional wrapping tear noise
    const bufferSize = this.ctx.sampleRate * 0.28;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1800, now);
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.18, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    noise.start();

    // Ascending starry chime sweep
    const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // C5, E5, G5, C6, E6, G6
    chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);

      gainNode.gain.setValueAtTime(0.0, now + idx * 0.04);
      gainNode.gain.linearRampToValueAtTime(0.2, now + idx * 0.04 + 0.005);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.4);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.5);
    });
  }

  // 4. Candle blow
  playBlowSFX() {
    this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const bufferSize = this.ctx.sampleRate * 0.45;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, this.ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(120, this.ctx.currentTime + 0.45);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.45, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.42);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    noise.start();
    noise.stop(this.ctx.currentTime + 0.48);
  }

  // 5. Success Arpeggio
  playSuccessSFX() {
    this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const chord = [523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51]; // Cmaj7 expanded
    const now = this.ctx.currentTime;

    chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gainNode.gain.setValueAtTime(0.0, now + idx * 0.05);
      gainNode.gain.linearRampToValueAtTime(0.24, now + idx * 0.05 + 0.005);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.7);

      if (panner) {
        const panVal = -0.85 + (idx * 0.34); // left-to-right spaciousness
        panner.pan.setValueAtTime(panVal, now + idx * 0.05);
        osc.connect(gainNode);
        gainNode.connect(panner);
        panner.connect(this.ctx.destination);
      } else {
        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);
      }

      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.85);
    });
  }
}

// Instantiate and expose globally
const sound = new SoundEngine();
window.sound = sound;
