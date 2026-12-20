// Keyboard + mobile D-pad input. Single source of truth for movement direction.

export class InputManager {
  constructor() {
    this._keys = {};
    this._interactFlag = false;
    this._mobileDir = { x: 0, z: 0 };

    window.addEventListener('keydown', e => {
      this._keys[e.code] = true;
      if (e.code === 'KeyE' || e.code === 'Space') {
        this._interactFlag = true;
        e.preventDefault();
      }
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', e => { this._keys[e.code] = false; });

    this._bindDpad();
  }

  _bindDpad() {
    const dpadBtns = document.querySelectorAll('.dpad-btn[data-dir]');
    const startDir = (e, btn) => {
      e.preventDefault();
      const dir = btn.dataset.dir;
      if (dir === 'up')    this._mobileDir.z = -1;
      if (dir === 'down')  this._mobileDir.z = 1;
      if (dir === 'left')  this._mobileDir.x = -1;
      if (dir === 'right') this._mobileDir.x = 1;
    };
    const stopDir = (e, btn) => {
      const dir = btn.dataset.dir;
      if ((dir === 'up' || dir === 'down')  && Math.sign(this._mobileDir.z) === (dir === 'up' ? -1 : 1)) this._mobileDir.z = 0;
      if ((dir === 'left' || dir === 'right') && Math.sign(this._mobileDir.x) === (dir === 'left' ? -1 : 1)) this._mobileDir.x = 0;
    };

    dpadBtns.forEach(btn => {
      btn.addEventListener('pointerdown', e => startDir(e, btn));
      btn.addEventListener('pointerup',   e => stopDir(e, btn));
      btn.addEventListener('pointerleave',e => stopDir(e, btn));
    });

    const interactBtn = document.getElementById('mobile-interact');
    interactBtn?.addEventListener('pointerdown', e => {
      e.preventDefault();
      this._interactFlag = true;
    });
  }

  getDirection() {
    let x = this._mobileDir.x;
    let z = this._mobileDir.z;
    if (this._keys['ArrowLeft']  || this._keys['KeyA']) x -= 1;
    if (this._keys['ArrowRight'] || this._keys['KeyD']) x += 1;
    if (this._keys['ArrowUp']    || this._keys['KeyW']) z -= 1;
    if (this._keys['ArrowDown']  || this._keys['KeyS']) z += 1;
    // Normalize diagonal
    const len = Math.sqrt(x*x + z*z);
    if (len > 1) { x /= len; z /= len; }
    return { x, z };
  }

  consumeInteract() {
    const v = this._interactFlag;
    this._interactFlag = false;
    return v;
  }
}

