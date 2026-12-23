// ============================================================================
// 《簡梓育雞蛋糕》 Procedural Taiwanese Night-Market Synth & Tactile SFX Engine
// ============================================================================
(function () {
  'use strict';

  class NightMarketAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;
      this.unlocked = false;

      this.bgmEnabled = true;
      this.sfxEnabled = true;
      this.bgmVolume = 0.42;
      this.sfxVolume = 0.72;

      this.currentTrack = 'sunset'; // 'sunset' | 'nightmarket' | 'fever'
      this.bgmTimer = null;
      this.stepIndex = 0;
      this.isPlayingBgm = false;
    }

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmEnabled ? this.bgmVolume : 0;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? this.sfxVolume : 0;
      this.sfxGain.connect(this.masterGain);

      // Generate white noise buffer for cast-iron oil sizzle & paper bag rustle
      const sampleRate = this.ctx.sampleRate;
      const len = sampleRate * 1.5;
      this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    unlock() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.unlocked) {
        // Silent 1-frame buffer unlock for iOS WKWebView
        try {
          const buf = this.ctx.createBuffer(1, 1, 22050);
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          src.connect(this.ctx.destination);
          src.start(0);
          this.unlocked = true;
        } catch (_) {}
      }
      if (this.bgmEnabled && !this.isPlayingBgm) {
        this.startBGM(this.currentTrack);
      }
    }

    setSettings({ bgmEnabled, sfxEnabled, bgmVolume, sfxVolume }) {
      if (typeof bgmEnabled === 'boolean') this.bgmEnabled = bgmEnabled;
      if (typeof sfxEnabled === 'boolean') this.sfxEnabled = sfxEnabled;
      if (typeof bgmVolume === 'number') this.bgmVolume = bgmVolume;
      if (typeof sfxVolume === 'number') this.sfxVolume = sfxVolume;

      if (this.ctx) {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.setTargetAtTime(this.bgmEnabled ? this.bgmVolume : 0, now, 0.05);
        this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? this.sfxVolume : 0, now, 0.05);
      }
      if (this.bgmEnabled && !this.isPlayingBgm && this.ctx) {
        this.startBGM(this.currentTrack);
      } else if (!this.bgmEnabled && this.isPlayingBgm) {
        this.stopBGM();
      }
    }

    // Helper: schedule a pitched synth note
    playTone(freq, duration, type = 'triangle', vol = 0.25, dest = null, delay = 0, slideTo = null) {
      if (!this.ctx) return;
      const target = dest || this.sfxGain;
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + duration);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.015, duration * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      osc.connect(g);
      g.connect(target);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    // Helper: filtered noise burst (sizzle, bag rustle, snare, steam)
    playNoise(duration, filterType = 'bandpass', freq = 2400, q = 1.5, vol = 0.2, dest = null, delay = 0) {
      if (!this.ctx || !this.noiseBuffer) return;
      const target = dest || this.sfxGain;
      const t0 = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, t0);
      filter.Q.value = q;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      src.connect(filter);
      filter.connect(g);
      g.connect(target);
      src.start(t0);
      src.stop(t0 + duration + 0.03);
    }

    // ------------------------------------------------------------------------
    // 16 Tactile Cast-Iron & Night-Market Sound Effects
    // ------------------------------------------------------------------------
    sfx(name) {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      switch (name) {
        case 'pour':
          // Soft batter bloop + hot iron oil sizzle!
          this.playTone(320, 0.11, 'sine', 0.24, this.sfxGain, 0, 520);
          this.playNoise(0.34, 'bandpass', 3600, 1.1, 0.18);
          break;

        case 'filling':
          // Plump filling drop pop
          this.playTone(460, 0.09, 'triangle', 0.25, this.sfxGain, 0, 690);
          this.playTone(720, 0.08, 'sine', 0.18, this.sfxGain, 0.05);
          break;

        case 'flipGood':
          // Heavy cast-iron clack!
          this.playTone(170, 0.09, 'square', 0.2, this.sfxGain, 0, 85);
          this.playNoise(0.09, 'highpass', 1400, 1.8, 0.22);
          this.playTone(587.33, 0.16, 'triangle', 0.2, this.sfxGain, 0.04);
          break;

        case 'flipPerfect':
          // Crisp cast-iron latch + golden harmonic arpeggio!
          this.playTone(190, 0.08, 'square', 0.18, this.sfxGain, 0, 95);
          this.playNoise(0.08, 'highpass', 1800, 2.0, 0.2);
          this.playTone(659.25, 0.14, 'triangle', 0.24, this.sfxGain, 0.03);
          this.playTone(880.0, 0.16, 'triangle', 0.26, this.sfxGain, 0.09);
          this.playTone(1318.5, 0.26, 'sine', 0.26, this.sfxGain, 0.15);
          break;

        case 'harvest':
          // Crispy golden pop into kraft paper bag!
          this.playTone(523.25, 0.1, 'triangle', 0.22, this.sfxGain, 0, 784);
          this.playNoise(0.14, 'bandpass', 2600, 1.4, 0.16, this.sfxGain, 0.04);
          break;

        case 'serve':
          // Cheerful night-market customer chime + coin cascade
          this.playTone(587.33, 0.12, 'triangle', 0.24, this.sfxGain, 0);
          this.playTone(739.99, 0.12, 'triangle', 0.24, this.sfxGain, 0.06);
          this.playTone(880.0, 0.16, 'triangle', 0.26, this.sfxGain, 0.12);
          this.playTone(1174.66, 0.28, 'sine', 0.28, this.sfxGain, 0.18);
          break;

        case 'coin':
          this.playTone(1046.5, 0.08, 'sine', 0.22, this.sfxGain, 0);
          this.playTone(1567.98, 0.18, 'sine', 0.24, this.sfxGain, 0.06);
          break;

        case 'burn':
          // Low smoky alarm buzz
          this.playTone(145, 0.22, 'sawtooth', 0.22, this.sfxGain, 0, 95);
          this.playNoise(0.28, 'lowpass', 700, 1.0, 0.22);
          break;

        case 'trash':
          this.playTone(220, 0.12, 'triangle', 0.18, this.sfxGain, 0, 110);
          break;

        case 'cat':
          // Cute store cat meow!
          this.playTone(620, 0.14, 'sine', 0.2, this.sfxGain, 0, 860);
          this.playTone(860, 0.22, 'triangle', 0.18, this.sfxGain, 0.12, 540);
          break;

        case 'fever':
          // Night-market festival gong & rising fanfare!
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
            this.playTone(f, 0.28, 'sawtooth', 0.16, this.sfxGain, idx * 0.06);
            this.playTone(f * 1.5, 0.24, 'sine', 0.14, this.sfxGain, idx * 0.06 + 0.02);
          });
          break;

        case 'gachaCrank':
          this.playTone(260, 0.06, 'square', 0.16, this.sfxGain, 0, 340);
          this.playTone(340, 0.06, 'square', 0.16, this.sfxGain, 0.09, 420);
          this.playTone(420, 0.08, 'square', 0.16, this.sfxGain, 0.18, 520);
          break;

        case 'gachaWin':
          [523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
            this.playTone(f, 0.34, 'triangle', 0.24, this.sfxGain, i * 0.08);
          });
          break;

        case 'whisk':
          this.playNoise(0.08, 'bandpass', 1900, 1.8, 0.12);
          this.playTone(380 + Math.random() * 140, 0.06, 'sine', 0.09);
          break;

        case 'catchGood':
          this.playTone(698.46, 0.09, 'triangle', 0.22, this.sfxGain, 0, 1046.5);
          break;

        case 'click':
        default:
          this.playTone(640, 0.05, 'sine', 0.13, this.sfxGain, 0, 760);
          break;
      }
    }

    // ------------------------------------------------------------------------
    // 3 Original Procedural Taiwanese Pentatonic Night-Market BGM Tracks
    // ------------------------------------------------------------------------
    startBGM(trackName = 'sunset') {
      this.currentTrack = trackName;
      if (!this.bgmEnabled) return;
      this.init();
      if (!this.ctx) return;

      this.stopBGM();
      this.isPlayingBgm = true;
      this.stepIndex = 0;

      // Pentatonic warm Taiwanese nostalgic melodies (F major / D minor pentatonic & G major)
      const tracks = {
        // Cozy sunset elementary school banyan tree vibe
        sunset: {
          stepMs: 250,
          melody: [
            659.25, 0, 783.99, 880.0, 1046.5, 0, 880.0, 783.99,
            659.25, 587.33, 523.25, 0, 587.33, 659.25, 523.25, 0,
            783.99, 0, 880.0, 1046.5, 1174.66, 0, 1046.5, 880.0,
            783.99, 659.25, 587.33, 659.25, 523.25, 0, 0, 0
          ],
          bass: [
            261.63, 0, 392.0, 0, 220.0, 0, 329.63, 0,
            174.61, 0, 261.63, 0, 196.0, 0, 293.66, 0,
            261.63, 0, 392.0, 0, 220.0, 0, 329.63, 0,
            174.61, 0, 196.0, 0, 261.63, 0, 196.0, 0
          ]
        },
        // Lively glowing night-market groove
        nightmarket: {
          stepMs: 205,
          melody: [
            587.33, 739.99, 880.0, 0, 987.77, 880.0, 739.99, 587.33,
            659.25, 0, 739.99, 880.0, 659.25, 0, 587.33, 0,
            880.0, 987.77, 1174.66, 0, 1318.51, 1174.66, 987.77, 880.0,
            739.99, 880.0, 659.25, 739.99, 587.33, 0, 0, 0
          ],
          bass: [
            146.83, 0, 220.0, 0, 146.83, 0, 220.0, 0,
            164.81, 0, 246.94, 0, 196.0, 0, 220.0, 0,
            220.0, 0, 293.66, 0, 185.0, 0, 277.18, 0,
            196.0, 0, 220.0, 0, 146.83, 0, 220.0, 0
          ]
        },
        // FEVER MODE & Culinary God Boss PK Battle!
        fever: {
          stepMs: 145,
          melody: [
            880.0, 0, 1046.5, 1174.66, 1318.51, 0, 1174.66, 1046.5,
            1318.51, 1567.98, 1318.51, 1174.66, 1046.5, 880.0, 783.99, 0,
            1046.5, 0, 1174.66, 1318.51, 1567.98, 0, 1760.0, 1567.98,
            1318.51, 1174.66, 1046.5, 1174.66, 880.0, 0, 880.0, 0
          ],
          bass: [
            220.0, 220.0, 0, 220.0, 261.63, 261.63, 0, 261.63,
            293.66, 293.66, 0, 293.66, 329.63, 0, 392.0, 0,
            220.0, 220.0, 0, 220.0, 174.61, 174.61, 0, 174.61,
            196.0, 196.0, 246.94, 0, 220.0, 0, 329.63, 0
          ]
        }
      };

      const cfg = tracks[trackName] || tracks.sunset;
      this.bgmTimer = setInterval(() => {
        if (!this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
        const idx = this.stepIndex % cfg.melody.length;
        const mNote = cfg.melody[idx];
        const bNote = cfg.bass[idx];

        if (mNote > 0) {
          const wave = trackName === 'fever' ? 'square' : 'triangle';
          const vol = trackName === 'fever' ? 0.11 : 0.17;
          this.playTone(mNote, cfg.stepMs / 1000 * 0.85, wave, vol, this.bgmGain);
        }
        if (bNote > 0) {
          this.playTone(bNote, cfg.stepMs / 1000 * 0.9, 'sine', 0.16, this.bgmGain);
        }
        // Subtle wooden block / night-market shaker rhythm
        if (idx % 4 === 2) {
          this.playNoise(0.035, 'highpass', 5200, 1.2, 0.045, this.bgmGain);
        }
        if (trackName === 'fever' && idx % 2 === 0) {
          this.playTone(95, 0.06, 'sine', 0.18, this.bgmGain, 0, 48);
        }

        this.stepIndex++;
      }, cfg.stepMs);
    }

    stopBGM() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      this.isPlayingBgm = false;
    }
  }

  window.AudioEngine = new NightMarketAudio();
})();
