// Entry point. Bootstraps PIN check then game engine.

import { CONFIG } from './config/content.js';
import { PinScreen } from './ui/PinScreen.js';
import { GameEngine } from './engine/GameEngine.js';

function startGame() {
  const pinScreen = document.getElementById('pin-screen');
  if (pinScreen) pinScreen.remove();

  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('mobile-controls').classList.remove('hidden');

  const engine = new GameEngine();
  engine.start();
}

if (!CONFIG.pinCode) {
  startGame();
} else {
  const pin = new PinScreen(CONFIG.pinCode, startGame);
  pin.mount();
}
