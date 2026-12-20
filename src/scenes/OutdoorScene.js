// Outdoor scene: properly zoned diorama garden with correct bridge orientation, open kiosk, and plaza.

import * as THREE from 'three';
import {
  makeGround, makeTree, makeAutumnTree, makeGoldenTree, makeLamp, makeBush, makeStone,
  makeFence, makeBridge, makeRiver, makeNPC, makeHouse, makeArcade, makePhotoBooth,
  makeMailbox, makeKiosk, makeAutumnLeavesParticles,
} from './SceneObjects.js';

export class OutdoorScene {
  constructor(engine) {
    this.engine = engine;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x93D5ED);
    this.scene.fog = new THREE.Fog(0x93D5ED, 35, 75);

    this._interactables = [];
    this._trees = [];
    this._lamps = [];
    this._time = 0;

    this._buildLights();
    this._buildTerrain();
    this._buildProps();
    this._buildNPCs();
    this._buildColliders();
    this._buildInteractables();
  }

  _buildLights() {
    const sun = new THREE.DirectionalLight(0xFFF3D6, 1.35);
    sun.position.set(12, 22, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 70;
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 22;
    sun.shadow.camera.bottom = -22;

    const ambient = new THREE.AmbientLight(0x8EC3EB, 0.75);
    this.scene.add(sun, ambient);
  }

  _buildTerrain() {
    // Main grass base
    const grass = makeGround(50, 50, 0x588C3C);
    this.scene.add(grass);

    // Main cobblestone path from spawn (Z = 5) up to Bridge (Z = -8.5)
    for (let z = 5; z >= -8; z--) {
      const stone = makeStone(0, z, 0.85);
      this.scene.add(stone);
    }

    // Path on the other side of bridge to the house door (Z = -11.5 to -13.5)
    for (let z = -12; z >= -13.5; z -= 0.8) {
      const stone = makeStone(0, z, 0.85);
      this.scene.add(stone);
    }

    // Stone path branching East to Kiosk (X: 1 to 7, Z: 2, curving down to front counter at Z: 3.2)
    for (let x = 1.0; x <= 7.0; x += 1.0) {
      const stone = makeStone(x, 2.0, 0.8);
      this.scene.add(stone);
    }
    this.scene.add(makeStone(7.0, 2.7, 0.8));
    this.scene.add(makeStone(7.0, 3.3, 0.8));

    // Paved stone plaza on the West for Arcade & Photo Booth (X: -6 to -12, Z: 2 to 6)
    const arcadePlaza = makeGround(8, 6, 0x9E978C);
    arcadePlaza.position.set(-9.2, 0.015, 4.0);
    this.scene.add(arcadePlaza);

    // Stone path branching West from main road to Arcade plaza
    for (let x = -1.0; x >= -5.5; x -= 1.0) {
      const stone = makeStone(x, 4.0, 0.8);
      this.scene.add(stone);
    }

    // River spanning East-West along X at Z = -10
    const river = makeRiver(0, -10, 38);
    this.scene.add(river);

    // Wooden Bridge spanning North-South across the river
    const bridge = makeBridge(0, -10);
    this.scene.add(bridge);
  }

  _buildProps() {
    // Perimeter-only trees to eliminate all clipping with buildings and props!
    const perimeterTrees = [
      // Far West boundary
      [-14, 7, 'golden'], [-14, 1, 'autumn'], [-14, -5, 'green'], [-13, -13, 'autumn'],
      // Far East boundary
      [13, 6, 'autumn'], [13, 0, 'green'], [13, -6, 'golden'], [12, -13, 'green'],
      // South boundary (behind spawn)
      [-6, 8, 'green'], [6, 8, 'autumn'], [-10, 9, 'golden'], [10, 9, 'green'],
      // North boundary (behind house)
      [-8, -16, 'golden'], [-4, -17, 'green'], [4, -17, 'autumn'], [8, -16, 'golden'],
    ];

    perimeterTrees.forEach(([tx, tz, type]) => {
      let t;
      if (type === 'autumn') t = makeAutumnTree(tx, tz);
      else if (type === 'golden') t = makeGoldenTree(tx, tz);
      else t = makeTree(tx, tz);
      this.scene.add(t);
      this._trees.push(t);
    });

    // Picket fences along river banks
    this.scene.add(makeFence(-8.5, -8.7, 9, 0));
    this.scene.add(makeFence(8.5, -8.7, 9, 0));

    // Garden lanterns (carefully placed off walkways and mailbox so corridors are completely open)
    const lampCoords = [
      [-3.8, 5.5], [2.6, 5.0],
      [-2.2, -7.5], [2.2, -7.5],
      [-5.5, 2.5], [4.8, 4.2],
    ];
    lampCoords.forEach(([lx, lz]) => {
      const lamp = makeLamp(lx, lz);
      this.scene.add(lamp);
      this._lamps.push(lamp);
    });

    // Flower bushes (placed off stone paths)
    const bushDefs = [
      [-2.8, 0.2, 0xE55B5B], [2.8, 0.2, 0xFFB347],
      [-2.2, -4.0, 0xE91E8C], [2.2, -4.0, 0xFFD700],
      [-2.0, -12.5, 0xE55B5B], [2.0, -12.5, 0xFFB347],
    ];
    bushDefs.forEach(([bx, bz, col]) => {
      this.scene.add(makeBush(bx, bz, col));
    });

    // House at North end
    this.scene.add(makeHouse(0, -14));

    // Open Kiosk on the East with clear front view
    this.scene.add(makeKiosk(7.0, 1.8));

    // Arcade machine on the West plaza
    this.scene.add(makeArcade(-7.5, 4.0));

    // Photo booth on the West plaza
    this.scene.add(makePhotoBooth(-10.8, 4.0));

    // Falling autumn leaves
    this._leaves = makeAutumnLeavesParticles(35);
    this.scene.add(this._leaves);
  }

  _buildNPCs() {
    // Kiosk Keeper standing warmly behind the counter facing South towards player
    this._npcKios = makeNPC(7.0, 1.55, 0x6B3FA0, false);
    this._npcKios.position.y = 0.16; // elevated on kiosk platform
    this.scene.add(this._npcKios);
  }

  _buildColliders() {
    const cs = this.engine.collision;
    cs.clear();

    // 1. House building body
    cs.addBox(-3.4, 3.4, -17.0, -11.5);

    // 2. Kiosk counter & platform structure
    cs.addBox(5.6, 8.4, 0.6, 2.6);

    // 3. Arcade machine
    cs.addBox(-8.2, -6.8, 3.4, 4.6);

    // 4. Photo booth
    cs.addBox(-12.0, -9.6, 3.6, 4.4);

    // 5. River water barriers (open ONLY between X = -1.1 and 1.1 at bridge)
    cs.addBox(-20, -1.25, -11.3, -8.7);
    cs.addBox(1.25, 20, -11.3, -8.7);

    // Bridge railings along Z
    cs.addBox(-1.3, -1.0, -11.6, -8.4);
    cs.addBox(1.0, 1.3, -11.6, -8.4);

    // 6. Perimeter trees
    this._trees.forEach((t) => {
      cs.addCircle(t.position.x, t.position.z, 0.45);
    });

    // 7. Garden lanterns
    this._lamps.forEach((l) => {
      cs.addCircle(l.position.x, l.position.z, 0.25);
    });

    // 8. Mailbox
    cs.addCircle(-2.2, 4.5, 0.35);
  }

  _buildInteractables() {
    const mailbox = makeMailbox(-2.2, 4.5);
    this.scene.add(mailbox);

    this._interactables = [
      { id: 'mailbox',    position: new THREE.Vector3(-2.2, 0, 4.5), label: '[E] Buka Surat' },
      { id: 'npc_kios',  position: new THREE.Vector3(7.0, 0, 3.0),  label: '[E] Bicara dengan Penjaga Kios' },
      { id: 'door',      position: new THREE.Vector3(0, 0, -11.5), label: '[E] Masuk ke Rumah' },
      { id: 'arcade',    position: new THREE.Vector3(-7.5, 0, 4.0), label: '[E] Main Arcade' },
      { id: 'photobooth',position: new THREE.Vector3(-10.8, 0, 4.0),label: '[E] Masuk Photo Booth' },
    ];
  }

  getInteractables() {
    return this._interactables;
  }

  getBounds() {
    return { minX: -16, maxX: 16, minZ: -16, maxZ: 10 };
  }

  onInteract(id, engine) {
    switch (id) {
      case 'mailbox':
        engine.modal.openIntroLetter(() => {
          if (engine.quest.currentIndex === 0) {
            engine.quest.advance();
          }
        });
        break;

      case 'npc_kios':
        if (engine.quest.currentIndex === 1) {
          engine.modal.openDialogue('npcKios', () => {
            engine.quest.obtainKey();
            engine.quest.advance();
            engine.audio.playSuccess();
            engine.modal.notify('Kamu mendapatkan Kunci Rumah!');
          });
        } else if (engine.quest.hasKey || engine.quest.currentIndex > 1) {
          engine.modal.openDialogue('npcKios', null);
        } else {
          engine.modal.notify('Sebaiknya baca surat di kotak surat terlebih dahulu.');
        }
        break;

      case 'door':
        if (!engine.quest.hasKey && engine.quest.currentIndex < 2) {
          engine.modal.openLockedDoor();
        } else {
          if (engine.quest.currentIndex === 2) {
            engine.quest.advance();
          }
          engine.transitionTo('indoor', new THREE.Vector3(0, 0, 2.5));
        }
        break;

      case 'arcade':
        engine.modal.openArcade();
        break;

      case 'photobooth':
        engine.modal.openPhotoBooth();
        break;
    }
  }

  update(dt) {
    this._time += dt;

    if (this._npcKios) {
      const cam = this.engine.camera.position;
      const npcSprite = this._npcKios.children[0];
      if (npcSprite) {
        npcSprite.lookAt(cam.x, this._npcKios.position.y + 0.8, cam.z);
      }
    }

    this._trees.forEach((tree) => {
      const phase = tree.userData.phase || 0;
      tree.rotation.z = Math.sin(this._time * 1.5 + phase) * 0.025;
      tree.rotation.x = Math.cos(this._time * 1.2 + phase) * 0.015;
    });

    if (this._leaves) {
      const pos = this._leaves.geometry.attributes.position;
      const vels = this._leaves.userData.velocities;
      for (let i = 0; i < this._leaves.userData.count; i++) {
        let px = pos.getX(i);
        let py = pos.getY(i);
        let pz = pos.getZ(i);
        const v = vels[i];

        py += v.vy * dt;
        px += (v.vx + Math.sin(this._time * 2 + v.sway) * 0.3) * dt;
        pz += v.vz * dt;

        if (py < 0.1) {
          py = 6 + Math.random() * 4;
          px = (Math.random() - 0.5) * 26;
          pz = (Math.random() - 0.5) * 26;
        }

        pos.setXYZ(i, px, py, pz);
      }
      pos.needsUpdate = true;
    }

    this._lamps.forEach((lamp, idx) => {
      if (lamp.userData.light) {
        lamp.userData.light.intensity = 0.85 + Math.sin(this._time * 4 + idx) * 0.1;
      }
    });
  }
}
