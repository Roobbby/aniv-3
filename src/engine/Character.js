// 4-Directional procedural pixel-art character sprite with walk cycles and idle breathing.

import * as THREE from 'three';

const W = 16;
const H = 24;

// Direction constants
export const DIR = {
  DOWN: 0,
  UP: 1,
  LEFT: 2,
  RIGHT: 3,
};

function drawCharacter(ctx, dir, frame, moving) {
  ctx.clearRect(0, 0, W, H);

  // Vertical bobbing: dips slightly on walk frames, subtle breath on idle
  const bobY = moving ? (frame === 1 || frame === 3 ? 1 : 0) : 0;

  const skin = '#FCE3D2';
  const skinShadow = '#E2BFA8';
  const hair = '#4A2C18';
  const hairHighlight = '#6B4226';
  const eye = '#1F140E';
  const shirt = '#E91E8C';
  const shirtShadow = '#B8146E';
  const hairClip = '#FFD27D';
  const pants = '#355278';
  const pantsShadow = '#243852';
  const shoes = '#261B14';

  const isLeft = dir === DIR.LEFT;
  const isRight = dir === DIR.RIGHT;
  const isUp = dir === DIR.UP;
  const isDown = dir === DIR.DOWN;

  ctx.save();
  // Flip canvas horizontally for facing right
  if (isRight) {
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
  }

  // --- 1. HEAD & LONG HAIR (Female Player) ---
  if (isDown) {
    // Long back hair flowing past shoulders
    ctx.fillStyle = hair;
    ctx.fillRect(3, 5 + bobY, 2, 8);
    ctx.fillRect(11, 5 + bobY, 2, 8);

    // Top hair
    ctx.fillRect(4, 2 + bobY, 8, 7);
    ctx.fillStyle = hairHighlight;
    ctx.fillRect(5, 2 + bobY, 6, 2);

    // Face skin
    ctx.fillStyle = skin;
    ctx.fillRect(4, 5 + bobY, 8, 4);
    ctx.fillStyle = skinShadow;
    ctx.fillRect(4, 8 + bobY, 8, 1);

    // Hair bangs & gold clip
    ctx.fillStyle = hair;
    ctx.fillRect(4, 3 + bobY, 8, 2);
    ctx.fillRect(4, 5 + bobY, 1, 2);
    ctx.fillRect(11, 5 + bobY, 1, 2);
    ctx.fillStyle = hairClip;
    ctx.fillRect(9, 4 + bobY, 2, 1);

    // Eyes
    ctx.fillStyle = eye;
    ctx.fillRect(5, 6 + bobY, 2, 2);
    ctx.fillRect(9, 6 + bobY, 2, 2);
    // Eye specular
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(5, 6 + bobY, 1, 1);
    ctx.fillRect(9, 6 + bobY, 1, 1);

    // Blush
    ctx.fillStyle = '#FFAAA5';
    ctx.fillRect(4, 8 + bobY, 2, 1);
    ctx.fillRect(10, 8 + bobY, 2, 1);
  } else if (isUp) {
    // Full long back hair
    ctx.fillStyle = hair;
    ctx.fillRect(3, 2 + bobY, 10, 11);
    ctx.fillStyle = hairHighlight;
    ctx.fillRect(5, 2 + bobY, 6, 3);
    ctx.fillStyle = hairClip;
    ctx.fillRect(6, 5 + bobY, 4, 1);
  } else {
    // Side profile (Left, or Right via flip) with long flowing hair
    ctx.fillStyle = hair;
    ctx.fillRect(5, 2 + bobY, 7, 11);
    ctx.fillStyle = hairHighlight;
    ctx.fillRect(6, 2 + bobY, 5, 2);

    // Face profile
    ctx.fillStyle = skin;
    ctx.fillRect(3, 5 + bobY, 4, 4);

    // Bangs & clip
    ctx.fillStyle = hair;
    ctx.fillRect(4, 3 + bobY, 6, 2);
    ctx.fillRect(6, 5 + bobY, 2, 2);
    ctx.fillStyle = hairClip;
    ctx.fillRect(8, 4 + bobY, 2, 1);

    // Side eye
    ctx.fillStyle = eye;
    ctx.fillRect(4, 6 + bobY, 2, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(4, 6 + bobY, 1, 1);
  }

  // --- 2. TORSO & SHIRT ---
  ctx.fillStyle = shirt;
  if (isLeft || isRight) {
    ctx.fillRect(4, 9 + bobY, 7, 6);
    ctx.fillStyle = shirtShadow;
    ctx.fillRect(8, 11 + bobY, 3, 4);
  } else {
    ctx.fillRect(4, 9 + bobY, 8, 6);
    ctx.fillStyle = shirtShadow;
    ctx.fillRect(4, 14 + bobY, 8, 1);
    if (isDown) {
      // White collar accent
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(7, 9 + bobY, 2, 2);
    }
  }

  // --- 3. ARMS ---
  ctx.fillStyle = skin;
  if (isDown) {
    const armL = moving && frame === 1 ? -1 : moving && frame === 3 ? 1 : 0;
    const armR = moving && frame === 1 ? 1 : moving && frame === 3 ? -1 : 0;
    ctx.fillStyle = shirt;
    ctx.fillRect(2, 9 + bobY, 2, 3);
    ctx.fillRect(12, 9 + bobY, 2, 3);
    ctx.fillStyle = skin;
    ctx.fillRect(2, 12 + bobY + armL, 2, 3);
    ctx.fillRect(12, 12 + bobY + armR, 2, 3);
  } else if (isUp) {
    const armL = moving && frame === 1 ? 1 : moving && frame === 3 ? -1 : 0;
    const armR = moving && frame === 1 ? -1 : moving && frame === 3 ? 1 : 0;
    ctx.fillStyle = shirtShadow;
    ctx.fillRect(2, 9 + bobY, 2, 3);
    ctx.fillRect(12, 9 + bobY, 2, 3);
    ctx.fillStyle = skinShadow;
    ctx.fillRect(2, 12 + bobY + armL, 2, 3);
    ctx.fillRect(12, 12 + bobY + armR, 2, 3);
  } else {
    // Side arm swinging
    const swing = moving && frame === 1 ? -2 : moving && frame === 3 ? 2 : 0;
    ctx.fillStyle = shirt;
    ctx.fillRect(6 + swing, 9 + bobY, 3, 3);
    ctx.fillStyle = skin;
    ctx.fillRect(6 + swing, 12 + bobY, 3, 3);
  }

  // --- 4. LEGS & SHOES ---
  ctx.fillStyle = pants;
  if (isDown || isUp) {
    const stepL = moving && frame === 1 ? -1 : 0;
    const stepR = moving && frame === 3 ? -1 : 0;

    // Pants legs
    ctx.fillRect(4, 15 + bobY, 3, 5 + stepL);
    ctx.fillRect(9, 15 + bobY, 3, 5 + stepR);

    // Shoes
    ctx.fillStyle = shoes;
    ctx.fillRect(4, 20 + bobY + stepL, 3, 2);
    ctx.fillRect(9, 20 + bobY + stepR, 3, 2);
  } else {
    // Side view legs scissor movement
    const legFwd = moving && (frame === 1) ? 2 : moving && (frame === 3) ? -2 : 0;
    ctx.fillStyle = pantsShadow;
    ctx.fillRect(5 - legFwd, 15 + bobY, 3, 5);
    ctx.fillStyle = shoes;
    ctx.fillRect(5 - legFwd, 20 + bobY, 4, 2);

    ctx.fillStyle = pants;
    ctx.fillRect(5 + legFwd, 15 + bobY, 3, 5);
    ctx.fillStyle = shoes;
    ctx.fillRect(5 + legFwd, 20 + bobY, 4, 2);
  }

  ctx.restore();
}

export class Character {
  constructor() {
    this.direction = DIR.DOWN;
    this.moving = false;
    this._frame = 0;
    this._animTime = 0;
    this._idleTime = 0;

    // Procedural canvas sprite
    this._canvas = document.createElement('canvas');
    this._canvas.width = W;
    this._canvas.height = H;
    this._ctx = this._canvas.getContext('2d');

    this._texture = new THREE.CanvasTexture(this._canvas);
    this._texture.magFilter = THREE.NearestFilter;
    this._texture.minFilter = THREE.NearestFilter;

    // Plane mesh for 2.5D billboard
    const geo = new THREE.PlaneGeometry(1.1, 1.65);
    const mat = new THREE.MeshBasicMaterial({
      map: this._texture,
      transparent: true,
      alphaTest: 0.1,
    });
    this._sprite = new THREE.Mesh(geo, mat);
    this._sprite.position.y = 0.82;

    // Soft pixel ground shadow
    const shadowGeo = new THREE.CircleGeometry(0.38, 12);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x1A1008,
      transparent: true,
      opacity: 0.35,
    });
    this._shadow = new THREE.Mesh(shadowGeo, shadowMat);
    this._shadow.rotation.x = -Math.PI / 2;
    this._shadow.position.y = 0.02;

    this.group = new THREE.Group();
    this.group.add(this._sprite, this._shadow);

    this._redraw();
  }

  setDirectionFromVector(vx, vz) {
    if (Math.abs(vx) > Math.abs(vz)) {
      this.direction = vx > 0 ? DIR.RIGHT : DIR.LEFT;
    } else if (Math.abs(vz) > 0.1) {
      // Note: camera looks towards -Z, so moving towards camera is +Z (DOWN)
      this.direction = vz > 0 ? DIR.DOWN : DIR.UP;
    }
  }

  setMoving(v) {
    this.moving = v;
  }

  update(dt, camera) {
    // Billboard always rotates to face camera plane
    if (camera) {
      this._sprite.quaternion.copy(camera.quaternion);
    }

    if (this.moving) {
      this._animTime += dt;
      // 130ms per walk cycle frame (smooth 4-step walk)
      if (this._animTime > 0.13) {
        this._animTime = 0;
        this._frame = (this._frame + 1) % 4;
        this._redraw();
      }
    } else {
      this._idleTime += dt;
      if (this._frame !== 0) {
        this._frame = 0;
        this._redraw();
      }
      // Subtle idle breathing every 1.5s
      const breath = Math.sin(this._idleTime * 3) * 0.02;
      this._sprite.scale.y = 1 + breath;
    }
  }

  _redraw() {
    drawCharacter(this._ctx, this.direction, this._frame, this.moving);
    this._texture.needsUpdate = true;
  }
}
