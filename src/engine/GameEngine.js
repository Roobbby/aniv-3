// Core game engine. Owns Three.js renderer, scene management, 4-directional character, collision, and camera.

import * as THREE from 'three';
import { OutdoorScene } from '../scenes/OutdoorScene.js';
import { IndoorScene } from '../scenes/IndoorScene.js';
import { Character } from './Character.js';
import { InputManager } from './InputManager.js';
import { InteractionSystem } from './InteractionSystem.js';
import { CollisionSystem } from './CollisionSystem.js';
import { QuestSystem } from './QuestSystem.js';
import { AudioManager } from './AudioManager.js';
import { ModalManager } from '../ui/ModalManager.js';

export class GameEngine {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.clock = new THREE.Clock();
    this.currentSceneName = 'outdoor';

    this.audio = new AudioManager();
    this.collision = new CollisionSystem();
    this.quest = new QuestSystem();
    this.modal = new ModalManager(this.audio, this.quest);
    this.input = new InputManager();

    this._buildScenes();
    this._buildCamera();
    this._buildCharacter();
    this._buildInteraction();
    this._buildHUD();

    window.addEventListener('resize', () => this._onResize());
    this._onResize();
  }

  _buildScenes() {
    this.scenes = {
      outdoor: new OutdoorScene(this),
      indoor: new IndoorScene(this),
    };
    this.activeScene = this.scenes.outdoor;
    // Build initial colliders for outdoor
    this.activeScene._buildColliders();
  }

  _buildCamera() {
    // True 2.5D Isometric perspective camera
    this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 150);
    // Locked isometric elevation: pulled back for a wider, breathable diorama view
    this.cameraOffset = new THREE.Vector3(0, 11.5, 14.0);
    this.camera.position.set(0, 11.5, 18.0);
    this.camera.lookAt(0, 0, 4);
  }

  _buildCharacter() {
    this.character = new Character();
    this.scenes.outdoor.scene.add(this.character.group);
    this.character.group.position.set(0, 0, 4);
  }

  _buildInteraction() {
    this.interaction = new InteractionSystem(this);
  }

  _buildHUD() {
    const bgmBtn = document.getElementById('btn-bgm');
    bgmBtn?.addEventListener('click', () => {
      const playing = this.audio.toggleBGM();
      bgmBtn.textContent = playing ? '♪' : '♪̶';
      bgmBtn.setAttribute('aria-label', playing ? 'Matikan Musik' : 'Nyalakan Musik');
    });

    document.getElementById('btn-hint')?.addEventListener('click', () => {
      this.audio.playClick();
      this.modal.openHint(this.quest.currentIndex);
    });

    document.getElementById('btn-reset')?.addEventListener('click', () => {
      this.audio.playClick();
      this._resetPosition();
    });
  }

  start() {
    this.quest.set(0);
    this.audio.startBGM();
    const bgmBtn = document.getElementById('btn-bgm');
    if (bgmBtn) {
      bgmBtn.textContent = '♪';
      bgmBtn.setAttribute('aria-label', 'Matikan Musik');
    }
    this._loop();
  }

  _loop() {
    requestAnimationFrame(() => this._loop());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this._update(dt);
    this.renderer.render(this.activeScene.scene, this.camera);
  }

  _update(dt) {
    const isPaused = this.modal.isAnyModalOpen();

    if (!isPaused) {
      const dir = this.input.getDirection();
      const speed = 4.2;

      if (dir.x !== 0 || dir.z !== 0) {
        // Update 4-directional sprite facing
        this.character.setDirectionFromVector(dir.x, dir.z);

        // Compute movement vector relative to isometric camera
        const camForward = new THREE.Vector3(0, 0, -1);
        const camRight = new THREE.Vector3(1, 0, 0);

        const moveDelta = {
          x: (camRight.x * dir.x + camForward.x * -dir.z) * speed * dt,
          z: (camRight.z * dir.x + camForward.z * -dir.z) * speed * dt,
        };

        // Physical collision check with axis-separated sliding
        const charPos = this.character.group.position;
        const bounds = this.activeScene.getBounds();
        const resolved = this.collision.resolveMovement(charPos, moveDelta, bounds);

        charPos.x = resolved.x;
        charPos.z = resolved.z;

        this.character.setMoving(true);
      } else {
        this.character.setMoving(false);
      }

      this.character.update(dt, this.camera);

      // Smooth camera follow with damping
      const targetCamPos = this.character.group.position.clone().add(this.cameraOffset);
      this.camera.position.lerp(targetCamPos, 0.07);
      this.camera.lookAt(
        this.character.group.position.x,
        this.character.group.position.y + 0.6,
        this.character.group.position.z
      );

      // Check interaction proximity
      this.interaction.update();
      if (this.input.consumeInteract()) {
        this.interaction.tryInteract();
      }
    } else {
      this.character.setMoving(false);
      this.character.update(dt, this.camera);
      const tooltip = document.getElementById('interact-tooltip');
      if (tooltip) tooltip.classList.add('hidden');
    }

    // Active scene animation & particle updates
    this.activeScene.update(dt);
  }

  transitionTo(sceneName, spawnPoint) {
    this.audio.playDoor();
    const overlay = document.getElementById('fade-overlay');
    overlay.classList.add('fading');

    setTimeout(() => {
      this.activeScene.scene.remove(this.character.group);
      this.currentSceneName = sceneName;
      this.activeScene = this.scenes[sceneName];
      this.activeScene.scene.add(this.character.group);

      // Re-populate collision obstacles for the new scene
      this.activeScene._buildColliders();

      if (spawnPoint) {
        this.character.group.position.copy(spawnPoint);
      }

      // Snap camera directly to avoid disorienting lerp across scenes
      const targetCamPos = this.character.group.position.clone().add(this.cameraOffset);
      this.camera.position.copy(targetCamPos);
      this.camera.lookAt(
        this.character.group.position.x,
        this.character.group.position.y + 0.6,
        this.character.group.position.z
      );

      this.renderer.render(this.activeScene.scene, this.camera);
      overlay.classList.remove('fading');
    }, 500);
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / h;
    this.renderer.setSize(w, h);
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.85 ? 50 : 40;
    this.camera.updateProjectionMatrix();
  }

  _resetPosition() {
    const spawn = this.currentSceneName === 'outdoor'
      ? new THREE.Vector3(0, 0, 4)
      : new THREE.Vector3(0, 0, 2.5);
    this.character.group.position.copy(spawn);
  }
}
