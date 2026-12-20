// Cake interaction: pixel art cake with animated candle flame, confetti blast on blow.

import { CONFIG } from '../config/content.js';

export class CakeModal {
  constructor(audio, onBlow) {
    this.audio = audio;
    this.onBlow = onBlow;
    this._el = null;
    this._canvas = null;
    this._animFrame = null;
    this._blown = false;
    this._confetti = [];
    this._keyHandler = null;
  }

  open(container) {
    if (document.getElementById('modal-cake')) return;
    const html = `
      <div class="modal-backdrop" id="modal-cake" role="dialog" aria-modal="true" aria-labelledby="cake-title">
        <div class="modal-window" style="max-width:min(400px,92vw)">
          <div class="modal-header">
            <span class="modal-title" id="cake-title">Selamat Anniversary!</span>
            <button class="modal-close" aria-label="Tutup">&times;</button>
          </div>
          <div class="modal-body">
            <div class="cake-container">
              <canvas class="cake-canvas" id="cake-canvas" width="220" height="200" aria-label="Kue anniversary dengan lilin"></canvas>
              <p class="cake-message" id="cake-msg">${escBr(CONFIG.cakeMessage)}</p>
              <div class="cake-wish-response" id="cake-wish" role="alert"></div>
              <button class="pixel-btn" id="cake-blow">Padamkan Lilinnya</button>
            </div>
          </div>
        </div>
      </div>`;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = html.trim();
    container.appendChild(wrapper.firstChild);

    this._el = document.getElementById('modal-cake');
    this._canvas = document.getElementById('cake-canvas');
    this._startAnimation();

    const blowBtn = document.getElementById('cake-blow');
    blowBtn?.addEventListener('click', () => this._blowCandle());

    const closeBtn = this._el.querySelector('.modal-close');
    closeBtn?.addEventListener('click', () => this._destroy());

    this._keyHandler = (e) => {
      if (e.key === 'Escape') {
        this._destroy();
      }
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  _startAnimation() {
    let t = 0;
    // 50 colorful confetti particles
    this._confetti = Array.from({ length: 50 }, () => ({
      x: Math.random() * 220,
      y: -Math.random() * 190,
      vy: 1.5 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 2,
      color: ['#C94B2B', '#D4A032', '#4A7C3F', '#E91E8C', '#3A5A8C', '#FFA07A'][Math.floor(Math.random() * 6)],
      size: 3 + Math.random() * 4,
      rotation: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.1,
      active: false,
    }));

    const draw = () => {
      this._animFrame = requestAnimationFrame(draw);
      const ctx = this._canvas?.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, 220, 190);
      t += 0.08;
      this._drawCake(ctx, t);
      if (this._blown) this._drawConfetti(ctx);
    };
    draw();
  }

  _drawCake(ctx, t) {
    const cx = 110;

    // Ceramic plate
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 70, 155, 140, 10);
    ctx.fillStyle = '#D9D9D9';
    ctx.fillRect(cx - 75, 163, 150, 5);

    // Cake bottom tier (sponge)
    ctx.fillStyle = '#C89D6C';
    ctx.fillRect(cx - 50, 115, 100, 42);
    // Cake shadow side
    ctx.fillStyle = '#B08554';
    ctx.fillRect(cx + 35, 115, 15, 42);

    // Cream filling layer
    ctx.fillStyle = '#FFF8EE';
    ctx.fillRect(cx - 50, 134, 100, 6);

    // White frosting drips
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 52, 115, 104, 10);
    const dripHeights = [8, 14, 6, 12, 7, 13];
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(cx - 48 + i * 16, 123, 10, dripHeights[i]);
    }

    // Strawberries on top
    const berryPositions = [-30, 0, 30];
    berryPositions.forEach(bx => {
      ctx.fillStyle = '#E53935';
      ctx.fillRect(cx + bx - 4, 108, 8, 8);
      // Berry leaf
      ctx.fillStyle = '#4CAF50';
      ctx.fillRect(cx + bx - 2, 105, 4, 3);
    });

    // Candle stick
    ctx.fillStyle = '#FFE082';
    ctx.fillRect(cx - 3, 76, 6, 32);
    // Candle spiral stripes
    ctx.fillStyle = '#FF7043';
    ctx.fillRect(cx - 3, 82, 6, 3);
    ctx.fillRect(cx - 3, 92, 6, 3);
    ctx.fillRect(cx - 3, 102, 6, 3);

    // Candle wick
    ctx.fillStyle = '#4A3525';
    ctx.fillRect(cx - 1, 70, 2, 6);

    if (!this._blown) {
      // Dynamic flickering candle flame
      const flkX = Math.sin(t * 4) * 1.5;
      const flkH = Math.cos(t * 3) * 2;

      // Outer golden glow
      ctx.fillStyle = '#FFA000';
      ctx.fillRect(cx - 4 + flkX, 52 - flkH, 8, 18 + flkH);
      // Inner yellow core
      ctx.fillStyle = '#FFF176';
      ctx.fillRect(cx - 2 + flkX, 56 - flkH, 4, 12 + flkH);
      // White hot center
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - 1 + flkX, 60, 2, 6);
    } else {
      // Rising smoke puffs
      ctx.fillStyle = 'rgba(160, 160, 160, 0.45)';
      const smk1 = Math.sin(t * 2) * 4;
      const smk2 = Math.cos(t * 2.5) * 6;
      ctx.fillRect(cx - 2 + smk1, 56, 4, 5);
      ctx.fillRect(cx - 4 + smk2, 44, 6, 6);
      ctx.fillRect(cx - 6 - smk1, 30, 8, 8);
    }

    // Banner text (clear gap below plate)
    ctx.fillStyle = '#4A3525';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Happy Anniversary!', cx, 188);
  }

  _drawConfetti(ctx) {
    this._confetti.forEach(p => {
      if (!p.active) return;
      p.y += p.vy;
      p.x += p.vx;
      p.rotation += p.rotSpeed;

      if (p.y > 190) {
        p.y = -10;
        p.x = Math.random() * 220;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    });
  }

  _blowCandle() {
    if (this._blown) return;
    this._blown = true;
    this.audio?.playBlow();

    this._confetti.forEach(p => {
      p.active = true;
    });

    const wishEl = document.getElementById('cake-wish');
    if (wishEl) {
      wishEl.textContent = CONFIG.cakeWishResponse;
      wishEl.style.display = 'block';
    }

    const msgEl = document.getElementById('cake-msg');
    if (msgEl) {
      msgEl.style.display = 'none';
    }

    const btn = document.getElementById('cake-blow');
    if (btn) {
      btn.textContent = 'Lilin Telah Padam!';
      btn.disabled = true;
      btn.classList.add('pixel-btn-secondary');
    }

    this.onBlow?.();
  }

  _destroy() {
    cancelAnimationFrame(this._animFrame);
    if (this._keyHandler) {
      window.removeEventListener('keydown', this._keyHandler);
      this._keyHandler = null;
    }
    this._el?.remove();
    this._el = null;
  }
}

function escBr(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}
