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

// Deterministic pseudo-random helper [0, 1) for consistent organic scenery placement
function tileHash(tx: number, ty: number, salt = 0): number {
  const n = Math.sin(tx * 127.1 + ty * 311.7 + salt * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

const PASTEL_TREE_PALETTES = [
  { main: '#7ce8a6', top: '#a7f3c2' }, // Mint spring
  { main: '#a3eb85', top: '#ccf7b5' }, // Pistachio leaf
  { main: '#ffb8d9', top: '#ffd6ea' }, // Sakura blossom
  { main: '#d8b4fe', top: '#ede9fe' }, // Wisteria lavender
  { main: '#fde08d', top: '#fef0b8' }, // Golden honey tree
  { main: '#86efac', top: '#bbf7d0' }, // Meadow green
];

const PASTEL_HOUSE_PALETTES = [
  { wall: '#fffaf0', roof: '#ff9ebb', trim: '#ffd6e5' }, // Rose cream cottage
  { wall: '#f8fafc', roof: '#7dd3fc', trim: '#bae6fd' }, // Sky cottage
  { wall: '#fefce8', roof: '#c4b5fd', trim: '#e9d5ff' }, // Lavender butter cottage
  { wall: '#fff7ed', roof: '#6ee7b7', trim: '#a7f3d0' }, // Mint peach cottage
  { wall: '#fdf2f8', roof: '#fdba74', trim: '#fed7aa' }, // Apricot blossom cottage
];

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
          if (
            !bestLevel ||
            (world.unlockAtLevel >= WORLDS.find((w) => w.id === bestLevel!.worldId)!.unlockAtLevel &&
              lvl.index > bestLevel!.index)
          ) {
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
      const activeKeys = [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'KeyW',
        'KeyS',
        'KeyA',
        'KeyD',
        'w',
        's',
        'a',
        'd',
        'W',
        'S',
        'A',
        'D',
        'Space',
        ' ',
        'Tab',
      ];
      if (activeKeys.includes(e.code) || activeKeys.includes(e.key)) {
        e.preventDefault();
      }
      keysPressed.current[e.code] = true;
      keysPressed.current[e.key.toLowerCase()] = true;

      if (e.code === 'Space' || e.code === 'Tab') {
        const car = physicsRef.current;
        let closestLevel: Level | null = null;
        let minDist = 1.5;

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
  }, [allLevels, activeProfile, onSelectLevel]);

  // Three.js Engine lifecycle
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // 1. Bright Pastel Fantasy Sky & Light Airy Fog
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#bce9ff');
    scene.fog = new THREE.FogExp2('#cdeeff', 0.009);

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 8, 8);

    // 3. WebGL Renderer with bright filmic tone mapping
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    // 4. Multi-Source Sunlight & Pastel Bounce Lighting Setup
    const ambientLight = new THREE.AmbientLight('#fffaf2', 0.65);
    scene.add(ambientLight);

    // Sky-to-ground hemisphere fill keeps every shadowed face bright and pastel
    const hemiLight = new THREE.HemisphereLight('#dff5ff', '#ffe6d5', 1.15);
    hemiLight.position.set(0, 40, 0);
    scene.add(hemiLight);

    // Primary golden morning sunlight (casts soft shadows)
    const dirLight = new THREE.DirectionalLight('#fff8dc', 1.8);
    dirLight.position.set(18, 34, 16);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 90;
    const d = 24;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    // Secondary warm rose-peach sunlight bounce from opposite side
    const fillSunLight = new THREE.DirectionalLight('#ffd8eb', 0.8);
    fillSunLight.position.set(-18, 24, -14);
    scene.add(fillSunLight);

    // Soft sky rim light from the back to brighten roofs, roads, and treetops
    const rimSunLight = new THREE.DirectionalLight('#e0f7ff', 0.55);
    rimSunLight.position.set(0, 30, -22);
    scene.add(rimSunLight);

    // Visible Pastel Sun & Fluffy Drifting Clouds overhead
    const sunOrbGeom = new THREE.SphereGeometry(2.2, 20, 20);
    const sunOrbMat = new THREE.MeshBasicMaterial({ color: '#fff3a1' });
    const sunOrb = new THREE.Mesh(sunOrbGeom, sunOrbMat);
    sunOrb.position.set(18, 22, -22);
    scene.add(sunOrb);

    const sunHaloGeom = new THREE.SphereGeometry(3.2, 20, 20);
    const sunHaloMat = new THREE.MeshBasicMaterial({
      color: '#ffe599',
      transparent: true,
      opacity: 0.28,
    });
    const sunHalo = new THREE.Mesh(sunHaloGeom, sunHaloMat);
    sunHalo.position.copy(sunOrb.position);
    scene.add(sunHalo);

    const cloudGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#fff5f8',
      emissiveIntensity: 0.25,
      roughness: 0.9,
    });
    const cloudPuffGeom = new THREE.SphereGeometry(0.9, 10, 10);
    const clouds: { group: THREE.Group; speed: number }[] = [];

    for (let c = 0; c < 10; c++) {
      const cg = new THREE.Group();
      const puffCount = 3 + (c % 2);
      for (let p = 0; p < puffCount; p++) {
        const puff = new THREE.Mesh(cloudPuffGeom, cloudMat);
        puff.position.set((p - 1) * 0.9, p === 1 ? 0.3 : 0, (p % 2) * 0.35);
        puff.scale.set(1.2, 0.65, 0.9);
        cg.add(puff);
      }
      cg.position.set(-22 + c * 5, 11 + (c % 3) * 1.6, -20 + ((c * 7) % 34));
      cloudGroup.add(cg);
      clouds.push({ group: cg, speed: 0.25 + (c % 3) * 0.12 });
    }
    scene.add(cloudGroup);

    // Grid config
    const GRID_SIZE = 32;
    const gridOffset = 16;

    const getTileType = (tx: number, ty: number): string => {
      if (tx === 0 || tx === GRID_SIZE - 1 || ty === 0 || ty === GRID_SIZE - 1) {
        return 'obstacle';
      }

      // 1. Space Biome Sector (Northwest)
      if (tx < 12 && ty < 12) {
        const isRoad =
          (tx === 4 && ty >= 2 && ty <= 10) ||
          (ty === 7 && tx >= 2 && tx <= 9) ||
          (tx === 8 && ty >= 3 && ty <= 8);
        if (isRoad) return 'road_space';
        const isCrater =
          (tx === 2 && ty === 2) ||
          (tx === 9 && ty === 9) ||
          (tx === 2 && ty === 9) ||
          (tx === 9 && ty === 2);
        if (isCrater) return 'space';
        const isNearBase = tx >= 3 && tx <= 9 && ty >= 3 && ty <= 9;
        return isNearBase ? 'space_ground' : 'grass';
      }

      // 2. Cyber Biome Sector (North Center)
      if (tx >= 12 && tx <= 20 && ty < 8) {
        const isRoad =
          tx === 16 ||
          (ty === 5 && tx >= 13 && tx <= 19) ||
          (ty === 3 && (tx === 13 || tx === 19));
        if (isRoad) return 'road_cyber';
        const isSkyscraper =
          (tx === 14 && ty === 2) ||
          (tx === 18 && ty === 2) ||
          (tx === 14 && ty === 6) ||
          (tx === 18 && ty === 6);
        if (isSkyscraper) return 'obstacle';
        const isNearCity = tx >= 13 && tx <= 19 && ty >= 2 && ty <= 6;
        return isNearCity ? 'cyber' : 'grass';
      }

      // 3. Jungle Biome Sector (North East)
      if (tx > 20 && ty < 12) {
        const isRoad =
          (tx === 24 && ty >= 3 && ty <= 10) ||
          (ty === 5 && tx >= 22 && tx <= 28) ||
          (ty === 8 && tx >= 22 && tx <= 28);
        if (isRoad) return 'road_dirt';
        const isForestTree =
          (tx === 29 && ty === 2) ||
          (tx === 21 && ty === 10) ||
          (tx === 30 && ty === 9) ||
          (tx === 22 && ty === 2) ||
          (tx === 28 && ty === 6);
        return isForestTree ? 'obstacle' : 'grass';
      }

      // 4. Ocean Biome Sector (South West)
      if (tx < 12 && ty >= 20) {
        const isRoad =
          (tx === 4 && ty >= 21 && ty <= 28) ||
          (ty === 24 && tx >= 2 && tx <= 9) ||
          (ty === 27 && tx >= 3 && tx <= 9);
        if (isRoad) return 'road_stone';
        const isDeepWater = (tx < 3 && ty > 28) || (tx < 2 && ty > 26);
        if (isDeepWater) return 'water';
        const isNearCoast = tx < 7 && ty >= 21;
        const isIsland = tx >= 7 && tx <= 9 && ty >= 21 && ty <= 23;
        if (isIsland) return 'grass_island';
        return isNearCoast ? 'sand' : 'grass';
      }

      // 5. Dino Biome Sector (South East)
      if (tx > 20 && ty >= 20) {
        const isRoad =
          (tx === 24 && ty >= 21 && ty <= 28) ||
          (ty === 26 && tx >= 21 && tx <= 28) ||
          (ty === 23 && tx >= 22 && tx <= 27);
        if (isRoad) return 'road_lava';
        const isLavaRiver =
          (tx === 29 && ty === 29) ||
          (tx === 21 && ty === 21) ||
          (ty === 25 && tx > 23 && tx < 28) ||
          (tx === 28 && ty === 24);
        if (isLavaRiver) return 'lava';
        const isNearVolcano = tx >= 22 && ty >= 21;
        return isNearVolcano ? 'volcanic_soil' : 'grass';
      }

      // 6. Castle Fantasy Town Center
      const isRoad = tx >= 12 && tx <= 20 && ty >= 12 && ty <= 20;
      if (isRoad) return 'road_cobble';
      const isTower = (tx === 14 && ty === 18) || (tx === 18 && ty === 14);
      if (isTower) return 'obstacle';
      const isNearPlaza = tx >= 14 && tx <= 18 && ty >= 14 && ty <= 18;
      return isNearPlaza ? 'stone' : 'grass';
    };

    // Determine safe decorative scenic spots (abundant trees & cozy cottages) that NEVER block roads, checkpoints, or connecting lanes
    const isNearCheckpoint = (tx: number, ty: number) =>
      allLevels.some((lvl) => {
        if (!lvl.position) return false;
        const dx = tx - lvl.position.x;
        const dy = ty - lvl.position.y;
        return Math.sqrt(dx * dx + dy * dy) < 1.85;
      });

    const isCorridorTile = (tx: number, ty: number) =>
      tx === 12 || tx === 20 || ty === 12 || ty === 20 || tx === 16 || ty === 8;

    const scenicBlocked = new Set<string>();
    const scenicPlan = new Map<string, 'tree' | 'blossom' | 'house' | 'flowers'>();

    for (let tx = 1; tx < GRID_SIZE - 1; tx++) {
      for (let ty = 1; ty < GRID_SIZE - 1; ty++) {
        const type = getTileType(tx, ty);
        if (
          type.startsWith('road_') ||
          type === 'obstacle' ||
          type === 'water' ||
          type === 'space' ||
          type === 'lava'
        ) {
          continue;
        }
        if (isNearCheckpoint(tx, ty) || isCorridorTile(tx, ty)) continue;

        const h = tileHash(tx, ty, 1);
        const key = `${tx},${ty}`;

        // Outer meadow rim gets lush pastel groves; inner meadows get balanced fantasy town trees & cottages
        const isOuterBand = tx <= 2 || tx >= GRID_SIZE - 3 || ty <= 2 || ty >= GRID_SIZE - 3;

        if (type === 'grass' || type === 'grass_island') {
          if (isOuterBand && h < 0.58) {
            scenicPlan.set(key, h < 0.24 ? 'blossom' : 'tree');
            scenicBlocked.add(key);
          } else if (h < 0.24) {
            scenicPlan.set(key, h < 0.1 ? 'blossom' : 'tree');
            scenicBlocked.add(key);
          } else if (h >= 0.24 && h < 0.3 && tx >= 9 && tx <= 23 && ty >= 9 && ty <= 23) {
            scenicPlan.set(key, 'house');
            scenicBlocked.add(key);
          } else if (h >= 0.3 && h < 0.48) {
            // Non-blocking tiny pastel flower clusters for lively meadow charm
            scenicPlan.set(key, 'flowers');
          }
        } else if (type === 'space_ground' || type === 'volcanic_soil' || type === 'sand') {
          if (h < 0.12) {
            scenicPlan.set(key, 'blossom');
            scenicBlocked.add(key);
          } else if (h >= 0.12 && h < 0.22) {
            scenicPlan.set(key, 'flowers');
          }
        }
      }
    }

    const isWalkable = (tx: number, ty: number): boolean => {
      const type = getTileType(tx, ty);
      const gate = allLevels.find(
        (lvl) =>
          lvl.position && Math.floor(lvl.position.x) === tx && Math.floor(lvl.position.y) === ty
      );
      if (gate) {
        const world = WORLDS.find((w) => w.id === gate.worldId)!;
        if (!isLevelUnlocked(activeProfile, gate, world)) return false;
      }

      if (tx === 12 && ty === 12 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'space')!)) return false;
      if (tx === 20 && ty === 12 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'jungle')!)) return false;
      if (tx === 12 && ty === 20 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'ocean')!)) return false;
      if (tx === 20 && ty === 20 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'dino')!)) return false;
      if (tx === 16 && ty === 8 && !isWorldUnlocked(activeProfile, WORLDS.find((w) => w.id === 'cyber')!)) return false;

      if (scenicBlocked.has(`${tx},${ty}`)) return false;

      return type !== 'obstacle' && type !== 'water' && type !== 'space' && type !== 'lava';
    };

    // 3D Pastel Fantasy Town Asset Generators
    const createPastelTree = (variant: 'pine' | 'blossom', seed: number) => {
      const group = new THREE.Group();
      const palette =
        variant === 'blossom'
          ? PASTEL_TREE_PALETTES[2 + (Math.floor(seed * 3) % 3)]
          : PASTEL_TREE_PALETTES[Math.floor(seed * PASTEL_TREE_PALETTES.length)];
      const scale = 0.85 + seed * 0.45;

      const trunkGeom = new THREE.CylinderGeometry(0.055, 0.085, 0.42, 7);
      const trunkMat = new THREE.MeshStandardMaterial({ color: '#b8845c', roughness: 0.85 });
      const trunk = new THREE.Mesh(trunkGeom, trunkMat);
      trunk.position.y = 0.21;
      trunk.castShadow = true;
      group.add(trunk);

      if (variant === 'blossom') {
        // Fluffy storybook cloud-canopy tree (cherry blossom / wisteria / golden tree)
        const mainMat = new THREE.MeshStandardMaterial({ color: palette.main, roughness: 0.65 });
        const topMat = new THREE.MeshStandardMaterial({ color: palette.top, roughness: 0.6 });

        const puff1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), mainMat);
        puff1.position.set(0, 0.54, 0);
        puff1.castShadow = true;
        group.add(puff1);

        const puff2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 1), topMat);
        puff2.position.set(0.14, 0.62, 0.08);
        puff2.castShadow = true;
        group.add(puff2);

        const puff3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 1), topMat);
        puff3.position.set(-0.13, 0.58, -0.09);
        puff3.castShadow = true;
        group.add(puff3);
      } else {
        // Layered pastel fantasy pine tree
        const lowerMat = new THREE.MeshStandardMaterial({ color: palette.main, roughness: 0.7 });
        const upperMat = new THREE.MeshStandardMaterial({ color: palette.top, roughness: 0.65 });

        const tier1 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.45, 7), lowerMat);
        tier1.position.y = 0.48;
        tier1.castShadow = true;
        group.add(tier1);

        const tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.38, 7), upperMat);
        tier2.position.y = 0.74;
        tier2.castShadow = true;
        group.add(tier2);
      }

      group.scale.setScalar(scale);
      return group;
    };

    const createFlowerPatch = (seed: number) => {
      const group = new THREE.Group();
      const flowerColors = ['#ff9ebb', '#fde047', '#c4b5fd', '#7dd3fc', '#fda4af'];
      for (let i = 0; i < 3; i++) {
        const petalMat = new THREE.MeshStandardMaterial({
          color: flowerColors[(Math.floor(seed * 10) + i) % flowerColors.length],
          roughness: 0.5,
        });
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), petalMat);
        bud.position.set(
          (i - 1) * 0.18 + (seed - 0.5) * 0.1,
          0.05,
          ((i % 2) - 0.5) * 0.22
        );
        group.add(bud);
      }
      return group;
    };

    const createHouse = (seed = 0) => {
      const palette =
        PASTEL_HOUSE_PALETTES[Math.floor(seed * PASTEL_HOUSE_PALETTES.length) % PASTEL_HOUSE_PALETTES.length];
      const group = new THREE.Group();

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.38, 0.46),
        new THREE.MeshStandardMaterial({ color: palette.wall, roughness: 0.65 })
      );
      base.position.y = 0.19;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);

      // Warm glowing storybook window
      const windowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.12, 0.48),
        new THREE.MeshStandardMaterial({
          color: '#fef08a',
          emissive: '#fde047',
          emissiveIntensity: 0.45,
          roughness: 0.3,
        })
      );
      windowMesh.position.set(0.08, 0.22, 0);
      group.add(windowMesh);

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 0.3, 4),
        new THREE.MeshStandardMaterial({ color: palette.roof, roughness: 0.55 })
      );
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 0.52;
      roof.castShadow = true;
      group.add(roof);

      return group;
    };

    const streetLampOrbs: THREE.MeshStandardMaterial[] = [];
    const createStreetLamp = () => {
      const group = new THREE.Group();
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.03, 0.55, 6),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.3, roughness: 0.4 })
      );
      post.position.y = 0.275;
      post.castShadow = true;
      group.add(post);

      const orbMat = new THREE.MeshStandardMaterial({
        color: '#fff9c4',
        emissive: '#fde047',
        emissiveIntensity: 0.55,
        roughness: 0.2,
      });
      streetLampOrbs.push(orbMat);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), orbMat);
      orb.position.y = 0.58;
      group.add(orb);
      return group;
    };

    const createCyberBuilding = (seed: number) => {
      const group = new THREE.Group();
      const height = 0.8 + seed * 0.7;
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, height, 0.38),
        new THREE.MeshStandardMaterial({
          color: '#e0d4ff',
          emissive: '#a78bfa',
          emissiveIntensity: 0.15,
          roughness: 0.3,
          metalness: 0.2,
        })
      );
      base.position.y = height / 2;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);

      const band = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.06, 0.4),
        new THREE.MeshStandardMaterial({
          color: '#f9a8d4',
          emissive: '#f472b6',
          emissiveIntensity: 0.45,
          roughness: 0.2,
        })
      );
      band.position.y = height * 0.72;
      group.add(band);
      return group;
    };

    const createAlienPod = () => {
      const group = new THREE.Group();
      const baseGeom = new THREE.SphereGeometry(0.26, 10, 10);
      baseGeom.scale(1, 0.75, 1);
      const base = new THREE.Mesh(
        baseGeom,
        new THREE.MeshStandardMaterial({
          color: '#e9d5ff',
          emissive: '#c4b5fd',
          emissiveIntensity: 0.18,
          metalness: 0.25,
          roughness: 0.3,
        })
      );
      base.position.y = 0.14;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.27, 0.035, 6, 14),
        new THREE.MeshStandardMaterial({
          color: '#7dd3fc',
          emissive: '#38bdf8',
          emissiveIntensity: 0.35,
          roughness: 0.2,
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.11;
      group.add(ring);
      return group;
    };

    const createMountain = (isLava = false, seed = 0.5) => {
      const group = new THREE.Group();
      const height = 0.95 + seed * 0.65;
      const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(0.62, height, 6),
        new THREE.MeshStandardMaterial({
          color: isLava ? '#f5b8a4' : '#b8c9ee',
          roughness: 0.85,
        })
      );
      mountain.position.y = height / 2;
      mountain.castShadow = true;
      mountain.receiveShadow = true;
      group.add(mountain);

      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, height * 0.32, 6),
        new THREE.MeshStandardMaterial({
          color: isLava ? '#ff9f6e' : '#ffffff',
          emissive: isLava ? '#fb923c' : '#f8fafc',
          emissiveIntensity: isLava ? 0.35 : 0.1,
          roughness: 0.75,
        })
      );
      cap.position.y = height * 0.84;
      group.add(cap);
      return group;
    };

    const createRock = (seed = 0.5) => {
      const group = new THREE.Group();
      const mesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.2, 0),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.85 })
      );
      mesh.position.y = 0.1;
      mesh.scale.set(1, 0.65 + seed * 0.35, 1);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return group;
    };

    // 5. Construct 3D Grid Meshes with Bright Pastel Fantasy Town Palette
    const tileBoxGeom = new THREE.BoxGeometry(0.96, 0.16, 0.96);
    const tileWaterGeom = new THREE.BoxGeometry(0.96, 0.06, 0.96);
    const roadTopStripGeom = new THREE.BoxGeometry(0.62, 0.015, 0.62);

    const roadCapMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.28,
      roughness: 0.5,
    });

    const materials: { [key: string]: THREE.Material } = {
      // Bright pastel streets & avenues
      road_cobble: new THREE.MeshStandardMaterial({ color: '#fff4df', roughness: 0.55 }),
      road_dirt: new THREE.MeshStandardMaterial({ color: '#fce5be', roughness: 0.65 }),
      road_stone: new THREE.MeshStandardMaterial({ color: '#dcf6fc', roughness: 0.55 }),
      road_space: new THREE.MeshStandardMaterial({ color: '#e4dcff', roughness: 0.5 }),
      road_cyber: new THREE.MeshStandardMaterial({
        color: '#ffc7f4',
        emissive: '#f472b6',
        emissiveIntensity: 0.18,
        roughness: 0.35,
      }),
      road_lava: new THREE.MeshStandardMaterial({
        color: '#ffd0b3',
        emissive: '#fb923c',
        emissiveIntensity: 0.12,
        roughness: 0.55,
      }),

      // Bright pastel meadows, sands, water & town plazas
      grass: new THREE.MeshStandardMaterial({ color: '#9ee8ac', roughness: 0.8 }),
      grass_island: new THREE.MeshStandardMaterial({ color: '#86efac', roughness: 0.78 }),
      default: new THREE.MeshStandardMaterial({ color: '#9ee8ac', roughness: 0.8 }),
      sand: new THREE.MeshStandardMaterial({ color: '#fef2cc', roughness: 0.82 }),
      water: new THREE.MeshStandardMaterial({
        color: '#7dd8f7',
        emissive: '#38bdf8',
        emissiveIntensity: 0.12,
        roughness: 0.18,
        metalness: 0.25,
      }),
      stone: new THREE.MeshStandardMaterial({ color: '#f1eaff', roughness: 0.65 }),
      space_ground: new THREE.MeshStandardMaterial({ color: '#cbbdff', roughness: 0.72 }),
      space: new THREE.MeshStandardMaterial({ color: '#a594f9', roughness: 0.75 }),
      cyber: new THREE.MeshStandardMaterial({ color: '#dfd1ff', roughness: 0.6 }),
      volcanic_soil: new THREE.MeshStandardMaterial({ color: '#f5ccb4', roughness: 0.82 }),
      lava: new THREE.MeshStandardMaterial({
        color: '#ff9a6c',
        emissive: '#fb923c',
        emissiveIntensity: 0.45,
        roughness: 0.65,
      }),
      bridge: new THREE.MeshStandardMaterial({ color: '#f0c696', roughness: 0.75 }),
    };

    const obstacleWireframes: THREE.BoxHelper[] = [];
    const animatedTiles: { mesh: THREE.Mesh; tx: number; ty: number; isLava: boolean }[] = [];

    for (let tx = 0; tx < GRID_SIZE; tx++) {
      for (let ty = 0; ty < GRID_SIZE; ty++) {
        const type = getTileType(tx, ty);
        const mat = materials[type] || materials.default;
        const h = tileHash(tx, ty, 3);

        let mesh: THREE.Mesh;
        if (type === 'water' || type === 'lava') {
          mesh = new THREE.Mesh(tileWaterGeom, mat);
          mesh.position.set(tx - gridOffset, -0.04, ty - gridOffset);
          animatedTiles.push({ mesh, tx, ty, isLava: type === 'lava' });
        } else {
          mesh = new THREE.Mesh(tileBoxGeom, mat);
          mesh.position.set(tx - gridOffset, 0, ty - gridOffset);
        }

        mesh.receiveShadow = true;
        mesh.castShadow = type !== 'water' && type !== 'lava';
        scene.add(mesh);

        // Bright sunlit sheen cap + occasional corner fairy lamp on road/street tiles
        if (type.startsWith('road_')) {
          const roadCap = new THREE.Mesh(roadTopStripGeom, roadCapMat);
          roadCap.position.set(tx - gridOffset, 0.082, ty - gridOffset);
          roadCap.receiveShadow = true;
          scene.add(roadCap);

          if ((tx + ty) % 5 === 0 && !isNearCheckpoint(tx, ty)) {
            const lamp = createStreetLamp();
            lamp.position.set(tx - gridOffset + 0.43, 0.08, ty - gridOffset + 0.43);
            scene.add(lamp);
          }
        }

        // Spawn scenery on obstacle tiles
        if (type === 'obstacle') {
          let decor: THREE.Group;
          if (tx === 0 || tx === GRID_SIZE - 1 || ty === 0 || ty === GRID_SIZE - 1) {
            // Mix pastel mountains & lush perimeter fantasy trees for a bright storybook border
            if (h < 0.45) {
              decor = createPastelTree(h < 0.2 ? 'blossom' : 'pine', h);
            } else {
              decor = createMountain(tx > 20 && ty >= 20, h);
            }
          } else {
            if (tx < 12 && ty < 12) {
              decor = createAlienPod();
            } else if (tx >= 12 && tx <= 20 && ty < 8) {
              decor = createCyberBuilding(h);
            } else if (tx > 20 && ty < 12) {
              decor = createPastelTree(h < 0.45 ? 'blossom' : 'pine', h);
            } else if (tx < 12 && ty >= 20) {
              decor = createRock(h);
            } else if (tx > 20 && ty >= 20) {
              decor = createMountain(true, h);
            } else {
              decor = createHouse(h);
            }
          }
          decor.position.set(tx - gridOffset, 0.08, ty - gridOffset);
          scene.add(decor);
        }

        // Spawn lush pastel trees, cottages, and flower patches across safe scenic meadow tiles
        const scenicKind = scenicPlan.get(`${tx},${ty}`);
        if (scenicKind) {
          let scenicObj: THREE.Group;
          if (scenicKind === 'tree') {
            scenicObj = createPastelTree('pine', h);
          } else if (scenicKind === 'blossom') {
            scenicObj = createPastelTree('blossom', h);
          } else if (scenicKind === 'house') {
            scenicObj = createHouse(h);
          } else {
            scenicObj = createFlowerPatch(h);
          }
          scenicObj.position.set(tx - gridOffset, 0.08, ty - gridOffset);
          scene.add(scenicObj);
        }

        // Debug boundary wireframes
        if (!isWalkable(tx, ty)) {
          const helperGeom = new THREE.BoxGeometry(0.98, 0.4, 0.98);
          const helperMesh = new THREE.Mesh(
            helperGeom,
            new THREE.MeshBasicMaterial({
              color: '#ff0000',
              wireframe: true,
              visible: false,
            })
          );
          helperMesh.position.set(tx - gridOffset, 0.1, ty - gridOffset);
          scene.add(helperMesh);
          obstacleWireframes.push(new THREE.BoxHelper(helperMesh, '#ff4444'));
        }
      }
    }

    obstacleWireframes.forEach((h) => {
      h.visible = false;
      scene.add(h);
    });

    // 6. Draw 3D Checkpoint platforms, flags, stars, and pulsing tolerance rings
    const rotatingStars: THREE.Mesh[] = [];
    const gateBarriers = new Map<string, THREE.Group>();
    const ringsArray: { mesh: THREE.Mesh; level: Level }[] = [];
    const tooltipsArray: { sprite: THREE.Sprite; levelIndex: number }[] = [];

    // Bright pastel storybook floating label billboard
    const createTextSprite = (text: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (!ctx) return new THREE.Sprite();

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

      roundRect(4, 4, 248, 56, 14);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.fill();
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#312e81';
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

      const discMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.45, 0.06, 16),
        new THREE.MeshStandardMaterial({
          color: unlocked ? world.theme.primary : '#cbd5e1',
          roughness: 0.45,
        })
      );
      discMesh.receiveShadow = true;
      lvlGroup.add(discMesh);

      const postMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8),
        new THREE.MeshStandardMaterial({ color: '#f8fafc' })
      );
      postMesh.position.set(0, 0.4, 0);
      postMesh.castShadow = true;
      lvlGroup.add(postMesh);

      const bannerMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.22, 0.03),
        new THREE.MeshStandardMaterial({ color: unlocked ? world.theme.primary : '#94a3b8' })
      );
      bannerMesh.position.set(0.16, 0.7, 0);
      bannerMesh.castShadow = true;
      lvlGroup.add(bannerMesh);

      const starMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 0),
        new THREE.MeshStandardMaterial({
          color: unlocked ? '#ffd23f' : '#cbd5e1',
          emissive: unlocked ? '#f59e0b' : '#000000',
          emissiveIntensity: unlocked ? 0.35 : 0,
          metalness: 0.4,
          roughness: 0.2,
        })
      );
      starMesh.position.set(0, 1.1, 0);
      starMesh.castShadow = true;
      lvlGroup.add(starMesh);
      rotatingStars.push(starMesh);

      if (unlocked && starsEarned > 0) {
        for (let sIdx = 0; sIdx < starsEarned; sIdx++) {
          const miniStarMesh = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.06, 0),
            new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: 0.15 })
          );
          miniStarMesh.position.set((sIdx - (starsEarned - 1) / 2) * 0.16, 0.9, 0);
          lvlGroup.add(miniStarMesh);
        }
      }

      scene.add(lvlGroup);

      const ringMesh = new THREE.Mesh(
        new THREE.RingGeometry(1.42, 1.48, 32),
        new THREE.MeshStandardMaterial({
          color: unlocked ? world.theme.primary : '#94a3b8',
          emissive: unlocked ? world.theme.primary : '#000000',
          emissiveIntensity: 0.25,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
        })
      );
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.set(level.position.x - gridOffset, 0.09, level.position.y - gridOffset);
      scene.add(ringMesh);
      ringsArray.push({ mesh: ringMesh, level });

      const tooltipSprite = createTextSprite(`M${level.index}: ${level.title}`);
      tooltipSprite.position.set(level.position.x - gridOffset, 1.5, level.position.y - gridOffset);
      scene.add(tooltipSprite);
      tooltipsArray.push({ sprite: tooltipSprite, levelIndex: level.index });

      if (!unlocked) {
        const gateGroup = new THREE.Group();
        gateGroup.position.set(
          level.position.x - 0.4 - gridOffset,
          0,
          level.position.y - 0.4 - gridOffset
        );

        const postG = new THREE.BoxGeometry(0.12, 0.48, 0.12);
        const postM = new THREE.MeshStandardMaterial({ color: '#f9a8d4', roughness: 0.6 });
        const p1 = new THREE.Mesh(postG, postM);
        p1.position.set(-0.25, 0.24, 0);
        p1.castShadow = true;
        gateGroup.add(p1);

        const p2 = new THREE.Mesh(postG, postM);
        p2.position.set(0.25, 0.24, 0);
        p2.castShadow = true;
        gateGroup.add(p2);

        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.6, 0.12, 0.06),
          new THREE.MeshStandardMaterial({ color: '#fb7185', roughness: 0.55 })
        );
        rail.position.set(0, 0.32, 0);
        rail.castShadow = true;
        gateGroup.add(rail);

        scene.add(gateGroup);
        gateBarriers.set(level.id, gateGroup);
      }
    });

    // 7. Player's 3D Car Group
    const carGroup = new THREE.Group();
    scene.add(carGroup);

    const chassisMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.24, 0.46),
      new THREE.MeshStandardMaterial({
        color: activeAvatar.color || '#ff7b89',
        roughness: 0.35,
        metalness: 0.15,
      })
    );
    chassisMesh.castShadow = true;
    chassisMesh.receiveShadow = true;
    chassisMesh.position.set(0, 0.18, 0);
    carGroup.add(chassisMesh);

    const cabinMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.18, 0.38),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 })
    );
    cabinMesh.position.set(-0.08, 0.39, 0);
    cabinMesh.castShadow = true;
    carGroup.add(cabinMesh);

    const glassMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.14, 0.34),
      new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.15 })
    );
    glassMesh.position.set(0.18, 0.39, 0);
    carGroup.add(glassMesh);

    const wheelGeom = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 });
    const wheels: THREE.Mesh[] = [];

    [
      { x: -0.22, z: -0.25 },
      { x: -0.22, z: 0.25 },
      { x: 0.22, z: -0.25 },
      { x: 0.22, z: 0.25 },
    ].forEach((o) => {
      const wheel = new THREE.Mesh(wheelGeom, wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(o.x, 0.11, o.z);
      wheel.castShadow = true;
      carGroup.add(wheel);
      wheels.push(wheel);
    });

    const leftHeadlight = new THREE.SpotLight(0xfffde3, 0, 8, Math.PI / 6, 0.5, 1);
    leftHeadlight.position.set(0.4, 0.22, -0.16);
    carGroup.add(leftHeadlight);

    const rightHeadlight = new THREE.SpotLight(0xfffde3, 0, 8, Math.PI / 6, 0.5, 1);
    rightHeadlight.position.set(0.4, 0.22, 0.16);
    carGroup.add(rightHeadlight);

    const leftTarget = new THREE.Object3D();
    leftTarget.position.set(2, 0, -0.16);
    carGroup.add(leftTarget);
    leftHeadlight.target = leftTarget;

    const rightTarget = new THREE.Object3D();
    rightTarget.position.set(2, 0, 0.16);
    carGroup.add(rightTarget);
    rightHeadlight.target = rightTarget;

    // 8. Particle System for Soft Pastel Exhaust Puffs
    const trailParticles: TrailParticle[] = [];
    const pGeom = new THREE.SphereGeometry(0.08, 6, 6);
    const pMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.7,
    });

    // 9. Particle System for Weather
    const weatherGroup = new THREE.Group();
    scene.add(weatherGroup);

    const weatherParticles: {
      mesh: THREE.Mesh;
      speedY: number;
      speedX: number;
      speedZ: number;
      type: string;
    }[] = [];
    const weatherGeom = new THREE.BoxGeometry(0.04, 0.04, 0.04);
    const weatherMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.8,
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
        type: 'none',
      });
    }

    // 10. WebGL render loop
    let lastTime = performance.now();
    let animationFrameId: number;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      obstacleWireframes.forEach((h) => {
        h.visible = devMode;
      });

      // Drift fluffy pastel clouds gently across the sky
      clouds.forEach((c) => {
        c.group.position.x += c.speed * dt;
        if (c.group.position.x > 26) {
          c.group.position.x = -26;
        }
      });

      // Car physics logic
      const carData = physicsRef.current;
      let dx = 0;
      let dz = 0;

      const goUp =
        keysPressed.current['ArrowUp'] ||
        keysPressed.current['KeyW'] ||
        keysPressed.current['w'] ||
        keysPressed.current['W'];
      const goDown =
        keysPressed.current['ArrowDown'] ||
        keysPressed.current['KeyS'] ||
        keysPressed.current['s'] ||
        keysPressed.current['S'];
      const goLeft =
        keysPressed.current['ArrowLeft'] ||
        keysPressed.current['KeyA'] ||
        keysPressed.current['a'] ||
        keysPressed.current['A'];
      const goRight =
        keysPressed.current['ArrowRight'] ||
        keysPressed.current['KeyD'] ||
        keysPressed.current['d'] ||
        keysPressed.current['D'];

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

        const acceleration = 18.0;
        carData.vx += Math.cos(carData.angle) * acceleration * dt;
        carData.vz += Math.sin(carData.angle) * acceleration * dt;

        const travelSpeed = Math.sqrt(carData.vx * carData.vx + carData.vz * carData.vz);
        wheels.forEach((w) => {
          w.rotation.y += travelSpeed * 2 * dt;
        });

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

      const friction = 5.0;
      carData.vx -= carData.vx * friction * dt;
      carData.vz -= carData.vz * friction * dt;

      const maxSpeed = 10.5;
      const speed = Math.sqrt(carData.vx * carData.vx + carData.vz * carData.vz);
      if (speed > maxSpeed) {
        carData.vx = (carData.vx / speed) * maxSpeed;
        carData.vz = (carData.vz / speed) * maxSpeed;
      }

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

      carGroup.position.set(carData.x - gridOffset, 0, carData.z - gridOffset);
      carGroup.rotation.y = -carData.angle;

      const camTargetX = carGroup.position.x - 4.5;
      const camTargetY = 5.5;
      const camTargetZ = carGroup.position.z + 4.5;

      camera.position.x += (camTargetX - camera.position.x) * 0.08;
      camera.position.y += (camTargetY - camera.position.y) * 0.08;
      camera.position.z += (camTargetZ - camera.position.z) * 0.08;

      camera.lookAt(carGroup.position.x, 0.4, carGroup.position.z);

      rotatingStars.forEach((s) => {
        s.rotation.y += 0.025;
      });

      // Gentle pastel storybook time-of-day cycle (stays bright and readable at all times!)
      const totalTimeSec = now / 1000;
      const timeIndex = Math.floor((totalTimeSec / 55) % 4);
      const times: ('day' | 'sunrise' | 'sunset' | 'night')[] = ['day', 'sunrise', 'sunset', 'night'];
      const activeTime = times[timeIndex];

      const weatherIndex = Math.floor((totalTimeSec / 70) % 4);
      const weathers: ('sunny' | 'rainy' | 'snowy' | 'windy')[] = ['sunny', 'windy', 'snowy', 'rainy'];
      const activeWeather = weathers[weatherIndex];

      if (weatherRef.current !== activeWeather) {
        weatherRef.current = activeWeather;
        setWeatherState(activeWeather);
      }
      if (timeRef.current !== activeTime) {
        timeRef.current = activeTime;
        setTimeState(activeTime);
      }

      // Bright Pastel Sky & Multi-Sun Lerp Targets
      const targetFogColor = new THREE.Color('#bce9ff');
      let targetFogDensity = 0.009;
      const targetAmbientColor = new THREE.Color('#fffaf2');
      let targetAmbientIntensity = 0.7;
      const targetHemiSky = new THREE.Color('#dff5ff');
      let targetHemiIntensity = 1.2;
      const targetDirColor = new THREE.Color('#fff7d6');
      let targetDirIntensity = 1.85;
      const targetDirPos = new THREE.Vector3(18, 34, 16);
      let targetFillIntensity = 0.85;
      let targetLampGlow = 0.45;

      if (activeTime === 'sunrise') {
        targetFogColor.set('#ffdcc8');
        targetFogDensity = 0.011;
        targetAmbientColor.set('#fff1e6');
        targetAmbientIntensity = 0.68;
        targetHemiSky.set('#ffe4d6');
        targetHemiIntensity = 1.1;
        targetDirColor.set('#ffd9b3');
        targetDirIntensity = 1.65;
        targetDirPos.set(-18, 22, -10);
        targetFillIntensity = 0.8;
        targetLampGlow = 0.6;
      } else if (activeTime === 'sunset') {
        targetFogColor.set('#ffcce6');
        targetFogDensity = 0.012;
        targetAmbientColor.set('#fce7f3');
        targetAmbientIntensity = 0.65;
        targetHemiSky.set('#f5d0fe');
        targetHemiIntensity = 1.05;
        targetDirColor.set('#ffcf99');
        targetDirIntensity = 1.55;
        targetDirPos.set(22, 18, 8);
        targetFillIntensity = 0.75;
        targetLampGlow = 0.85;
      } else if (activeTime === 'night') {
        // Bright pastel fairy twilight — never pitch black!
        targetFogColor.set('#b8c2ff');
        targetFogDensity = 0.014;
        targetAmbientColor.set('#e0e7ff');
        targetAmbientIntensity = 0.6;
        targetHemiSky.set('#c7d2fe');
        targetHemiIntensity = 0.95;
        targetDirColor.set('#e0f2fe');
        targetDirIntensity = 1.15;
        targetDirPos.set(8, 28, -8);
        targetFillIntensity = 0.65;
        targetLampGlow = 1.35;
      }

      if (activeWeather === 'rainy') {
        targetFogColor.lerp(new THREE.Color('#c7e6f5'), 0.45);
        targetFogDensity += 0.005;
        targetDirIntensity *= 0.82;
      } else if (activeWeather === 'snowy') {
        targetFogColor.lerp(new THREE.Color('#f1f5ff'), 0.55);
        targetFogDensity += 0.007;
        targetDirIntensity *= 0.9;
      } else if (activeWeather === 'windy') {
        targetFogColor.lerp(new THREE.Color('#d8f0ff'), 0.3);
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

      hemiLight.color.lerp(targetHemiSky, 0.04);
      hemiLight.intensity += (targetHemiIntensity - hemiLight.intensity) * 0.04;

      dirLight.color.lerp(targetDirColor, 0.04);
      dirLight.intensity += (targetDirIntensity - dirLight.intensity) * 0.04;
      dirLight.position.lerp(targetDirPos, 0.04);

      fillSunLight.intensity += (targetFillIntensity - fillSunLight.intensity) * 0.04;

      streetLampOrbs.forEach((mat) => {
        mat.emissiveIntensity += (targetLampGlow - mat.emissiveIntensity) * 0.06;
      });

      const isSoftTwilight = activeTime === 'night' || activeTime === 'sunset';
      const headlightTargetIntensity = isSoftTwilight ? 4.5 : 0.0;
      leftHeadlight.intensity += (headlightTargetIntensity - leftHeadlight.intensity) * 0.1;
      rightHeadlight.intensity += (headlightTargetIntensity - rightHeadlight.intensity) * 0.1;

      // Weather particles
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
            p.mesh.scale.set(0.14, 3.5, 0.14);
            (p.mesh.material as THREE.MeshBasicMaterial).color.set('#7dd3fc');
            (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.45;
            p.speedY = -12 - Math.random() * 4;
            p.speedX = -1 - Math.random();
            p.speedZ = (Math.random() - 0.5) * 0.5;
          } else if (activeWeather === 'snowy') {
            p.mesh.scale.set(1.0, 1.0, 1.0);
            (p.mesh.material as THREE.MeshBasicMaterial).color.set('#ffffff');
            (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.85;
            p.speedY = -1.5 - Math.random();
            p.speedX = (Math.random() - 0.5) * 0.4;
            p.speedZ = (Math.random() - 0.5) * 0.4;
          } else if (activeWeather === 'windy') {
            p.mesh.scale.set(2.5, 0.08, 0.08);
            (p.mesh.material as THREE.MeshBasicMaterial).color.set('#fce7f3');
            (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.45;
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

      // Animated coastal waves & sherbet lava shimmer
      animatedTiles.forEach((tile) => {
        const wave = Math.sin(totalTimeSec * 2.5 + tile.tx * 0.5 + tile.ty * 0.3);
        if (tile.isLava) {
          tile.mesh.position.y = -0.05 + wave * 0.02;
          const heat = 0.35 + wave * 0.12;
          (tile.mesh.material as THREE.MeshStandardMaterial).emissive.setRGB(
            heat,
            heat * 0.45,
            heat * 0.18
          );
        } else {
          tile.mesh.position.y = -0.04 + wave * 0.035;
        }
      });

      // Pulsing checkpoint rings
      ringsArray.forEach((ring) => {
        const dx = carData.x - ring.level.position!.x;
        const dz = carData.z - ring.level.position!.y;
        const dist = Math.sqrt(dx * dx + dz * dz);

        const isNear = dist < 1.5;
        const mat = ring.mesh.material as THREE.MeshStandardMaterial;

        if (isNear) {
          const pulse = 1.0 + Math.sin(totalTimeSec * 8) * 0.06;
          ring.mesh.scale.set(pulse, pulse, 1.0);
          mat.opacity = 0.85;
          mat.emissive.set('#fbbf24');
          mat.color.set('#fde047');
        } else {
          const pulse = 1.0 + Math.sin(totalTimeSec * 1.5 + ring.level.index) * 0.03;
          ring.mesh.scale.set(pulse, pulse, 1.0);
          mat.opacity = 0.4 + Math.sin(totalTimeSec * 1.5 + ring.level.index) * 0.1;
          const world = WORLDS.find((w) => w.id === ring.level.worldId)!;
          mat.emissive.set(world.theme.primary);
          mat.color.set(world.theme.primary);
        }
      });

      tooltipsArray.forEach((t) => {
        t.sprite.position.y = 1.45 + Math.sin(totalTimeSec * 2.5 + t.levelIndex) * 0.05;
      });

      for (let i = trailParticles.length - 1; i >= 0; i--) {
        const p = trailParticles[i];
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.life++;

        const ratio = p.life / p.maxLife;
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - ratio) * 0.7;
        p.mesh.scale.setScalar(1 + ratio * 2);

        if (p.life >= p.maxLife) {
          scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          (p.mesh.material as THREE.Material).dispose();
          trailParticles.splice(i, 1);
        }
      }

      let closestLevel: Level | null = null;
      let minDist = 1.5;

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

      if (devMode) {
        setTelemetry({
          x: carData.x,
          z: carData.z,
          vx: carData.vx,
          vz: carData.vz,
          speed,
        });
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
      tileBoxGeom.dispose();
      tileWaterGeom.dispose();
      roadTopStripGeom.dispose();
      roadCapMat.dispose();
      sunOrbGeom.dispose();
      sunOrbMat.dispose();
      sunHaloGeom.dispose();
      sunHaloMat.dispose();
      cloudPuffGeom.dispose();
      cloudMat.dispose();
      weatherGeom.dispose();
      weatherMat.dispose();
      pGeom.dispose();
      pMat.dispose();
      tooltipsArray.forEach((t) => {
        t.sprite.material.map?.dispose();
        t.sprite.material.dispose();
      });
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [activeProfile, activeAvatar, devMode]);

  const handleTeleport = (level: Level) => {
    if (level.position) {
      physicsRef.current.x = level.position.x;
      physicsRef.current.z = level.position.y;
      physicsRef.current.vx = 0;
      physicsRef.current.vz = 0;
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-[#bce9ff] overflow-hidden rounded-[28px]">
      <canvas ref={canvasRef} className="block w-full h-full outline-none" />

      {/* Bright Pastel Weather & Time-of-day HUD */}
      <div className="absolute top-4 right-4 z-30 pointer-events-auto bg-white/85 border border-white/80 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-3 shadow-lg select-none">
        <span className="text-xl">
          {timeState === 'day' && '☀️'}
          {timeState === 'sunset' && '🌇'}
          {timeState === 'night' && '✨'}
          {timeState === 'sunrise' && '🌅'}
        </span>
        <div className="text-left leading-none">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-0.5">
            {timeState === 'day' && 'Sunny Day'}
            {timeState === 'sunset' && 'Pastel Sunset'}
            {timeState === 'night' && 'Fairy Twilight'}
            {timeState === 'sunrise' && 'Peach Dawn'}
          </span>
          <span className="text-xs font-black text-slate-800 capitalize">
            {weatherState === 'sunny' && '🌤️ Sunny'}
            {weatherState === 'rainy' && '🌦️ Light Shower'}
            {weatherState === 'snowy' && '❄️ Soft Snow'}
            {weatherState === 'windy' && '🌸 Blossom Breeze'}
          </span>
        </div>
      </div>

      {/* Developer Debug Utilities Overlay */}
      <div className="absolute top-4 left-4 z-30 pointer-events-auto">
        <button
          onClick={() => setDevMode(!devMode)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer ${
            devMode
              ? 'bg-purple-500 text-white border border-purple-400'
              : 'bg-white/80 text-slate-600 border border-white/80 hover:bg-white'
          }`}
        >
          {devMode ? '🛠️ Dev Mode: Active' : '🛠️ Debug Utilities'}
        </button>

        {devMode && (
          <div className="mt-2 bg-white/95 border border-purple-200 backdrop-blur-md p-4 rounded-2xl max-w-sm w-64 text-left shadow-2xl space-y-3 select-none">
            <h5 className="text-xs font-black text-purple-600 uppercase tracking-wider">
              Physics Telemetry
            </h5>
            <div className="text-[10px] font-mono text-slate-700 space-y-0.5 leading-relaxed">
              <p>
                Position: ({telemetry.x.toFixed(2)}, {telemetry.z.toFixed(2)})
              </p>
              <p>
                Velocity: ({telemetry.vx.toFixed(2)}, {telemetry.vz.toFixed(2)})
              </p>
              <p>Speed: {telemetry.speed.toFixed(2)} cells/s</p>
              <p>Focused: {focusedLvlState ? focusedLvlState.id : 'none'}</p>
            </div>

            <h5 className="text-xs font-black text-purple-600 uppercase tracking-wider pt-2 border-t border-purple-100">
              Teleport Shortcuts
            </h5>
            <div className="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto pr-1">
              {allLevels.map((lvl) => {
                const world = WORLDS.find((w) => w.id === lvl.worldId)!;
                const unlocked = isLevelUnlocked(activeProfile, lvl, world);
                return (
                  <button
                    key={lvl.id}
                    onClick={() => handleTeleport(lvl)}
                    disabled={!unlocked && !devMode}
                    className="px-1.5 py-1 text-[9px] font-bold bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 rounded text-center truncate disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    {lvl.id}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Pastel Grid Instruction HUD */}
      <div className="absolute bottom-4 left-4 right-4 bg-white/85 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/80 text-center pointer-events-none select-none z-10 flex flex-col md:flex-row items-center justify-between gap-2 shadow-lg">
        <p className="text-xs font-bold text-slate-600">
          🎮 <strong className="text-slate-900">Controls:</strong> Use Arrow Keys / WASD to drive around Fantasy Town.
        </p>
        <p className="text-xs font-black text-slate-700">
          🚀 <strong className="text-[var(--color-brand)]">Select level:</strong> Stop on a pad & press{' '}
          <span className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded font-black">Space</span> or{' '}
          <span className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded font-black">Tab</span>!
        </p>
      </div>

      <div className="absolute inset-0 border border-white/40 rounded-[28px] pointer-events-none" />
    </div>
  );
};

export default ThreeWorldMap;
