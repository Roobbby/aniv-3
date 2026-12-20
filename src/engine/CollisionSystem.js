// 2D/3D Collision system with circular and rectangular colliders.
// Supports axis-separated sliding so movement along walls feels smooth.

export class CollisionSystem {
  constructor() {
    this.circles = []; // { x, z, radius }
    this.boxes = [];   // { minX, maxX, minZ, maxZ }
    this.charRadius = 0.35;
  }

  clear() {
    this.circles = [];
    this.boxes = [];
  }

  addCircle(x, z, radius) {
    this.circles.push({ x, z, radius });
  }

  addBox(minX, maxX, minZ, maxZ) {
    this.boxes.push({ minX, maxX, minZ, maxZ });
  }

  // Resolves movement from currentPos with given delta.
  // Performs axis-independent checks to enable wall sliding.
  resolveMovement(currentPos, delta, bounds) {
    let nextX = currentPos.x + delta.x;
    let nextZ = currentPos.z + delta.z;

    // 1. Try X movement alone
    if (this._isColliding(nextX, currentPos.z)) {
      nextX = currentPos.x;
    }

    // 2. Try Z movement alone
    if (this._isColliding(nextX, nextZ)) {
      nextZ = currentPos.z;
    }

    // 3. Clamp to scene boundary
    if (bounds) {
      nextX = Math.max(bounds.minX, Math.min(bounds.maxX, nextX));
      nextZ = Math.max(bounds.minZ, Math.min(bounds.maxZ, nextZ));
    }

    return { x: nextX, z: nextZ };
  }

  _isColliding(px, pz) {
    const r = this.charRadius;

    // Check circular obstacles (trees, lamps, rocks, NPCs)
    for (const c of this.circles) {
      const dx = px - c.x;
      const dz = pz - c.z;
      const minDist = r + c.radius;
      if (dx * dx + dz * dz < minDist * minDist) {
        return true;
      }
    }

    // Check box obstacles (house, walls, furniture, fences)
    for (const b of this.boxes) {
      if (
        px + r > b.minX &&
        px - r < b.maxX &&
        pz + r > b.minZ &&
        pz - r < b.maxZ
      ) {
        return true;
      }
    }

    return false;
  }
}

