// Handcrafted low-poly diorama scene objects for Cozy 2.5D Pixel RPG.

import * as THREE from 'three';

export function makeBox(w, h, d, color, shadow = true) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshLambertMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  if (shadow) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  }
  return mesh;
}

export function makeGround(w, d, color) {
  const geo = new THREE.PlaneGeometry(w, d);
  const mat = new THREE.MeshLambertMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  return mesh;
}

// Tiered tree with wind sway support
export function makeTree(x, z, foliageColor = 0x3E7D32, trunkColor = 0x5C3A1E) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const trunk = makeBox(0.35, 1.4, 0.35, trunkColor);
  trunk.position.y = 0.7;

  const canopy1 = makeBox(1.5, 0.9, 1.5, foliageColor);
  canopy1.position.y = 1.7;

  const canopy2 = makeBox(1.1, 0.8, 1.1, foliageColor);
  canopy2.position.y = 2.4;

  const canopy3 = makeBox(0.65, 0.65, 0.65, foliageColor);
  canopy3.position.y = 3.0;

  group.add(trunk, canopy1, canopy2, canopy3);
  group.userData = { isTree: true, phase: Math.random() * Math.PI * 2 };
  return group;
}

export function makeAutumnTree(x, z) {
  return makeTree(x, z, 0xD45B20, 0x54321A);
}

export function makeGoldenTree(x, z) {
  return makeTree(x, z, 0xD4A032, 0x54321A);
}

// Garden Lantern with warm point light
export function makeLamp(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const base = makeBox(0.2, 0.1, 0.2, 0x2A2A2A);
  base.position.y = 0.05;

  const pole = makeBox(0.08, 2.0, 0.08, 0x2A2A2A);
  pole.position.y = 1.05;

  const lantern = makeBox(0.32, 0.35, 0.32, 0x2A2A2A);
  lantern.position.y = 2.2;

  const core = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.25, 0.22),
    new THREE.MeshBasicMaterial({ color: 0xFFD27D })
  );
  core.position.y = 2.2;

  const light = new THREE.PointLight(0xFFB347, 0.9, 6);
  light.position.y = 2.2;

  group.add(base, pole, lantern, core, light);
  group.userData = { light };
  return group;
}

// Flower bush with pixel blossoms
export function makeBush(x, z, flowerColor = 0xE55B5B) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const base = makeBox(0.7, 0.5, 0.7, 0x3E7D32);
  base.position.y = 0.25;

  const fMat = new THREE.MeshBasicMaterial({ color: flowerColor });
  const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), fMat);
  f1.position.set(-0.15, 0.55, -0.1);

  const f2 = f1.clone();
  f2.position.set(0.18, 0.53, 0.12);

  const f3 = f1.clone();
  f3.position.set(-0.05, 0.54, 0.2);

  group.add(base, f1, f2, f3);
  return group;
}

// Wooden picket fence segment
export function makeFence(x, z, length = 3, rotation = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotation;

  const woodColor = 0x7A5328;
  const rail1 = makeBox(length, 0.06, 0.04, woodColor);
  rail1.position.y = 0.35;
  const rail2 = makeBox(length, 0.06, 0.04, woodColor);
  rail2.position.y = 0.65;
  group.add(rail1, rail2);

  const count = Math.floor(length / 0.4);
  const startX = -length / 2 + 0.2;
  for (let i = 0; i <= count; i++) {
    const post = makeBox(0.06, 0.8, 0.06, woodColor);
    post.position.set(startX + i * 0.4, 0.4, 0);
    group.add(post);
  }

  return group;
}

// Stepping stone
export function makeStone(x, z, size = 0.6) {
  const geo = new THREE.CylinderGeometry(size * 0.5, size * 0.55, 0.06, 6);
  const mat = new THREE.MeshLambertMaterial({ color: 0xA39E93 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, 0.03, z);
  mesh.receiveShadow = true;
  mesh.rotation.y = Math.random() * Math.PI;
  return mesh;
}

// Wooden river bridge spanning Z (North-South) across river X (East-West)
export function makeBridge(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const woodDeck = 0x8B5A2B;
  const woodDark = 0x54321A;

  // Bridge deck spanning Z (length 3.4, width 2.4)
  const deck = makeBox(2.4, 0.18, 3.4, woodDeck);
  deck.position.y = 0.16;
  group.add(deck);

  // Crosswise wooden planks along X
  for (let i = -5; i <= 5; i++) {
    const plank = makeBox(2.45, 0.04, 0.24, i % 2 === 0 ? 0x7A4C22 : 0x966333);
    plank.position.set(0, 0.26, i * 0.3);
    group.add(plank);
  }

  // West Handrail
  const railWest = makeBox(0.08, 0.08, 3.4, woodDark);
  railWest.position.set(-1.2, 0.75, 0);
  const railWestMid = makeBox(0.06, 0.06, 3.4, woodDark);
  railWestMid.position.set(-1.2, 0.45, 0);
  group.add(railWest, railWestMid);

  // East Handrail
  const railEast = makeBox(0.08, 0.08, 3.4, woodDark);
  railEast.position.set(1.2, 0.75, 0);
  const railEastMid = makeBox(0.06, 0.06, 3.4, woodDark);
  railEastMid.position.set(1.2, 0.45, 0);
  group.add(railEast, railEastMid);

  // Vertical support posts on West and East
  [-1.4, -0.7, 0, 0.7, 1.4].forEach(pz => {
    const postW = makeBox(0.1, 0.75, 0.1, woodDark);
    postW.position.set(-1.2, 0.45, pz);
    const postE = makeBox(0.1, 0.75, 0.1, woodDark);
    postE.position.set(1.2, 0.45, pz);
    group.add(postW, postE);
  });

  return group;
}

// River water
export function makeRiver(x, z, length) {
  const geo = new THREE.PlaneGeometry(length, 2.4);
  const mat = new THREE.MeshLambertMaterial({
    color: 0x3E8EBA,
    transparent: true,
    opacity: 0.88,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.04, z);

  const bankN = makeBox(length, 0.08, 0.2, 0x4A7030);
  bankN.position.set(x, 0.04, z - 1.25);
  const bankS = makeBox(length, 0.08, 0.2, 0x4A7030);
  bankS.position.set(x, 0.04, z + 1.25);

  const group = new THREE.Group();
  group.add(mesh, bankN, bankS);
  return group;
}

// Cozy Cottage House
export function makeHouse(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const foundation = makeBox(6.6, 0.4, 5.6, 0x8C8275);
  foundation.position.y = 0.2;

  const walls = makeBox(6.2, 3.4, 5.2, 0xFDF6E3);
  walls.position.y = 2.0;

  const woodTimber = 0x4A3525;
  const pillar1 = makeBox(0.25, 3.4, 0.25, woodTimber);
  pillar1.position.set(-3.0, 2.0, 2.5);
  const pillar2 = pillar1.clone();
  pillar2.position.x = 3.0;
  const pillar3 = pillar1.clone();
  pillar3.position.z = -2.5;
  const pillar4 = pillar2.clone();
  pillar4.position.z = -2.5;

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(5.2, 2.6, 4),
    new THREE.MeshLambertMaterial({ color: 0x9E2A2B })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 4.8;
  roof.castShadow = true;

  const doorFrame = makeBox(1.2, 2.1, 0.15, woodTimber);
  doorFrame.position.set(0, 1.25, 2.62);
  const door = makeBox(1.0, 1.95, 0.1, 0x8B5A2B);
  door.position.set(0, 1.2, 2.64);
  const knocker = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.1, 0.06),
    new THREE.MeshBasicMaterial({ color: 0xD4A032 })
  );
  knocker.position.set(0.3, 1.2, 2.72);

  const step = makeBox(1.6, 0.18, 0.7, 0xA39E93);
  step.position.set(0, 0.09, 2.95);

  const winMat = new THREE.MeshBasicMaterial({ color: 0xFFE082 });
  const winFrameMat = new THREE.MeshLambertMaterial({ color: woodTimber });

  const makeWindow = (wx, wy, wz) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, wy, wz);
    const wf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.1), winFrameMat);
    const wg = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.12), winMat);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.14), winFrameMat);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.14), winFrameMat);
    wGroup.add(wf, wg, barV, barH);
    return wGroup;
  };

  const winLeft = makeWindow(-1.9, 2.2, 2.62);
  const winRight = makeWindow(1.9, 2.2, 2.62);

  const chimney = makeBox(0.7, 1.8, 0.7, 0x7A3525);
  chimney.position.set(1.9, 5.2, -0.6);

  group.add(foundation, walls, pillar1, pillar2, pillar3, pillar4, roof, doorFrame, door, knocker, step, winLeft, winRight, chimney);
  return group;
}

// Mailbox near spawn
export function makeMailbox(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const post = makeBox(0.12, 1.1, 0.12, 0x4A3525);
  post.position.y = 0.55;

  const box = makeBox(0.45, 0.35, 0.45, 0xC94B2B);
  box.position.y = 1.25;

  const flap = makeBox(0.47, 0.08, 0.47, 0xA83820);
  flap.position.y = 1.45;

  const letterIcon = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.15, 0.04),
    new THREE.MeshBasicMaterial({ color: 0xFDF6E3 })
  );
  letterIcon.position.set(0, 1.25, 0.25);

  group.add(post, box, flap, letterIcon);
  return group;
}

// CHARMING RPG SOUVENIR KIOSK
// Elevated wooden platform, front counter at waist height (0.65),
// tall open canopy (y: 2.65) with warm overhead lantern so keeper is fully visible!
export function makeKiosk(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const woodBase = 0x8B5A2B;
  const woodDark = 0x4A2E16;
  const woodLight = 0xC49A6C;

  // 1. Elevated wooden floor platform
  const platform = makeBox(2.8, 0.16, 2.4, woodBase);
  platform.position.set(0, 0.08, 0);
  group.add(platform);

  // 2. Open front counter facing South (height 0.65 for unobstructed keeper visibility)
  const counterBody = makeBox(2.4, 0.6, 0.45, woodBase);
  counterBody.position.set(0, 0.38, 0.7);

  const counterTop = makeBox(2.6, 0.08, 0.55, woodDark);
  counterTop.position.set(0, 0.68, 0.7);

  // Cream banner on front of counter
  const banner = makeBox(1.9, 0.28, 0.04, 0xFDF6E3);
  banner.position.set(0, 0.42, 0.94);

  // Counter items: Golden shop bell & wooden souvenir gift crate
  const bell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.11, 0.09, 8),
    new THREE.MeshBasicMaterial({ color: 0xD4A032 })
  );
  bell.position.set(-0.8, 0.77, 0.7);

  const crate = makeBox(0.45, 0.16, 0.35, woodLight);
  crate.position.set(0.75, 0.8, 0.7);
  const giftBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.15, 0.18),
    new THREE.MeshBasicMaterial({ color: 0xE53935 })
  );
  giftBox.position.set(0.75, 0.92, 0.7);

  // 3. Back display shelf with souvenir bottles
  const backShelf = makeBox(2.5, 1.4, 0.35, woodBase);
  backShelf.position.set(0, 0.78, -0.85);

  const shelfLedge = makeBox(2.6, 0.06, 0.4, woodDark);
  shelfLedge.position.set(0, 0.95, -0.85);

  // Colorful souvenir potion bottles on shelf
  [[-0.6, 0x4CAF50], [0, 0x2196F3], [0.6, 0xE91E8C]].forEach(([bx, bCol]) => {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.22, 6),
      new THREE.MeshBasicMaterial({ color: bCol })
    );
    bottle.position.set(bx, 1.1, -0.85);
    group.add(bottle);
  });

  // 4. Four slender corner canopy posts
  const postFL = makeBox(0.08, 2.3, 0.08, woodDark);
  postFL.position.set(-1.25, 1.23, 0.8);
  const postFR = postFL.clone();
  postFR.position.x = 1.25;

  const postBL = makeBox(0.08, 2.5, 0.08, woodDark);
  postBL.position.set(-1.25, 1.33, -0.9);
  const postBR = postBL.clone();
  postBR.position.x = 1.25;

  // 5. Open Canopy Roof: High (y: 2.65) with open sightline to keeper
  const roof = makeBox(3.1, 0.14, 2.4, 0xC94B2B);
  roof.position.set(0, 2.65, -0.05);
  roof.rotation.x = -0.06; // Slopes up towards front so camera view is completely clear

  // Scalloped cream valance on front
  const valance = makeBox(3.1, 0.22, 0.06, 0xFDF6E3);
  valance.position.set(0, 2.52, 1.1);

  // Warm hanging lantern lighting the keeper
  const lanternCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.22, 0.18),
    new THREE.MeshBasicMaterial({ color: 0xFFF2C2 })
  );
  lanternCore.position.set(0, 2.3, 0);

  const kioskLight = new THREE.PointLight(0xFFE082, 1.4, 5);
  kioskLight.position.set(0, 2.2, 0);

  group.add(
    counterBody, counterTop, banner, bell, crate, giftBox,
    backShelf, shelfLedge,
    postFL, postFR, postBL, postBR,
    roof, valance, lanternCore, kioskLight
  );
  return group;
}

// Arcade machine
export function makeArcade(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const cabinet = makeBox(1.1, 2.1, 0.8, 0x1E1F38);
  cabinet.position.y = 1.05;

  const bezel = makeBox(0.85, 0.65, 0.06, 0x0F0F1A);
  bezel.position.set(0, 1.45, 0.42);

  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.55, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x00FF88 })
  );
  screen.position.set(0, 1.45, 0.45);

  const deck = makeBox(0.9, 0.15, 0.35, 0x2A2A44);
  deck.position.set(0, 0.85, 0.55);

  const joy = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.2, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xE53935 })
  );
  joy.position.set(-0.2, 1.0, 0.55);

  const btn1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.04, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xFFD27D })
  );
  btn1.position.set(0.15, 0.95, 0.55);

  group.add(cabinet, bezel, screen, deck, joy, btn1);
  return group;
}

// Photo booth stand
export function makePhotoBooth(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const stand = makeBox(0.1, 2.8, 0.1, 0x888880);
  stand.position.set(-1.2, 1.4, 0);
  const stand2 = stand.clone();
  stand2.position.x = 1.2;

  const backdrop = makeBox(2.5, 2.5, 0.08, 0xFFFFFF);
  backdrop.position.set(0, 1.6, 0);

  const lamp = makeBox(0.4, 0.4, 0.3, 0x2A2A2A);
  lamp.position.set(-1.5, 2.7, 0.4);
  const bulb = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.35, 0.05),
    new THREE.MeshBasicMaterial({ color: 0xFFFFF0 })
  );
  bulb.position.set(-1.5, 2.7, 0.56);

  group.add(stand, stand2, backdrop, lamp, bulb);
  return group;
}

// 2D NPC Billboard
export function makeNPC(x, z, shirtColor = 0x6B3FA0, isPartner = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 24;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FCE3D2';
  ctx.fillRect(4, 3, 8, 7);

  ctx.fillStyle = isPartner ? '#4A2C18' : '#2C1810';
  ctx.fillRect(4, 2, 8, 4);
  if (isPartner) {
    ctx.fillRect(3, 5, 2, 8);
    ctx.fillRect(11, 5, 2, 8);
  }

  ctx.fillStyle = '#1F140E';
  ctx.fillRect(5, 6, 2, 2);
  ctx.fillRect(9, 6, 2, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(5, 6, 1, 1);
  ctx.fillRect(9, 6, 1, 1);

  ctx.fillStyle = '#FFAAA5';
  ctx.fillRect(4, 8, 2, 1);
  ctx.fillRect(10, 8, 2, 1);

  ctx.fillStyle = '#' + shirtColor.toString(16).padStart(6, '0');
  ctx.fillRect(4, 10, 8, 6);

  ctx.fillStyle = '#FCE3D2';
  ctx.fillRect(2, 10, 2, 5);
  ctx.fillRect(12, 10, 2, 5);

  ctx.fillStyle = '#355278';
  ctx.fillRect(4, 16, 3, 5);
  ctx.fillRect(9, 16, 3, 5);

  ctx.fillStyle = '#261B14';
  ctx.fillRect(4, 21, 3, 2);
  ctx.fillRect(9, 21, 3, 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;

  const geo = new THREE.PlaneGeometry(1.1, 1.65);
  const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.1 });
  const sprite = new THREE.Mesh(geo, mat);
  sprite.position.y = 0.82;

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 12),
    new THREE.MeshBasicMaterial({ color: 0x1A1008, transparent: true, opacity: 0.35 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;

  const group = new THREE.Group();
  group.add(sprite, shadow);
  group.position.set(x, 0, z);
  return group;
}

// Falling autumn leaves particle system
export function makeAutumnLeavesParticles(count = 35) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = [];

  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 30;
    positions[i * 3 + 1] = 1 + Math.random() * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 30;

    velocities.push({
      vx: 0.2 + Math.random() * 0.4,
      vy: -0.6 - Math.random() * 0.8,
      vz: (Math.random() - 0.5) * 0.3,
      sway: Math.random() * Math.PI * 2,
    });
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: 0xE67E22,
    size: 0.15,
    transparent: true,
    opacity: 0.85,
  });

  const points = new THREE.Points(geo, mat);
  points.userData = { velocities, count };
  return points;
}

// Indoor Window with sunlight beam & curtains
export function makeIndoorWindow(x, y, z) {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const frameMat = new THREE.MeshLambertMaterial({ color: 0x5C3A1E });
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xFFF2C2 });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, 0.1), frameMat);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 0.12), glassMat);

  const barH = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.14), frameMat);
  const barV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.14), frameMat);

  const curtainMat = new THREE.MeshLambertMaterial({ color: 0xC94B2B });
  const curtainL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.9, 0.16), curtainMat);
  curtainL.position.x = -0.75;
  const curtainR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.9, 0.16), curtainMat);
  curtainR.position.x = 0.75;

  const sill = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.3), frameMat);
  sill.position.set(0, -0.95, 0.1);

  group.add(frame, glass, barH, barV, curtainL, curtainR, sill);
  return group;
}

// Potted indoor houseplant
export function makeIndoorPlant(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const potGeo = new THREE.CylinderGeometry(0.28, 0.2, 0.5, 8);
  const potMat = new THREE.MeshLambertMaterial({ color: 0xB55328 });
  const pot = new THREE.Mesh(potGeo, potMat);
  pot.position.y = 0.25;

  const soilGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.05, 8);
  const soilMat = new THREE.MeshLambertMaterial({ color: 0x2C1810 });
  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.position.y = 0.48;

  const leafMat = new THREE.MeshLambertMaterial({ color: 0x2E7D32 });
  const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.1), leafMat);
  l1.position.set(0, 0.7, 0);
  l1.rotation.z = 0.3;

  const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.1), leafMat);
  l2.position.set(-0.15, 0.65, 0.1);
  l2.rotation.y = 1.2;

  const l3 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.1), leafMat);
  l3.position.set(0.15, 0.62, -0.1);
  l3.rotation.y = -1.2;

  group.add(pot, soil, l1, l2, l3);
  return group;
}

// Framed Wall Artwork
export function makeWallArt(x, y, z, titleColor = 0xE91E8C) {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const frameMat = new THREE.MeshLambertMaterial({ color: 0xD4A032 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 0.08), frameMat);

  const canvasMat = new THREE.MeshBasicMaterial({ color: 0xFFFDF8 });
  const canvas = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.1), canvasMat);

  const heartMat = new THREE.MeshBasicMaterial({ color: titleColor });
  const heart1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.12), heartMat);
  heart1.position.set(-0.18, 0.1, 0);
  const heart2 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.12), heartMat);
  heart2.position.set(0.18, 0.1, 0);
  const heartB = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.12), heartMat);
  heartB.position.set(0, -0.15, 0);

  group.add(frame, canvas, heart1, heart2, heartB);
  return group;
}

// Hanging celebratory bunting banner
export function makeBuntingGarland(x, y, z, width = 3) {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const colors = [0xC94B2B, 0xD4A032, 0x4A7C3F, 0xE91E8C, 0x2A52BE, 0xFF8C00];
  const count = 7;
  const step = width / (count - 1);
  const startX = -width / 2;

  for (let i = 0; i < count; i++) {
    const flagGeo = new THREE.ConeGeometry(0.14, 0.28, 3);
    const flagMat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
    const flag = new THREE.Mesh(flagGeo, flagMat);
    flag.rotation.x = Math.PI;
    const sag = Math.sin((i / (count - 1)) * Math.PI) * 0.12;
    flag.position.set(startX + i * step, -sag, 0);
    group.add(flag);
  }

  return group;
}
