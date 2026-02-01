import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Coordinates, Player, WorldMap, BlockType } from '../types';
import { 
  TILE_SIZE, 
  WORLD_HEIGHT, 
  TEXTURE_URLS, 
  GRAVITY, 
  JUMP_FORCE, 
  MOVE_SPEED, 
  MAX_FALL_SPEED,
  PLAYER_WIDTH,
  PLAYER_HEIGHT
} from '../constants';
import { generateWorld, checkCollision } from '../services/gameLogic';

interface GameCanvasProps {
  seed: number;
  selectedBlock: BlockType;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ seed, selectedBlock }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Game State Refs (for Loop performance)
  const worldRef = useRef<WorldMap>([]);
  const playerRef = useRef<Player>({
    x: 10, y: 100, vx: 0, vy: 0, 
    width: PLAYER_WIDTH, height: PLAYER_HEIGHT, 
    isGrounded: false, facingRight: true 
  });
  const keysRef = useRef<Set<string>>(new Set());
  const mouseRef = useRef<Coordinates>({ x: 0, y: 0 });
  const cameraRef = useRef<Coordinates>({ x: 0, y: 0 });
  const texturesRef = useRef<Record<string, HTMLImageElement>>({});
  const [imagesLoaded, setImagesLoaded] = useState(false);

  // Preload Images
  useEffect(() => {
    let loadedCount = 0;
    const total = Object.keys(TEXTURE_URLS).length;
    
    Object.entries(TEXTURE_URLS).forEach(([key, url]) => {
      const img = new Image();
      img.src = url;
      img.onload = () => {
        texturesRef.current[key] = img;
        loadedCount++;
        if (loadedCount === total) setImagesLoaded(true);
      };
      img.onerror = () => {
        // Fallback or retry logic could go here
        console.error("Failed to load texture", url);
        loadedCount++;
        if (loadedCount === total) setImagesLoaded(true);
      };
    });
  }, []);

  // Initialize World
  useEffect(() => {
    const { map, spawnX, spawnY } = generateWorld(seed);
    worldRef.current = map;
    playerRef.current.x = spawnX;
    playerRef.current.y = spawnY;
    playerRef.current.vx = 0;
    playerRef.current.vy = 0;
    
    // Auto-focus canvas so keys work immediately
    canvasRef.current?.focus();
  }, [seed]);

  // Input Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keysRef.current.add(e.code);
    const handleKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (rect.height - (e.clientY - rect.top)) * scaleY; 
    
    const cam = cameraRef.current;
    
    // Canvas Click (Screen Space) -> World Space
    const cw = canvasRef.current.width;
    const ch = canvasRef.current.height;
    
    // Click Screen X, Y (Top-Left is 0,0)
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    // Convert to World
    const worldX = (clickX - cw/2) / TILE_SIZE + cam.x;
    
    // Invert Y: ScreenY grows down, WorldY grows up
    // screenY = ch/2 - (objY - cam.y) * TILE_SIZE
    const worldY = (ch/2 - clickY) / TILE_SIZE + cam.y;

    const blockX = Math.floor(worldX);
    const blockY = Math.floor(worldY);

    // Range Check (e.g., 6 blocks)
    const dist = Math.sqrt((blockX - playerRef.current.x)**2 + (blockY - playerRef.current.y)**2);
    if (dist > 6) return;

    // Bounds Check
    if (blockY < 0 || blockY >= WORLD_HEIGHT || blockX < 0 || blockX >= worldRef.current[0].length) return;

    if (e.button === 0) { // Left Click: Break
      worldRef.current[blockY][blockX] = BlockType.AIR;
    } else if (e.button === 2) { // Right Click: Place
      // Prevent placing inside player
      const p = playerRef.current;
      if (
        blockX >= Math.floor(p.x) && blockX <= Math.floor(p.x + p.width) &&
        blockY >= Math.floor(p.y) && blockY <= Math.floor(p.y + p.height)
      ) {
        return; // Don't suffocate yourself
      }
      if (worldRef.current[blockY][blockX] === BlockType.AIR) {
        worldRef.current[blockY][blockX] = selectedBlock;
      }
    }

  }, [selectedBlock]);

  // Main Game Loop
  useEffect(() => {
    if (!imagesLoaded) return;
    
    let animationFrameId: number;
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime), 50); // Cap dt to prevent physics explosion on lag
      lastTime = time;

      // Normalize physics speed to 60 FPS (approx 16.67ms)
      const timeScale = dt / 16.67;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      const p = playerRef.current;
      const world = worldRef.current;
      const keys = keysRef.current;

      // --- PHYSICS UPDATE ---
      
      // Horizontal Movement
      p.vx = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) {
        p.vx = -MOVE_SPEED;
        p.facingRight = false;
      }
      if (keys.has('KeyD') || keys.has('ArrowRight')) {
        p.vx = MOVE_SPEED;
        p.facingRight = true;
      }

      // Apply Gravity
      p.vy -= GRAVITY * timeScale;
      // Cap Terminal Velocity
      if (p.vy < -MAX_FALL_SPEED) p.vy = -MAX_FALL_SPEED;

      // Jumping
      if ((keys.has('Space') || keys.has('ArrowUp')) && p.isGrounded) {
        p.vy = JUMP_FORCE; // Instant upward velocity
        p.isGrounded = false;
      }
      
      // Apply X (Scaled by time)
      let nextX = p.x + p.vx * timeScale;
      if (checkCollision(nextX, p.y, world)) {
        p.vx = 0;
      } else {
        p.x = nextX;
      }

      // Apply Y (Scaled by time)
      let nextY = p.y + p.vy * timeScale;
      
      // Collision Y
      if (checkCollision(p.x, nextY, world)) {
        if (p.vy < 0) {
           // Hitting ground
           p.isGrounded = true;
           p.y = Math.ceil(nextY); // Snap to top of block
        } else {
           // Hitting ceiling
           p.y = Math.floor(nextY);
           p.vy = 0;
        }
        p.vy = 0;
      } else {
        p.isGrounded = false;
        p.y = nextY;
      }
      
      // --- RENDER ---
      
      // Update Camera (Smooth follow)
      // Target: Player center
      const targetCamX = p.x + p.width / 2;
      const targetCamY = p.y + p.height / 2;
      
      cameraRef.current.x += (targetCamX - cameraRef.current.x) * 0.1 * timeScale;
      cameraRef.current.y += (targetCamY - cameraRef.current.y) * 0.1 * timeScale;

      const cam = cameraRef.current;
      const cw = canvas.width;
      const ch = canvas.height;

      // Clear
      // Sky Color
      ctx.fillStyle = '#87CEEB';
      ctx.fillRect(0, 0, cw, ch);

      // Determine visible range
      const visibleWidth = Math.ceil(cw / TILE_SIZE);
      const visibleHeight = Math.ceil(ch / TILE_SIZE);
      
      const startX = Math.floor(cam.x - visibleWidth / 2) - 1;
      const endX = Math.floor(cam.x + visibleWidth / 2) + 1;
      const startY = Math.floor(cam.y - visibleHeight / 2) - 1;
      const endY = Math.floor(cam.y + visibleHeight / 2) + 1;

      // Draw Blocks
      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          if (y < 0 || y >= world.length || x < 0 || x >= world[0].length) continue;
          
          const blockId = world[y][x];
          if (blockId !== BlockType.AIR) {
            // Coordinate transformation:
            // World (x,y) -> Screen (sx, sy)
            // Center of screen is cam.x, cam.y
            
            const screenX = Math.floor((x - cam.x) * TILE_SIZE + cw / 2);
            // Invert Y for rendering: +Y is UP in world, but DOWN in canvas
            const screenY = Math.floor(ch / 2 - (y - cam.y) * TILE_SIZE) - TILE_SIZE; 
            
            const img = texturesRef.current[blockId];
            if (img) {
              ctx.drawImage(img, screenX, screenY, TILE_SIZE, TILE_SIZE);
            } else {
              ctx.fillStyle = '#f0f';
              ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            }
          }
        }
      }

      // Draw Player
      const pScreenX = (p.x - cam.x) * TILE_SIZE + cw / 2;
      const pScreenY = ch / 2 - (p.y - cam.y) * TILE_SIZE - p.height * TILE_SIZE; 
      
      const steve = texturesRef.current['STEVE'];
      if (steve) {
        ctx.save();
        if (!p.facingRight) {
          ctx.translate(pScreenX + p.width * TILE_SIZE, pScreenY);
          ctx.scale(-1, 1);
          ctx.drawImage(steve, 0, 0, p.width * TILE_SIZE, p.height * TILE_SIZE);
        } else {
          ctx.drawImage(steve, pScreenX, pScreenY, p.width * TILE_SIZE, p.height * TILE_SIZE);
        }
        ctx.restore();
      } else {
        ctx.fillStyle = 'red';
        ctx.fillRect(pScreenX, pScreenY, p.width * TILE_SIZE, p.height * TILE_SIZE);
      }

      // Draw Selection Highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cw/2 - 10, ch/2);
      ctx.lineTo(cw/2 + 10, ch/2);
      ctx.moveTo(cw/2, ch/2 - 10);
      ctx.lineTo(cw/2, ch/2 + 10);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [imagesLoaded, seed]);

  return (
    <canvas
      ref={canvasRef}
      tabIndex={0}
      width={window.innerWidth}
      height={window.innerHeight}
      onMouseDown={handleMouseDown}
      onContextMenu={(e) => e.preventDefault()}
      className="block cursor-crosshair bg-sky-300 outline-none"
    />
  );
};

export default GameCanvas;