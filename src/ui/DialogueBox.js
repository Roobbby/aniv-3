// RPG dialogue box with typewriter effect, retro synth chirp, and pixel character avatars.

import { CONFIG } from '../config/content.js';

function drawNPCAvatar(name) {
  const c = document.createElement('canvas');
  c.width = 56;
  c.height = 56;
  const ctx = c.getContext('2d');
  const isPartner = name === CONFIG.partnerName;

  // Background
  ctx.fillStyle = '#FDF6E3';
  ctx.fillRect(0, 0, 56, 56);

  if (isPartner) {
    // Male partner avatar (Robby): short hair, warm smile, red shirt
    // Hair
    ctx.fillStyle = '#3E2312';
    ctx.fillRect(12, 10, 32, 14);
    ctx.fillStyle = '#5C361D';
    ctx.fillRect(16, 10, 24, 5);

    // Face skin
    ctx.fillStyle = '#FCE3D2';
    ctx.fillRect(14, 18, 28, 22);

    // Side hair
    ctx.fillStyle = '#3E2312';
    ctx.fillRect(14, 18, 4, 8);
    ctx.fillRect(38, 18, 4, 8);

    // Eyes
    ctx.fillStyle = '#2C1810';
    ctx.fillRect(19, 25, 4, 5);
    ctx.fillRect(33, 25, 4, 5);
    // Eye shine
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(19, 25, 2, 2);
    ctx.fillRect(33, 25, 2, 2);

    // Smile
    ctx.fillStyle = '#C94B2B';
    ctx.fillRect(24, 34, 8, 2);

    // Shirt & white collar
    ctx.fillStyle = '#D33E2B';
    ctx.fillRect(14, 42, 28, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(24, 42, 8, 4);
  } else {
    // Kiosk Keeper avatar: hat, friendly expression
    // Hat
    ctx.fillStyle = '#6B4A2A';
    ctx.fillRect(12, 8, 32, 6);
    ctx.fillRect(8, 14, 40, 4);

    // Face
    ctx.fillStyle = '#F5CBA7';
    ctx.fillRect(14, 18, 28, 24);

    // Eyes
    ctx.fillStyle = '#2C1810';
    ctx.fillRect(18, 26, 4, 4);
    ctx.fillRect(34, 26, 4, 4);

    // Mustache / friendly smile
    ctx.fillStyle = '#4A3525';
    ctx.fillRect(22, 33, 12, 3);

    // Uniform shirt
    ctx.fillStyle = '#6B3FA0';
    ctx.fillRect(12, 42, 32, 14);
  }

  // Pixel border
  ctx.strokeStyle = '#4A3525';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 54, 54);

  return c.toDataURL();
}

export class DialogueBox {
  constructor(audio) {
    this.audio = audio;
    this._el = null;
    this._lines = [];
    this._index = 0;
    this._typing = false;
    this._typingTimer = null;
    this._onDone = null;
    this._keyHandler = null;
  }

  open(lines, onDone) {
    this._lines = lines;
    this._index = 0;
    this._onDone = onDone;
    this._render();
    this._showLine();
  }

  _render() {
    if (this._el) this._el.remove();
    this._el = document.createElement('div');
    this._el.className = 'dialogue-box';
    this._el.setAttribute('role', 'dialog');
    this._el.setAttribute('aria-live', 'polite');
    this._el.innerHTML = `
      <canvas class="dialogue-avatar" id="dlg-avatar" width="56" height="56"></canvas>
      <div class="dialogue-content">
        <div class="dialogue-name" id="dlg-name"></div>
        <div class="dialogue-text-wrap">
          <span class="dialogue-text" id="dlg-text"></span>
          <span class="dialogue-cursor" id="dlg-cursor">▼</span>
        </div>
      </div>
      <div class="dialogue-next">
        <button class="pixel-btn" id="dlg-next">Lanjut</button>
      </div>`;
    document.body.appendChild(this._el);

    document.getElementById('dlg-next').addEventListener('click', () => {
      this.audio?.playClick();
      this._next();
    });

    if (this._keyHandler) window.removeEventListener('keydown', this._keyHandler);
    this._keyHandler = (e) => {
      if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        this._next();
      }
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  _showLine() {
    if (this._index >= this._lines.length) {
      this._finish();
      return;
    }
    const line = this._lines[this._index];
    const nameEl = document.getElementById('dlg-name');
    if (nameEl) nameEl.textContent = line.speaker;

    const avatarCanvas = document.getElementById('dlg-avatar');
    const ctx = avatarCanvas?.getContext('2d');
    if (ctx) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = drawNPCAvatar(line.speaker);
    }

    const cursor = document.getElementById('dlg-cursor');
    if (cursor) cursor.style.visibility = 'hidden';

    this._typeText(line.text);
  }

  _typeText(text) {
    this._typing = true;
    const el = document.getElementById('dlg-text');
    if (!el) return;
    el.textContent = '';
    let i = 0;
    clearInterval(this._typingTimer);

    this._typingTimer = setInterval(() => {
      if (!this._el) {
        clearInterval(this._typingTimer);
        return;
      }
      el.textContent += text[i++];
      // Play retro chirp every 2 chars
      if (i % 2 === 0) {
        this.audio?.playBlip();
      }
      if (i >= text.length) {
        clearInterval(this._typingTimer);
        this._typing = false;
        const cursor = document.getElementById('dlg-cursor');
        if (cursor) cursor.style.visibility = 'visible';
      }
    }, 28);
  }

  _next() {
    if (this._typing) {
      // Complete line immediately if clicked while typing
      clearInterval(this._typingTimer);
      this._typing = false;
      const line = this._lines[this._index];
      const el = document.getElementById('dlg-text');
      if (el) el.textContent = line.text;
      const cursor = document.getElementById('dlg-cursor');
      if (cursor) cursor.style.visibility = 'visible';
      return;
    }
    this._index++;
    this._showLine();
  }

  _finish() {
    this.close();
    this._onDone?.();
  }

  close() {
    clearInterval(this._typingTimer);
    if (this._keyHandler) {
      window.removeEventListener('keydown', this._keyHandler);
      this._keyHandler = null;
    }
    this._el?.remove();
    this._el = null;
  }
}
