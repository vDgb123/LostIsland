import { FISH_SPECIES } from '../data/fishingData.js';
import { ITEMS } from '../data/items.js';

export class AssetManager {
  constructor() {
    this.images = {};
    this.loaded = false;
  }

  async loadAll() {
    const manifest = {
      tiles: 'assets/tiles/island_tiles.png',
      player: 'assets/player/survivor.png',
      portraits: 'assets/player/portraits.png',
      crops: 'assets/crops/Crop_Spritesheet.png',
      aloe: 'assets/crops/aloe_sheet.png',
      props: 'assets/props/props_sheet.png',
      items: 'assets/items/items_sheet.png',
      ui_pack: 'assets/ui/ui_pack.png',
      ui_icons: 'assets/ui/ui_icons.png',
      animal_turtle: 'assets/animals/turtle.png',
      animal_boar: 'assets/animals/boar.png',
      animal_chicken: 'assets/animals/chicken.png',
      animal_rabbit: 'assets/animals/rabbit.png',
      animal_seagull: 'assets/animals/seagull.png',
      animal_parrot: 'assets/animals/parrot.png',
      animal_crab: 'assets/animals/crab.png',
      animal_critters: 'assets/animals/critters.png'
    };

    for (const fish of FISH_SPECIES) {
      manifest[`fish_${fish.id}`] = `assets/fish/${fish.id}.png`;
    }

    const entries = Object.entries(manifest);
    await Promise.all(entries.map(([key, src]) => this._loadImage(key, src)));
    this.loaded = true;
  }

  _loadImage(key, src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.images[key] = img;
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Failed to load asset: ${src}`));
      img.src = src;
    });
  }

  get(key) {
    return this.images[key];
  }

  drawTile(ctx, col, row, dx, dy, size = 16) {
    ctx.drawImage(this.images.tiles, col * 16, row * 16, 16, 16, Math.round(dx), Math.round(dy), size, size);
  }

  drawUIIcon(ctx, index, dx, dy, size = 16) {
    ctx.drawImage(this.images.ui_icons, index * 16, 0, 16, 16, Math.round(dx), Math.round(dy), size, size);
  }

  drawPortrait(ctx, index, dx, dy, size = 64) {
    ctx.drawImage(this.images.portraits, index * 32, 0, 32, 32, Math.round(dx), Math.round(dy), size, size);
  }

  drawItem(ctx, itemId, dx, dy, size = 32) {
    const def = ITEMS[itemId];
    if (!def) return;
    ctx.imageSmoothingEnabled = false;
    if (def.fishSprite) {
      const img = this.images[`fish_${def.fishSprite}`];
      if (!img) return;
      const h = Math.round(size * 0.56);
      const oy = Math.round((size - h) / 2);
      ctx.drawImage(img, 0, 0, img.width, img.height, Math.round(dx), Math.round(dy) + oy, size, h);
    } else if (def.icon) {
      const [col, row] = def.icon;
      ctx.drawImage(this.images.items, col * 16, row * 16, 16, 16, Math.round(dx), Math.round(dy), size, size);
    }
  }

  createItemCanvas(itemId, size = 32) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    this.drawItem(ctx, itemId, 0, 0, size);
    return c;
  }

  createUIIconCanvas(index, size = 24) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    this.drawUIIcon(ctx, index, 0, 0, size);
    return c;
  }
}
