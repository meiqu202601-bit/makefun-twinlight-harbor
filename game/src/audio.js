export class GameAudio {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  setMuted(muted) {
    this.muted = muted;
  }

  tone(frequency, start, duration, volume, type = 'sine') {
    if (this.muted) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context ??= new AudioContext();
    if (this.context.state === 'suspended') void this.context.resume();
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    const now = this.context.currentTime + start;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + .025);
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + .02);
  }

  found() {
    this.tone(660, 0, .18, .09);
    this.tone(880, .09, .3, .075);
    this.tone(1320, .19, .34, .045);
  }

  wrong() {
    this.tone(190, 0, .15, .055, 'triangle');
    this.tone(145, .1, .2, .04, 'triangle');
  }

  hint() {
    this.tone(740, 0, .15, .05);
    this.tone(990, .11, .26, .05);
  }

  complete() {
    [523, 659, 784, 1047].forEach((frequency, index) => {
      this.tone(frequency, index * .12, .55, .055);
    });
  }
}
