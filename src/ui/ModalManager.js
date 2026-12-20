// Modal orchestrator. Opens and closes all in-game story modals and menus.

import { CONFIG } from '../config/content.js';
import { DialogueBox } from './DialogueBox.js';
import { RetroOS } from './RetroOS.js';
import { ArcadeGame } from './ArcadeGame.js';
import { PhotoBooth } from './PhotoBooth.js';
import { CakeModal } from './CakeModal.js';

const HINT_TEXTS = [
  'Langkahkan kakimu ke kotak surat di dekat titik spawn. Tekan E untuk membaca surat petunjuk.',
  'Pergi ke kios di sebelah kanan taman dan bicara dengan penjaga kios untuk mengambil kunci.',
  'Bawa kunci rumah ke pintu depan rumah di ujung jalan setapak.',
  'Masuk ke dalam rumah dan temui seseorang yang sedang menunggumu di dekat perapian.',
  'Mendekatlah ke kue di atas meja kopi, lalu tekan E untuk membuat harapan dan meniup lilinnya.',
  'Selamat anniversary! Jelajahi meja komputer retro dan semua kenangan indah di dalamnya.',
];

export class ModalManager {
  constructor(audio, quest) {
    this.audio = audio;
    this.quest = quest;
    this._container = document.getElementById('modals');
    this._dialogue = new DialogueBox(this.audio);
    this._retroOS = new RetroOS(this.audio);
  }

  isAnyModalOpen() {
    return Boolean(
      document.querySelector('.modal-backdrop') ||
      document.querySelector('.dialogue-box') ||
      document.querySelector('.retro-os')
    );
  }

  // ---- Modal Surat Awal ("Sepucuk Surat Untukmu") ----
  openIntroLetter(onClose) {
    this.audio?.playClick();
    const html = `
      <div class="modal-backdrop" id="modal-letter" role="dialog" aria-modal="true" aria-labelledby="letter-title">
        <div class="modal-window">
          <div class="modal-header">
            <span class="modal-title" id="letter-title">Sepucuk Surat Untukmu</span>
            <button class="modal-close" aria-label="Tutup">&times;</button>
          </div>
          <div class="modal-body" style="padding:0">
            <div class="letter-paper">${escHtml(CONFIG.introLetter)}</div>
          </div>
          <div class="letter-footer">
            <button class="pixel-btn" id="letter-ok">Simpan Petunjuk</button>
          </div>
        </div>
      </div>`;
    this._open(html, 'modal-letter', () => onClose?.());
    this._trapFocus('modal-letter');
    this._el('letter-ok')?.addEventListener('click', () => {
      this.audio?.playClick();
      this.closeAll(() => onClose?.());
    });
  }

  // ---- Modal Pintu Terkunci ("Terkunci.") ----
  openLockedDoor() {
    this.audio?.playClick();
    const html = `
      <div class="modal-backdrop" id="modal-locked" role="dialog" aria-modal="true" aria-labelledby="locked-title">
        <div class="modal-window" style="max-width:360px">
          <div class="modal-header">
            <span class="modal-title" id="locked-title">Pintu Terkunci</span>
            <button class="modal-close" aria-label="Tutup">&times;</button>
          </div>
          <div class="modal-body text-center">
            <div class="pixel-lock-icon">🔒</div>
            <p style="font-family:var(--font-body);font-size:1.3rem;color:var(--bark);margin-bottom:16px;line-height:1.5">
              Pintu rumah ini terkunci rapat.<br>Kamu butuh kunci untuk membukanya.
            </p>
            <button class="pixel-btn-secondary pixel-btn" id="locked-hint">Cari Kunci di Kios</button>
          </div>
        </div>
      </div>`;
    this._open(html, 'modal-locked');
    this._trapFocus('modal-locked');
    this._el('locked-hint')?.addEventListener('click', () => {
      this.audio?.playClick();
      this.closeAll();
      this.openHint(1);
    });
  }

  // ---- RPG Dialogue Box ----
  openDialogue(npcKey, onDone) {
    const lines = CONFIG.dialogues[npcKey] || [];
    this._dialogue.open(lines, onDone);
  }

  // ---- Modal Surat Gulungan ("Akhirnya Kamu Sampai") ----
  openScrollLetter(onClose) {
    this.audio?.playSuccess();
    const html = `
      <div class="modal-backdrop" id="modal-scroll" role="dialog" aria-modal="true" aria-labelledby="scroll-title">
        <div class="modal-window scroll-modal" style="max-width:600px">
          <div class="scroll-roller scroll-roller-top"></div>
          <div class="modal-header scroll-header">
            <span class="modal-title" id="scroll-title">Akhirnya Kamu Sampai</span>
            <button class="modal-close" aria-label="Tutup">&times;</button>
          </div>
          <div class="modal-body scroll-body">
            <div class="wax-seal">★</div>
            <div class="scroll-text">${escHtml(CONFIG.mainScrollLetter)}</div>
          </div>
          <div class="letter-footer scroll-footer">
            <button class="pixel-btn" id="scroll-close">Tutup Gulungan</button>
          </div>
          <div class="scroll-roller scroll-roller-bottom"></div>
        </div>
      </div>`;
    this._open(html, 'modal-scroll', () => onClose?.());
    this._trapFocus('modal-scroll');
    this._el('scroll-close')?.addEventListener('click', () => {
      this.audio?.playClick();
      this.closeAll(() => onClose?.());
    });
  }

  // ---- Modal Harapan & Tiup Lilin ----
  openCake(onBlow) {
    this.audio?.playClick();
    const cake = new CakeModal(this.audio, onBlow);
    cake.open(this._container);
  }

  // ---- Retro OS Desktop ----
  openRetroOS() {
    this.audio?.playClick();
    this._retroOS.open();
  }

  // ---- Arcade Mini-Game ----
  openArcade() {
    this.audio?.playClick();
    const html = `
      <div class="modal-backdrop" id="modal-arcade" role="dialog" aria-modal="true" aria-labelledby="arcade-title">
        <div class="modal-window" style="max-width:440px">
          <div class="modal-header">
            <span class="modal-title" id="arcade-title">Retro Snake Arcade</span>
            <button class="modal-close" aria-label="Tutup">&times;</button>
          </div>
          <div class="modal-body">
            <div class="arcade-container">
              <div class="arcade-score">SKOR: <span id="snake-score">0</span></div>
              <canvas class="arcade-canvas" id="snake-canvas" width="220" height="220"></canvas>
              <p class="arcade-controls-hint">Gunakan WASD atau Tombol Panah untuk bergerak.<br>Tekan R untuk mengulang permainan.</p>
              <div class="arcade-mobile-btns" id="arcade-mobile-btns">
                <button class="arcade-dir-btn" data-key="ArrowUp" aria-label="Atas">▲</button>
                <div class="arcade-dir-row">
                  <button class="arcade-dir-btn" data-key="ArrowLeft" aria-label="Kiri">◀</button>
                  <button class="arcade-dir-btn" data-key="KeyR" aria-label="Ulang">R</button>
                  <button class="arcade-dir-btn" data-key="ArrowRight" aria-label="Kanan">▶</button>
                </div>
                <button class="arcade-dir-btn" data-key="ArrowDown" aria-label="Bawah">▼</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    this._open(html, 'modal-arcade');
    this._trapFocus('modal-arcade');

    setTimeout(() => {
      const game = new ArcadeGame('snake-canvas', 'snake-score', this.audio);
      game.start();

      // Mobile arcade controls
      document.querySelectorAll('.arcade-dir-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.key;
          window.dispatchEvent(new KeyboardEvent('keydown', { code: key }));
        });
      });
    }, 100);
  }

  // ---- Photo Booth ----
  openPhotoBooth() {
    this.audio?.playClick();
    const booth = new PhotoBooth(this.audio);
    booth.open(this._container);
  }

  // ---- Hint Overlay ----
  openHint(questIndex) {
    this.audio?.playClick();
    const text = HINT_TEXTS[questIndex] || 'Jelajahi sekeliling taman dan rumah!';
    const html = `
      <div class="modal-backdrop" id="modal-hint" role="dialog" aria-modal="true" aria-labelledby="hint-title">
        <div class="modal-window" style="max-width:380px">
          <div class="modal-header">
            <span class="modal-title" id="hint-title">Buku Petunjuk</span>
            <button class="modal-close" aria-label="Tutup">&times;</button>
          </div>
          <div class="modal-body text-center">
            <div style="font-size:2rem;margin-bottom:12px">📖</div>
            <p style="font-family:var(--font-body);font-size:1.3rem;color:var(--bark);line-height:1.6">${escHtml(text)}</p>
            <button class="pixel-btn mt-4" id="hint-ok">Mengerti</button>
          </div>
        </div>
      </div>`;
    this._open(html, 'modal-hint');
    this._trapFocus('modal-hint');
    this._el('hint-ok')?.addEventListener('click', () => {
      this.audio?.playClick();
      this.closeAll();
    });
  }

  // ---- Toast notification ----
  notify(msg) {
    const el = document.createElement('div');
    el.className = 'toast-notify pixel-box';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => {
      el.classList.add('fade-out');
      setTimeout(() => el.remove(), 400);
    }, 2500);
  }

  closeAll(cb) {
    document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
    this._dialogue.close();
    cb?.();
  }

  // ---- Internal helpers ----
  _open(html, id, onCloseX) {
    document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());

    const wrapper = document.createElement('div');
    wrapper.innerHTML = html.trim();
    this._container.appendChild(wrapper.firstChild);

    const backdrop = document.getElementById(id);

    backdrop?.querySelector('.modal-close')?.addEventListener('click', () => {
      this.audio?.playClick();
      backdrop.remove();
      onCloseX?.();
    });

    const onKey = (e) => {
      if (e.key === 'Escape') {
        this.audio?.playClick();
        backdrop?.remove();
        onCloseX?.();
        window.removeEventListener('keydown', onKey);
      }
    };
    window.addEventListener('keydown', onKey);
  }

  _el(id) {
    return document.getElementById(id);
  }

  _trapFocus(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const focusable = el.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable.length) focusable[0].focus();
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    });
  }
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}
