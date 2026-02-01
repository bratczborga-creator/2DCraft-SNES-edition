import { BlockType, Player, WorldMap } from '../types';
import { WORLD_HEIGHT, WORLD_WIDTH, PLAYER_WIDTH, PLAYER_HEIGHT } from '../constants';

// Simple pseudo-random number generator
class Random {
  private seed: number;
  constructor(seed: number) {
    this.seed = seed;
  }
  next() {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
}

export const generateWorld = (seed: number): { map: WorldMap; spawnX: number; spawnY: number } => {
  const rng = new Random(seed);
  const map: WorldMap = Array.from({ length: WORLD_HEIGHT }, () => Array(WORLD_WIDTH).fill(BlockType.AIR));

  const heights: number[] = [];

  // Generate Terrain Random Offsets (Move RNG outside the loop for smoothness)
  const offset1 = rng.next() * 1000;
  const offset2 = rng.next() * 1000;
  const offset3 = rng.next() * 1000;

  // Generate Terrain Height using pseudo-Perlin (sum of sines)
  for (let x = 0; x < WORLD_WIDTH; x++) {
    const nx = x / WORLD_WIDTH;
    
    // Smooth Sine Waves
    const h1 = Math.sin(nx * 12 + offset1) * 12; // Large mountains
    const h2 = Math.sin(nx * 30 + offset2) * 6;  // Rolling hills
    const h3 = Math.sin(nx * 60 + offset3) * 2;  // Small bumps
    
    // Base height around 64 (middle of world)
    const height = Math.floor(64 + h1 + h2 + h3);
    heights.push(Math.max(10, Math.min(WORLD_HEIGHT - 10, height)));
  }

  // Fill Blocks
  for (let x = 0; x < WORLD_WIDTH; x++) {
    const surfaceY = heights[x];
    
    // Bedrock floor
    for (let y = 0; y < 3; y++) {
      map[y][x] = BlockType.BEDROCK;
    }

    for (let y = 3; y < WORLD_HEIGHT; y++) {
      if (y < surfaceY - 4) {
        // Deep underground - Stone & Ores
        const caveNoise = Math.sin(x * 0.1 + y * 0.2 + offset1) + rng.next() * 0.2;
        
        // Simple cave generation (optional, if noise > 0.9 make air)
        // keeping it solid for now, focusing on ore distribution
        
        if (rng.next() > 0.985) map[y][x] = BlockType.DIAMOND_ORE;
        else if (rng.next() > 0.97) map[y][x] = BlockType.GOLD_ORE;
        else if (rng.next() > 0.96) map[y][x] = BlockType.REDSTONE_ORE;
        else if (rng.next() > 0.94) map[y][x] = BlockType.IRON_ORE;
        else if (rng.next() > 0.91) map[y][x] = BlockType.COAL_ORE;
        else map[y][x] = BlockType.STONE;
      } else if (y < surfaceY) {
        // Dirt layer
        map[y][x] = BlockType.DIRT;
      } else if (y === surfaceY) {
        // Surface
        map[y][x] = BlockType.GRASS;
      }
    }
  }

  // Generate Trees
  for (let x = 4; x < WORLD_WIDTH - 4; x++) {
    // 5% chance of tree
    if (rng.next() > 0.95) {
      const surfaceY = heights[x];
      // Check if space is clear
      const treeHeight = 4 + Math.floor(rng.next() * 3);
      
      // Trunk
      for (let i = 1; i <= treeHeight; i++) {
        if (surfaceY + i < WORLD_HEIGHT) {
           map[surfaceY + i][x] = BlockType.LOG;
        }
      }

      // Leaves
      const leafCenterY = surfaceY + treeHeight;
      for (let lx = x - 2; lx <= x + 2; lx++) {
        for (let ly = leafCenterY - 1; ly <= leafCenterY + 1; ly++) {
           // Skip corners for rounder look
           if (Math.abs(lx - x) === 2 && Math.abs(ly - leafCenterY) === 1) continue;
           
           if (lx >= 0 && lx < WORLD_WIDTH && ly < WORLD_HEIGHT && ly > 0) {
             if (map[ly][lx] === BlockType.AIR) {
               map[ly][lx] = BlockType.LEAVES;
             }
           }
        }
      }
      // Top leaves
       if (leafCenterY + 2 < WORLD_HEIGHT) map[leafCenterY + 2][x] = BlockType.LEAVES;
       if (leafCenterY + 2 < WORLD_HEIGHT) map[leafCenterY + 2][x-1] = BlockType.LEAVES;
       if (leafCenterY + 2 < WORLD_HEIGHT) map[leafCenterY + 2][x+1] = BlockType.LEAVES;

       x += 3; // Space out trees
    }
  }

  const spawnX = Math.floor(WORLD_WIDTH / 2);
  const spawnY = heights[spawnX] + 4; // Drop from air safely

  return { map, spawnX, spawnY };
};

export const checkCollision = (
  newX: number, 
  newY: number, 
  map: WorldMap
): boolean => {
  // Check the bounding box of the player against blocks
  const startX = Math.floor(newX);
  const endX = Math.floor(newX + PLAYER_WIDTH);
  const startY = Math.floor(newY);
  const endY = Math.floor(newY + PLAYER_HEIGHT);

  if (startY < 0 || endY >= WORLD_HEIGHT || startX < 0 || endX >= WORLD_WIDTH) {
    return true; // World bounds collision
  }

  for (let y = startY; y <= endY; y++) {
    for (let x = startX; x <= endX; x++) {
       const block = map[y][x];
       if (block !== BlockType.AIR) {
         return true;
       }
    }
  }
  return false;
};