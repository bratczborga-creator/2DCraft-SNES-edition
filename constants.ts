import { BlockType } from './types';

// Game Configuration
export const TILE_SIZE = 32;
export const WORLD_WIDTH = 200; // Blocks
export const WORLD_HEIGHT = 128; // Blocks

// Physics Constants (Balanced for 60FPS / 16ms timestep)
export const GRAVITY = 0.02; // Blocks per frame^2
export const JUMP_FORCE = 0.52; // Initial upward velocity (Blocks per frame)
export const MOVE_SPEED = 0.15; // Blocks per frame
export const MAX_FALL_SPEED = 0.9; // Terminal velocity
export const PLAYER_WIDTH = 0.7; // Slightly narrower than a full block
export const PLAYER_HEIGHT = 1.8; // in blocks

// Textures
export const TEXTURE_URLS: Record<number | string, string> = {
  [BlockType.GRASS]: 'https://tse4.mm.bing.net/th/id/OIP.3Mkh4iGbNCiHhrV2E0Y09AHaHa?rs=1&pid=ImgDetMain&o=7&rm=3',
  [BlockType.DIRT]: 'https://tse1.explicit.bing.net/th/id/OIP.14FMSaz1Vq4yViq90LYm-AHaHa?rs=1&pid=ImgDetMain&o=7&rm=3',
  [BlockType.STONE]: 'https://i.pinimg.com/736x/37/99/d7/3799d7358845815a3506412dd1bbb9d6.jpg',
  [BlockType.DIAMOND_ORE]: 'https://static.planetminecraft.com/files/image/minecraft/texture-pack/2021/895/14148549-pack_xl.jpg',
  [BlockType.REDSTONE_ORE]: 'https://tse4.mm.bing.net/th/id/OIP.Swcs2wT2keq3mah-lF-ZqQHaHa?rs=1&pid=ImgDetMain&o=7&rm=3',
  [BlockType.GOLD_ORE]: 'https://www.fractalcamo.com/uploads/5/9/0/2/5902948/s189772745713394276_p3859_i149_w750.jpeg',
  [BlockType.COAL_ORE]: 'https://www.fractalcamo.com/uploads/5/9/0/2/5902948/s189772745713394276_p3851_i145_w640.jpeg',
  [BlockType.IRON_ORE]: 'https://www.fractalcamo.com/uploads/5/9/0/2/5902948/s189772745713394276_p3860_i150_w750.jpeg',
  [BlockType.LOG]: 'https://i.pinimg.com/736x/9d/2b/fb/9d2bfbece72785cab98ba8d82463b424.jpg',
  [BlockType.LEAVES]: 'https://static.planetminecraft.com/files/image/minecraft/texture-pack/2023/194/16546550-pack_xl.webp',
  [BlockType.GLASS]: 'https://static.planetminecraft.com/files/image/minecraft/texture-pack/2020/523/13158264-minecraftglass_l.webp',
  [BlockType.BEDROCK]: 'https://tse1.mm.bing.net/th/id/OIP.PIUMujcxLTx9Fj6DaQRJugHaHW?rs=1&pid=ImgDetMain&o=7&rm=3',
  'STEVE': 'https://p.novaskin.me/2758704.png?class=thumbnail',
};

export const BG_MUSIC_URL = 'https://fi.zophar.net/soundfiles/xbox-360/minecraft-xbox-360-edition/06%20-%20Hal%203%20%28Haggstrom%29.mp3';

// Inventory Palette
export const INVENTORY_BLOCKS = [
  BlockType.GRASS,
  BlockType.DIRT,
  BlockType.STONE,
  BlockType.LOG,
  BlockType.LEAVES,
  BlockType.GLASS,
  BlockType.COAL_ORE,
  BlockType.IRON_ORE,
  BlockType.GOLD_ORE,
  BlockType.DIAMOND_ORE,
  BlockType.REDSTONE_ORE,
  BlockType.BEDROCK,
];

export const BLOCK_NAMES: Record<number, string> = {
  [BlockType.AIR]: 'Air',
  [BlockType.GRASS]: 'Grass Block',
  [BlockType.DIRT]: 'Dirt',
  [BlockType.STONE]: 'Stone',
  [BlockType.COAL_ORE]: 'Coal Ore',
  [BlockType.IRON_ORE]: 'Iron Ore',
  [BlockType.GOLD_ORE]: 'Gold Ore',
  [BlockType.DIAMOND_ORE]: 'Diamond Ore',
  [BlockType.REDSTONE_ORE]: 'Redstone Ore',
  [BlockType.LOG]: 'Oak Log',
  [BlockType.LEAVES]: 'Oak Leaves',
  [BlockType.GLASS]: 'Glass',
  [BlockType.BEDROCK]: 'Bedrock',
};