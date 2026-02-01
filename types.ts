export enum BlockType {
  AIR = 0,
  GRASS = 1,
  DIRT = 2,
  STONE = 3,
  COAL_ORE = 4,
  IRON_ORE = 5,
  GOLD_ORE = 6,
  DIAMOND_ORE = 7,
  REDSTONE_ORE = 8,
  LOG = 9,
  LEAVES = 10,
  GLASS = 11,
  BEDROCK = 99,
}

export interface Coordinates {
  x: number;
  y: number;
}

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  isGrounded: boolean;
  facingRight: boolean;
}

export interface Camera {
  x: number;
  y: number;
}

export interface GameState {
  isPlaying: boolean;
  seed: number;
}

export type WorldMap = number[][]; // [y][x]