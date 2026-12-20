// Proximity detection and tooltip display for all interactable objects.

import * as THREE from 'three';

const INTERACT_RADIUS = 2.0;

export class InteractionSystem {
  constructor(engine) {
    this.engine = engine;
    this._tooltip = document.getElementById('interact-tooltip');
    this._tooltipText = document.getElementById('tooltip-text');
    this._nearObject = null;
  }

  // Called each frame to find nearest interactable
  update() {
    const charPos = this.engine.character.group.position;
    const objects = this.engine.activeScene.getInteractables();

    let nearest = null;
    let nearestDist = Infinity;

    for (const obj of objects) {
      const d = charPos.distanceTo(obj.position);
      if (d < INTERACT_RADIUS && d < nearestDist) {
        nearest = obj;
        nearestDist = d;
      }
    }

    if (nearest !== this._nearObject) {
      this._nearObject = nearest;
      if (nearest) {
        this._showTooltip(nearest);
      } else {
        this._tooltip.classList.add('hidden');
      }
    } else if (nearest) {
      this._updateTooltipPosition(nearest);
    }
  }

  _showTooltip(obj) {
    this._tooltipText.textContent = obj.label;
    this._tooltip.classList.remove('hidden');
    this._updateTooltipPosition(obj);
  }

  _updateTooltipPosition(obj) {
    // Project 3D world position to 2D screen
    const pos3d = obj.position.clone();
    pos3d.y += 1.5;
    const projected = pos3d.project(this.engine.camera);
    const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;
    this._tooltip.style.left = x + 'px';
    this._tooltip.style.top  = y + 'px';
  }

  tryInteract() {
    if (!this._nearObject) return;
    const obj = this._nearObject;
    this.engine.activeScene.onInteract(obj.id, this.engine);
  }
}

