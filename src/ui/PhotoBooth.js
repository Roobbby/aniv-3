// Interactive 3-shot photo booth with downloadable photostrip PNG.

export class PhotoBooth {
  constructor(audio) {
    this.audio = audio;
    this._shots = [null, null, null];
    this._currentShot = 0;
    this._pose = 'happy';
    this._bgColor = '#87CEEB';
    this._frameColor = '#C94B2B';
    this._el = null;
    this._previewCanvas = null;
    this._keyHandler = null;
  }

  open(container) {
    if (document.getElementById('modal-photobooth')) return;
    const html = `
      <div class="modal-backdrop" id="modal-photobooth" role="dialog" aria-modal="true" aria-labelledby="pb-title">
        <div class="modal-window" style="max-width:620px">
          <div class="modal-header">
            <span class="modal-title" id="pb-title">Tiga Jepret, Satu Kenangan</span>
            <button class="modal-close" aria-label="Tutup Photo Booth">&times;</button>
          </div>
          <div class="modal-body">
            <div class="photo-booth">
              <div class="photo-preview">
                <div class="preview-lens-wrap">
                  <canvas id="pb-preview" width="220" height="165" aria-label="Preview Kamera"></canvas>
                  <div class="camera-shutter" id="camera-shutter"></div>
                </div>
                <div class="flex-center mt-3">
                  <button class="pixel-btn" id="pb-snap">📸 Jepret (${this._currentShot + 1}/3)</button>
                </div>
              </div>
              <div class="photo-panel">
                <div class="photo-label">Pilih Ekspresi:</div>
                <div class="photo-options" id="pb-poses">
                  <button class="photo-option-btn selected" data-pose="happy" aria-pressed="true">😊 Senyum</button>
                  <button class="photo-option-btn" data-pose="love" aria-pressed="false">😍 Cinta</button>
                  <button class="photo-option-btn" data-pose="cool" aria-pressed="false">😎 Keren</button>
                  <button class="photo-option-btn" data-pose="shy" aria-pressed="false">😳 Malu</button>
                </div>

                <div class="photo-label">Warna Latar:</div>
                <div class="photo-options" id="pb-bgs">
                  <button class="photo-option-btn selected" data-bg="#87CEEB" aria-pressed="true">Langit</button>
                  <button class="photo-option-btn" data-bg="#FFB347" aria-pressed="false">Senja</button>
                  <button class="photo-option-btn" data-bg="#C8F7C5" aria-pressed="false">Taman</button>
                  <button class="photo-option-btn" data-bg="#FFD6E0" aria-pressed="false">Manis</button>
                </div>

                <div class="photo-label">Warna Bingkai:</div>
                <div class="photo-options" id="pb-frames">
                  <button class="photo-option-btn selected" data-frame="#C94B2B" aria-pressed="true">Merah Bata</button>
                  <button class="photo-option-btn" data-frame="#4A3525" aria-pressed="false">Cokelat Kayu</button>
                  <button class="photo-option-btn" data-frame="#D4A032" aria-pressed="false">Emas Klasik</button>
                </div>

                <div class="photo-label">Hasil Foto (3 Slot):</div>
                <div class="photo-slot-row" id="pb-slots">
                  <div class="photo-slot" id="slot-0">Foto 1</div>
                  <div class="photo-slot" id="slot-1">Foto 2</div>
                  <div class="photo-slot" id="slot-2">Foto 3</div>
                </div>

                <button class="pixel-btn mt-3 hidden" id="pb-download">💾 Download Photostrip (PNG)</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = html.trim();
    container.appendChild(wrapper.firstChild);

    this._el = document.getElementById('modal-photobooth');
    this._previewCanvas = document.getElementById('pb-preview');
    this._bindEvents();
    this._drawPreview();

    this._keyHandler = (e) => {
      if (e.key === 'Escape') this._destroy();
    };
    window.addEventListener('keydown', this._keyHandler);

    this._el.querySelector('.modal-close')?.addEventListener('click', () => {
      this.audio?.playClick();
      this._destroy();
    });
  }

  _bindEvents() {
    document.getElementById('pb-snap')?.addEventListener('click', () => this._snap());

    this._bindOptionGroup('pb-poses', 'data-pose', (v) => {
      this._pose = v;
      this._drawPreview();
    });
    this._bindOptionGroup('pb-bgs', 'data-bg', (v) => {
      this._bgColor = v;
      this._drawPreview();
    });
    this._bindOptionGroup('pb-frames', 'data-frame', (v) => {
      this._frameColor = v;
      this._drawPreview();
    });

    document.getElementById('pb-download')?.addEventListener('click', () => {
      this.audio?.playSuccess();
      this._downloadStrip();
    });
  }

  _bindOptionGroup(groupId, attr, onChange) {
    document.getElementById(groupId)?.querySelectorAll('.photo-option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.audio?.playClick();
        document.getElementById(groupId).querySelectorAll('.photo-option-btn').forEach(b => {
          b.classList.remove('selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('selected');
        btn.setAttribute('aria-pressed', 'true');
        onChange(btn.getAttribute(attr));
      });
    });
  }

  _drawPreview() {
    const canvas = this._previewCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    // Background
    ctx.fillStyle = this._bgColor;
    ctx.fillRect(0, 0, W, H);

    // Ground grass
    ctx.fillStyle = '#5A8A3A';
    ctx.fillRect(0, H * 0.65, W, H * 0.35);

    // Character
    this._drawPixelChar(ctx, W / 2, H * 0.55, this._pose);

    // Border
    ctx.strokeStyle = this._frameColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);
  }

  _drawPixelChar(ctx, cx, cy, pose) {
    const scale = 3;
    const W = 16, H = 24;
    const offX = cx - (W * scale) / 2;
    const offY = cy - (H * scale) / 2;

    const poseColor = {
      happy: '#E55934',
      love: '#E91E8C',
      cool: '#1A3A8A',
      shy: '#E55934',
    };

    // Skin
    ctx.fillStyle = '#F5CBA7';
    ctx.fillRect(offX + 5 * scale, offY + 2 * scale, 6 * scale, 6 * scale);

    // Hair
    ctx.fillStyle = '#3D1C0E';
    ctx.fillRect(offX + 5 * scale, offY + 2 * scale, 6 * scale, 2 * scale);

    // Eyes
    ctx.fillStyle = '#2C1810';
    ctx.fillRect(offX + 6 * scale, offY + 4 * scale, 2 * scale, 2 * scale);
    ctx.fillRect(offX + 10 * scale, offY + 4 * scale, 2 * scale, 2 * scale);

    // Mouth / Pose expression
    if (pose === 'happy') {
      ctx.fillStyle = '#C94B2B';
      ctx.fillRect(offX + 7 * scale, offY + 7 * scale, 4 * scale, scale);
    } else if (pose === 'love') {
      ctx.fillStyle = '#FF69B4';
      ctx.fillRect(offX + 7 * scale, offY + 6 * scale, 4 * scale, 2 * scale);
      // Small heart over head
      ctx.fillStyle = '#E91E8C';
      ctx.fillRect(offX + 13 * scale, offY - 2 * scale, 3 * scale, 3 * scale);
    } else if (pose === 'cool') {
      // Sunglasses
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(offX + 5 * scale, offY + 4 * scale, 8 * scale, 2 * scale);
    } else if (pose === 'shy') {
      ctx.fillStyle = '#FFA0A0';
      ctx.fillRect(offX + 4 * scale, offY + 5 * scale, 2 * scale, 2 * scale);
      ctx.fillRect(offX + 12 * scale, offY + 5 * scale, 2 * scale, 2 * scale);
    }

    // Body
    ctx.fillStyle = poseColor[pose] || '#E55934';
    ctx.fillRect(offX + 4 * scale, offY + 8 * scale, 8 * scale, 7 * scale);

    // Arms
    ctx.fillStyle = '#F5CBA7';
    ctx.fillRect(offX + 2 * scale, offY + 8 * scale, 2 * scale, 5 * scale);
    ctx.fillRect(offX + 12 * scale, offY + 8 * scale, 2 * scale, 5 * scale);

    // Pants
    ctx.fillStyle = '#3A5A8C';
    ctx.fillRect(offX + 4 * scale, offY + 15 * scale, 3 * scale, 7 * scale);
    ctx.fillRect(offX + 9 * scale, offY + 15 * scale, 3 * scale, 7 * scale);

    // Shoes
    ctx.fillStyle = '#2C1810';
    ctx.fillRect(offX + 4 * scale, offY + 21 * scale, 4 * scale, 2 * scale);
    ctx.fillRect(offX + 9 * scale, offY + 21 * scale, 4 * scale, 2 * scale);
  }

  _snap() {
    if (this._currentShot >= 3) return;
    this.audio?.playClick();

    // Shutter flash effect
    const shutter = document.getElementById('camera-shutter');
    if (shutter) {
      shutter.classList.add('flash');
      setTimeout(() => shutter.classList.remove('flash'), 150);
    }

    const dataUrl = this._previewCanvas.toDataURL('image/png');
    this._shots[this._currentShot] = dataUrl;

    const slot = document.getElementById(`slot-${this._currentShot}`);
    if (slot) {
      slot.innerHTML = `<img src="${dataUrl}" alt="Foto ${this._currentShot + 1}" style="width:100%;height:100%;object-fit:cover">`;
    }

    this._currentShot++;
    const snapBtn = document.getElementById('pb-snap');
    if (snapBtn) {
      snapBtn.textContent = this._currentShot < 3
        ? `📸 Jepret (${this._currentShot + 1}/3)`
        : '✓ Semua Slot Terisi!';
      if (this._currentShot >= 3) snapBtn.disabled = true;
    }

    if (this._currentShot >= 3) {
      const dlBtn = document.getElementById('pb-download');
      if (dlBtn) dlBtn.classList.remove('hidden');
    }
  }

  _downloadStrip() {
    const stripW = 240;
    const shotH = 160;
    const padding = 14;
    const labelH = 44;
    const totalH = padding + (shotH + padding) * 3 + labelH + padding;

    const strip = document.createElement('canvas');
    strip.width = stripW;
    strip.height = totalH;
    const ctx = strip.getContext('2d');

    // Outer frame
    ctx.fillStyle = this._frameColor;
    ctx.fillRect(0, 0, stripW, totalH);

    // Inner paper
    ctx.fillStyle = '#FDF6E3';
    ctx.fillRect(padding / 2, padding / 2, stripW - padding, totalH - padding);

    let loaded = 0;
    const finalize = () => {
      // Bottom footer branding
      ctx.fillStyle = this._frameColor;
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PIXEL QUEST', stripW / 2, totalH - padding - 16);
      ctx.font = '9px "VT323", monospace';
      ctx.fillText('Anniversary Edition', stripW / 2, totalH - padding - 4);

      const a = document.createElement('a');
      a.download = 'photostrip-anniversary.png';
      a.href = strip.toDataURL('image/png');
      a.click();
    };

    this._shots.forEach((src, i) => {
      if (!src) {
        loaded++;
        if (loaded >= 3) finalize();
        return;
      }
      const img = new Image();
      img.onload = () => {
        const y = padding + i * (shotH + padding);
        ctx.drawImage(img, padding, y, stripW - padding * 2, shotH);
        loaded++;
        if (loaded >= 3) finalize();
      };
      img.src = src;
    });

    if (this._shots.every(s => !s)) finalize();
  }

  _destroy() {
    if (this._keyHandler) {
      window.removeEventListener('keydown', this._keyHandler);
      this._keyHandler = null;
    }
    this._el?.remove();
    this._el = null;
  }
}
