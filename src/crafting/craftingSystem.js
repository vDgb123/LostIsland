import { ITEMS, ITEM_TYPES } from '../data/items.js';
import { RECIPES, RAFT_STAGES } from '../data/recipes.js';

export class InventorySystem {
  constructor() {
    this.size = 27; // 0..8 Hotbar, 9..26 Backpack
    this.slots = Array.from({ length: this.size }, () => null);
    this.selectedHotbar = 0;
    this.equippedBaitId = null;
    this._initStarterKit();
  }

  _initStarterKit() {
    this.slots[0] = { id: 'axe_wood', qty: 1 };
    this.slots[1] = { id: 'pickaxe_wood', qty: 1 };
    this.slots[2] = { id: 'hoe_wood', qty: 1 };
    this.slots[3] = { id: 'watering_gourd', qty: 1, water: 6 };
    this.slots[4] = { id: 'shovel_wood', qty: 1 };
    this.slots[5] = { id: 'rod_bamboo', qty: 1 };
    this.slots[6] = { id: 'knife_wood', qty: 1 };
    this.slots[7] = { id: 'seed_sweet_potato', qty: 4 };
    this.slots[8] = { id: 'coconut', qty: 2 };
    this.addItem('seed_wild_tomato', 2);
    this.addItem('worm', 3);
    this.addItem('flint', 1);
    this.equippedBaitId = 'worm';
  }

  getSelected() {
    return this.slots[this.selectedHotbar];
  }

  addItem(id, qty = 1, quality = 'normal', extra = {}) {
    const def = ITEMS[id];
    if (!def || qty <= 0) return false;

    if (def.stackable) {
      for (let i = 0; i < this.size; i++) {
        const s = this.slots[i];
        if (s && s.id === id && (s.quality || 'normal') === quality && s.qty < 99) {
          const add = Math.min(qty, 99 - s.qty);
          s.qty += add;
          qty -= add;
          if (qty <= 0) return true;
        }
      }
    }

    while (qty > 0) {
      const empty = this.slots.findIndex(s => s === null);
      if (empty === -1) return false;
      const take = def.stackable ? Math.min(qty, 99) : 1;
      const item = { id, qty: take, ...extra };
      if (quality === 'gold') item.quality = 'gold';
      if (def.toolKind === 'watering' && item.water === undefined) item.water = def.maxWater;
      this.slots[empty] = item;
      qty -= take;
    }
    return true;
  }

  countItem(id) {
    let total = 0;
    for (const s of this.slots) {
      if (s && s.id === id) total += s.qty;
    }
    return total;
  }

  countByTag(tag) {
    let total = 0;
    for (const s of this.slots) {
      if (!s) continue;
      const def = ITEMS[s.id];
      if (tag === 'any_fish' && def && def.type === ITEM_TYPES.FISH) total += s.qty;
    }
    return total;
  }

  removeItem(id, qty = 1) {
    if (this.countItem(id) < qty) return false;
    for (let i = this.size - 1; i >= 0 && qty > 0; i--) {
      const s = this.slots[i];
      if (!s || s.id !== id) continue;
      const take = Math.min(s.qty, qty);
      s.qty -= take;
      qty -= take;
      if (s.qty <= 0) this.slots[i] = null;
    }
    return true;
  }

  removeFromSlot(index, qty = 1) {
    const s = this.slots[index];
    if (!s || s.qty < qty) return false;
    s.qty -= qty;
    if (s.qty <= 0) this.slots[index] = null;
    return true;
  }

  removeByTag(tag, qty = 1) {
    if (this.countByTag(tag) < qty) return false;
    for (let i = this.size - 1; i >= 0 && qty > 0; i--) {
      const s = this.slots[i];
      if (!s) continue;
      const def = ITEMS[s.id];
      if (tag === 'any_fish' && def && def.type === ITEM_TYPES.FISH) {
        const take = Math.min(s.qty, qty);
        s.qty -= take;
        qty -= take;
        if (s.qty <= 0) this.slots[i] = null;
      }
    }
    return true;
  }

  swapSlots(a, b) {
    if (a < 0 || b < 0 || a >= this.size || b >= this.size || a === b) return;
    const itemA = this.slots[a];
    const itemB = this.slots[b];
    if (itemA && itemB && itemA.id === itemB.id && ITEMS[itemA.id]?.stackable && (itemA.quality || 'normal') === (itemB.quality || 'normal')) {
      const move = Math.min(itemA.qty, 99 - itemB.qty);
      itemB.qty += move;
      itemA.qty -= move;
      if (itemA.qty <= 0) this.slots[a] = null;
      return;
    }
    this.slots[a] = itemB;
    this.slots[b] = itemA;
  }

  canCraft(recipe, stations) {
    if (recipe.station === 'workbench' && !stations.workbench) return false;
    if (recipe.station === 'campfire' && !stations.campfire) return false;
    if (recipe.station === 'drying_rack' && !stations.drying_rack) return false;
    for (const ing of recipe.ingredients) {
      const have = ing.tag ? this.countByTag(ing.tag) : this.countItem(ing.id);
      if (have < ing.qty) return false;
    }
    return true;
  }

  craft(recipeId, stations) {
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe || !this.canCraft(recipe, stations)) return null;

    // Preserve hotbar slot when upgrading a tool
    let upgradeSlot = -1;
    if (recipe.category === 'upgrade') {
      const oldToolIng = recipe.ingredients[0];
      upgradeSlot = this.slots.findIndex(s => s && s.id === oldToolIng.id);
    }

    for (const ing of recipe.ingredients) {
      if (ing.tag) this.removeByTag(ing.tag, ing.qty);
      else this.removeItem(ing.id, ing.qty);
    }

    if (upgradeSlot !== -1 && this.slots[upgradeSlot] === null) {
      const def = ITEMS[recipe.result.id];
      const newItem = { id: recipe.result.id, qty: recipe.result.qty };
      if (def.toolKind === 'watering') newItem.water = def.maxWater;
      this.slots[upgradeSlot] = newItem;
    } else {
      this.addItem(recipe.result.id, recipe.result.qty);
    }

    if (recipe.bonusItem) {
      this.addItem(recipe.bonusItem.id, recipe.bonusItem.qty);
    }
    return recipe;
  }

  canBuildRaftStage(currentStage) {
    const next = RAFT_STAGES[currentStage];
    if (!next) return false;
    return next.ingredients.every(ing => this.countItem(ing.id) >= ing.qty);
  }

  consumeRaftStage(currentStage) {
    const next = RAFT_STAGES[currentStage];
    if (!next || !this.canBuildRaftStage(currentStage)) return false;
    for (const ing of next.ingredients) this.removeItem(ing.id, ing.qty);
    return true;
  }

  getActiveBait() {
    if (this.equippedBaitId && this.countItem(this.equippedBaitId) > 0) {
      return ITEMS[this.equippedBaitId];
    }
    return null;
  }

  setBait(itemId) {
    if (!itemId) {
      this.equippedBaitId = null;
      return;
    }
    const def = ITEMS[itemId];
    if (def && def.baitPower && this.countItem(itemId) > 0) {
      this.equippedBaitId = itemId;
    }
  }

  transferToChest(slotIdx, chestSlots) {
    const item = this.slots[slotIdx];
    if (!item) return false;
    const def = ITEMS[item.id];
    if (def.stackable) {
      for (let i = 0; i < chestSlots.length; i++) {
        const cs = chestSlots[i];
        if (cs && cs.id === item.id && (cs.quality || 'normal') === (item.quality || 'normal') && cs.qty < 99) {
          const move = Math.min(item.qty, 99 - cs.qty);
          cs.qty += move;
          item.qty -= move;
          if (item.qty <= 0) {
            this.slots[slotIdx] = null;
            return true;
          }
        }
      }
    }
    const empty = chestSlots.findIndex(s => s === null);
    if (empty === -1) return false;
    chestSlots[empty] = { ...item };
    this.slots[slotIdx] = null;
    return true;
  }

  transferFromChest(chestIdx, chestSlots) {
    const item = chestSlots[chestIdx];
    if (!item) return false;
    const extra = item.water !== undefined ? { water: item.water } : {};
    if (this.addItem(item.id, item.qty, item.quality || 'normal', extra)) {
      chestSlots[chestIdx] = null;
      return true;
    }
    return false;
  }

  serialize() {
    return {
      slots: this.slots,
      selectedHotbar: this.selectedHotbar,
      equippedBaitId: this.equippedBaitId
    };
  }

  deserialize(data) {
    if (!data) return;
    if (Array.isArray(data.slots) && data.slots.length === this.size) {
      this.slots = data.slots;
    }
    this.selectedHotbar = data.selectedHotbar ?? 0;
    this.equippedBaitId = data.equippedBaitId ?? null;
  }
}
