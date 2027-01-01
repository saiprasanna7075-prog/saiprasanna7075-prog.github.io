import { CollisionManager, ROBOT_HOME_POS } from './CollisionManager';

export interface Waypoint {
  id: string;
  label: string;
  x: number;
  z: number;
  faceYaw?: number;
}

export interface GridNode {
  gx: number;
  gz: number;
  x: number;
  z: number;
  walkable: boolean;
}

export const GRID_SIZE = 32;
const WORLD_MIN = -2.95;
const WORLD_MAX = 2.95;
const CELL_SIZE = (WORLD_MAX - WORLD_MIN) / GRID_SIZE;

// Validated patrol destinations checked against furniture footprints
export const ROBOT_PATROL_WAYPOINTS: Waypoint[] = [
  { id: 'workstation', label: 'Workstation', x: -0.78, z: 0.15, faceYaw: -Math.PI / 2 },
  { id: 'carpet', label: 'Central Carpet', x: -0.22, z: 0.52, faceYaw: 0 },
  { id: 'cnc', label: 'CNC Workstation', x: 0.95, z: -1.35, faceYaw: Math.PI },
  { id: 'campus', label: 'Hostel Campus', x: 0.18, z: 1.45, faceYaw: Math.PI / 2 },
  { id: 'pad-edge', label: 'Drone Pad Edge', x: -0.58, z: 1.85, faceYaw: -Math.PI / 2 },
  { id: 'home', label: 'Resting Home', x: ROBOT_HOME_POS.x, z: ROBOT_HOME_POS.z, faceYaw: ROBOT_HOME_POS.yaw }
];

export class RobotNavigation {
  private grid: GridNode[][] = [];

  constructor() {
    this.rebuildOccupancyGrid();
  }

  public rebuildOccupancyGrid(): void {
    this.grid = [];
    for (let gz = 0; gz < GRID_SIZE; gz++) {
      const row: GridNode[] = [];
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        const x = WORLD_MIN + (gx + 0.5) * CELL_SIZE;
        const z = WORLD_MIN + (gz + 0.5) * CELL_SIZE;
        const walkable = CollisionManager.isFloorWalkable(x, z, 0.25, false);
        row.push({ gx, gz, x, z, walkable });
      }
      this.grid.push(row);
    }
  }

  public getOccupancyGrid(): GridNode[][] {
    return this.grid;
  }

  private worldToGrid(x: number, z: number): { gx: number; gz: number } {
    const gx = Math.max(0, Math.min(GRID_SIZE - 1, Math.floor((x - WORLD_MIN) / CELL_SIZE)));
    const gz = Math.max(0, Math.min(GRID_SIZE - 1, Math.floor((z - WORLD_MIN) / CELL_SIZE)));
    return { gx, gz };
  }

  private findNearestWalkable(gx: number, gz: number): { gx: number; gz: number } {
    if (this.grid[gz]?.[gx]?.walkable) return { gx, gz };
    for (let rad = 1; rad < 8; rad++) {
      for (let dz = -rad; dz <= rad; dz++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const nx = gx + dx;
          const nz = gz + dz;
          if (nx >= 0 && nx < GRID_SIZE && nz >= 0 && nz < GRID_SIZE && this.grid[nz][nx].walkable) {
            return { gx: nx, gz: nz };
          }
        }
      }
    }
    return { gx, gz };
  }

  /**
   * Computes a collision-free smoothed A* path from (sx, sz) to (tx, tz).
   */
  public findPath(sx: number, sz: number, tx: number, tz: number): Array<{ x: number; z: number }> {
    const startRaw = this.worldToGrid(sx, sz);
    const goalRaw = this.worldToGrid(tx, tz);
    const start = this.findNearestWalkable(startRaw.gx, startRaw.gz);
    const goal = this.findNearestWalkable(goalRaw.gx, goalRaw.gz);

    const key = (gx: number, gz: number) => gz * GRID_SIZE + gx;
    const open = new Set<number>([key(start.gx, start.gz)]);
    const cameFrom = new Map<number, number>();
    const gScore = new Map<number, number>([[key(start.gx, start.gz), 0]]);
    const fScore = new Map<number, number>([
      [key(start.gx, start.gz), Math.hypot(goal.gx - start.gx, goal.gz - start.gz)]
    ]);

    const dirs = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.414],
      [-1, 1, 1.414],
      [1, -1, 1.414],
      [-1, -1, 1.414]
    ];

    while (open.size > 0) {
      let current = -1;
      let bestF = Infinity;
      for (const k of open) {
        const f = fScore.get(k) ?? Infinity;
        if (f < bestF) {
          bestF = f;
          current = k;
        }
      }
      if (current === -1) break;
      const cgx = current % GRID_SIZE;
      const cgz = Math.floor(current / GRID_SIZE);

      if (cgx === goal.gx && cgz === goal.gz) {
        const rawPts: Array<{ x: number; z: number }> = [];
        let trace: number | undefined = current;
        while (trace !== undefined) {
          const rx = trace % GRID_SIZE;
          const rz = Math.floor(trace / GRID_SIZE);
          rawPts.push({ x: this.grid[rz][rx].x, z: this.grid[rz][rx].z });
          trace = cameFrom.get(trace);
        }
        rawPts.reverse();
        if (rawPts.length > 0) {
          rawPts[rawPts.length - 1] = { x: this.grid[goal.gz][goal.gx].x, z: this.grid[goal.gz][goal.gx].z };
        }
        return this.smoothPath(rawPts);
      }

      open.delete(current);

      for (const [dx, dz, cost] of dirs) {
        const ngx = cgx + dx;
        const ngz = cgz + dz;
        if (ngx < 0 || ngx >= GRID_SIZE || ngz < 0 || ngz >= GRID_SIZE) continue;
        if (!this.grid[ngz][ngx].walkable) continue;
        // Prevent diagonal clipping past corners
        if (dx !== 0 && dz !== 0) {
          if (!this.grid[cgz][ngx].walkable || !this.grid[ngz][cgx].walkable) continue;
        }
        const nKey = key(ngx, ngz);
        const tentG = (gScore.get(current) ?? Infinity) + cost;
        if (tentG < (gScore.get(nKey) ?? Infinity)) {
          cameFrom.set(nKey, current);
          gScore.set(nKey, tentG);
          fScore.set(nKey, tentG + Math.hypot(goal.gx - ngx, goal.gz - ngz));
          open.add(nKey);
        }
      }
    }

    return [{ x: tx, z: tz }];
  }

  private smoothPath(pts: Array<{ x: number; z: number }>): Array<{ x: number; z: number }> {
    if (pts.length <= 2) return pts;
    const out: Array<{ x: number; z: number }> = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const prev = out[out.length - 1];
      const next = pts[i + 1];
      const dist = Math.hypot(next.x - prev.x, next.z - prev.z);
      if (dist > 0.65 || i % 2 === 1) {
        out.push(pts[i]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
}
