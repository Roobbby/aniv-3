// Indoor scene: cozy warm anniversary living room with rich diorama details and vibrant lighting.

import * as THREE from 'three';
import {
  makeBox, makeGround, makeNPC, makeIndoorWindow, makeIndoorPlant,
  makeWallArt, makeBuntingGarland,
} from './SceneObjects.js';

export class IndoorScene {
  constructor(engine) {
    this.engine = engine;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x3B2519);

    this._interactables = [];
    this._partnerTalked = false;
    this._cakeBlown = false;
    this._time = 0;

    this._buildLights();
    this._buildRoom();
    this._buildFurniture();
    this._buildNPC();
    this._buildColliders();
    this._buildInteractables();
  }

  _buildLights() {
    // 1. Warm overhead chandelier filling the room with cozy golden light
    const chandelier = new THREE.PointLight(0xFFE2A4, 2.4, 22);
    chandelier.position.set(0, 4.2, 0);

    // 2. Fireplace hearth light
    const fireGlow = new THREE.PointLight(0xFF6A00, 2.6, 10);
    fireGlow.position.set(-4.2, 1.3, -4.2);

    // 3. Candle light accent
    const candleLight = new THREE.PointLight(0xFFD700, 1.2, 5);
    candleLight.position.set(-0.6, 1.4, 0.2);

    // 4. Desk lamp light
    const deskLight = new THREE.PointLight(0xFFF0DD, 1.3, 7);
    deskLight.position.set(4.0, 1.8, -0.5);

    // 5. Sunbeams streaming in from North windows
    const sunBeam = new THREE.DirectionalLight(0xFFF2D6, 0.95);
    sunBeam.position.set(-2, 8, -10);
    sunBeam.target.position.set(0, 0, 0);

    // 6. Warm ambient base so no corners turn muddy or black
    const ambient = new THREE.AmbientLight(0xFFF2E6, 1.4);

    this.scene.add(chandelier, fireGlow, candleLight, deskLight, sunBeam, sunBeam.target, ambient);
    this._fireLight = fireGlow;
    this._candleLight = candleLight;
  }

  _buildRoom() {
    // Honey-oak parquet floor
    const floor = makeGround(12, 10, 0xD29658);
    this.scene.add(floor);

    // Parquet plank stripes
    for (let i = -5; i <= 5; i++) {
      const plank = makeGround(0.06, 10, 0xB57636);
      plank.position.set(i * 1.0, 0.002, 0);
      this.scene.add(plank);
    }

    // Walls (creamy warm plaster with timber wainscoting)
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xFDF8EE });
    const woodTrimMat = new THREE.MeshLambertMaterial({ color: 0x5C3A1E });

    // North wall (Back wall)
    const wallNorth = new THREE.Mesh(new THREE.BoxGeometry(12, 5.0, 0.3), wallMat);
    wallNorth.position.set(0, 2.5, -5.0);
    const wainscotNorth = new THREE.Mesh(new THREE.BoxGeometry(12, 1.0, 0.35), woodTrimMat);
    wainscotNorth.position.set(0, 0.5, -4.95);

    // West wall
    const wallWest = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.0, 10), wallMat);
    wallWest.position.set(-6, 2.5, 0);
    const wainscotWest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.0, 10), woodTrimMat);
    wainscotWest.position.set(-5.95, 0.5, 0);

    // East wall
    const wallEast = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.0, 10), wallMat);
    wallEast.position.set(6, 2.5, 0);
    const wainscotEast = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.0, 10), woodTrimMat);
    wainscotEast.position.set(5.95, 0.5, 0);

    // South wall: CUTAWAY OPEN DIORAMA!
    // Low skirting baseboard only, leaving an open viewport for the isometric camera!
    const skirtingSouthL = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.35, 0.25), woodTrimMat);
    skirtingSouthL.position.set(-3.4, 0.175, 4.95);
    const skirtingSouthR = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.35, 0.25), woodTrimMat);
    skirtingSouthR.position.set(3.4, 0.175, 4.95);

    // Entrance / Exit threshold doormat at South
    const doormat = makeBox(1.8, 0.04, 0.9, 0xC49A6C);
    doormat.position.set(0, 0.02, 4.4);
    const matBorder = makeBox(1.9, 0.02, 1.0, 0x5C3A1E);
    matBorder.position.set(0, 0.01, 4.4);

    this.scene.add(
      wallNorth, wainscotNorth,
      wallWest, wainscotWest,
      wallEast, wainscotEast,
      skirtingSouthL, skirtingSouthR,
      doormat, matBorder
    );

    // Two bright sunny windows on North wall
    const winLeft = makeIndoorWindow(-2.8, 3.2, -4.85);
    const winRight = makeIndoorWindow(2.8, 3.2, -4.85);
    this.scene.add(winLeft, winRight);

    // Gold-framed pixel couple artwork
    const coupleArt = makeWallArt(0, 3.3, -4.85, 0xE91E8C);
    this.scene.add(coupleArt);
  }

  _buildFurniture() {
    // 1. Chesterfield Emerald Sofa (facing South towards camera so cushions & pillows are visible!)
    const sofaBody = makeBox(3.0, 0.55, 1.1, 0x2D7339);
    sofaBody.position.set(-2.8, 0.28, -0.5);
    const sofaBack = makeBox(3.0, 1.05, 0.3, 0x235B2D);
    sofaBack.position.set(-2.8, 0.525, -0.95);
    const sofaArmL = makeBox(0.32, 0.75, 1.1, 0x235B2D);
    sofaArmL.position.set(-4.15, 0.375, -0.5);
    const sofaArmR = sofaArmL.clone();
    sofaArmR.position.x = -1.45;

    // Cozy cream & gold throw pillows resting against the back cushion
    const pillow1 = makeBox(0.42, 0.42, 0.18, 0xFFF8EE);
    pillow1.position.set(-3.6, 0.72, -0.72);
    pillow1.rotation.z = 0.18;
    const pillow2 = makeBox(0.42, 0.42, 0.18, 0xD4A032);
    pillow2.position.set(-2.0, 0.72, -0.72);
    pillow2.rotation.z = -0.18;

    this.scene.add(sofaBody, sofaBack, sofaArmL, sofaArmR, pillow1, pillow2);

    // 2. Large Patterned Living Room Rug
    const rug = makeGround(4.8, 3.4, 0xB71C1C);
    rug.position.set(-0.4, 0.005, 0.6);
    const rugBorder = makeGround(4.4, 3.0, 0xFDF6E3);
    rugBorder.position.set(-0.4, 0.006, 0.6);
    const rugCenter = makeGround(3.8, 2.4, 0xC0392B);
    rugCenter.position.set(-0.4, 0.007, 0.6);
    this.scene.add(rug, rugBorder, rugCenter);

    // 3. Cherrywood Coffee Table with Cake & Cocoa
    const table = makeBox(1.5, 0.45, 1.0, 0x7A4322);
    table.position.set(-1.0, 0.23, 0.8);

    // White lace table runner
    const runner = makeBox(1.2, 0.02, 0.7, 0xFFFDF8, false);
    runner.position.set(-1.0, 0.46, 0.8);

    // Ceramic cake stand
    const cakeStand = makeBox(0.65, 0.06, 0.65, 0xFFFFFF);
    cakeStand.position.set(-1.0, 0.49, 0.8);

    // Tiered anniversary cake
    const cakeBottom = makeBox(0.5, 0.22, 0.5, 0xF8BBD0);
    cakeBottom.position.set(-1.0, 0.62, 0.8);
    const cakeTop = makeBox(0.34, 0.16, 0.34, 0xFFCDD2);
    cakeTop.position.set(-1.0, 0.81, 0.8);

    // Strawberries on cake
    [-0.12, 0.12].forEach((sx) => {
      const berry = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.08, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xE53935 })
      );
      berry.position.set(-1.0 + sx, 0.92, 0.8);
      this.scene.add(berry);
    });

    // Golden candle
    const candle = makeBox(0.05, 0.22, 0.05, 0xFFEB3B);
    candle.position.set(-1.0, 1.02, 0.8);

    // Animated candle flame
    this._candleFlame = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.14, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xFF9800 })
    );
    this._candleFlame.position.set(-1.0, 1.18, 0.8);

    // Mugs of hot cocoa
    const mug1 = makeBox(0.14, 0.16, 0.14, 0xE91E8C);
    mug1.position.set(-1.4, 0.54, 0.6);
    const mug2 = makeBox(0.14, 0.16, 0.14, 0x2A52BE);
    mug2.position.set(-0.6, 0.54, 0.6);

    this.scene.add(table, runner, cakeStand, cakeBottom, cakeTop, candle, this._candleFlame, mug1, mug2);

    // 4. Brick Fireplace with Hearth, Visible Flames & Garland
    const fpOuter = makeBox(2.4, 2.7, 0.7, 0x8B3E2F);
    fpOuter.position.set(-4.2, 1.35, -4.6);
    const fpInner = makeBox(1.5, 1.3, 0.2, 0x1A0D08);
    fpInner.position.set(-4.2, 0.7, -4.24);
    const fpMantel = makeBox(2.8, 0.2, 0.85, 0xD4C5B0); // Stone mantelpiece
    fpMantel.position.set(-4.2, 2.75, -4.5);

    // Fire logs & bright glowing voxel flames
    const log1 = makeBox(0.9, 0.18, 0.25, 0x4A2C18);
    log1.position.set(-4.2, 0.28, -4.15);
    const ember = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.35, 0.18),
      new THREE.MeshBasicMaterial({ color: 0xFF6D00 })
    );
    ember.position.set(-4.2, 0.52, -4.12);
    const emberCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.25, 0.2),
      new THREE.MeshBasicMaterial({ color: 0xFFD600 })
    );
    emberCore.position.set(-4.2, 0.48, -4.10);

    // Anniversary Bunting Garland above fireplace
    const garland = makeBuntingGarland(-4.2, 2.9, -4.2, 2.4);

    this.scene.add(fpOuter, fpInner, fpMantel, log1, ember, emberCore, garland);

    // 5. Open Bookshelf packed with visible colorful books
    const shelfBack = makeBox(2.2, 2.8, 0.1, 0x5C3A1E);
    shelfBack.position.set(4.5, 1.4, -3.4);
    const shelfSideL = makeBox(0.12, 2.8, 0.5, 0x6E4225);
    shelfSideL.position.set(3.45, 1.4, -3.2);
    const shelfSideR = shelfSideL.clone();
    shelfSideR.position.x = 5.55;
    this.scene.add(shelfBack, shelfSideL, shelfSideR);

    [0.2, 1.0, 1.8, 2.7].forEach((sy) => {
      const plank = makeBox(2.2, 0.1, 0.5, 0x6E4225);
      plank.position.set(4.5, sy, -3.2);
      this.scene.add(plank);
    });

    const bookColors = [0xC94B2B, 0x3A6B3A, 0x1A3A8A, 0xD4A032, 0x8B2020, 0x2A52BE, 0x7A4322];
    [1.35, 2.15].forEach((by, rowIdx) => {
      for (let i = 0; i < 7; i++) {
        const book = makeBox(0.2, 0.55, 0.32, bookColors[(i + rowIdx * 3) % bookColors.length]);
        book.position.set(3.75 + i * 0.25, by, -3.15);
        this.scene.add(book);
      }
    });

    // 6. Retro Computer Desk Station
    const desk = makeBox(2.2, 0.88, 1.2, 0x6E4225);
    desk.position.set(4.2, 0.44, -0.6);

    // CRT Monitor (classic beige 90s retro PC)
    const monitor = makeBox(1.1, 0.9, 0.4, 0xE8DEC8);
    monitor.position.set(4.2, 1.35, -0.75);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.7, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x00FF66 }) // Phosphor green
    );
    screen.position.set(4.2, 1.35, -0.54);

    // Keyboard & Mouse
    const kb = makeBox(0.85, 0.06, 0.35, 0xDED4BE);
    kb.position.set(4.2, 0.91, -0.2);
    const mouse = makeBox(0.12, 0.05, 0.16, 0xDED4BE);
    mouse.position.set(4.9, 0.91, -0.2);

    // Wooden desk swivel chair
    const chair = makeBox(0.8, 0.5, 0.8, 0x8B5A2B);
    chair.position.set(2.8, 0.25, -0.5);
    const chairBack = makeBox(0.8, 0.9, 0.15, 0x8B5A2B);
    chairBack.position.set(2.4, 0.7, -0.5);

    this.scene.add(desk, monitor, screen, kb, mouse, chair, chairBack);

    // 7. Indoor Houseplants
    const plant1 = makeIndoorPlant(-5.2, -3.8);
    const plant2 = makeIndoorPlant(5.2, 3.8);
    this.scene.add(plant1, plant2);
  }

  _buildNPC() {
    // Male Partner NPC waiting warmly inside the living room
    this._npcPartner = makeNPC(1.2, -0.4, 0xD33E2B, false);
    this.scene.add(this._npcPartner);
  }

  _buildColliders() {
    const cs = this.engine.collision;
    cs.clear();

    // 1. Room boundaries
    cs.addBox(-6.2, 6.2, -5.2, -4.7); // North wall
    cs.addBox(-6.2, -1.1, 4.7, 5.3);  // South skirting left of door
    cs.addBox(1.1, 6.2, 4.7, 5.3);   // South skirting right of door
    cs.addBox(-6.3, -5.7, -5.0, 5.0); // West wall
    cs.addBox(5.7, 6.3, -5.0, 5.0);  // East wall

    // 2. Emerald Sofa
    cs.addBox(-4.4, -1.2, -1.1, 0.1);

    // 3. Coffee Table & Cake
    cs.addBox(-1.8, -0.2, 0.2, 1.4);

    // 4. Fireplace
    cs.addBox(-5.5, -2.9, -5.0, -4.0);

    // 5. Bookshelf
    cs.addBox(3.4, 5.6, -3.6, -2.8);

    // 6. Computer Desk & Chair
    cs.addBox(2.2, 5.4, -1.4, 0.2);

    // 7. Partner NPC
    cs.addCircle(1.2, -0.4, 0.45);
  }

  _buildInteractables() {
    this._interactables = [
      { id: 'exit_door',   position: new THREE.Vector3(0, 0, 4.4),    label: '[E] Keluar ke Taman' },
      { id: 'npc_partner', position: new THREE.Vector3(1.2, 0, -0.4), label: '[E] Bicara dengan Sayang' },
      { id: 'cake',        position: new THREE.Vector3(-1.0, 0, 0.8), label: '[E] Tiup Lilin Anniversary' },
      { id: 'computer',    position: new THREE.Vector3(4.2, 0, -0.6), label: '[E] Buka Komputer Retro' },
    ];
  }

  getInteractables() {
    return this._interactables;
  }

  getBounds() {
    return { minX: -5.3, maxX: 5.3, minZ: -4.4, maxZ: 4.4 };
  }

  onInteract(id, engine) {
    switch (id) {
      case 'exit_door':
        engine.transitionTo('outdoor', new THREE.Vector3(0, 0, -9));
        break;

      case 'npc_partner':
        if (!this._partnerTalked) {
          engine.modal.openDialogue('npcPartner', () => {
            this._partnerTalked = true;
            if (engine.quest.currentIndex === 3) {
              engine.quest.advance();
            }
            setTimeout(() => {
              engine.modal.openScrollLetter(() => {
                if (engine.quest.currentIndex === 4) {
                  engine.modal.notify('Sekarang, tiuplah lilin di atas kue meja kopi!');
                }
              });
            }, 400);
          });
        } else {
          engine.modal.openScrollLetter(null);
        }
        break;

      case 'computer':
        engine.modal.openRetroOS();
        break;

      case 'cake':
        engine.modal.openCake(() => {
          if (!this._cakeBlown) {
            this._cakeBlown = true;
            if (this._candleFlame) {
              this._candleFlame.visible = false;
            }
            if (this._candleLight) {
              this._candleLight.intensity = 0;
            }
            if (engine.quest.currentIndex === 4) {
              engine.quest.advance();
            }
          }
        });
        break;
    }
  }

  update(dt) {
    this._time += dt;

    if (this._fireLight) {
      this._fireLight.intensity = 1.8 + Math.sin(this._time * 8) * 0.35 + Math.cos(this._time * 13) * 0.2;
    }

    if (this._candleFlame && this._candleFlame.visible) {
      this._candleFlame.position.y = 1.18 + Math.sin(this._time * 12) * 0.02;
      if (this._candleLight) {
        this._candleLight.intensity = 0.85 + Math.sin(this._time * 10) * 0.15;
      }
    }

    if (this._npcPartner) {
      const cam = this.engine.camera.position;
      const sp = this._npcPartner.children[0];
      if (sp) {
        sp.lookAt(cam.x, this._npcPartner.position.y + 0.8, cam.z);
      }
    }
  }
}
