// PIN entry screen. Renders numpad, validates against config with clear visual & audio feedback.

export class PinScreen {
  constructor(correctPin, onSuccess) {
    this.correctPin = String(correctPin || '1234');
    this.onSuccess = onSuccess;
    this.entered = '';
    this._checking = false;
  }

  mount() {
    const dots = document.getElementById('pin-dots');
    const hint = document.getElementById('pin-hint');

    document.querySelectorAll('.num-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (this._checking) return;
        const val = btn.dataset.num;
        if (val === 'clear') {
          this._playBeep(220);
        } else if (val === 'enter') {
          this._playBeep(520);
        } else {
          this._playBeep(440 + parseInt(val, 10) * 30);
        }
        this._handleInput(val, dots, hint);
      });
    });

    // Physical keyboard support
    window.addEventListener('keydown', e => {
      const screen = document.getElementById('pin-screen');
      if (!screen || screen.classList.contains('hidden') || screen.classList.contains('fade-out')) return;
      if (this._checking) return;

      if (e.key >= '0' && e.key <= '9') {
        this._playBeep(440 + parseInt(e.key, 10) * 30);
        this._handleInput(e.key, dots, hint);
      } else if (e.key === 'Backspace') {
        this._playBeep(220);
        this._handleInput('clear', dots, hint);
      } else if (e.key === 'Enter') {
        this._playBeep(520);
        this._handleInput('enter', dots, hint);
      }
    });

    this._updateDots(dots);
  }

  _playBeep(freq = 440) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {
      // Audio policy safe
    }
  }

  _playErrorSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, ctx.currentTime);
      osc.frequency.setValueAtTime(120, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {}
  }

  _playSuccessSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.1, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.2);
      });
    } catch {}
  }

  _handleInput(key, dots, hint) {
    if (key === 'clear') {
      this.entered = this.entered.slice(0, -1);
      if (hint) hint.textContent = '';
    } else if (key === 'enter') {
      this._check(hint);
      return;
    } else if (this.entered.length < this.correctPin.length) {
      this.entered += key;
      if (hint) hint.textContent = '';
    }

    this._updateDots(dots);
    if (this.entered.length === this.correctPin.length) {
      setTimeout(() => this._check(hint), 150);
    }
  }

  _updateDots(dots) {
    if (!dots) return;
    const spans = dots.querySelectorAll('.dot');
    spans.forEach((s, i) => {
      s.classList.remove('active', 'filled', 'shake', 'success');
      if (i < this.entered.length) {
        s.classList.add('filled');
        s.textContent = '♥';
      } else if (i === this.entered.length) {
        s.classList.add('active');
        s.textContent = '·';
      } else {
        s.textContent = '·';
      }
    });
  }

  _check(hint) {
    if (this._checking) return;
    const dots = document.getElementById('pin-dots');
    const spans = dots?.querySelectorAll('.dot');

    if (this.entered === this.correctPin) {
      this._checking = true;
      if (hint) {
        hint.style.color = '#2E7D32';
        hint.textContent = 'Kode benar! Membuka gerbang...';
      }
      spans?.forEach(s => {
        s.classList.remove('active');
        s.classList.add('success');
        s.textContent = '✓';
      });
      this._playSuccessSound();

      setTimeout(() => {
        const screen = document.getElementById('pin-screen');
        if (screen) {
          screen.classList.add('fade-out');
          setTimeout(() => {
            screen.remove();
            this.onSuccess();
          }, 450);
        } else {
          this.onSuccess();
        }
      }, 500);
    } else {
      if (hint) {
        hint.style.color = '#C94B2B';
        hint.textContent = 'Kode salah. Coba lagi.';
      }
      this._playErrorSound();
      spans?.forEach(s => s.classList.add('shake'));

      this._checking = true;
      setTimeout(() => {
        this.entered = '';
        this._updateDots(dots);
        this._checking = false;
      }, 600);
    }
  }
}
