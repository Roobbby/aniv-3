// Quest system and item state management.

const QUESTS = [
  'Misi 1: Baca surat di kotak surat',
  'Misi 2: Cari kunci rumah di kios taman',
  'Misi 3: Buka pintu dan masuk ke rumah',
  'Misi 4: Bicara dengan Sayang di ruang tamu',
  'Misi 5: Pejamkan mata dan tiup lilin kue',
  'Petualangan Selesai: Jangan lupa buka komputer untuk lihat kenangan kita!',
];

export class QuestSystem {
  constructor() {
    this.currentIndex = 0;
    this.hasKey = false;
    this._el = document.getElementById('quest-text');
  }

  set(index) {
    this.currentIndex = Math.min(index, QUESTS.length - 1);
    if (this._el) {
      this._el.textContent = QUESTS[this.currentIndex];
    }
    this._updateInventoryHUD();
  }

  advance() {
    if (this.currentIndex < QUESTS.length - 1) {
      this.set(this.currentIndex + 1);
      this._showQuestNotification(QUESTS[this.currentIndex]);
    }
  }

  obtainKey() {
    this.hasKey = true;
    this._updateInventoryHUD();
  }

  isComplete() {
    return this.currentIndex >= QUESTS.length - 1;
  }

  _updateInventoryHUD() {
    let invEl = document.getElementById('hud-inventory');
    if (!invEl) {
      const tracker = document.getElementById('quest-tracker');
      if (tracker) {
        invEl = document.createElement('div');
        invEl.id = 'hud-inventory';
        invEl.className = 'hud-inventory';
        tracker.appendChild(invEl);
      }
    }
    if (invEl) {
      invEl.innerHTML = this.hasKey
        ? '<span class="inv-badge active">🗝️ Kunci Rumah</span>'
        : '<span class="inv-badge empty">Tas: Kosong</span>';
    }
  }

  _showQuestNotification(text) {
    const notify = document.createElement('div');
    notify.className = 'quest-notify pixel-box';
    notify.innerHTML = `
      <div class="quest-notify-header">MISI DIPERBARUI</div>
      <div class="quest-notify-body">${text}</div>
    `;
    document.body.appendChild(notify);
    setTimeout(() => {
      notify.classList.add('fade-out');
      setTimeout(() => notify.remove(), 400);
    }, 2800);
  }
}
