export const MAP_W = 96;
export const MAP_H = 76;
export const TILE_SIZE = 16;

export const TILE = {
  DEEP_OCEAN: 0,
  SHALLOW_WATER: 1,
  REEF_WATER: 2,
  FRESHWATER: 3,
  WET_SAND: 4,
  SAND: 5,
  MEADOW: 6,
  FERTILE: 7,
  JUNGLE: 8,
  HIGHLAND: 9,
  CLIFF_TOP: 10,
  CLIFF_WALL: 11,
  CAVE_FLOOR: 12,
  DIRT_PATH: 13,
  DOCK: 14,
  TIDEPOOL: 15,
  WATERFALL: 16
};

export const BIOME_LABELS = {
  beach: 'Bãi Cát Nam',
  reef: 'Mũi Đá & Rạn San Hô',
  valley: 'Thung Lũng Đất Màu',
  jungle: 'Rừng Dừa & Rừng Rậm',
  highland: 'Vách Đá & Mỏ Khoáng',
  shipwreck: 'Mũi Tàu Đắm',
  ocean: 'Vịnh Biển LostIsland'
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2D(xi, yi);
  const b = hash2D(xi + 1, yi);
  const c = hash2D(xi, yi + 1);
  const d = hash2D(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function generateIslandWorld() {
  const rng = mulberry32(20261208);
  const tiles = new Uint8Array(MAP_W * MAP_H);
  const variants = new Uint8Array(MAP_W * MAP_H);
  const biomes = new Array(MAP_W * MAP_H).fill('ocean');

  const idx = (x, y) => y * MAP_W + x;

  // 1. Sculpt organic tropical island silhouette + East Rocky Cape + West Shipwreck Cove
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const nx = (x - 46) / 34;
      const ny = (y - 38) / 25;
      const baseDist = Math.sqrt(nx * nx + ny * ny);
      const n1 = smoothNoise(x * 0.08, y * 0.08) * 0.28;
      const n2 = smoothNoise(x * 0.19, y * 0.19) * 0.12;
      let elev = 1.0 - baseDist + n1 + n2 - 0.16;

      // East rocky cape jutting out into deep reef sea
      const capeDx = (x - 76) / 14;
      const capeDy = (y - 46) / 7;
      const capeBoost = Math.max(0, 0.52 - Math.sqrt(capeDx * capeDx + capeDy * capeDy) * 0.45);
      elev += capeBoost;

      // West shipwreck sandbar cove
      const coveDx = (x - 17) / 11;
      const coveDy = (y - 49) / 8;
      const coveBoost = Math.max(0, 0.42 - Math.sqrt(coveDx * coveDx + coveDy * coveDy) * 0.42);
      elev += coveBoost;

      // South beach friendly gentle bay around spawn & raft site
      const bayDx = (x - 48) / 18;
      const bayDy = (y - 59) / 8;
      if (Math.sqrt(bayDx * bayDx + bayDy * bayDy) < 1.1) {
        elev = Math.max(elev, 0.24 - Math.max(0, y - 61) * 0.09);
      }

      // Hard ocean border margin
      if (x < 5 || y < 5 || x >= MAP_W - 5 || y >= MAP_H - 5) elev = -0.5;

      let t = TILE.DEEP_OCEAN;
      let biome = 'ocean';

      if (elev < -0.04) {
        t = (x > 64 && y > 34 && y < 64 && hash2D(x, y) < 0.35) ? TILE.REEF_WATER : TILE.DEEP_OCEAN;
      } else if (elev < 0.12) {
        t = (x > 70 && y > 38 && y < 58) ? TILE.REEF_WATER : TILE.SHALLOW_WATER;
      } else if (elev < 0.18) {
        t = TILE.WET_SAND;
        biome = x < 26 && y > 40 ? 'shipwreck' : (x > 68 && y > 36 ? 'reef' : 'beach');
      } else if (elev < 0.30) {
        t = (x > 70 && y > 39 && y < 54) ? TILE.TIDEPOOL : TILE.SAND;
        biome = x < 26 && y > 40 ? 'shipwreck' : (x > 68 && y > 36 ? 'reef' : 'beach');
      } else {
        // Interior biomes by geography
        if (x >= 24 && x <= 51 && y >= 29 && y <= 50) {
          t = TILE.FERTILE;
          biome = 'valley';
        } else if (x >= 18 && x <= 42 && y >= 13 && y <= 28) {
          t = TILE.HIGHLAND;
          biome = 'highland';
        } else if (x > 69 && y > 38 && y < 54) {
          t = TILE.TIDEPOOL;
          biome = 'reef';
        } else if (x < 25 && y >= 42 && y <= 58) {
          t = TILE.SAND;
          biome = 'shipwreck';
        } else if (y < 44 && x > 43) {
          t = TILE.JUNGLE;
          biome = 'jungle';
        } else {
          t = TILE.MEADOW;
          biome = y > 48 ? 'beach' : 'jungle';
        }
      }

      tiles[idx(x, y)] = t;
      biomes[idx(x, y)] = biome;
      variants[idx(x, y)] = Math.floor(rng() * 100);
    }
  }

  // 2. Sculpt Northwest Cliff Terraces & Sheltered Cave Alcove
  for (let y = 14; y <= 20; y++) {
    for (let x = 22; x <= 38; x++) {
      if (tiles[idx(x, y)] === TILE.HIGHLAND || tiles[idx(x, y)] === TILE.MEADOW || tiles[idx(x, y)] === TILE.JUNGLE) {
        if (y <= 16) tiles[idx(x, y)] = TILE.CLIFF_TOP;
        else if (y === 17) tiles[idx(x, y)] = TILE.CLIFF_WALL;
      }
    }
  }
  // Cozy wind-sheltered cave alcove carved into cliff (x: 27..31, y: 16..19)
  for (let y = 16; y <= 19; y++) {
    for (let x = 27; x <= 31; x++) {
      tiles[idx(x, y)] = TILE.CAVE_FLOOR;
      biomes[idx(x, y)] = 'highland';
    }
  }

  // 3. Sculpt Freshwater Waterfall, Valley Stream & Tranquil Pond!
  tiles[idx(36, 17)] = TILE.WATERFALL;
  tiles[idx(37, 17)] = TILE.WATERFALL;
  for (let y = 18; y <= 37; y++) {
    const cx = Math.round(36.5 + Math.sin(y * 0.28) * 1.6);
    tiles[idx(cx, y)] = TILE.FRESHWATER;
    tiles[idx(cx + 1, y)] = TILE.FRESHWATER;
    biomes[idx(cx, y)] = 'valley';
    biomes[idx(cx + 1, y)] = 'valley';
  }
  // Freshwater Pond (center ~ 39, 40)
  for (let y = 36; y <= 44; y++) {
    for (let x = 34; x <= 44; x++) {
      const dx = (x - 39) / 4.8;
      const dy = (y - 40) / 3.6;
      if (dx * dx + dy * dy <= 1.0) {
        tiles[idx(x, y)] = TILE.FRESHWATER;
        biomes[idx(x, y)] = 'valley';
      }
    }
  }
  // Wooden footbridge across upper stream so walking east-west is effortless
  for (let x = 34; x <= 40; x++) {
    if (tiles[idx(x, 28)] === TILE.FRESHWATER) tiles[idx(x, 28)] = TILE.DOCK;
  }

  // 4. Sculpt Deep-Sea Fishing Pier extending off East Rocky Cape into Deep Reef Water!
  for (let x = 75; x <= 83; x++) {
    tiles[idx(x, 46)] = TILE.DOCK;
    tiles[idx(x, 47)] = TILE.DOCK;
    biomes[idx(x, 46)] = 'reef';
    biomes[idx(x, 47)] = 'reef';
  }
  // Ensure deep/reef water right around pier tip
  for (let y = 42; y <= 51; y++) {
    for (let x = 84; x <= 90; x++) {
      tiles[idx(x, y)] = (x + y) % 3 === 0 ? TILE.REEF_WATER : TILE.DEEP_OCEAN;
    }
  }

  // 5. Gentle Dirt Footpaths connecting Beach -> Valley -> Jungle -> Quarry -> Shipwreck -> Reef Cape
  const drawPath = (x0, y0, x1, y1) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(x0 + ((x1 - x0) * i) / steps);
      const py = Math.round(y0 + ((y1 - y0) * i) / steps);
      for (let oy = 0; oy <= 1; oy++) {
        for (let ox = 0; ox <= 1; ox++) {
          const tx = px + ox;
          const ty = py + oy;
          const cur = tiles[idx(tx, ty)];
          if (cur === TILE.MEADOW || cur === TILE.JUNGLE || cur === TILE.HIGHLAND || cur === TILE.FERTILE) {
            tiles[idx(tx, ty)] = TILE.DIRT_PATH;
          }
        }
      }
    }
  };
  drawPath(46, 56, 45, 45);
  drawPath(45, 45, 33, 43);
  drawPath(45, 45, 58, 36);
  drawPath(45, 45, 74, 46);
  drawPath(33, 43, 22, 49);
  drawPath(32, 35, 30, 23);

  // Preserve prime fertile farming clearing right beside the valley pond
  for (let y = 36; y <= 41; y++) {
    for (let x = 27; x <= 33; x++) {
      if (tiles[idx(x, y)] !== TILE.FRESHWATER) {
        tiles[idx(x, y)] = TILE.FERTILE;
        biomes[idx(x, y)] = 'valley';
      }
    }
  }

      // Ensure clear starter beach & wide turquoise shallow bay along South shore
  for (let y = 55; y <= 61; y++) {
    for (let x = 43; x <= 51; x++) {
      if (tiles[idx(x, y)] <= TILE.WET_SAND) tiles[idx(x, y)] = TILE.SAND;
    }
  }
  for (let x = 34; x <= 64; x++) {
    if (tiles[idx(x, 62)] <= TILE.WET_SAND) tiles[idx(x, 62)] = TILE.WET_SAND;
    for (let y = 63; y <= 67; y++) {
      if (tiles[idx(x, y)] === TILE.DEEP_OCEAN || tiles[idx(x, y)] === TILE.REEF_WATER || tiles[idx(x, y)] === TILE.WET_SAND) {
        tiles[idx(x, y)] = TILE.SHALLOW_WATER;
      }
    }
  }
  for (let y = 58; y <= 62; y++) {
    for (let x = 58; x <= 63; x++) {
      tiles[idx(x, y)] = TILE.SAND;
      biomes[idx(x, y)] = 'beach';
    }
  }
  for (let x = 58; x <= 63; x++) {
    tiles[idx(x, 63)] = TILE.WET_SAND;
    tiles[idx(x, 64)] = TILE.SHALLOW_WATER;
    tiles[idx(x, 65)] = TILE.SHALLOW_WATER;
    tiles[idx(x, 66)] = TILE.SHALLOW_WATER;
  }

  // Ensure Shipwreck area (15..22, 46..52) is walkable sand
  for (let y = 46; y <= 52; y++) {
    for (let x = 15; x <= 23; x++) {
      if (tiles[idx(x, y)] <= TILE.WET_SAND) tiles[idx(x, y)] = TILE.SAND;
      biomes[idx(x, y)] = 'shipwreck';
    }
  }

  // 6. Populate Rich Hand-Placed Landmarks + Organic Natural Props
  const props = [];
  const occupied = new Set();
  let nextPropId = 1;

  const canPlace = (tx, ty, w = 1, h = 1) => {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const x = tx + dx;
        const y = ty + dy;
        if (x < 4 || y < 4 || x >= MAP_W - 4 || y >= MAP_H - 4) return false;
        if (occupied.has(`${x},${y}`)) return false;
        const t = tiles[idx(x, y)];
        if (t <= TILE.FRESHWATER || t === TILE.CLIFF_TOP || t === TILE.CLIFF_WALL || t === TILE.WATERFALL) return false;
      }
    }
    return true;
  };

  const reserve = (tx, ty, w = 1, h = 1) => {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) occupied.add(`${tx + dx},${ty + dy}`);
  };

  const addProp = (kind, tx, ty, extra = {}) => {
    const w = extra.w || 1;
    const h = extra.h || 1;
    reserve(tx, ty, w, h);
    props.push({
      id: nextPropId++,
      kind,
      tx,
      ty,
      hp: extra.hp ?? 3,
      maxHp: extra.hp ?? 3,
      hasFruit: extra.hasFruit ?? true,
      regrowDays: 0,
      shakeTimer: 0,
      opened: false,
      ...extra
    });
  };

  // Reserve player spawn, raft build site, and fertile core plot clearing
  reserve(46, 57, 3, 3);
  reserve(59, 59, 4, 3); // Raft site
  reserve(28, 36, 6, 5); // Open prime meadow clearing beside pond for instant farming!

  // Landmarks
  addProp('shipwreck', 16, 48, { w: 4, h: 2, solid: true, hp: 999 });
  addProp('ancient_chest', 21, 49, { solid: true, hp: 999, loot: [
    { id: 'seed_pineapple', qty: 3 },
    { id: 'seed_watermelon', qty: 3 },
    { id: 'iron_ingot', qty: 2 },
    { id: 'flint', qty: 2 },
    { id: 'pearl', qty: 1 }
  ] });
  addProp('signpost', 21, 51, { solid: true, hp: 999, storyKey: 'shipwreck_clue' });

  // Beach wooden pilings (for Seagulls to perch on!)
  addProp('piling', 42, 60, { solid: true, hp: 999 });
  addProp('piling', 54, 60, { solid: true, hp: 999 });
  addProp('piling', 71, 51, { solid: true, hp: 999 });

  // 6 Messages in Bottles placed around shorelines & landmarks (findable by walking OR fishing!)
  const bottleSpots = [
    [49, 59, 1], // Right near starting beach for immediate discovery!
    [22, 52, 2], // Near Shipwreck Cove
    [73, 49, 3], // Near East Rocky Cape
    [66, 26, 4], // Northeast Jungle Shore
    [29, 18, 5], // Inside the sheltered Northwest Cave Alcove!
    [57, 61, 6]  // Near Raft Site cove
  ];
  for (const [bx, by, letterId] of bottleSpots) {
    if (!occupied.has(`${bx},${by}`)) {
      addProp('bottle', bx, by, { solid: false, hp: 1, letterId });
    }
  }

  // Starter nearby resources around spawn beach so first 30 seconds feel generous & snappy!
  addProp('driftwood', 43, 56, { solid: false, hp: 2 });
  addProp('driftwood', 51, 57, { solid: false, hp: 2 });
  addProp('seashell', 48, 60, { solid: false, hp: 1 });
  addProp('flint_rock', 52, 55, { solid: true, hp: 2 });
  addProp('palm', 41, 54, { solid: true, hp: 5, hasFruit: true });
  addProp('palm', 53, 53, { solid: true, hp: 5, hasFruit: true });
  addProp('dig_spot', 44, 60, { solid: false, hp: 1, digVariant: 'x' });
  addProp('dig_spot', 55, 61, { solid: false, hp: 1, digVariant: 'bubble' });
  addProp('berry_bush', 44, 49, { solid: true, hp: 2, hasFruit: true });
  addProp('wild_aloe', 49, 48, { solid: false, hp: 1 });

  // Procedural biome dressing
  for (let y = 8; y < MAP_H - 8; y++) {
    for (let x = 8; x < MAP_W - 8; x++) {
      if (occupied.has(`${x},${y}`)) continue;
      const t = tiles[idx(x, y)];
      if (t === TILE.DIRT_PATH || t === TILE.DOCK || t <= TILE.FRESHWATER || t === TILE.CLIFF_TOP || t === TILE.CLIFF_WALL || t === TILE.WATERFALL) continue;
      const r = rng();

      if (t === TILE.SAND || t === TILE.WET_SAND) {
        if (r < 0.018 && canPlace(x, y)) addProp('palm', x, y, { solid: true, hp: 5, hasFruit: true });
        else if (r < 0.032) addProp('driftwood', x, y, { solid: false, hp: 2 });
        else if (r < 0.052) addProp('seashell', x, y, { solid: false, hp: 1 });
        else if (r < 0.064) addProp('dig_spot', x, y, { solid: false, hp: 1, digVariant: rng() < 0.5 ? 'x' : 'bubble' });
      } else if (t === TILE.TIDEPOOL) {
        if (r < 0.08) addProp('flint_rock', x, y, { solid: true, hp: 3 });
        else if (r < 0.14) addProp('oyster_pool', x, y, { solid: false, hp: 1 });
        else if (r < 0.18) addProp('stone_boulder', x, y, { solid: true, hp: 4 });
      } else if (t === TILE.FERTILE) {
        if (r < 0.016) addProp('berry_bush', x, y, { solid: true, hp: 2, hasFruit: true });
        else if (r < 0.028) addProp('wild_aloe', x, y, { solid: false, hp: 1 });
        else if (r < 0.038) addProp('clay_deposit', x, y, { solid: false, hp: 2 });
        else if (r < 0.046) addProp('dig_spot', x, y, { solid: false, hp: 1, digVariant: 'x' });
      } else if (t === TILE.JUNGLE || t === TILE.MEADOW) {
        if (r < 0.032) addProp('palm', x, y, { solid: true, hp: 5, hasFruit: true });
        else if (r < 0.054) addProp('banana_tree', x, y, { solid: true, hp: 5, hasFruit: true });
        else if (r < 0.086) addProp('hardwood', x, y, { solid: true, hp: 6 });
        else if (r < 0.114) addProp('bamboo', x, y, { solid: true, hp: 4 });
        else if (r < 0.132) addProp('berry_bush', x, y, { solid: true, hp: 2, hasFruit: true });
        else if (r < 0.146) addProp('mushroom', x, y, { solid: false, hp: 1 });
        else if (r < 0.156) addProp('wild_aloe', x, y, { solid: false, hp: 1 });
      } else if (t === TILE.HIGHLAND) {
        if (r < 0.075) addProp('stone_boulder', x, y, { solid: true, hp: 5 });
        else if (r < 0.125) addProp('iron_vein', x, y, { solid: true, hp: 6 });
        else if (r < 0.155) addProp('clay_deposit', x, y, { solid: false, hp: 2 });
        else if (r < 0.178) addProp('flint_rock', x, y, { solid: true, hp: 3 });
        else if (r < 0.195) addProp('hardwood', x, y, { solid: true, hp: 6 });
      }
    }
  }

  return {
    width: MAP_W,
    height: MAP_H,
    tiles,
    variants,
    biomes,
    props,
    spawn: { x: 47 * TILE_SIZE, y: 58 * TILE_SIZE },
    raftSite: { tx: 60, ty: 60 }
  };
}
