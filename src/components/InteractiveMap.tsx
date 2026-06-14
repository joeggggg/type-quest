import React, { useRef, useEffect, useState } from 'react';
import type { Level, UserProfile, Avatar } from '../types';
import { WORLDS } from '../content/worlds';
import { isLevelUnlocked, isWorldUnlocked } from '../engine/progression';

interface InteractiveMapProps {
  activeProfile: UserProfile;
  activeAvatar: Avatar;
  onFocusLevel: (level: Level | null) => void;
  onSelectLevel: (level: Level) => void;
}

// Particle class for car trails
interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  activeProfile,
  activeAvatar,
  onFocusLevel,
  onSelectLevel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Car state: grid coordinates (0 to 32)
  const [carState, setCarState] = useState({ x: 4, y: 4, angle: 0 });
  const carRef = useRef({ x: 4, y: 4, vx: 0, vy: 0, angle: 0, targetAngle: 0 });
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const particlesRef = useRef<TrailParticle[]>([]);

  // Collect all levels from worlds
  const allLevels = WORLDS.flatMap((w) => w.levels);

  // Initialize car position to the latest unlocked level checkpoint
  useEffect(() => {
    let bestLevel: Level | null = null;
    for (const world of WORLDS) {
      if (!isWorldUnlocked(activeProfile, world)) continue;
      for (const lvl of world.levels) {
        if (isLevelUnlocked(activeProfile, lvl, world)) {
          if (!bestLevel || (world.unlockAtLevel >= WORLDS.find(w => w.id === bestLevel!.worldId)!.unlockAtLevel && lvl.index > bestLevel!.index)) {
            bestLevel = lvl;
          }
        }
      }
    }
    if (bestLevel && bestLevel.position) {
      carRef.current.x = bestLevel.position.x;
      carRef.current.y = bestLevel.position.y;
      carRef.current.vx = 0;
      carRef.current.vy = 0;
      carRef.current.angle = 0;
      carRef.current.targetAngle = 0;
    }
  }, [activeProfile]);

  // Handle keys for driving
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD', 'w', 's', 'a', 'd', 'W', 'S', 'A', 'D', 'Space', ' ', 'Tab'];
      if (activeKeys.includes(e.code) || activeKeys.includes(e.key)) {
        e.preventDefault(); // Stop scrolling & default tab navigation
      }
      keysPressed.current[e.code] = true;
      keysPressed.current[e.key.toLowerCase()] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
      keysPressed.current[e.key.toLowerCase()] = false;
      keysPressed.current[e.key.toUpperCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    // Autofocus canvas
    canvasRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Setup game loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    // Map boundary definitions (32x32 tiles)
    const GRID_SIZE = 32;

    // Define road paths to test connectivity
    // If tiles are roads/bridges or grass, they have different walkable rules
    // To make it fun, the car is allowed to drive on roads, sand, cobblestones, and cyber zones
    // but blocked by deep water (ocean), space-viod (space), lava lava, and castle outer boundary walls.
    const getTileType = (tx: number, ty: number): string => {
      // Map border walls (mountains)
      if (tx === 0 || tx === GRID_SIZE - 1 || ty === 0 || ty === GRID_SIZE - 1) {
        return 'obstacle';
      }

      // 1. Space Biome Sector (Northwest)
      if (tx < 12 && ty < 12) {
        const isRoad = (tx === 4 && ty >= 2 && ty <= 10) || (ty === 7 && tx >= 2 && tx <= 9) || (tx === 8 && ty >= 3 && ty <= 8);
        if (isRoad) return 'road_space';
        const isCrater = (tx === 2 && ty === 2) || (tx === 9 && ty === 9) || (tx === 2 && ty === 9) || (tx === 9 && ty === 2);
        if (isCrater) return 'space';
        const isNearBase = (tx >= 3 && tx <= 9 && ty >= 3 && ty <= 9);
        return isNearBase ? 'space_ground' : 'grass';
      }

      // 2. Cyber Biome Sector (North Center)
      if (tx >= 12 && tx <= 20 && ty < 8) {
        const isRoad = tx === 16 || (ty === 5 && tx >= 13 && tx <= 19) || (ty === 3 && (tx === 13 || tx === 19));
        if (isRoad) return 'road_cyber';
        const isSkyscraper = (tx === 14 && ty === 2) || (tx === 18 && ty === 2) || (tx === 14 && ty === 6) || (tx === 18 && ty === 6);
        if (isSkyscraper) return 'obstacle';
        const isNearCity = (tx >= 13 && tx <= 19 && ty >= 2 && ty <= 6);
        return isNearCity ? 'cyber' : 'grass';
      }

      // 3. Jungle Biome Sector (North East)
      if (tx > 20 && ty < 12) {
        const isRoad = (tx === 24 && ty >= 3 && ty <= 10) || (ty === 5 && tx >= 22 && tx <= 28) || (ty === 8 && tx >= 22 && tx <= 28);
        if (isRoad) return 'road_dirt';
        const isForestTree = (tx === 29 && ty === 2) || (tx === 21 && ty === 10) || (tx === 30 && ty === 9) || (tx === 22 && ty === 2) || (tx === 28 && ty === 6);
        return isForestTree ? 'obstacle' : 'grass';
      }

      // 4. Ocean Biome Sector (South West)
      if (tx < 12 && ty >= 20) {
        const isRoad = (tx === 4 && ty >= 21 && ty <= 28) || (ty === 24 && tx >= 2 && tx <= 9) || (ty === 27 && tx >= 3 && tx <= 9);
        if (isRoad) return 'road_stone';
        const isDeepWater = (tx < 3 && ty > 28) || (tx < 2 && ty > 26);
        if (isDeepWater) return 'water';
        const isNearCoast = (tx < 7 && ty >= 21);
        const isIsland = tx >= 7 && tx <= 9 && ty >= 21 && ty <= 23;
        if (isIsland) return 'grass_island';
        return isNearCoast ? 'sand' : 'grass';
      }

      // 5. Dino Biome Sector (South East)
      if (tx > 20 && ty >= 20) {
        const isRoad = (tx === 24 && ty >= 21 && ty <= 28) || (ty === 26 && tx >= 21 && tx <= 28) || (ty === 23 && tx >= 22 && tx <= 27);
        if (isRoad) return 'road_lava';
        const isLavaRiver = (tx === 29 && ty === 29) || (tx === 21 && ty === 21) || (ty === 25 && tx > 23 && tx < 28) || (tx === 28 && ty === 24);
        if (isLavaRiver) return 'lava';
        const isNearVolcano = (tx >= 22 && ty >= 21);
        return isNearVolcano ? 'volcanic_soil' : 'grass';
      }

      // 6. Castle Biome Sector (Center)
      const isRoad = (tx >= 12 && tx <= 20 && ty >= 12 && ty <= 20);
      if (isRoad) return 'road_cobble';
      const isTower = (tx === 14 && ty === 18) || (tx === 18 && ty === 14);
      if (isTower) return 'obstacle';
      const isNearPlaza = (tx >= 14 && tx <= 18 && ty >= 14 && ty <= 18);
      return isNearPlaza ? 'stone' : 'grass';
    };

    const isWalkable = (tx: number, ty: number): boolean => {
      const type = getTileType(tx, ty);
      // Barriers / locked gates block cells as well!
      // Check if there is a level gate on this tile
      const gate = allLevels.find(
        (lvl) => lvl.position && Math.floor(lvl.position.x) === tx && Math.floor(lvl.position.y) === ty
      );
      if (gate) {
        const world = WORLDS.find((w) => w.id === gate.worldId)!;
        const unlocked = isLevelUnlocked(activeProfile, gate, world);
        if (!unlocked) return false; // Locked level gate blocks the car!
      }

      // Check if world boundary road is locked
      if (tx === 12 && ty === 12 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'space')!)) return false;
      if (tx === 20 && ty === 12 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'jungle')!)) return false;
      if (tx === 12 && ty === 20 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'ocean')!)) return false;
      if (tx === 20 && ty === 20 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'dino')!)) return false;
      if (tx === 16 && ty === 8 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'cyber')!)) return false;

      return type !== 'obstacle' && type !== 'water' && type !== 'space' && type !== 'lava';
    };

    const updatePhysics = (dt: number) => {
      const car = carRef.current;
      let dx = 0;
      let dy = 0;

      // Handle WASD & Arrow Key inputs
      const goUp = keysPressed.current['ArrowUp'] || keysPressed.current['KeyW'] || keysPressed.current['w'] || keysPressed.current['W'];
      const goDown = keysPressed.current['ArrowDown'] || keysPressed.current['KeyS'] || keysPressed.current['s'] || keysPressed.current['S'];
      const goLeft = keysPressed.current['ArrowLeft'] || keysPressed.current['KeyA'] || keysPressed.current['a'] || keysPressed.current['A'];
      const goRight = keysPressed.current['ArrowRight'] || keysPressed.current['KeyD'] || keysPressed.current['d'] || keysPressed.current['D'];

      if (goUp) dy -= 1;
      if (goDown) dy += 1;
      if (goLeft) dx -= 1;
      if (goRight) dx += 1;

      const hasInput = dx !== 0 || dy !== 0;

      if (hasInput) {
        // Standard directional steering angle
        car.targetAngle = Math.atan2(dy, dx);

        // Smooth steering interpolation
        let angleDiff = car.targetAngle - car.angle;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        car.angle += angleDiff * 0.15;

         // Accelerate car in facing direction (increased speed refinement)
        const acceleration = 15.0; // grid cells per second^2
        car.vx += Math.cos(car.angle) * acceleration * dt;
        car.vy += Math.sin(car.angle) * acceleration * dt;

        // Spark / smoke trail particles
        if (Math.random() < 0.35) {
          particlesRef.current.push({
            x: car.x - Math.cos(car.angle) * 0.3,
            y: car.y - Math.sin(car.angle) * 0.3,
            vx: -Math.cos(car.angle) * 0.5 + (Math.random() - 0.5) * 0.3,
            vy: -Math.sin(car.angle) * 0.5 + (Math.random() - 0.5) * 0.3,
            color: activeAvatar.color || '#ff6b4a',
            size: Math.random() * 4 + 3,
            alpha: 0.8,
            life: 0,
            maxLife: 30,
          });
        }
      }

      // Apply drag and friction
      const friction = 5.0;
      car.vx -= car.vx * friction * dt;
      car.vy -= car.vy * friction * dt;

      // Max velocity check (increased speed refinement)
      const maxSpeed = 9.0; // grid cells per second
      const currentSpeed = Math.sqrt(car.vx * car.vx + car.vy * car.vy);
      if (currentSpeed > maxSpeed) {
        car.vx = (car.vx / currentSpeed) * maxSpeed;
        car.vy = (car.vy / currentSpeed) * maxSpeed;
      }

      // Propose next positions
      let nextX = car.x + car.vx * dt;
      let nextY = car.y + car.vy * dt;

      // Simple bounding box slide collision resolution
      const radius = 0.25;
      let finalX = car.x;
      let finalY = car.y;

      // Test X movement
      if (isWalkable(Math.floor(nextX + (car.vx > 0 ? radius : -radius)), Math.floor(car.y))) {
        finalX = nextX;
      } else {
        car.vx = 0;
      }

      // Test Y movement
      if (isWalkable(Math.floor(car.x), Math.floor(nextY + (car.vy > 0 ? radius : -radius)))) {
        finalY = nextY;
      } else {
        car.vy = 0;
      }

      car.x = Math.max(0.5, Math.min(GRID_SIZE - 0.5, finalX));
      car.y = Math.max(0.5, Math.min(GRID_SIZE - 0.5, finalY));

      // Trigger state update for component listeners
      setCarState({ x: car.x, y: car.y, angle: car.angle });
    };

    const updateParticles = (dt: number) => {
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life++;
        p.alpha = 1 - p.life / p.maxLife;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
        }
      }
    };

    // Main frame tick
    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1); // cap dt at 100ms
      lastTime = now;

      updatePhysics(dt);
      updateParticles(dt);

      drawCanvas();

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
  }, [activeProfile, activeAvatar]);

  // Manage keyboard inputs for Enter / Space / Tab triggers on parked checkpoint
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Tab') {
        // Check if car is parked near an unlocked level checkpoint
        const car = carRef.current;
        let closestLevel: Level | null = null;
        let minDist = 1.5; // Increased parking tolerance

        for (const level of allLevels) {
          if (!level.position) continue;
          const dx = car.x - level.position.x;
          const dy = car.y - level.position.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < minDist) {
            const world = WORLDS.find((w) => w.id === level.worldId)!;
            if (isLevelUnlocked(activeProfile, level, world)) {
              closestLevel = level;
              minDist = dist;
            }
          }
        }

        if (closestLevel) {
          e.preventDefault();
          onSelectLevel(closestLevel);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [allLevels, activeProfile]);

  // Update level focus state when car coordinates change
  const lastFocusedId = useRef<string | null>(null);
  useEffect(() => {
    let closestLevel: Level | null = null;
    let minDist = 1.5; // Increased parking tolerance

    for (const level of allLevels) {
      if (!level.position) continue;
      const dx = carState.x - level.position.x;
      const dy = carState.y - level.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < minDist) {
        const world = WORLDS.find((w) => w.id === level.worldId)!;
        if (isLevelUnlocked(activeProfile, level, world)) {
          closestLevel = level;
          minDist = dist;
        }
      }
    }

    if (closestLevel?.id !== lastFocusedId.current) {
      lastFocusedId.current = closestLevel?.id || null;
      onFocusLevel(closestLevel);
    }
  }, [carState.x, carState.y, allLevels, activeProfile]);

  // Canvas isometric renderer
  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Reset transform
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Grid details
    const GRID_SIZE = 32;
    const tileWidth = 96;
    const tileHeight = 48;

    // Project grid coordinates to isometric coordinates
    const project = (gx: number, gy: number) => {
      const rx = (gx - gy) * (tileWidth / 2);
      const ry = (gx + gy) * (tileHeight / 2);
      return { x: rx, y: ry };
    };

    // Camera track
    const car = carRef.current;
    const carIso = project(car.x, car.y);

    // Center camera on car coordinates
    const camX = carIso.x;
    const camY = carIso.y;

    // Translate coordinates so camera centers on car
    ctx.translate(width / 2 - camX, height / 2 - camY);

    // 1. Draw isometric ground tiles
    // Iterate grid coordinates in order of depth (x + y)
    for (let depth = 0; depth < GRID_SIZE * 2; depth++) {
      for (let tx = 0; tx <= depth; tx++) {
        const ty = depth - tx;
        if (tx >= GRID_SIZE || ty >= GRID_SIZE) continue;

        const iso = project(tx, ty);

        // Render Biome specific grass / tiles
        let fillColor = '#3d9c5b'; // grass default
        let borderPattern = false;
        let starDot = false;
        let veinDot = false;

        // Detect sector biomes and tile types for 2D visual mapping
        if (tx === 0 || tx === GRID_SIZE - 1 || ty === 0 || ty === GRID_SIZE - 1) {
          fillColor = '#2a2221';
        } else if (tx < 12 && ty < 12) {
          // Space
          const isRoad = (tx === 4 && ty >= 2 && ty <= 10) || (ty === 7 && tx >= 2 && tx <= 9) || (tx === 8 && ty >= 3 && ty <= 8);
          const isCrater = (tx === 2 && ty === 2) || (tx === 9 && ty === 9) || (tx === 2 && ty === 9) || (tx === 9 && ty === 2);
          fillColor = isCrater ? '#030107' : isRoad ? '#4d3bb3' : '#201640';
          starDot = true;
        } else if (tx >= 12 && tx <= 20 && ty < 8) {
          // Cyber
          const isRoad = tx === 16 || (ty === 5 && tx >= 13 && tx <= 19) || (ty === 3 && (tx === 13 || tx === 19));
          const isSkyscraper = (tx === 14 && ty === 2) || (tx === 18 && ty === 2) || (tx === 14 && ty === 6) || (tx === 18 && ty === 6);
          fillColor = isSkyscraper ? '#120a2a' : isRoad ? '#d946ef' : '#0b0314';
          borderPattern = true;
        } else if (tx > 20 && ty < 12) {
          // Jungle
          const isRoad = (tx === 24 && ty >= 3 && ty <= 10) || (ty === 5 && tx >= 22 && tx <= 28) || (ty === 8 && tx >= 22 && tx <= 28);
          const isForestTree = (tx === 29 && ty === 2) || (tx === 21 && ty === 10) || (tx === 30 && ty === 9) || (tx === 22 && ty === 2) || (tx === 28 && ty === 6);
          fillColor = isForestTree ? '#4b5563' : isRoad ? '#8b6348' : '#134726';
        } else if (tx < 12 && ty >= 20) {
          // Ocean
          const isRoad = (tx === 4 && ty >= 21 && ty <= 28) || (ty === 24 && tx >= 2 && tx <= 9) || (ty === 27 && tx >= 3 && tx <= 9);
          const isDeepWater = (tx < 3 && ty > 28) || (tx < 2 && ty > 26);
          const isIsland = tx >= 7 && tx <= 9 && ty >= 21 && ty <= 23;
          fillColor = isDeepWater ? '#0c3a54' : isRoad ? '#45738c' : isIsland ? '#14532d' : '#dfc285';
        } else if (tx > 20 && ty >= 20) {
          // Dino
          const isRoad = (tx === 24 && ty >= 21 && ty <= 28) || (ty === 26 && tx >= 21 && tx <= 28) || (ty === 23 && tx >= 22 && tx <= 27);
          const isLavaRiver = (tx === 29 && ty === 29) || (tx === 21 && ty === 21) || (ty === 25 && tx > 23 && tx < 28) || (tx === 28 && ty === 24);
          fillColor = isLavaRiver ? '#ff4500' : isRoad ? '#e25822' : '#2a2221';
          veinDot = isLavaRiver;
        } else {
          // Castle
          const isRoad = (tx >= 12 && tx <= 20 && ty >= 12 && ty <= 20);
          const isTower = (tx === 14 && ty === 18) || (tx === 18 && ty === 14);
          fillColor = isTower ? '#4b5563' : isRoad ? '#52466e' : '#302642';
        }

        // Draw isometric tile polygon
        ctx.beginPath();
        ctx.moveTo(iso.x, iso.y - tileHeight / 2);
        ctx.lineTo(iso.x + tileWidth / 2, iso.y);
        ctx.lineTo(iso.x, iso.y + tileHeight / 2);
        ctx.lineTo(iso.x - tileWidth / 2, iso.y);
        ctx.closePath();

        ctx.fillStyle = fillColor;
        ctx.fill();

        // Subtle borders / mesh grids
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Draw micro-aesthetic details on ground
        if (starDot && Math.sin(tx * 3.5 + ty * 7.1) > 0.6) {
          ctx.beginPath();
          ctx.arc(iso.x + Math.cos(tx) * 10, iso.y + Math.sin(ty) * 5, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
          ctx.fill();
        }

        if (veinDot && Math.cos(tx * 4.2 + ty * 6.8) > 0.7) {
          ctx.beginPath();
          ctx.arc(iso.x + Math.sin(ty) * 8, iso.y + Math.cos(tx) * 4, 2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(249, 115, 22, 0.4)'; // glowing lava orange spot
          ctx.fill();
        }

        if (borderPattern) {
          ctx.strokeStyle = 'rgba(168, 85, 247, 0.2)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    // 2. Draw road overlay networks (connecting biomes)
    const drawRoadSeg = (fx: number, fy: number, tx: number, ty: number, color: string) => {
      const from = project(fx, fy);
      const to = project(tx, ty);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.stroke();
    };

    // Drawing roads
    // Center pathways
    drawRoadSeg(16, 12, 16, 20, '#52466e');
    drawRoadSeg(12, 16, 20, 16, '#52466e');
    drawRoadSeg(12, 12, 20, 20, '#52466e');

    // Space Roads
    drawRoadSeg(12, 12, 8, 8, 'rgba(108, 92, 231, 0.8)'); // bridge
    drawRoadSeg(4, 2, 4, 10, '#2e265c');
    drawRoadSeg(2, 7, 9, 7, '#2e265c');
    drawRoadSeg(8, 3, 8, 8, '#2e265c');

    // Jungle Roads
    drawRoadSeg(20, 12, 22, 10, 'rgba(46, 204, 113, 0.8)'); // bridge
    drawRoadSeg(24, 3, 24, 10, '#664d3c');
    drawRoadSeg(22, 5, 28, 5, '#664d3c');
    drawRoadSeg(22, 8, 28, 8, '#664d3c');

    // Ocean Roads
    drawRoadSeg(12, 20, 10, 22, 'rgba(14, 165, 233, 0.8)'); // bridge
    drawRoadSeg(4, 21, 4, 28, '#7e9aa8');
    drawRoadSeg(2, 24, 9, 24, '#7e9aa8');
    drawRoadSeg(3, 27, 9, 27, '#7e9aa8');

    // Dino Roads
    drawRoadSeg(20, 20, 22, 22, 'rgba(249, 115, 22, 0.8)'); // bridge
    drawRoadSeg(24, 21, 24, 28, '#3d1c0b');
    drawRoadSeg(21, 26, 28, 26, '#3d1c0b');
    drawRoadSeg(22, 23, 27, 23, '#3d1c0b');

    // Cyber Roads
    drawRoadSeg(16, 12, 16, 8, 'rgba(217, 70, 239, 0.8)'); // bridge
    drawRoadSeg(16, 3, 16, 7, '#220838');
    drawRoadSeg(13, 5, 19, 5, '#220838');
    drawRoadSeg(13, 3, 19, 3, '#220838');

    // 3. Draw particles (exhaust, smoke trails)
    particlesRef.current.forEach((p) => {
      const pIso = project(p.x, p.y);
      ctx.beginPath();
      ctx.arc(pIso.x, pIso.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
    });
    ctx.globalAlpha = 1.0; // Reset alpha

    // 4. Collect other elevatable entities to draw (gates, flags, the car)
    // Depth sort by grid coordinates x + y so items stack properly
    interface DrawEntity {
      depth: number;
      draw: () => void;
    }

    const drawList: DrawEntity[] = [];

    // Add level checkpoints
    allLevels.forEach((level) => {
      if (!level.position) return;
      const world = WORLDS.find((w) => w.id === level.worldId)!;
      const unlocked = isLevelUnlocked(activeProfile, level, world);
      const stars = activeProfile.starsByLevel[level.id] || 0;
      const isFocused =
        Math.abs(car.x - level.position.x) < 0.7 && Math.abs(car.y - level.position.y) < 0.7;

      drawList.push({
        depth: level.position.x + level.position.y,
        draw: () => {
          const pos = project(level.position!.x, level.position!.y);

          // Draw Checkpoint platform pad
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y, 22, 11, 0, 0, Math.PI * 2);
          ctx.fillStyle = isFocused ? 'rgba(255, 210, 63, 0.6)' : unlocked ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
          ctx.fill();
          ctx.strokeStyle = isFocused ? '#ffd23f' : unlocked ? world.theme.primary : '#94a3b8';
          ctx.lineWidth = 3;
          ctx.stroke();

          // Level checkpoint post / flag
          const flagY = pos.y - 12 - (isFocused ? 4 : 0); // bobbing offset when parked
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y);
          ctx.lineTo(pos.x, flagY - 24);
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 3;
          ctx.stroke();

          // Flag banner
          ctx.beginPath();
          ctx.moveTo(pos.x, flagY - 24);
          ctx.lineTo(pos.x + 16, flagY - 18);
          ctx.lineTo(pos.x, flagY - 12);
          ctx.closePath();
          ctx.fillStyle = unlocked ? world.theme.primary : '#64748b';
          ctx.fill();

          // Level numbering text inside a bubble above
          ctx.beginPath();
          ctx.arc(pos.x, flagY - 32, 10, 0, Math.PI * 2);
          ctx.fillStyle = isFocused ? '#ffd23f' : unlocked ? '#ffffff' : '#e2e8f0';
          ctx.fill();
          ctx.strokeStyle = unlocked ? world.theme.primary : '#94a3b8';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.font = 'bold 10px Baloo 2';
          ctx.fillStyle = unlocked ? '#1e293b' : '#94a3b8';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${level.index}`, pos.x, flagY - 32);

          // Draw stars below the bubble
          if (unlocked && stars > 0) {
            ctx.fillStyle = '#ffd23f';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            const starStr = '⭐'.repeat(stars);
            ctx.fillText(starStr, pos.x, flagY - 48);
          }
        },
      });

      // If level is locked, draw a red barrier/gate on the road segment
      // (usually placed just slightly offset from the actual level)
      if (!unlocked) {
        drawList.push({
          depth: level.position.x + level.position.y - 0.2, // draw just before flag
          draw: () => {
            const pos = project(level.position!.x - 0.4, level.position!.y - 0.4);

            // Barrier post
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(pos.x - 8, pos.y - 15, 16, 4);

            ctx.beginPath();
            ctx.moveTo(pos.x - 12, pos.y);
            ctx.lineTo(pos.x - 8, pos.y - 15);
            ctx.lineTo(pos.x + 8, pos.y - 15);
            ctx.lineTo(pos.x + 12, pos.y);
            ctx.closePath();
            ctx.fillStyle = '#374151';
            ctx.fill();

            // Lock indicator icon
            ctx.beginPath();
            ctx.arc(pos.x, pos.y - 19, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🔒', pos.x, pos.y - 19);
          },
        });
      }
    });

    // Add cross-world locked gates (if world level required not met)
    const worldsInfo = [
      { id: 'space', x: 12, y: 12 },
      { id: 'jungle', x: 20, y: 12 },
      { id: 'ocean', x: 12, y: 20 },
      { id: 'dino', x: 20, y: 20 },
      { id: 'cyber', x: 16, y: 8 },
    ];

    worldsInfo.forEach((wInfo) => {
      const world = WORLDS.find((w) => w.id === wInfo.id)!;
      const unlocked = isWorldUnlocked(activeProfile, world);
      if (!unlocked) {
        drawList.push({
          depth: wInfo.x + wInfo.y,
          draw: () => {
            const pos = project(wInfo.x, wInfo.y);

            // Big barrier gate
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y, 25, 12, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(pos.x - 15, pos.y);
            ctx.lineTo(pos.x - 10, pos.y - 30);
            ctx.lineTo(pos.x + 10, pos.y - 30);
            ctx.lineTo(pos.x + 15, pos.y);
            ctx.closePath();
            ctx.fillStyle = '#1e293b';
            ctx.fill();
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🚧', pos.x, pos.y - 12);
          },
        });
      }
    });

    // Add Player's 3D Car
    drawList.push({
      depth: car.x + car.y,
      draw: () => {
        const carIsoPos = project(car.x, car.y);

        ctx.save();
        ctx.translate(carIsoPos.x, carIsoPos.y - 5);

        // Draw car shadow
        ctx.beginPath();
        ctx.ellipse(0, 5, 20, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.fill();

        // Rotate draw space slightly matching car's direction
        ctx.rotate(car.angle);

        // Render Chassis (isometric block)
        ctx.fillStyle = activeAvatar.color || '#ff6b4a';
        ctx.fillRect(-14, -6, 28, 12);

        // Wheels
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-10, -8, 6, 2);
        ctx.fillRect(4, -8, 6, 2);
        ctx.fillRect(-10, 6, 6, 2);
        ctx.fillRect(4, 6, 6, 2);

        // Cabin
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-5, -4, 12, 8);

        // Windshield glass
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(3, -3, 4, 6);

        // Glowing headlights facing forward
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(12, -4, 3, 2);
        ctx.fillRect(12, 2, 3, 2);

        ctx.restore();
      },
    });

    // Sort entities list and render!
    drawList.sort((a, b) => a.depth - b.depth);
    drawList.forEach((e) => e.draw());
  };

  // Resize canvas handler
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || 800;
      canvas.height = rect?.height || 500;
      drawCanvas();
    };

    window.addEventListener('resize', handleResize);
    // Initial call
    setTimeout(handleResize, 100);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden">
      {/* 3D Canvas element */}
      <canvas
        ref={canvasRef}
        tabIndex={0}
        onClick={() => canvasRef.current?.focus()}
        className="block w-full h-full outline-none"
      />

      {/* Mini Controls overlay indicator */}
      <div className="absolute bottom-4 left-4 right-4 bg-slate-950/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-slate-800 text-center pointer-events-none select-none z-10 flex flex-col md:flex-row items-center justify-between gap-2">
        <p className="text-xs font-bold text-slate-400">
          🎮 <strong className="text-white">Controls:</strong> Use Arrow Keys / WASD to drive your car.
        </p>
        <p className="text-xs font-black text-slate-300">
          🚀 <strong className="text-[var(--color-brand)]">Select level:</strong> Park on a checkpoint & press <span className="bg-slate-800 text-white px-2 py-0.5 rounded font-black">Space</span> or <span className="bg-slate-800 text-white px-2 py-0.5 rounded font-black">Tab</span>!
        </p>
      </div>

      {/* Grid Border aesthetics */}
      <div className="absolute inset-0 border border-white/5 rounded-[28px] pointer-events-none" />
    </div>
  );
};

export default InteractiveMap;
