import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import type { Level, UserProfile, Avatar } from '../types';
import { WORLDS } from '../content/worlds';
import { isLevelUnlocked, isWorldUnlocked } from '../engine/progression';

interface ThreeWorldMapProps {
  activeProfile: UserProfile;
  activeAvatar: Avatar;
  onFocusLevel: (level: Level | null) => void;
  onSelectLevel: (level: Level) => void;
}

interface TrailParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export const ThreeWorldMap: React.FC<ThreeWorldMapProps> = ({
  activeProfile,
  activeAvatar,
  onFocusLevel,
  onSelectLevel,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Developer Debug mode states
  const [devMode, setDevMode] = useState(false);
  const [telemetry, setTelemetry] = useState({ x: 4, z: 4, vx: 0, vz: 0, speed: 0 });
  const [focusedLvlState, setFocusedLvlState] = useState<Level | null>(null);

  // Weather and Time States for HUD display
  const [weatherState, setWeatherState] = useState<'sunny' | 'rainy' | 'snowy' | 'windy'>('sunny');
  const [timeState, setTimeState] = useState<'day' | 'sunrise' | 'sunset' | 'night'>('day');

  const weatherRef = useRef<'sunny' | 'rainy' | 'snowy' | 'windy'>('sunny');
  const timeRef = useRef<'day' | 'sunrise' | 'sunset' | 'night'>('day');

  // Driving keys tracking
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  // Physics engine reference
  const physicsRef = useRef({
    x: 4,
    z: 4,
    vx: 0,
    vz: 0,
    angle: 0,
    targetAngle: 0,
  });

  const allLevels = WORLDS.flatMap((w) => w.levels);

  // Initialize car position to the latest unlocked checkpoint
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
      physicsRef.current.x = bestLevel.position.x;
      physicsRef.current.z = bestLevel.position.y;
      physicsRef.current.vx = 0;
      physicsRef.current.vz = 0;
      physicsRef.current.angle = 0;
      physicsRef.current.targetAngle = 0;
    }
  }, [activeProfile]);

  // Handle keys for driving and toggle dev mode ('P')
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD', 'w', 's', 'a', 'd', 'W', 'S', 'A', 'D', 'Space', ' ', 'Tab'];
      if (activeKeys.includes(e.code) || activeKeys.includes(e.key)) {
        e.preventDefault();
      }
      keysPressed.current[e.code] = true;
      keysPressed.current[e.key.toLowerCase()] = true;

      // Teleport or open briefing triggers on SPACE / TAB (increased tolerance check)
      if (e.code === 'Space' || e.code === 'Tab') {
        const car = physicsRef.current;
        let closestLevel: Level | null = null;
        let minDist = 1.5; // Increased parking tolerance

        for (const level of allLevels) {
          if (!level.position) continue;
          const dx = car.x - level.position.x;
          const dz = car.z - level.position.y;
          const dist = Math.sqrt(dx * dx + dz * dz);
          if (dist < minDist) {
            const world = WORLDS.find((w) => w.id === level.worldId)!;
            if (isLevelUnlocked(activeProfile, level, world)) {
              closestLevel = level;
              minDist = dist;
            }
          }
        }

        if (closestLevel) {
          onSelectLevel(closestLevel);
        }
      }

      // Dev Mode toggle key: 'P'
      if (e.code === 'KeyP' || e.key === 'p' || e.key === 'P') {
        setDevMode((prev) => !prev);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
      keysPressed.current[e.key.toLowerCase()] = false;
      keysPressed.current[e.key.toUpperCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [allLevels, activeProfile]);

  // Three.js Engine lifecycle
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090314');
    scene.fog = new THREE.FogExp2('#090314', 0.04);

    // 2. Camera Setup (Standard perspective)
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 8, 8); // looking down

    // 3. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
    });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 4. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
    dirLight.position.set(15, 30, 15);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 80;
    const d = 20;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    // Grid config
    const GRID_SIZE = 32;
    const gridOffset = 16; // offsets to center grid at (0,0)

    // Collect levels and check unlocked status
    const levelMap = new Map<string, Level>();
    allLevels.forEach((l) => {
      if (l.position) {
        levelMap.set(`${Math.floor(l.position.x)},${Math.floor(l.position.y)}`, l);
      }
    });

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
      // Locked gates
      const gate = allLevels.find(
        (lvl) => lvl.position && Math.floor(lvl.position.x) === tx && Math.floor(lvl.position.y) === ty
      );
      if (gate) {
        const world = WORLDS.find((w) => w.id === gate.worldId)!;
        if (!isLevelUnlocked(activeProfile, gate, world)) return false;
      }

      // World locks
      if (tx === 12 && ty === 12 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'space')!)) return false;
      if (tx === 20 && ty === 12 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'jungle')!)) return false;
      if (tx === 12 && ty === 20 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'ocean')!)) return false;
      if (tx === 20 && ty === 20 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'dino')!)) return false;
      if (tx === 16 && ty === 8 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'cyber')!)) return false;

      return type !== 'obstacle' && type !== 'water' && type !== 'space' && type !== 'lava';
    };

    // 3D Asset Generators
    const createTree = () => {
      const group = new THREE.Group();
      const trunkGeom = new THREE.CylinderGeometry(0.06, 0.08, 0.4, 6);
      const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c4033', roughness: 0.9 });
      const trunk = new THREE.Mesh(trunkGeom, trunkMat);
      trunk.position.y = 0.2;
      trunk.castShadow = true;
      group.add(trunk);

      const foliageGeom = new THREE.ConeGeometry(0.24, 0.6, 6);
      const foliageMat = new THREE.MeshStandardMaterial({ color: '#2e6f40', roughness: 0.8 });
      const foliage = new THREE.Mesh(foliageGeom, foliageMat);
      foliage.position.y = 0.55;
      foliage.castShadow = true;
      group.add(foliage);
      return group;
    };

    const createHouse = (wallColor = '#e2e8f0', roofColor = '#991b1b') => {
      const group = new THREE.Group();
      const baseGeom = new THREE.BoxGeometry(0.4, 0.35, 0.4);
      const baseMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.7 });
      const base = new THREE.Mesh(baseGeom, baseMat);
      base.position.y = 0.175;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);

      const roofGeom = new THREE.ConeGeometry(0.32, 0.25, 4);
      const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.6 });
      const roof = new THREE.Mesh(roofGeom, roofMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 0.425;
      roof.castShadow = true;
      group.add(roof);
      return group;
    };

    const createCyberBuilding = () => {
      const group = new THREE.Group();
      const height = 0.8 + Math.random() * 0.8;
      const baseGeom = new THREE.BoxGeometry(0.35, height, 0.35);
      const baseMat = new THREE.MeshStandardMaterial({
        color: '#120a2a',
        emissive: '#4a125c',
        roughness: 0.2,
        metalness: 0.8
      });
      const base = new THREE.Mesh(baseGeom, baseMat);
      base.position.y = height / 2;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);

      const bandGeom = new THREE.BoxGeometry(0.37, 0.05, 0.37);
      const bandMat = new THREE.MeshStandardMaterial({
        color: '#d946ef',
        emissive: '#d946ef',
        roughness: 0.1
      });
      const band = new THREE.Mesh(bandGeom, bandMat);
      band.position.y = height * 0.7;
      group.add(band);
      return group;
    };

    const createAlienPod = () => {
      const group = new THREE.Group();
      const baseGeom = new THREE.SphereGeometry(0.25, 8, 8);
      baseGeom.scale(1, 0.7, 1);
      const baseMat = new THREE.MeshStandardMaterial({
        color: '#3b2f63',
        emissive: '#1a0033',
        metalness: 0.7,
        roughness: 0.2
      });
      const base = new THREE.Mesh(baseGeom, baseMat);
      base.position.y = 0.125;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);

      const ringGeom = new THREE.TorusGeometry(0.25, 0.03, 4, 12);
      const ringMat = new THREE.MeshStandardMaterial({
        color: '#67e8f9',
        emissive: '#06b6d4',
        roughness: 0.2
      });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.1;
      group.add(ring);
      return group;
    };

    const createMountain = (isLava = false) => {
      const group = new THREE.Group();
      const height = 1.0 + Math.random() * 0.8;
      const baseGeom = new THREE.ConeGeometry(0.6, height, 5);
      const baseMat = new THREE.MeshStandardMaterial({
        color: isLava ? '#1c1514' : '#2d3748',
        roughness: 0.9
      });
      const mountain = new THREE.Mesh(baseGeom, baseMat);
      mountain.position.y = height / 2;
      mountain.castShadow = true;
      mountain.receiveShadow = true;
      group.add(mountain);

      if (!isLava) {
        const capGeom = new THREE.ConeGeometry(0.2, height * 0.3, 5);
        const capMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 });
        const cap = new THREE.Mesh(capGeom, capMat);
        cap.position.y = height * 0.85;
        group.add(cap);
      } else {
        const capGeom = new THREE.ConeGeometry(0.2, height * 0.3, 5);
        const capMat = new THREE.MeshStandardMaterial({
          color: '#ff4500',
          emissive: '#ff4500',
          roughness: 0.8
        });
        const cap = new THREE.Mesh(capGeom, capMat);
        cap.position.y = height * 0.85;
        group.add(cap);
      }
      return group;
    };

    const createRock = () => {
      const group = new THREE.Group();
      const geom = new THREE.DodecahedronGeometry(0.18, 0);
      const mat = new THREE.MeshStandardMaterial({ color: '#4b5563', roughness: 0.9 });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.y = 0.09;
      mesh.scale.set(1, 0.6 + Math.random() * 0.4, 1);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return group;
    };

    // 5. Construct 3D Grid Meshes
    const tileBoxGeom = new THREE.BoxGeometry(0.95, 0.15, 0.95);
    const tileWaterGeom = new THREE.BoxGeometry(0.95, 0.05, 0.95);

    // Materials dictionary
    const materials: { [key: string]: THREE.Material } = {
      space: new THREE.MeshStandardMaterial({ color: '#030107', roughness: 0.95, metalness: 0.1 }), // Void block (crater)
      space_ground: new THREE.MeshStandardMaterial({ color: '#201640', roughness: 0.8 }), // Alien purple soil
      road_space: new THREE.MeshStandardMaterial({ color: '#4d3bb3', roughness: 0.6 }),
      cyber: new THREE.MeshStandardMaterial({ color: '#0b0314', roughness: 0.7, metalness: 0.2 }),
      road_cyber: new THREE.MeshStandardMaterial({ color: '#d946ef', emissive: '#8a1b9e', roughness: 0.3 }),
      grass: new THREE.MeshStandardMaterial({ color: '#134726', roughness: 0.9 }),
      road_dirt: new THREE.MeshStandardMaterial({ color: '#8b6348', roughness: 0.9 }),
      water: new THREE.MeshStandardMaterial({ color: '#0c3a54', roughness: 0.2, metalness: 0.8 }),
      sand: new THREE.MeshStandardMaterial({ color: '#dfc285', roughness: 0.9 }),
      grass_island: new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.85 }),
      road_stone: new THREE.MeshStandardMaterial({ color: '#45738c', roughness: 0.7 }),
      lava: new THREE.MeshStandardMaterial({ color: '#ff4500', emissive: '#aa3000', roughness: 0.9 }),
      volcanic_soil: new THREE.MeshStandardMaterial({ color: '#2a2221', roughness: 0.9 }),
      road_lava: new THREE.MeshStandardMaterial({ color: '#e25822', emissive: '#6e270a', roughness: 0.8 }),
      stone: new THREE.MeshStandardMaterial({ color: '#302642', roughness: 0.8 }),
      road_cobble: new THREE.MeshStandardMaterial({ color: '#52466e', roughness: 0.7 }),
      default: new THREE.MeshStandardMaterial({ color: '#3d9c5b', roughness: 0.8 }),
      bridge: new THREE.MeshStandardMaterial({ color: '#8b5a2b', roughness: 0.9 }),
    };

    // Draw grid to scene and gather elements for wave animation
    const obstacleWireframes: THREE.BoxHelper[] = [];
    const animatedTiles: { mesh: THREE.Mesh; tx: number; ty: number; isLava: boolean }[] = [];

    for (let tx = 0; tx < GRID_SIZE; tx++) {
      for (let ty = 0; ty < GRID_SIZE; ty++) {
        const type = getTileType(tx, ty);
        const mat = materials[type] || materials.default;
        
        let mesh: THREE.Mesh;
        if (type === 'water' || type === 'lava') {
          mesh = new THREE.Mesh(tileWaterGeom, mat);
          mesh.position.set(tx - gridOffset, -0.05, ty - gridOffset);
          animatedTiles.push({ mesh, tx, ty, isLava: type === 'lava' });
        } else {
          mesh = new THREE.Mesh(tileBoxGeom, mat);
          mesh.position.set(tx - gridOffset, 0, ty - gridOffset);
        }

        mesh.receiveShadow = true;
        mesh.castShadow = (type !== 'water' && type !== 'lava');
        scene.add(mesh);

        // Spawn scenery structures dynamically on obstacle tiles
        if (type === 'obstacle') {
          let decor: THREE.Group | null = null;
          // Outer boundaries get mountains to enclose the map
          if (tx === 0 || tx === GRID_SIZE - 1 || ty === 0 || ty === GRID_SIZE - 1) {
            decor = createMountain(tx > 20 && ty >= 20);
          } else {
            // Biome specific obstacle decors
            if (tx < 12 && ty < 12) {
              decor = createAlienPod();
            } else if (tx >= 12 && tx <= 20 && ty < 8) {
              decor = createCyberBuilding();
            } else if (tx > 20 && ty < 12) {
              // Mix trees and hills
              decor = (tx + ty) % 2 === 0 ? createTree() : createMountain(false);
            } else if (tx < 12 && ty >= 20) {
              decor = createRock();
            } else if (tx > 20 && ty >= 20) {
              decor = createMountain(true);
            } else {
              decor = createHouse();
            }
          }
          if (decor) {
            decor.position.set(tx - gridOffset, 0.075, ty - gridOffset);
            scene.add(decor);
          }
        }

        // Grid boundaries debugger
        if (!isWalkable(tx, ty)) {
          const helperGeom = new THREE.BoxGeometry(0.98, 0.4, 0.98);
          const helperMesh = new THREE.Mesh(helperGeom, new THREE.MeshBasicMaterial({
            color: '#ff0000',
            wireframe: true,
            visible: false,
          }));
          helperMesh.position.set(tx - gridOffset, 0.1, ty - gridOffset);
          scene.add(helperMesh);
          obstacleWireframes.push(new THREE.BoxHelper(helperMesh, '#ff4444'));
        }
      }
    }

    // Add visual wireframes to scene (hidden by default)
    obstacleWireframes.forEach((h) => {
      h.visible = false;
      scene.add(h);
    });

    // 6. Draw 3D Checkpoint platforms, flags, stars, and pulsing tolerance rings
    const rotatingStars: THREE.Mesh[] = [];
    const gateBarriers = new Map<string, THREE.Group>();
    const ringsArray: { mesh: THREE.Mesh; level: Level }[] = [];
    const tooltipsArray: { sprite: THREE.Sprite; levelIndex: number }[] = [];

    // Floating text-bubble billboard generator for tooltips
    const createTextSprite = (text: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (!ctx) return new THREE.Sprite();

      // Rounded rectangle path helper
      const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      };

      roundRect(4, 4, 248, 56, 12);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fill();
      ctx.strokeStyle = '#8b5cf6'; // brand outline
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 32);

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(1.6, 0.4, 1);
      return sprite;
    };

    allLevels.forEach((level) => {
      if (!level.position) return;
      const world = WORLDS.find((w) => w.id === level.worldId)!;
      const unlocked = isLevelUnlocked(activeProfile, level, world);
      const starsEarned = activeProfile.starsByLevel[level.id] || 0;

      const lvlGroup = new THREE.Group();
      lvlGroup.position.set(level.position.x - gridOffset, 0.08, level.position.y - gridOffset);

      // Base cylinder disc
      const discGeom = new THREE.CylinderGeometry(0.42, 0.45, 0.06, 16);
      const discMat = new THREE.MeshStandardMaterial({
        color: unlocked ? world.theme.primary : '#475569',
        roughness: 0.6,
      });
      const discMesh = new THREE.Mesh(discGeom, discMat);
      discMesh.receiveShadow = true;
      lvlGroup.add(discMesh);

      // Post
      const postGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8);
      const postMat = new THREE.MeshStandardMaterial({ color: '#64748b' });
      const postMesh = new THREE.Mesh(postGeom, postMat);
      postMesh.position.set(0, 0.4, 0);
      postMesh.castShadow = true;
      lvlGroup.add(postMesh);

      // Banner triangle
      const bannerGeom = new THREE.BoxGeometry(0.32, 0.22, 0.03);
      const bannerMat = new THREE.MeshStandardMaterial({ color: unlocked ? world.theme.primary : '#334155' });
      const bannerMesh = new THREE.Mesh(bannerGeom, bannerMat);
      bannerMesh.position.set(0.16, 0.7, 0);
      bannerMesh.castShadow = true;
      lvlGroup.add(bannerMesh);

      // Octahedron Star hovering above
      const starGeom = new THREE.OctahedronGeometry(0.16, 0);
      const starMat = new THREE.MeshStandardMaterial({
        color: unlocked ? '#ffd23f' : '#64748b',
        emissive: unlocked ? '#5c4302' : '#000000',
        metalness: 0.7,
        roughness: 0.2,
      });
      const starMesh = new THREE.Mesh(starGeom, starMat);
      starMesh.position.set(0, 1.1, 0);
      starMesh.castShadow = true;
      lvlGroup.add(starMesh);
      rotatingStars.push(starMesh);

      // Add stars representation below banner
      if (unlocked && starsEarned > 0) {
        for (let sIdx = 0; sIdx < starsEarned; sIdx++) {
          const miniStarGeom = new THREE.OctahedronGeometry(0.06, 0);
          const miniStarMat = new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: 0.1 });
          const miniStarMesh = new THREE.Mesh(miniStarGeom, miniStarMat);
          // offset small stars
          miniStarMesh.position.set((sIdx - (starsEarned - 1) / 2) * 0.16, 0.9, 0);
          lvlGroup.add(miniStarMesh);
        }
      }

      scene.add(lvlGroup);

      // Checkpoint tolerance circular ring mesh (1.5 cells radius)
      const ringGeom = new THREE.RingGeometry(1.42, 1.48, 32);
      const ringMat = new THREE.MeshStandardMaterial({
        color: unlocked ? world.theme.primary : '#475569',
        emissive: unlocked ? world.theme.primary : '#000000',
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide
      });
      const ringMesh = new THREE.Mesh(ringGeom, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.set(level.position.x - gridOffset, 0.01, level.position.y - gridOffset);
      scene.add(ringMesh);
      ringsArray.push({ mesh: ringMesh, level });

      // Floating level checkpoint tooltip
      const tooltipSprite = createTextSprite(`M${level.index}: ${level.title}`);
      tooltipSprite.position.set(level.position.x - gridOffset, 1.5, level.position.y - gridOffset);
      scene.add(tooltipSprite);
      tooltipsArray.push({ sprite: tooltipSprite, levelIndex: level.index });

      // Draw Gate Barriers if level is locked
      if (!unlocked) {
        const gateGroup = new THREE.Group();
        gateGroup.position.set(level.position.x - 0.4 - gridOffset, 0, level.position.y - 0.4 - gridOffset);

        // Posts
        const postG = new THREE.BoxGeometry(0.12, 0.48, 0.12);
        const postM = new THREE.MeshStandardMaterial({ color: '#3f1111', roughness: 0.8 });
        const p1 = new THREE.Mesh(postG, postM);
        p1.position.set(-0.25, 0.24, 0);
        p1.castShadow = true;
        gateGroup.add(p1);

        const p2 = new THREE.Mesh(postG, postM);
        p2.position.set(0.25, 0.24, 0);
        p2.castShadow = true;
        gateGroup.add(p2);

        // Barricade rail
        const railG = new THREE.BoxGeometry(0.6, 0.12, 0.06);
        const railM = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.7 });
        const rail = new THREE.Mesh(railG, railM);
        rail.position.set(0, 0.32, 0);
        rail.castShadow = true;
        gateGroup.add(rail);

        scene.add(gateGroup);
        gateBarriers.set(level.id, gateGroup);
      }
    });

    // 7. Add Player's 3D Car Group
    const carGroup = new THREE.Group();
    scene.add(carGroup);

    // Car Body Chassis
    const chassisGeom = new THREE.BoxGeometry(0.78, 0.24, 0.46);
    const chassisMat = new THREE.MeshStandardMaterial({
      color: activeAvatar.color || '#ff6b4a',
      roughness: 0.4,
      metalness: 0.2,
    });
    const chassisMesh = new THREE.Mesh(chassisGeom, chassisMat);
    chassisMesh.castShadow = true;
    chassisMesh.receiveShadow = true;
    chassisMesh.position.set(0, 0.18, 0);
    carGroup.add(chassisMesh);

    // Car Cabin
    const cabinGeom = new THREE.BoxGeometry(0.42, 0.18, 0.38);
    const cabinMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 });
    const cabinMesh = new THREE.Mesh(cabinGeom, cabinMat);
    cabinMesh.position.set(-0.08, 0.39, 0);
    cabinMesh.castShadow = true;
    carGroup.add(cabinMesh);

    // Windshield
    const glassGeom = new THREE.BoxGeometry(0.1, 0.14, 0.34);
    const glassMat = new THREE.MeshStandardMaterial({ color: '#67e8f9', roughness: 0.1 });
    const glassMesh = new THREE.Mesh(glassGeom, glassMat);
    glassMesh.position.set(0.18, 0.39, 0);
    carGroup.add(glassMesh);

    // Wheels (4 rotatables)
    const wheelGeom = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
    const wheels: THREE.Mesh[] = [];

    const offsets = [
      { x: -0.22, z: -0.25 },
      { x: -0.22, z: 0.25 },
      { x: 0.22, z: -0.25 },
      { x: 0.22, z: 0.25 },
    ];

    offsets.forEach((o) => {
      const wheel = new THREE.Mesh(wheelGeom, wheelMat);
      wheel.rotation.x = Math.PI / 2; // align cylinder
      wheel.position.set(o.x, 0.11, o.z);
      wheel.castShadow = true;
      carGroup.add(wheel);
      wheels.push(wheel);
    });

    // Spotlights for headlights
    const leftHeadlight = new THREE.SpotLight(0xfffde3, 0, 8, Math.PI / 6, 0.5, 1);
    leftHeadlight.position.set(0.4, 0.22, -0.16);
    leftHeadlight.castShadow = false;
    carGroup.add(leftHeadlight);

    const rightHeadlight = new THREE.SpotLight(0xfffde3, 0, 8, Math.PI / 6, 0.5, 1);
    rightHeadlight.position.set(0.4, 0.22, 0.16);
    rightHeadlight.castShadow = false;
    carGroup.add(rightHeadlight);

    // Targets for headlights
    const leftTarget = new THREE.Object3D();
    leftTarget.position.set(2, 0, -0.16);
    carGroup.add(leftTarget);
    leftHeadlight.target = leftTarget;

    const rightTarget = new THREE.Object3D();
    rightTarget.position.set(2, 0, 0.16);
    carGroup.add(rightTarget);
    rightHeadlight.target = rightTarget;

    // 8. Particle System for Exhaust Smoke
    const trailParticles: TrailParticle[] = [];
    const pGeom = new THREE.SphereGeometry(0.08, 6, 6);
    const pMat = new THREE.MeshBasicMaterial({
      color: '#c8cbd1',
      transparent: true,
      opacity: 0.65,
    });

    // 9. Particle System for Weather (Rain/Snow/Wind lines)
    const weatherGroup = new THREE.Group();
    scene.add(weatherGroup);

    const weatherParticles: { mesh: THREE.Mesh; speedY: number; speedX: number; speedZ: number; type: string }[] = [];
    const weatherGeom = new THREE.BoxGeometry(0.04, 0.04, 0.04);
    const weatherMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.8
    });

    for (let i = 0; i < 150; i++) {
      const pMesh = new THREE.Mesh(weatherGeom, weatherMat.clone());
      pMesh.visible = false;
      weatherGroup.add(pMesh);
      weatherParticles.push({
        mesh: pMesh,
        speedY: 0,
        speedX: 0,
        speedZ: 0,
        type: 'none'
      });
    }

    // 10. WebGL render loop
    let lastTime = performance.now();
    let animationFrameId: number;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Update developer telemetry wireframes visibility
      obstacleWireframes.forEach((h) => {
        h.visible = devMode;
      });

      // Car physics logic
      const carData = physicsRef.current;
      let dx = 0;
      let dz = 0;

      const goUp = keysPressed.current['ArrowUp'] || keysPressed.current['KeyW'] || keysPressed.current['w'] || keysPressed.current['W'];
      const goDown = keysPressed.current['ArrowDown'] || keysPressed.current['KeyS'] || keysPressed.current['s'] || keysPressed.current['S'];
      const goLeft = keysPressed.current['ArrowLeft'] || keysPressed.current['KeyA'] || keysPressed.current['a'] || keysPressed.current['A'];
      const goRight = keysPressed.current['ArrowRight'] || keysPressed.current['KeyD'] || keysPressed.current['d'] || keysPressed.current['D'];

      if (goUp) dz -= 1;
      if (goDown) dz += 1;
      if (goLeft) dx -= 1;
      if (goRight) dx += 1;

      const hasInput = dx !== 0 || dz !== 0;

      if (hasInput) {
        carData.targetAngle = Math.atan2(dz, dx);
        
        let diff = carData.targetAngle - carData.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        carData.angle += diff * 0.15;

        // Drive acceleration force (increased speed refinement)
        const acceleration = 18.0;
        carData.vx += Math.cos(carData.angle) * acceleration * dt;
        carData.vz += Math.sin(carData.angle) * acceleration * dt;

        // Wheel visual rotation speed
        const travelSpeed = Math.sqrt(carData.vx * carData.vx + carData.vz * carData.vz);
        wheels.forEach((w) => {
          w.rotation.y += travelSpeed * 2 * dt;
        });

        // Spawn puff particles
        if (Math.random() < 0.3) {
          const spawnPos = new THREE.Vector3(-0.4, 0.12, 0).applyMatrix4(carGroup.matrixWorld);
          const pMesh = new THREE.Mesh(pGeom, pMat.clone());
          pMesh.position.copy(spawnPos);
          scene.add(pMesh);

          trailParticles.push({
            mesh: pMesh,
            vx: -Math.cos(carData.angle) * 0.6 + (Math.random() - 0.5) * 0.2,
            vy: 0.3 + Math.random() * 0.4,
            vz: -Math.sin(carData.angle) * 0.6 + (Math.random() - 0.5) * 0.2,
            life: 0,
            maxLife: 30,
          });
        }
      }

      // Drag
      const friction = 5.0;
      carData.vx -= carData.vx * friction * dt;
      carData.vz -= carData.vz * friction * dt;

      // Max Speed Cap (increased speed refinement)
      const maxSpeed = 10.5;
      const speed = Math.sqrt(carData.vx * carData.vx + carData.vz * carData.vz);
      if (speed > maxSpeed) {
        carData.vx = (carData.vx / speed) * maxSpeed;
        carData.vz = (carData.vz / speed) * maxSpeed;
      }

      // Propose movements with slide colliders resolution
      const nextX = carData.x + carData.vx * dt;
      const nextZ = carData.z + carData.vz * dt;

      const radius = 0.26;
      let finalX = carData.x;
      let finalZ = carData.z;

      if (isWalkable(Math.floor(nextX + (carData.vx > 0 ? radius : -radius)), Math.floor(carData.z))) {
        finalX = nextX;
      } else {
        carData.vx = 0;
      }

      if (isWalkable(Math.floor(carData.x), Math.floor(nextZ + (carData.vz > 0 ? radius : -radius)))) {
        finalZ = nextZ;
      } else {
        carData.vz = 0;
      }

      carData.x = Math.max(0.5, Math.min(GRID_SIZE - 0.5, finalX));
      carData.z = Math.max(0.5, Math.min(GRID_SIZE - 0.5, finalZ));

      // Update 3D car position & angle
      carGroup.position.set(carData.x - gridOffset, 0, carData.z - gridOffset);
      carGroup.rotation.y = -carData.angle; // negate to match WebGL space coordinate directions

      // Update camera follow LERP
      const camTargetX = carGroup.position.x - 4.5;
      const camTargetY = 5.5;
      const camTargetZ = carGroup.position.z + 4.5;

      camera.position.x += (camTargetX - camera.position.x) * 0.08;
      camera.position.y += (camTargetY - camera.position.y) * 0.08;
      camera.position.z += (camTargetZ - camera.position.z) * 0.08;

      camera.lookAt(carGroup.position.x, 0.4, carGroup.position.z);

      // Rotate star check-points
      rotatingStars.forEach((s) => {
        s.rotation.y += 0.025;
      });

      // Cycle weather / time based on slow sinus timer
      const totalTimeSec = now / 1000;
      const timeIndex = Math.floor((totalTimeSec / 40) % 4);
      const times: ('day' | 'sunset' | 'night' | 'sunrise')[] = ['day', 'sunset', 'night', 'sunrise'];
      const activeTime = times[timeIndex];

      const weatherIndex = Math.floor((totalTimeSec / 60) % 4);
      const weathers: ('sunny' | 'rainy' | 'snowy' | 'windy')[] = ['sunny', 'rainy', 'snowy', 'windy'];
      const activeWeather = weathers[weatherIndex];

      if (weatherRef.current !== activeWeather) {
        weatherRef.current = activeWeather;
        setWeatherState(activeWeather);
      }
      if (timeRef.current !== activeTime) {
        timeRef.current = activeTime;
        setTimeState(activeTime);
      }

      // Smoothly Lerp Fog & Lighting values
      let targetFogColor = new THREE.Color('#7dd3fc');
      let targetFogDensity = 0.02;
      let targetAmbientColor = new THREE.Color('#ffffff');
      let targetAmbientIntensity = 0.6;
      let targetDirColor = new THREE.Color('#fef08a');
      let targetDirIntensity = 1.2;
      let targetDirPos = new THREE.Vector3(15, 30, 15);

      if (activeTime === 'sunset') {
        targetFogColor.set('#f472b6');
        targetFogDensity = 0.03;
        targetAmbientColor.set('#c084fc');
        targetAmbientIntensity = 0.45;
        targetDirColor.set('#f472b6');
        targetDirIntensity = 0.8;
        targetDirPos.set(20, 10, 5);
      } else if (activeTime === 'night') {
        targetFogColor.set('#05020a');
        targetFogDensity = 0.045;
        targetAmbientColor.set('#1e1b4b');
        targetAmbientIntensity = 0.08;
        targetDirColor.set('#38bdf8');
        targetDirIntensity = 0.15;
        targetDirPos.set(5, 25, -5);
      } else if (activeTime === 'sunrise') {
        targetFogColor.set('#fdba74');
        targetFogDensity = 0.03;
        targetAmbientColor.set('#fda4af');
        targetAmbientIntensity = 0.5;
        targetDirColor.set('#fca5a5');
        targetDirIntensity = 0.9;
        targetDirPos.set(-20, 10, -5);
      }

      if (activeWeather === 'rainy') {
        targetFogColor.lerp(new THREE.Color('#475569'), 0.6);
        targetFogDensity += 0.015;
        targetAmbientIntensity *= 0.7;
        targetDirIntensity *= 0.4;
      } else if (activeWeather === 'snowy') {
        targetFogColor.lerp(new THREE.Color('#e2e8f0'), 0.7);
        targetFogDensity += 0.025;
        targetAmbientIntensity *= 0.8;
        targetDirIntensity *= 0.5;
      } else if (activeWeather === 'windy') {
        targetFogColor.lerp(new THREE.Color('#94a3b8'), 0.4);
        targetFogDensity += 0.01;
        targetAmbientIntensity *= 0.9;
        targetDirIntensity *= 0.7;
      }

      scene.background = (scene.background as THREE.Color).lerp(targetFogColor, 0.04);
      if (scene.fog) {
        scene.fog.color.lerp(targetFogColor, 0.04);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.density += (targetFogDensity - scene.fog.density) * 0.04;
        }
      }
      ambientLight.color.lerp(targetAmbientColor, 0.04);
      ambientLight.intensity += (targetAmbientIntensity - ambientLight.intensity) * 0.04;
      
      dirLight.color.lerp(targetDirColor, 0.04);
      dirLight.intensity += (targetDirIntensity - dirLight.intensity) * 0.04;
      dirLight.position.lerp(targetDirPos, 0.04);

      // Car Headlights control
      const isDark = activeTime === 'night' || activeWeather === 'rainy' || activeTime === 'sunset';
      const headlightTargetIntensity = isDark ? 8.0 : 0.0;
      leftHeadlight.intensity += (headlightTargetIntensity - leftHeadlight.intensity) * 0.1;
      rightHeadlight.intensity += (headlightTargetIntensity - rightHeadlight.intensity) * 0.1;

      // Update Weather Particles near the car
      weatherParticles.forEach((p, pIdx) => {
        if (activeWeather === 'sunny') {
          p.mesh.visible = false;
          p.type = 'none';
          return;
        }

        if (p.type !== activeWeather) {
          p.type = activeWeather;
          p.mesh.visible = true;
          p.mesh.position.set(
            carData.x - gridOffset + (Math.random() - 0.5) * 16,
            Math.random() * 8,
            carData.z - gridOffset + (Math.random() - 0.5) * 16
          );

          if (activeWeather === 'rainy') {
            p.mesh.scale.set(0.15, 4.0, 0.15);
            (p.mesh.material as THREE.MeshBasicMaterial).color.set('#67e8f9');
            (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.4;
            p.speedY = -12 - Math.random() * 4;
            p.speedX = -1 - Math.random() * 1;
            p.speedZ = (Math.random() - 0.5) * 0.5;
          } else if (activeWeather === 'snowy') {
            p.mesh.scale.set(1.0, 1.0, 1.0);
            (p.mesh.material as THREE.MeshBasicMaterial).color.set('#ffffff');
            (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.75;
            p.speedY = -1.5 - Math.random() * 1.0;
            p.speedX = (Math.random() - 0.5) * 0.4;
            p.speedZ = (Math.random() - 0.5) * 0.4;
          } else if (activeWeather === 'windy') {
            p.mesh.scale.set(3.0, 0.08, 0.08);
            (p.mesh.material as THREE.MeshBasicMaterial).color.set('#cbd5e1');
            (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.25;
            p.speedY = -0.05;
            p.speedX = 6 + Math.random() * 3;
            p.speedZ = (Math.random() - 0.5) * 0.4;
          }
        }

        p.mesh.position.x += p.speedX * dt;
        p.mesh.position.y += p.speedY * dt;
        p.mesh.position.z += p.speedZ * dt;

        if (activeWeather === 'snowy') {
          p.mesh.position.x += Math.sin(now * 0.003 + pIdx) * 0.01;
        }

        const distToCarX = p.mesh.position.x - (carData.x - gridOffset);
        const distToCarZ = p.mesh.position.z - (carData.z - gridOffset);

        if (p.mesh.position.y < 0) {
          p.mesh.position.y = 8;
          p.mesh.position.x = carData.x - gridOffset + (Math.random() - 0.5) * 16;
          p.mesh.position.z = carData.z - gridOffset + (Math.random() - 0.5) * 16;
        }
        if (Math.abs(distToCarX) > 8) {
          p.mesh.position.x = carData.x - gridOffset - Math.sign(distToCarX) * 8;
        }
        if (Math.abs(distToCarZ) > 8) {
          p.mesh.position.z = carData.z - gridOffset - Math.sign(distToCarZ) * 8;
        }
      });

      // Update animated coastal waves and lava bubbling
      animatedTiles.forEach((tile) => {
        const wave = Math.sin(totalTimeSec * 2.5 + tile.tx * 0.5 + tile.ty * 0.3);
        if (tile.isLava) {
          tile.mesh.position.y = -0.07 + wave * 0.02;
          const heat = 0.4 + wave * 0.15;
          (tile.mesh.material as THREE.MeshStandardMaterial).emissive.setRGB(heat, heat * 0.2, 0.0);
        } else {
          tile.mesh.position.y = -0.05 + wave * 0.04;
        }
      });

      // Update checkpoint indicator rings (pulse & glow)
      ringsArray.forEach((ring) => {
        const dx = carData.x - ring.level.position!.x;
        const dz = carData.z - ring.level.position!.y;
        const dist = Math.sqrt(dx * dx + dz * dz);
        
        const isNear = dist < 1.5; // matching increased tolerance
        const mat = ring.mesh.material as THREE.MeshStandardMaterial;

        if (isNear) {
          const pulse = 1.0 + Math.sin(totalTimeSec * 8) * 0.06;
          ring.mesh.scale.set(pulse, pulse, 1.0);
          mat.opacity = 0.8;
          mat.emissive.set('#ffd23f');
          mat.color.set('#ffd23f');
        } else {
          const pulse = 1.0 + Math.sin(totalTimeSec * 1.5 + ring.level.index) * 0.03;
          ring.mesh.scale.set(pulse, pulse, 1.0);
          mat.opacity = 0.35 + Math.sin(totalTimeSec * 1.5 + ring.level.index) * 0.1;
          const world = WORLDS.find((w) => w.id === ring.level.worldId)!;
          mat.emissive.set(world.theme.primary);
          mat.color.set(world.theme.primary);
        }
      });

      // Update bobbing for checkpoint tooltips
      tooltipsArray.forEach((t) => {
        t.sprite.position.y = 1.45 + Math.sin(totalTimeSec * 2.5 + t.levelIndex) * 0.05;
      });

      // Update smoke particles
      for (let i = trailParticles.length - 1; i >= 0; i--) {
        const p = trailParticles[i];
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.life++;

        // decay opacity and scale
        const ratio = p.life / p.maxLife;
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - ratio) * 0.65;
        p.mesh.scale.setScalar(1 + ratio * 2);

        if (p.life >= p.maxLife) {
          scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          (p.mesh.material as THREE.Material).dispose();
          trailParticles.splice(i, 1);
        }
      }

      // Check level coordinates focus updates
      let closestLevel: Level | null = null;
      let minDist = 1.5; // Increased parking tolerance

      for (const level of allLevels) {
        if (!level.position) continue;
        const dx = carData.x - level.position.x;
        const dz = carData.z - level.position.y;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < minDist) {
          const world = WORLDS.find((w) => w.id === level.worldId)!;
          if (isLevelUnlocked(activeProfile, level, world)) {
            closestLevel = level;
            minDist = dist;
          }
        }
      }

      setFocusedLvlState(closestLevel);
      onFocusLevel(closestLevel);

      // Sync React state for debug HUD
      if (devMode) {
        setTelemetry({
          x: carData.x,
          z: carData.z,
          vx: carData.vx,
          vz: carData.vz,
          speed: speed,
        });
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    // 11. Cleanups
    return () => {
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
      tileBoxGeom.dispose();
      tileWaterGeom.dispose();
      weatherGeom.dispose();
      weatherMat.dispose();
      pGeom.dispose();
      pMat.dispose();
      // Cleanup tooltip texture maps
      tooltipsArray.forEach((t) => {
        t.sprite.material.map?.dispose();
        t.sprite.material.dispose();
      });

      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [activeProfile, activeAvatar, devMode]);

  // Teleport handler utility for developer menu
  const handleTeleport = (level: Level) => {
    if (level.position) {
      physicsRef.current.x = level.position.x;
      physicsRef.current.z = level.position.y;
      physicsRef.current.vx = 0;
      physicsRef.current.vz = 0;
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-slate-950 overflow-hidden rounded-[28px]">
      <canvas ref={canvasRef} className="block w-full h-full outline-none" />

      {/* Floating Weather & Time-of-day Info Overlay HUD */}
      <div className="absolute top-4 right-4 z-30 pointer-events-auto bg-slate-950/80 border border-slate-800/80 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-3 shadow-lg select-none">
        <span className="text-xl">
          {timeState === 'day' && '☀️'}
          {timeState === 'sunset' && '🌆'}
          {timeState === 'night' && '🌙'}
          {timeState === 'sunrise' && '🌅'}
        </span>
        <div className="text-left leading-none">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-0.5">
            {timeState === 'day' && 'Daytime'}
            {timeState === 'sunset' && 'Sunset'}
            {timeState === 'night' && 'Nighttime'}
            {timeState === 'sunrise' && 'Sunrise'}
          </span>
          <span className="text-xs font-black text-white capitalize">
            {weatherState === 'sunny' && '🌤️ Sunny'}
            {weatherState === 'rainy' && '🌧️ Rainy'}
            {weatherState === 'snowy' && '❄️ Snowy'}
            {weatherState === 'windy' && '💨 Windy'}
          </span>
        </div>
      </div>

      {/* Floating Developer Debug Utilities Overlay */}
      <div className="absolute top-4 left-4 z-30 pointer-events-auto">
        <button
          onClick={() => setDevMode(!devMode)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md ${
            devMode 
               ? 'bg-purple-600 text-white border border-purple-500' 
               : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:bg-slate-800'
          }`}
        >
          {devMode ? '🛠️ Dev Mode: Active' : '🛠️ Debug Utilities'}
        </button>

        {devMode && (
          <div className="mt-2 bg-slate-950/90 border border-purple-900/50 backdrop-blur-md p-4 rounded-xl max-w-sm w-64 text-left shadow-2xl space-y-3 select-none">
            <h5 className="text-xs font-black text-purple-400 uppercase tracking-wider">Physics Telemetry</h5>
            <div className="text-[10px] font-mono text-slate-300 space-y-0.5 leading-relaxed">
              <p>Position: ({telemetry.x.toFixed(2)}, {telemetry.z.toFixed(2)})</p>
              <p>Velocity: ({telemetry.vx.toFixed(2)}, {telemetry.vz.toFixed(2)})</p>
              <p>Speed: {telemetry.speed.toFixed(2)} cells/s</p>
              <p>Focused: {focusedLvlState ? focusedLvlState.id : 'none'}</p>
            </div>
            
            <h5 className="text-xs font-black text-purple-400 uppercase tracking-wider pt-2 border-t border-purple-950">Teleport Shortcuts</h5>
            <div className="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto pr-1">
              {allLevels.map((lvl) => {
                const world = WORLDS.find((w) => w.id === lvl.worldId)!;
                const unlocked = isLevelUnlocked(activeProfile, lvl, world);
                return (
                  <button
                    key={lvl.id}
                    onClick={() => handleTeleport(lvl)}
                    disabled={!unlocked && !devMode}
                    className="px-1.5 py-1 text-[9px] font-bold bg-slate-900 hover:bg-purple-900/40 text-slate-300 border border-slate-800 rounded text-center truncate disabled:opacity-30 disabled:pointer-events-none"
                  >
                    {lvl.id}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Grid instruction HUD overlay */}
      <div className="absolute bottom-4 left-4 right-4 bg-slate-950/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-slate-800 text-center pointer-events-none select-none z-10 flex flex-col md:flex-row items-center justify-between gap-2">
        <p className="text-xs font-bold text-slate-400">
          🎮 <strong className="text-white">Controls:</strong> Use Arrow Keys / WASD to drive in 3D.
        </p>
        <p className="text-xs font-black text-slate-300">
          🚀 <strong className="text-[var(--color-brand)]">Select level:</strong> Stop on a pad & press <span className="bg-slate-800 text-white px-2 py-0.5 rounded font-black">Space</span> or <span className="bg-slate-800 text-white px-2 py-0.5 rounded font-black">Tab</span>!
        </p>
      </div>

      {/* Visual map outline boundary */}
      <div className="absolute inset-0 border border-white/5 rounded-[28px] pointer-events-none" />
    </div>
  );
};

export default ThreeWorldMap;
