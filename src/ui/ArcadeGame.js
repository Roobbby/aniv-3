// Snake mini-game on HTML5 canvas with sound and keyboard support.

export class ArcadeGame {
  constructor(canvasId, scoreId, audio) {
    this._canvas = document.getElementById(canvasId);
    this._scoreEl = document.getElementById(scoreId);
    this._audio = audio;
    this._ctx = this._canvas?.getContext('2d');
    this._running = false;
    this._score = 0;
    this._cell = 11;
    this._cols = 20;
    this._rows = 20;
    this._snake = [];
    this._dir = { x: 1, y: 0 };
    this._nextDir = { x: 1, y: 0 };
    this._food = { x: 10, y: 10 };
    this._timer = null;
    this._gameOver = false;

    this._onKey = (e) => this._handleKey(e);
  }

  start() {
    this._reset();
    window.addEventListener('keydown', this._onKey);
    this._timer = setInterval(() => this._tick(), 140);
  }

  _reset() {
    this._score = 0;
    this._gameOver = false;
    this._dir = { x: 1, y: 0 };
    this._nextDir = { x: 1, y: 0 };
    this._snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    this._placeFood();
    this._updateScore();
  }

  _handleKey(e) {
    const map = {
      ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
    };
    const nd = map[e.code];
    if (nd && !(nd.x === -this._dir.x && nd.y === -this._dir.y)) {
      this._nextDir = nd;
      e.stopPropagation();
    }
    if (e.code === 'KeyR' && this._gameOver) {
      this._reset();
    }
  }

  _tick() {
    if (this._gameOver) return;
    this._dir = this._nextDir;
    const head = { x: this._snake[0].x + this._dir.x, y: this._snake[0].y + this._dir.y };

    // Wall collision
    if (head.x < 0 || head.x >= this._cols || head.y < 0 || head.y >= this._rows) {
      this._endGame();
      return;
    }
    // Self collision
    if (this._snake.some(s => s.x === head.x && s.y === head.y)) {
      this._endGame();
      return;
    }

    this._snake.unshift(head);

    if (head.x === this._food.x && head.y === this._food.y) {
      this._score += 10;
      this._audio?.playBlip();
      this._updateScore();
      this._placeFood();
    } else {
      this._snake.pop();
    }

    this._draw();
  }

  _placeFood() {
    do {
      this._food = {
        x: Math.floor(Math.random() * this._cols),
        y: Math.floor(Math.random() * this._rows),
      };
    } while (this._snake.some(s => s.x === this._food.x && s.y === this._food.y));
  }

  _draw() {
    if (!this._ctx) return;
    const ctx = this._ctx;
    const c = this._cell;

    // Background
    ctx.fillStyle = '#1B2A1B';
    ctx.fillRect(0, 0, this._canvas.width, this._canvas.height);

    // Grid lines
    ctx.strokeStyle = '#243A24';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= this._cols; i++) {
      ctx.beginPath(); ctx.moveTo(i * c, 0); ctx.lineTo(i * c, this._canvas.height); ctx.stroke();
    }
    for (let i = 0; i <= this._rows; i++) {
      ctx.beginPath(); ctx.moveTo(0, i * c); ctx.lineTo(this._canvas.width, i * c); ctx.stroke();
    }

    // Snake body
    this._snake.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? '#4CAF50' : '#81C784';
      ctx.fillRect(seg.x * c + 1, seg.y * c + 1, c - 2, c - 2);
    });

    // Apple Food
    ctx.fillStyle = '#E53935';
    ctx.fillRect(this._food.x * c + 1, this._food.y * c + 1, c - 2, c - 2);
    // Little green leaf
    ctx.fillStyle = '#8BC34A';
    ctx.fillRect(this._food.x * c + 3, this._food.y * c, 2, 2);
  }

  _endGame() {
    this._gameOver = true;
    this._audio?.playClick();
    const ctx = this._ctx;
    if (!ctx) return;
    this._draw();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, this._canvas.width, this._canvas.height);

    ctx.fillStyle = '#FF5252';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', this._canvas.width / 2, 95);

    ctx.fillStyle = '#FDF6E3';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText('Tekan R', this._canvas.width / 2, 120);
    ctx.fillText('untuk mengulang', this._canvas.width / 2, 138);
  }

  _updateScore() {
    if (this._scoreEl) this._scoreEl.textContent = this._score;
  }

  destroy() {
    clearInterval(this._timer);
    window.removeEventListener('keydown', this._onKey);
  }
}
