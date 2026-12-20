// Retro OS desktop with 4 apps: Letter, Album, Music, Notes.

import { CONFIG } from '../config/content.js';

export class RetroOS {
  constructor(audio) {
    this.audio = audio;
    this._el = null;
    this._clockTimer = null;
    this._synthAudioTimer = null;
    this._albumTimer = null;
    this._synthPlaying = false;
  }

  open() {
    if (this._el) return;
    this._el = document.createElement('div');
    this._el.className = 'retro-os';
    this._el.setAttribute('role', 'dialog');
    this._el.setAttribute('aria-modal', 'true');
    this._el.setAttribute('aria-label', 'Komputer Retro');
    this._el.innerHTML = `
      <div class="retro-taskbar">
        <span>Pixel Quest OS</span>
        <span class="retro-clock" id="retro-clock"></span>
      </div>
      <div class="retro-desktop" id="retro-desktop">
        <!-- apps render here -->
      </div>
      <div class="retro-dock">
        <button class="dock-app" data-app="letter" aria-label="Surat">
          <span class="dock-app-icon">✉</span>Surat
        </button>
        <button class="dock-app" data-app="album" aria-label="Album">
          <span class="dock-app-icon">📷</span>Album
        </button>
        <button class="dock-app" data-app="music" aria-label="Musik">
          <span class="dock-app-icon">♫</span>Musik
        </button>
        <button class="dock-app" data-app="notes" aria-label="Catatan">
          <span class="dock-app-icon">📝</span>Catatan
        </button>
        <button class="dock-app dock-close-app" data-app="close" aria-label="Keluar OS">
          <span class="dock-app-icon">✕</span>Keluar
        </button>
      </div>`;
    document.body.appendChild(this._el);

    this._startClock();
    this._el.querySelectorAll('.dock-app').forEach(btn => {
      btn.addEventListener('click', () => {
        this.audio?.playClick();
        this._openApp(btn.dataset.app);
      });
    });

    this._keyHandler = (e) => {
      if (e.key === 'Escape') this.close();
    };
    window.addEventListener('keydown', this._keyHandler);

    // Auto open first app (letter)
    this._openApp('letter');
  }

  _startClock() {
    const update = () => {
      const el = document.getElementById('retro-clock');
      if (el) {
        el.textContent = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      }
    };
    update();
    this._clockTimer = setInterval(update, 1000);
  }

  _openApp(app) {
    if (app === 'close') {
      this.close();
      return;
    }
    if (this._albumTimer) {
      clearInterval(this._albumTimer);
      this._albumTimer = null;
    }
    const desktop = document.getElementById('retro-desktop');
    if (!desktop) return;
    desktop.innerHTML = '';

    let content = '';
    let title = '';

    switch (app) {
      case 'letter':
        title = 'Surat Anniversary';
        content = `<div class="scroll-text" style="padding:12px">${escBr(CONFIG.mainScrollLetter)}</div>`;
        break;

      case 'album':
        title = 'Album Kenangan';
        content = this._buildAlbum();
        break;

      case 'music':
        title = 'Pemutar Musik';
        content = this._buildMusic();
        break;

      case 'notes':
        title = 'Catatan Cinta';
        content = this._buildNotes();
        break;
    }

    const win = document.createElement('div');
    win.className = 'retro-window';
    win.setAttribute('role', 'region');
    win.setAttribute('aria-label', title);
    win.innerHTML = `
      <div class="retro-window-header">
        <span class="retro-window-title">${escHtml(title)}</span>
        <button class="modal-close" aria-label="Tutup Window">&times;</button>
      </div>
      <div class="retro-window-body">${content}</div>`;
    desktop.appendChild(win);

    win.querySelector('.modal-close')?.addEventListener('click', () => {
      this.audio?.playClick();
      desktop.innerHTML = '';
    });

    if (app === 'music') this._initMusicPlayer(win);
    if (app === 'album') this._initAlbum(win);
  }

  _buildAlbum() {
    const cards = CONFIG.albumItems.map((item, i) => `
      <button class="polaroid-card" data-idx="${i}" type="button" aria-label="${escHtml(item.title)}">
        <div class="polaroid-media">
          ${item.image
            ? `<img src="${item.image}" alt="${escHtml(item.title)}" loading="lazy">`
            : item.video
              ? `<div class="polaroid-video-badge">▶ VIDEO</div>`
              : `<div class="polaroid-video-badge">${i + 1}</div>`}
        </div>
        <div class="polaroid-caption">${escHtml(item.title)}</div>
      </button>`).join('');

    return `
      <div class="polaroid-wall" id="polaroid-wall">${cards}</div>
      <div class="polaroid-lightbox hidden" id="polaroid-lightbox" role="dialog" aria-modal="false">
        <button class="polaroid-lb-close" id="lb-close" aria-label="Tutup foto">&times;</button>
        <div class="polaroid-lb-frame">
          <div id="lb-media"></div>
          <div class="polaroid-lb-text" id="lb-text"></div>
          <div class="polaroid-lb-nav">
            <button class="pixel-btn pixel-btn-secondary" id="lb-prev" aria-label="Sebelumnya">&lt;</button>
            <button class="pixel-btn pixel-btn-secondary" id="lb-next" aria-label="Berikutnya">&gt;</button>
          </div>
        </div>
      </div>`;
  }

  _initAlbum(win) {
    const wall = win.querySelector('#polaroid-wall');
    const lb = win.querySelector('#polaroid-lightbox');
    const lbMedia = win.querySelector('#lb-media');
    const lbText = win.querySelector('#lb-text');
    let currentIdx = 0;
    let paused = false;

    const openLightbox = (idx) => {
      currentIdx = (idx + CONFIG.albumItems.length) % CONFIG.albumItems.length;
      const item = CONFIG.albumItems[currentIdx];
      paused = true;
      lb.classList.remove('hidden');
      lbMedia.innerHTML = item.video
        ? `<video class="lb-content" src="${item.video}" controls playsinline autoplay></video>`
        : `<img class="lb-content" src="${item.image}" alt="${escHtml(item.title)}">`;
      lbText.textContent = `${item.title}: ${item.caption}`;
    };

    const closeLightbox = () => {
      lb.classList.add('hidden');
      lbMedia.innerHTML = '';
      paused = false;
    };

    win.querySelectorAll('.polaroid-card').forEach(card => {
      card.addEventListener('click', () => {
        this.audio?.playClick();
        openLightbox(parseInt(card.dataset.idx, 10));
      });
    });

    win.querySelector('#lb-close')?.addEventListener('click', () => {
      this.audio?.playClick();
      closeLightbox();
    });
    win.querySelector('#lb-prev')?.addEventListener('click', () => {
      this.audio?.playClick();
      openLightbox(currentIdx - 1);
    });
    win.querySelector('#lb-next')?.addEventListener('click', () => {
      this.audio?.playClick();
      openLightbox(currentIdx + 1);
    });
    lb?.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });

    // Gentle auto-scroll of the polaroid wall; pauses on hover/touch/lightbox
    wall?.addEventListener('mouseenter', () => { paused = true; });
    wall?.addEventListener('mouseleave', () => { if (lb.classList.contains('hidden')) paused = false; });
    wall?.addEventListener('touchstart', () => { paused = true; }, { passive: true });

    let dir = 1;
    this._albumTimer = setInterval(() => {
      if (!wall || paused) return;
      if (wall.scrollTop + wall.clientHeight >= wall.scrollHeight - 2) dir = -1;
      else if (wall.scrollTop <= 0) dir = 1;
      wall.scrollTop += dir * 1;
    }, 30);
  }

  _buildMusic() {
    const track = CONFIG.playlist[0] || { title: 'Anniversary Lullaby', artist: 'Pixel Symphony' };
    return `
      <div class="music-player">
        <div class="music-disc-art">📻</div>
        <div class="music-track-title" id="music-title">${escHtml(track.title)}</div>
        <div class="music-track-artist" id="music-artist">${escHtml(track.artist)}</div>
        <div class="music-progress-bar" id="music-bar" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
          <div class="music-progress-fill" id="music-fill"></div>
        </div>
        <div class="music-controls">
          <button class="pixel-btn pixel-btn-secondary" id="music-prev" aria-label="Lagu Sebelumnya">|&lt;</button>
          <button class="pixel-btn" id="music-play" aria-label="Putar Musik">▶ Putar</button>
          <button class="pixel-btn pixel-btn-secondary" id="music-next" aria-label="Lagu Berikutnya">&gt;|</button>
        </div>
        <p class="music-hint">
          Trek retro terintegrasi. Anda juga bisa memasukkan file audio di config/content.js
        </p>
      </div>`;
  }

  _initMusicPlayer(win) {
    let currentIdx = 0;
    let audioObj = null;
    let isPlaying = false;
    let synthProgress = 0;

    const updateDisplay = () => {
      const track = CONFIG.playlist[currentIdx] || { title: 'Anniversary Waltz', artist: 'Retro Chiptune' };
      const titleEl = win.querySelector('#music-title');
      const artistEl = win.querySelector('#music-artist');
      if (titleEl) titleEl.textContent = track.title;
      if (artistEl) artistEl.textContent = track.artist;
    };

    const stopPlayback = () => {
      if (audioObj) {
        audioObj.pause();
        audioObj = null;
      }
      if (this._synthAudioTimer) {
        clearInterval(this._synthAudioTimer);
        this._synthAudioTimer = null;
      }
      isPlaying = false;
      const playBtn = win.querySelector('#music-play');
      if (playBtn) playBtn.textContent = '▶ Putar';
      this.audio?.stopBGM();
    };

    const startPlayback = () => {
      isPlaying = true;
      const playBtn = win.querySelector('#music-play');
      if (playBtn) playBtn.textContent = '⏸ Jeda';
      this.audio?.startBGM();
      if (this._synthAudioTimer) clearInterval(this._synthAudioTimer);
      this._synthAudioTimer = setInterval(() => {
        const bgm = this.audio?._bgmAudio;
        const fill = win.querySelector('#music-fill');
        if (bgm && bgm.duration && fill) {
          fill.style.width = ((bgm.currentTime / bgm.duration) * 100) + '%';
        } else if (fill) {
          synthProgress = (synthProgress + 1) % 100;
          fill.style.width = synthProgress + '%';
        }
      }, 300);
    };

    if (this.audio?.isBGMPlaying()) startPlayback();

    win.querySelector('#music-play')?.addEventListener('click', () => {
      this.audio?.playClick();
      if (isPlaying) {
        stopPlayback();
      } else {
        startPlayback();
      }
    });

    win.querySelector('#music-prev')?.addEventListener('click', () => {
      this.audio?.playClick();
      stopPlayback();
      currentIdx = (currentIdx - 1 + CONFIG.playlist.length) % CONFIG.playlist.length;
      updateDisplay();
      startPlayback();
    });

    win.querySelector('#music-next')?.addEventListener('click', () => {
      this.audio?.playClick();
      stopPlayback();
      currentIdx = (currentIdx + 1) % CONFIG.playlist.length;
      updateDisplay();
      startPlayback();
    });
  }

  _buildNotes() {
    return `<div class="notes-grid">${CONFIG.notes.map(n => `
      <div class="sticky-note ${n.color}">
        <div class="sticky-note-pin">📌</div>
        <div class="sticky-note-title">${escHtml(n.title)}</div>
        <div class="sticky-note-text">${escBr(n.text)}</div>
      </div>`).join('')}</div>`;
  }

  close() {
    clearInterval(this._clockTimer);
    if (this._albumTimer) {
      clearInterval(this._albumTimer);
      this._albumTimer = null;
    }
    if (this._synthAudioTimer) clearInterval(this._synthAudioTimer);
    if (this._keyHandler) {
      window.removeEventListener('keydown', this._keyHandler);
      this._keyHandler = null;
    }
    this._el?.remove();
    this._el = null;
  }
}

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escBr(s) {
  return escHtml(s).replace(/\n/g, '<br>');
}
