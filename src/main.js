import { registerFishItems, ITEMS, ITEM_TYPES } from './data/items.js';
import { FISH_SPECIES } from './data/fishingData.js';
import { AssetManager } from './engine/assets.js';
import { InputManager } from './engine/input.js';
import { Camera } from './engine/camera.js';
import { ParticleSystem } from './engine/particles.js';
import { saveGameState, loadGameState, hasSavedGame, clearSavedGame } from './engine/save.js';
import { AudioSystem } from './audio/audioSystem.js';
import { WorldState } from './world/worldState.js';
import { WeatherTimeSystem } from './world/weatherTime.js';
import { InventorySystem } from './crafting/craftingSystem.js';
import { FarmingSystem } from './farming/farmingSystem.js';
import { FishingSystem } from './fishing/fishingSystem.js';
import { Player } from './entities/player.js';
import { WildlifeSystem } from './entities/wildlife.js';
import { StorySystem } from './story/storySystem.js';
import { UIManager } from './ui/uiManager.js';

registerFishItems(FISH_SPECIES);

class LostIslandGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.assets = new AssetManager();
    this.input = new InputManager(this.canvas);
    this.camera = new Camera(3);
    this.particles = new ParticleSystem();
    this.audio = new AudioSystem();

    this.mode = 'title'; // 'title' | 'playing'
    this.autoSaveTimer = 0;
    this.lastTime = 0;
    this.elapsedSec = 0;

    this._initSystems();
    this.ui = new UIManager(this);

    window.addEventListener('resize', () => this._resize());
    this._resize();
  }

  _initSystems() {
    this.world = new WorldState();
    this.weatherTime = new WeatherTimeSystem();
    this.inventory = new InventorySystem();
    this.farming = new FarmingSystem();
    this.fishing = new FishingSystem();
    this.player = new Player(this.world.spawn.x, this.world.spawn.y);
    this.player.inventory = this.inventory;
    this.wildlife = new WildlifeSystem(this.world);
    this.story = new StorySystem();

    this.weatherTime.onNewDayCallback = (day, isRaining) => {
      this.world.onNewDay(isRaining);
      this.farming.onNewDay(isRaining);
      this.saveNow(false);
      if (this.ui) this.ui.toast(`Bình minh Ngày ${day}${isRaining ? ' — Trời mưa rào tưới mát cả vườn!' : ''}`);
    };
    this.weatherTime.onWeatherChangeCallback = (weather) => {
      if (weather === 'rain') {
        this.farming.waterAllPlots();
        this.story.triggerMilestone('first_rain');
      }
    };
    this.story.onDialogueChange = (st) => this.ui && this.ui.updateDialogue(st);
    this.story.onOpenLetter = (letter) => {
      if (!this.ui) return;
      this.audio.playPage();
      this.ui.toast(`Đã tìm thấy: ${letter.title}`);
      this.ui.openModal('letters', { letterId: letter.id });
    };
  }

  _resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.ctx.imageSmoothingEnabled = false;
  }

  async boot() {
    await this.assets.loadAll();
    this.ui.mountPixelIcons();
    this.camera.snapTo(this.player.x, this.player.y, this.canvas.width, this.canvas.height, this.world.width * 16, this.world.height * 16);
    this.ui.showTitleScreen(hasSavedGame());

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  startNewGame() {
    clearSavedGame();
    this._initSystems();
    this.mode = 'playing';
    this.camera.snapTo(this.player.x, this.player.y, this.canvas.width, this.canvas.height, this.world.width * 16, this.world.height * 16);
    this.ui.showHud();
    this.story.triggerMilestone('intro');
    this.saveNow(false);
  }

  continueSavedGame() {
    const saved = loadGameState();
    if (!saved) {
      this.startNewGame();
      return;
    }
    this._initSystems();
    this.world.deserialize(saved.world);
    this.weatherTime.deserialize(saved.weatherTime);
    this.inventory.deserialize(saved.inventory);
    this.farming.deserialize(saved.farming);
    this.fishing.deserialize(saved.fishing);
    this.player.deserialize(saved.player);
    this.wildlife.deserialize(saved.wildlife);
    this.story.deserialize(saved.story);

    this.mode = 'playing';
    this.camera.snapTo(this.player.x, this.player.y, this.canvas.width, this.canvas.height, this.world.width * 16, this.world.height * 16);
    this.ui.showHud();
    this.ui.toast(`Đã tiếp tục Ngày ${this.weatherTime.day}`);
  }

  saveNow(showToast = false) {
    const ok = saveGameState({
      world: this.world.serialize(),
      weatherTime: this.weatherTime.serialize(),
      inventory: this.inventory.serialize(),
      farming: this.farming.serialize(),
      fishing: this.fishing.serialize(),
      player: this.player.serialize(),
      wildlife: this.wildlife.serialize(),
      story: this.story.serialize()
    });
    if (showToast && this.ui) {
      this.ui.toast(ok ? 'Đã lưu hành trình vào trình duyệt!' : 'Không thể lưu lúc này.');
    }
    return ok;
  }

  getNearbyStations() {
    const px = this.player.x;
    const py = this.player.y;
    return {
      campfire: !!this.world.findNearbyBuilding(px, py, 'campfire', 56),
      workbench: !!this.world.findNearbyBuilding(px, py, 'workbench', 56),
      drying_rack: !!this.world.findNearbyBuilding(px, py, 'drying_rack', 56)
    };
  }

  useInventoryItem(slotIdx) {
    const item = this.inventory.slots[slotIdx];
    if (!item) return;
    const def = ITEMS[item.id];
    if (!def) return;

    if (def.id === 'bottle_letter') {
      this.inventory.removeFromSlot(slotIdx, 1);
      const letter = this.story.collectLetter();
      if (!letter) this.ui.toast('Bạn đã đọc hết tất cả 6 bức thư của Ông Lâm!');
      this.ui.renderHotbar();
      return;
    }

    if (def.id === 'rusty_box') {
      this.inventory.removeFromSlot(slotIdx, 1);
      const rewards = ['iron_ore', 'seed_island_coffee', 'seed_pineapple', 'flint', 'pearl'];
      const pick = rewards[Math.floor(Math.random() * rewards.length)];
      this.inventory.addItem(pick, 2);
      this.audio.playSuccess();
      this.ui.toast(`Cạy hộp sắt gỉ nhận được: ${ITEMS[pick].name} ×2!`);
      this.ui.renderHotbar();
      this.ui.refreshModal();
      return;
    }

    if (def.type === ITEM_TYPES.FOOD || def.type === ITEM_TYPES.CROP || def.type === ITEM_TYPES.FISH) {
      this.player.consumeFood(def, item.quality || 'normal');
      this.inventory.removeFromSlot(slotIdx, 1);
      this.audio.playUiClick();
      this.particles.burst(this.player.x, this.player.y - 10, ['#9be06c', '#ffe878'], 6, { speed: 20 });
      this.ui.toast(`Đã dùng ${def.name}`);
      this.ui.renderHotbar();
    }
  }

  _loop(now) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsedSec += rawDt;

    this._update(rawDt);
    this._render();
    this.input.endFrame();

    requestAnimationFrame((t) => this._loop(t));
  }

  _update(dt) {
    if (this.mode === 'title') {
      this.world.update(dt, false, this.particles);
      this.wildlife.update(dt, this.player, this.world, this.farming, this.weatherTime, this.inventory, this.particles, this.audio, this.camera);
      return;
    }

    // Unlock Web Audio on first user input
    if (this.input.mouse.justPressed || this.input.justPressed.size > 0) {
      this.audio.unlock();
    }

    // Dialogue takes top input priority
    if (this.story.isDialogueOpen()) {
      this.story.update(dt, this.audio);
      if (this.input.wasPressed('Space') || this.input.wasPressed('Enter') || this.input.wasPressed('KeyE')) {
        this.story.advance(this.audio);
      }
      return;
    }

    // Hotkeys for modals & hotbar
    if (this.input.wasPressed('Escape')) {
      if (this.fishing.isActive()) this.fishing.cancel();
      else if (this.ui.activeModal) this.ui.closeModal();
    }
    if (this.input.wasPressed('KeyI') || this.input.wasPressed('Tab')) {
      this.ui.activeModal === 'inventory' ? this.ui.closeModal() : this.ui.openModal('inventory');
    }
    if (this.input.wasPressed('KeyC')) {
      this.ui.activeModal === 'craft' ? this.ui.closeModal() : this.ui.openModal('craft');
    }
    if (this.input.wasPressed('KeyJ')) {
      this.ui.activeModal === 'journal' ? this.ui.closeModal() : this.ui.openModal('journal');
    }
    if (this.input.wasPressed('KeyL')) {
      this.ui.activeModal === 'letters' ? this.ui.closeModal() : this.ui.openModal('letters');
    }
    if (this.input.wasPressed('KeyM')) {
      this.ui.activeModal === 'map' ? this.ui.closeModal() : this.ui.openModal('map');
    }

    for (let i = 1; i <= 9; i++) {
      if (this.input.wasPressed(`Digit${i}`)) {
        this.inventory.selectedHotbar = i - 1;
        this.ui.renderHotbar();
      }
    }
    if (this.input.wheelDelta !== 0 && !this.ui.activeModal) {
      this.inventory.selectedHotbar = (this.inventory.selectedHotbar + this.input.wheelDelta + 9) % 9;
      this.ui.renderHotbar();
    }

    if (this.ui.activeModal) return;

    // Brief hitstop freeze for juicy tactile impacts
    if (this.camera.hitstop > 0) {
      this.camera.hitstop = Math.max(0, this.camera.hitstop - dt);
      return;
    }

    // Core simulation updates
    this.weatherTime.update(dt);
    const isRaining = this.weatherTime.isRaining();
    this.world.update(dt, isRaining, this.particles);
    this.farming.update(dt, isRaining);

    const lockedMove = this.fishing.isActive();
    const moveVec = this.input.getMoveVector();
    this.player.update(dt, moveVec, this.world, this.audio, this.particles, lockedMove);
    this.wildlife.update(dt, this.player, this.world, this.farming, this.weatherTime, this.inventory, this.particles, this.audio, this.camera);

    const viewWorldW = this.canvas.width / this.camera.scale;
    const viewWorldH = this.canvas.height / this.camera.scale;
    this.camera.follow(this.player.x, this.player.y, this.canvas.width, this.canvas.height, this.world.width * 16, this.world.height * 16, dt);
    this.particles.update(dt, isRaining, this.camera.x, this.camera.y, viewWorldW, viewWorldH, this.world);

    // Night by campfire reflection milestone
    if (this.weatherTime.isNight() && this.world.findNearbyBuilding(this.player.x, this.player.y, 'campfire', 65)) {
      this.story.triggerMilestone('first_night_fire');
    }

    // Ambient sound balance (ocean surf / rain / campfire crackle)
    const nearFire = this.world.findNearbyBuilding(this.player.x, this.player.y, 'campfire', 110);
    const fireDist = nearFire ? Math.hypot(this.player.x - nearFire.tx * 16, this.player.y - nearFire.ty * 16) : 999;
    const fireFactor = Math.max(0, 1 - fireDist / 110);
    const coastDist = Math.min(this.player.y, this.world.height * 16 - this.player.y, this.player.x, this.world.width * 16 - this.player.x);
    const coastFactor = Math.max(0.25, 1 - coastDist / 480);
    this.audio.updateAmbient(isRaining, fireFactor, coastFactor);

    // Handle Fishing or World Actions
    this._handleFishingInput(dt);
    if (!this.fishing.isActive()) {
      this._handleContextInteract();
      this._handlePrimaryAction();
    }

    // Update HUD & periodic auto-save
    this.ui.updateHud(this.player, this.weatherTime, this.world, this.fishing);
    this.autoSaveTimer += dt;
    if (this.autoSaveTimer >= 45) {
      this.autoSaveTimer = 0;
      this.saveNow(false);
    }
  }

  _handleFishingInput(dt) {
    const held = this.player.getHeldItem();
    const holdingRod = held && ITEMS[held.id]?.toolKind === 'rod';
    const actionDown = this.input.mouse.down || this.input.isDown('Space');
    const actionJustPressed = this.input.mouse.justPressed || this.input.wasPressed('Space');
    const actionJustReleased = this.input.mouse.justReleased || this.input.wasReleased('Space');

    if (this.fishing.isActive()) {
      if (!holdingRod) {
        this.fishing.cancel();
        return;
      }
      if (this.fishing.state === 'charging' && actionJustReleased) {
        this.fishing.releaseCast(this.player, this.world, this.inventory, this.audio, this.particles);
      } else if ((this.fishing.state === 'waiting' || this.fishing.state === 'bite') && actionJustPressed) {
        this.fishing.triggerHook(this.player, this.inventory, this.weatherTime, this.story, this.audio, this.particles);
        this.ui.renderHotbar();
      }
      this.fishing.update(dt, actionDown, this.player, this.inventory, this.weatherTime, this.story, this.audio, this.particles, (result) => {
        this.ui.renderHotbar();
        if (result.isNewSpecies) this.ui.toast(`Sổ cá mới: ${result.fish.name} (${result.cm}cm)!`);
        if (result.fish.rarity === 'rare') this.story.triggerMilestone('first_rare_fish');
      });
      return;
    }

    if (holdingRod && actionJustPressed) {
      if (this.input.mouse.justPressed) {
        const mw = this.camera.screenToWorld(this.input.mouse.x, this.input.mouse.y);
        this.player.faceToward(mw.x, mw.y);
      }
      this.fishing.startCharge();
    }
  }

  _findBestInteractable() {
    const px = this.player.x;
    const py = this.player.y;
    const target = this.player.getTargetTile();

    // 1. Raft Site on SE Beach
    const rx = this.world.raftSite.tx * 16 + 16;
    const ry = this.world.raftSite.ty * 16 + 10;
    if (Math.hypot(px - rx, py - ry) < 42) {
      const st = this.world.raftStage;
      return {
        kind: 'raft',
        hint: st >= 4 ? '[E] Dong buồm trên Chiếc Bè Gỗ' : `[E] Đóng Chiếc Bè Gỗ (Giai đoạn ${st}/4)`
      };
    }

    // 2. Nearby Placed Building
    const b = this.world.findNearbyBuilding(px, py, null, 32);
    if (b) {
      const labels = {
        campfire: '[E] Nấu ăn & Đun nước trên Lửa trại',
        workbench: '[E] Mở Bàn chế tạo',
        chest: '[E] Mở Rương gỗ',
        tent: '[E] Ngủ qua đêm trong Lều lá & Lưu game',
        hut: '[E] Nghỉ ngơi trong Chòi gỗ & Lưu game',
        chair: this.player.sittingOn === b ? '[WASD] Đứng dậy' : '[E] Ngồi nghỉ chân hồi thể lực',
        well: '[E] Múc nước ngọt từ Giếng',
        rain_catcher: `[E] Lấy nước từ Máng mưa (${Math.floor(b.waterLevel)}/${b.maxWater})`,
        drying_rack: '[E] Phơi cá trên Giàn phơi'
      };
      if (labels[b.kind]) return { kind: 'building', building: b, hint: labels[b.kind] };
    }

    // 3. Ripe crop on faced or underfoot tile
    const plot = this.farming.getPlot(target.tx, target.ty) || this.farming.getPlot(Math.floor(px / 16), Math.floor(py / 16));
    if (plot && this.farming.isRipe(plot)) {
      return { kind: 'harvest', plot, hint: '[E] Thu hoạch nông sản chín' };
    }

    // 4. Nearby Animal (Parrot, Turtle, Chicken, Rabbit)
    const animal = this.wildlife.getNearestInteractable(px, py, 26);
    if (animal && animal.kind !== 'boar') {
      const held = this.player.getHeldItem();
      const canFeed = held && (held.id === 'forest_berry' || held.id === 'banana' || held.id === 'coconut' || held.id === 'pineapple' || held.id.startsWith('seed_') || held.id.startsWith('fish_'));
      const names = { parrot: 'Chú Vẹt Đảo', turtle: 'Rùa biển', chicken: 'Gà rừng', rabbit: 'Thỏ đảo', crab: 'Cua biển', seagull: 'Hải âu' };
      return {
        kind: 'animal',
        animal,
        hint: canFeed ? `[E] Cho ${names[animal.kind]} ăn ${ITEMS[held.id].name}` : `[E] Vuốt ve ${names[animal.kind]}`
      };
    }

    // 5. Interactive Natural Props (Bottle, Ancient Chest, Signpost, Shakeable Palm/Banana, Berry Bush, Shell, Aloe, Mushroom, Oyster)
    let bestProp = null;
    let bestD = 30;
    for (const p of this.world.props) {
      const cx = (p.tx + (p.w || 1) * 0.5) * 16;
      const cy = (p.ty + (p.h || 1) * 0.5) * 16;
      const d = Math.hypot(px - cx, py - cy);
      if (d < bestD) {
        bestD = d;
        bestProp = p;
      }
    }
    if (bestProp) {
      if (bestProp.kind === 'bottle') return { kind: 'prop', prop: bestProp, hint: '[E] Nhặt Chai thủy tinh có thư' };
      if (bestProp.kind === 'ancient_chest' && !bestProp.opened) return { kind: 'prop', prop: bestProp, hint: '[E] Mở Rương cổ tàu đắm' };
      if (bestProp.kind === 'signpost') return { kind: 'prop', prop: bestProp, hint: '[E] Đọc Bảng gỗ tàu đắm' };
      if (bestProp.kind === 'palm' && bestProp.hasFruit) return { kind: 'prop', prop: bestProp, hint: '[E] Rung cây dừa nhặt trái' };
      if (bestProp.kind === 'banana_tree' && bestProp.hasFruit) return { kind: 'prop', prop: bestProp, hint: '[E] Rung cây chuối nhặt trái' };
      if (bestProp.kind === 'berry_bush' && bestProp.hasFruit) return { kind: 'prop', prop: bestProp, hint: '[E] Hái quả mọng rừng' };
      if (bestProp.kind === 'wild_aloe') return { kind: 'prop', prop: bestProp, hint: '[E] Hái Nha đam thảo mộc' };
      if (bestProp.kind === 'mushroom') return { kind: 'prop', prop: bestProp, hint: '[E] Nhặt Nấm rừng' };
      if (bestProp.kind === 'seashell') return { kind: 'prop', prop: bestProp, hint: '[E] Nhặt Vỏ sò biển' };
      if (bestProp.kind === 'oyster_pool') return { kind: 'prop', prop: bestProp, hint: '[E] Mở Hàu tìm ngọc trai' };
      if (bestProp.kind === 'driftwood') return { kind: 'prop', prop: bestProp, hint: '[E] Nhặt Gỗ trôi dạt' };
    }

    // 6. Freshwater Stream/Pond Drink & Scoop
    if (this.world.isFreshwaterTile(target.tx, target.ty)) {
      return { kind: 'freshwater', hint: '[E] Uống nước suối & Múc bình nước ngọt' };
    }
    if (this.world.getFishingZoneAt(target.tx, target.ty) === 'shallow' || this.world.getFishingZoneAt(target.tx, target.ty) === 'deep') {
      return { kind: 'seawater', hint: '[E] Múc nước biển (để đun lọc hoặc lấy muối)' };
    }

    return null;
  }

  _handleContextInteract() {
    const found = this._findBestInteractable();
    this.ui.setContextHint(found ? found.hint : null);

    if (!found || (!this.input.wasPressed('KeyE') && !this.input.wasPressed('KeyF'))) return;

    if (found.kind === 'raft') {
      this.ui.openModal('raft');
      return;
    }

    if (found.kind === 'building') {
      const b = found.building;
      if (b.kind === 'campfire') this.ui.openModal('craft', { tab: 'cook' });
      else if (b.kind === 'workbench') this.ui.openModal('craft', { tab: 'upgrade' });
      else if (b.kind === 'drying_rack') this.ui.openModal('craft', { tab: 'cook' });
      else if (b.kind === 'chest') this.ui.openModal('chest', { chest: b });
      else if (b.kind === 'tent' || b.kind === 'hut') {
        this.player.restUntilMorning(b.kind === 'hut');
        this.weatherTime.sleepUntilMorning();
        this.audio.playSuccess();
        this.ui.toast(`Ngủ ngon đến sáng Ngày ${this.weatherTime.day}. Đã lưu game!`);
      } else if (b.kind === 'chair') {
        this.player.sittingOn = b;
        this.player.x = b.tx * 16 + 8;
        this.player.y = b.ty * 16 + 10;
        this.player.dir = 0;
        this.audio.playUiClick();
        this.ui.toast('Ngồi nghỉ thư giãn, thể lực đang hồi nhanh...');
      } else if (b.kind === 'well') {
        this._refillAndDrinkWater();
      } else if (b.kind === 'rain_catcher') {
        if (b.waterLevel >= 1) {
          b.waterLevel = Math.max(0, b.waterLevel - 2);
          this._refillAndDrinkWater();
        } else {
          this.ui.toast('Máng đang cạn, chờ cơn mưa rào sẽ tự đầy.');
        }
      }
      return;
    }

    if (found.kind === 'harvest') {
      this._harvestPlot(found.plot);
      return;
    }

    if (found.kind === 'animal') {
      this.wildlife.interactAnimal(found.animal, this.player.getHeldItem(), this.inventory, this.particles, this.audio, this.story);
      this.ui.renderHotbar();
      return;
    }

    if (found.kind === 'freshwater') {
      this._refillAndDrinkWater();
      return;
    }

    if (found.kind === 'seawater') {
      this.inventory.addItem('seawater', 1);
      this.audio.playWater();
      this.particles.addFloatText(this.player.x, this.player.y - 16, '+1 Bình nước biển', '#7fe0f5');
      this.ui.renderHotbar();
      return;
    }

    if (found.kind === 'prop') {
      const p = found.prop;
      if (p.kind === 'bottle') {
        this._removeProp(p);
        this.story.collectLetter(p.letterId);
      } else if (p.kind === 'ancient_chest' && !p.opened) {
        p.opened = true;
        this.audio.playSuccess();
        for (const l of p.loot || []) this.inventory.addItem(l.id, l.qty);
        this.particles.burst(p.tx * 16 + 8, p.ty * 16 + 6, ['#ffe066', '#ffffff'], 12);
        this.ui.toast('Mở Rương cổ tàu đắm nhận hạt giống quý, sắt và ngọc trai!');
        this.ui.renderHotbar();
      } else if (p.kind === 'signpost') {
        this.story.triggerMilestone(p.storyKey || 'shipwreck_clue');
      } else if (p.kind === 'palm' && p.hasFruit) {
        p.hasFruit = false;
        p.shakeTimer = 0.4;
        this.inventory.addItem('coconut', 2);
        this.inventory.addItem('palm_leaf', 1);
        this.audio.playChop();
        this.camera.shake(1.8, 0.12);
        this.particles.burst(p.tx * 16 + 8, p.ty * 16 - 10, ['#78c456', '#9c6238'], 8);
        this.particles.addFloatText(p.tx * 16 + 8, p.ty * 16 - 12, '+2 Quả dừa', '#ffe89c');
        this.ui.renderHotbar();
      } else if (p.kind === 'banana_tree' && p.hasFruit) {
        p.hasFruit = false;
        p.shakeTimer = 0.4;
        this.inventory.addItem('banana', 2);
        this.audio.playChop();
        this.camera.shake(1.8, 0.12);
        this.particles.burst(p.tx * 16 + 8, p.ty * 16 - 10, ['#ffea66', '#73c754'], 8);
        this.particles.addFloatText(p.tx * 16 + 8, p.ty * 16 - 12, '+2 Chuối rừng', '#ffea66');
        this.ui.renderHotbar();
      } else if (p.kind === 'berry_bush' && p.hasFruit) {
        p.hasFruit = false;
        p.shakeTimer = 0.25;
        this.inventory.addItem('forest_berry', 2);
        if (Math.random() < 0.5) this.inventory.addItem('seed_forest_berry', 1);
        this.audio.playUiClick();
        this.particles.burst(p.tx * 16 + 8, p.ty * 16 + 6, ['#e34942', '#73c754'], 6);
        this.particles.addFloatText(p.tx * 16 + 8, p.ty * 16 - 8, '+2 Quả mọng rừng', '#ff9494');
        this.ui.renderHotbar();
      } else if (p.kind === 'wild_aloe') {
        this._removeProp(p);
        this.inventory.addItem('aloe_herb', 1);
        this.inventory.addItem('seed_aloe_herb', 1);
        this.audio.playUiClick();
        this.particles.addFloatText(p.tx * 16 + 8, p.ty * 16 - 8, '+1 Nha đam & Hạt giống', '#9be06c');
        this.ui.renderHotbar();
      } else if (p.kind === 'mushroom') {
        this._removeProp(p);
        this.inventory.addItem('mushroom', 1);
        this.audio.playUiClick();
        this.particles.addFloatText(p.tx * 16 + 8, p.ty * 16 - 8, '+1 Nấm rừng', '#ffd6a6');
        this.ui.renderHotbar();
      } else if (p.kind === 'seashell') {
        this._removeProp(p);
        this.inventory.addItem('seashell', 1);
        this.audio.playUiClick();
        this.particles.addFloatText(p.tx * 16 + 8, p.ty * 16 - 8, '+1 Vỏ sò', '#fff0db');
        this.ui.renderHotbar();
      } else if (p.kind === 'oyster_pool') {
        this._removeProp(p);
        const gotPearl = Math.random() < 0.55;
        this.inventory.addItem(gotPearl ? 'pearl' : 'seashell', 1);
        this.audio.playSuccess();
        this.particles.addFloatText(p.tx * 16 + 8, p.ty * 16 - 8, gotPearl ? '+1 Ngọc trai!' : '+1 Vỏ sò', '#ffe8f5');
        this.ui.renderHotbar();
      } else if (p.kind === 'driftwood') {
        this._removeProp(p);
        this.inventory.addItem('wood', 2);
        this.inventory.addItem('fiber', 1);
        this.audio.playChop();
        this.particles.addFloatText(p.tx * 16 + 8, p.ty * 16 - 8, '+2 Gỗ cứng', '#f2cf94');
        this.ui.renderHotbar();
      }
    }
  }

  _refillAndDrinkWater() {
    this.player.thirst = Math.min(this.player.maxThirst, this.player.thirst + 35);
    this.inventory.addItem('fresh_water', 1);
    // Refill any watering tool in inventory!
    for (const s of this.inventory.slots) {
      if (s && ITEMS[s.id]?.toolKind === 'watering') {
        s.water = ITEMS[s.id].maxWater;
      }
    }
    this.audio.playWater();
    this.particles.burst(this.player.x, this.player.y - 8, ['#7fe0f5', '#ffffff'], 8, { speed: 22 });
    this.particles.addFloatText(this.player.x, this.player.y - 16, 'Đã đầy nước ngọt!', '#9ef5ff');
    this.ui.renderHotbar();
  }

  _harvestPlot(plot) {
    const res = this.farming.harvestPlot(plot.tx, plot.ty);
    if (!res) return;
    this.inventory.addItem(res.harvestId, res.qty, res.quality);
    if (res.seedBonus > 0) this.inventory.addItem(res.seedId, res.seedBonus);
    this.audio.playSuccess();
    this.particles.burst(plot.tx * 16 + 8, plot.ty * 16 + 6, ['#ffe066', '#8de063', '#ffffff'], 10, { speed: 30 });
    const name = ITEMS[res.harvestId].name;
    this.particles.addFloatText(plot.tx * 16 + 8, plot.ty * 16 - 8, `+${res.qty} ${name}${res.quality === 'gold' ? ' ★' : ''}`, '#ffe878');
    this.story.triggerMilestone('first_harvest');
    this.ui.renderHotbar();
  }

  _handlePrimaryAction() {
    const pressed = this.input.mouse.justPressed || this.input.wasPressed('Space');
    if (!pressed) return;

    let tx, ty;
    if (this.input.mouse.justPressed) {
      const mw = this.camera.screenToWorld(this.input.mouse.x, this.input.mouse.y);
      this.player.faceToward(mw.x, mw.y);
      const dist = Math.hypot(mw.x - this.player.x, mw.y - this.player.y);
      if (dist <= 36) {
        tx = Math.floor(mw.x / 16);
        ty = Math.floor(mw.y / 16);
      } else {
        ({ tx, ty } = this.player.getTargetTile());
      }
    } else {
      ({ tx, ty } = this.player.getTargetTile());
    }

    const held = this.player.getHeldItem();
    if (!held) {
      const plot = this.farming.getPlot(tx, ty);
      if (plot && this.farming.isRipe(plot)) this._harvestPlot(plot);
      return;
    }

    const def = ITEMS[held.id];
    if (!def) return;

    // 1. Placeable Buildings
    if (def.type === ITEM_TYPES.BUILDING) {
      if (this.world.canPlaceBuilding(def.buildingKind, tx, ty, this.farming)) {
        this.world.placeBuilding(def.buildingKind, tx, ty);
        this.inventory.removeFromSlot(this.inventory.selectedHotbar, 1);
        this.audio.playBuild();
        this.camera.shake(2.2, 0.12);
        this.particles.burst(tx * 16 + 8, ty * 16 + 8, ['#e8c682', '#a86939'], 10);
        if (def.buildingKind === 'campfire') this.story.triggerMilestone('first_campfire');
        this.ui.renderHotbar();
      } else {
        this.particles.addFloatText(tx * 16 + 8, ty * 16, 'Không thể đặt ở đây!', '#ff9b82');
      }
      return;
    }

    // 2. Plant Seeds
    if (def.type === ITEM_TYPES.SEED) {
      if (this.farming.plantSeed(tx, ty, def.cropId)) {
        this.inventory.removeFromSlot(this.inventory.selectedHotbar, 1);
        this.audio.playHoe();
        this.particles.burst(tx * 16 + 8, ty * 16 + 8, ['#9be06c', '#b58355'], 6);
        this.ui.renderHotbar();
      } else {
        this.particles.addFloatText(tx * 16 + 8, ty * 16, 'Cần cuốc luống đất màu trước!', '#ffd88a');
      }
      return;
    }

    // 3. Apply Organic Fertilizer
    if (def.type === ITEM_TYPES.FERTILIZER) {
      if (this.farming.fertilizePlot(tx, ty)) {
        this.inventory.removeFromSlot(this.inventory.selectedHotbar, 1);
        this.audio.playSuccess();
        this.particles.burst(tx * 16 + 8, ty * 16 + 8, ['#ffe066', '#9be06c'], 9);
        this.particles.addFloatText(tx * 16 + 8, ty * 16 - 6, 'Đã bón phân (+50% tốc độ & Vàng ★)', '#ffe878');
        this.ui.renderHotbar();
      }
      return;
    }

    // 4. Consume Food / Special items
    if (def.type === ITEM_TYPES.FOOD || def.type === ITEM_TYPES.CROP || def.type === ITEM_TYPES.SPECIAL) {
      this.useInventoryItem(this.inventory.selectedHotbar);
      return;
    }

    // 5. Tools
    if (def.type === ITEM_TYPES.TOOL) {
      this._useTool(def, held, tx, ty);
    }
  }

  _useTool(def, heldSlot, tx, ty) {
    const cost = Math.max(1.5, 4.5 - def.tier * 1.1);
    if (def.toolKind === 'watering') {
      // Refill from stream, well, or rain catcher if targeting water
      const nearWell = this.world.findNearbyBuilding(tx * 16 + 8, ty * 16 + 8, 'well', 22);
      const nearCatcher = this.world.findNearbyBuilding(tx * 16 + 8, ty * 16 + 8, 'rain_catcher', 22);
      if (this.world.isFreshwaterTile(tx, ty) || nearWell || (nearCatcher && nearCatcher.waterLevel >= 1)) {
        if (nearCatcher) nearCatcher.waterLevel = Math.max(0, nearCatcher.waterLevel - 2);
        heldSlot.water = def.maxWater;
        this.audio.playWater();
        this.particles.burst(tx * 16 + 8, ty * 16 + 8, ['#7fe0f5', '#ffffff'], 8);
        this.particles.addFloatText(this.player.x, this.player.y - 16, 'Đã múc đầy nước!', '#9ef5ff');
        this.ui.renderHotbar();
        return;
      }
      if ((heldSlot.water ?? 0) <= 0) {
        this.particles.addFloatText(this.player.x, this.player.y - 16, 'Hết nước! Hãy ra suối hoặc giếng múc.', '#ffd88a');
        return;
      }
      if (this.farming.waterPlot(tx, ty)) {
        heldSlot.water -= 1;
        this.player.triggerActionSwing();
        this.audio.playWater();
        this.particles.burst(tx * 16 + 8, ty * 16 + 8, ['#5ad2e8', '#b8f4ff'], 9, { speed: 22 });
        this.ui.renderHotbar();
      }
      return;
    }

    if (def.toolKind === 'hoe') {
      if (!this.player.useStamina(cost)) {
        this.particles.addFloatText(this.player.x, this.player.y - 16, 'Hơi mệt rồi, hãy ăn uống hoặc ngồi nghỉ!', '#ffbe82');
        return;
      }
      this.player.triggerActionSwing();
      if (this.farming.tillTile(tx, ty, this.world, this.weatherTime.isRaining())) {
        this.audio.playHoe();
        this.camera.shake(1.6, 0.09);
        this.particles.burst(tx * 16 + 8, ty * 16 + 8, ['#96653c', '#5c381f', '#78b352'], 8);
      } else {
        this.particles.addFloatText(tx * 16 + 8, ty * 16 - 4, 'Chỉ cuốc được đất màu / đồng cỏ!', '#ffd88a');
      }
      return;
    }

    if (def.toolKind === 'shovel') {
      if (!this.player.useStamina(cost)) return;
      this.player.triggerActionSwing();
      const prop = this.world.getPropAt(tx, ty);
      if (prop && prop.kind === 'dig_spot') {
        this._removeProp(prop);
        this.audio.playHoe();
        this.camera.shake(2.0, 0.12);
        this.particles.burst(tx * 16 + 8, ty * 16 + 8, ['#e8c682', '#9e6b3b', '#ffe066'], 10);
        const lootPool = ['worm', 'worm', 'seashell', 'seed_watermelon', 'seed_pineapple', 'seed_island_coffee', 'iron_ore', 'pearl'];
        const pick = lootPool[Math.floor(Math.random() * (def.tier >= 2 ? lootPool.length : 5))];
        const qty = pick === 'worm' ? 2 : 1;
        this.inventory.addItem(pick, qty);
        this.particles.addFloatText(tx * 16 + 8, ty * 16 - 8, `+${qty} ${ITEMS[pick].name}!`, '#ffe878');
        this.ui.renderHotbar();
        return;
      }
      if (prop && prop.kind === 'clay_deposit') {
        this._damageProp(prop, def.tier, 'clay', 2, ['#cf805b', '#8a482d']);
        return;
      }
      // Digging meadow/fertile dirt occasionally turns up earthworm fishing bait!
      this.audio.playHoe();
      this.particles.burst(tx * 16 + 8, ty * 16 + 8, ['#96653c', '#c99b63'], 6);
      if (Math.random() < 0.45) {
        this.inventory.addItem('worm', 1);
        this.particles.addFloatText(tx * 16 + 8, ty * 16 - 6, '+1 Giun đất (mồi câu)', '#ffb3b3');
        this.ui.renderHotbar();
      }
      return;
    }

    if (def.toolKind === 'axe') {
      if (!this.player.useStamina(cost)) return;
      this.player.triggerActionSwing();
      const prop = this.world.getPropAt(tx, ty);
      if (prop && (prop.kind === 'palm' || prop.kind === 'banana_tree' || prop.kind === 'hardwood' || prop.kind === 'bamboo' || prop.kind === 'driftwood' || prop.kind === 'stump')) {
        prop.shakeTimer = 0.25;
        prop.hp -= def.tier;
        this.audio.playChop();
        this.camera.shake(2.2, 0.11);
        this.camera.triggerHitstop(0.038);
        this.particles.burst(tx * 16 + 8, ty * 16 + 6, ['#b8824c', '#6e4021', '#73c754'], 8);
        if (prop.hp <= 0) {
          if (prop.kind === 'bamboo') {
            this._removeProp(prop);
            this.inventory.addItem('bamboo', 3);
            this.inventory.addItem('fiber', 1);
            this.particles.addFloatText(tx * 16 + 8, ty * 16 - 10, '+3 Tre đảo, +1 Dây', '#a6f073');
          } else if (prop.kind === 'palm') {
            prop.kind = 'stump'; prop.hp = 2; prop.solid = false;
            this.inventory.addItem('wood', 3);
            this.inventory.addItem('palm_leaf', 2);
            if (prop.hasFruit) this.inventory.addItem('coconut', 1);
            this.particles.addFloatText(tx * 16 + 8, ty * 16 - 10, '+3 Gỗ, +2 Lá dừa', '#f5d293');
          } else if (prop.kind === 'banana_tree') {
            prop.kind = 'stump'; prop.hp = 2; prop.solid = false;
            this.inventory.addItem('wood', 2);
            this.inventory.addItem('palm_leaf', 2);
            if (prop.hasFruit) this.inventory.addItem('banana', 2);
            this.particles.addFloatText(tx * 16 + 8, ty * 16 - 10, '+2 Gỗ, +2 Chuối', '#ffea66');
          } else if (prop.kind === 'hardwood') {
            prop.kind = 'stump'; prop.hp = 2; prop.solid = false;
            this.inventory.addItem('wood', 4);
            this.inventory.addItem('fiber', 2);
            this.particles.addFloatText(tx * 16 + 8, ty * 16 - 10, '+4 Gỗ cứng', '#f5d293');
          } else {
            this._removeProp(prop);
            this.inventory.addItem('wood', 2);
            this.particles.addFloatText(tx * 16 + 8, ty * 16 - 10, '+2 Gỗ cứng', '#f5d293');
          }
          this.ui.renderHotbar();
        }
      }
      return;
    }

    if (def.toolKind === 'pickaxe') {
      if (!this.player.useStamina(cost)) return;
      this.player.triggerActionSwing();
      const prop = this.world.getPropAt(tx, ty);
      if (prop && (prop.kind === 'stone_boulder' || prop.kind === 'iron_vein' || prop.kind === 'flint_rock')) {
        if (prop.kind === 'iron_vein' && def.tier < 2) {
          this.audio.playMine();
          this.particles.addFloatText(tx * 16 + 8, ty * 16 - 8, 'Cần Cuốc chim Đá trở lên để đào sắt!', '#ffd88a');
          return;
        }
        const dropId = prop.kind === 'iron_vein' ? 'iron_ore' : (prop.kind === 'flint_rock' ? 'flint' : 'stone');
        const qty = prop.kind === 'flint_rock' ? 2 : (2 + (def.tier >= 3 ? 1 : 0));
        this._damageProp(prop, def.tier, dropId, qty, ['#c2c4be', '#ffe066']);
      }
      return;
    }

    if (def.toolKind === 'knife') {
      if (!this.player.useStamina(cost * 0.7)) return;
      this.player.triggerActionSwing();
      this.audio.playChop();
      // Harvest ripe crop or cut fiber or defend against wild boar
      const plot = this.farming.getPlot(tx, ty);
      if (plot && this.farming.isRipe(plot)) {
        this._harvestPlot(plot);
        return;
      }
      const boar = this.wildlife.animals.find(a => a.kind === 'boar' && Math.hypot(a.x - (tx * 16 + 8), a.y - (ty * 16 + 8)) < 24);
      if (boar) {
        this.wildlife.hitBoar(boar, this.player, this.particles, this.audio);
        this.camera.shake(2.4, 0.12);
        return;
      }
      // Slash grass/jungle for fiber + rare wild seed!
      const t = this.world.getTile(tx, ty);
      if (t >= 6 && t <= 8) {
        this.particles.burst(tx * 16 + 8, ty * 16 + 8, ['#73c754', '#4c873e'], 6);
        if (Math.random() < 0.65) {
          this.inventory.addItem('fiber', 1);
          this.particles.addFloatText(tx * 16 + 8, ty * 16 - 6, '+1 Sợi dây', '#e8d89c');
        }
        if (Math.random() < 0.22) {
          const wildSeeds = ['seed_sweet_potato', 'seed_wild_wheat', 'seed_wild_tomato', 'seed_island_coffee'];
          const s = wildSeeds[Math.floor(Math.random() * wildSeeds.length)];
          this.inventory.addItem(s, 1);
          this.particles.addFloatText(tx * 16 + 8, ty * 16 - 14, `+1 ${ITEMS[s].name}`, '#ffe878');
        }
        this.ui.renderHotbar();
      }
    }
  }

  _damageProp(prop, dmg, dropId, qty, colors) {
    prop.shakeTimer = 0.22;
    prop.hp -= dmg;
    this.audio.playMine();
    this.camera.shake(2.2, 0.11);
    this.camera.triggerHitstop(0.036);
    this.particles.burst(prop.tx * 16 + 8, prop.ty * 16 + 6, colors, 8);
    if (prop.hp <= 0) {
      this._removeProp(prop);
      this.inventory.addItem(dropId, qty);
      if (dropId === 'iron_ore') this.inventory.addItem('stone', 1);
      this.particles.addFloatText(prop.tx * 16 + 8, prop.ty * 16 - 10, `+${qty} ${ITEMS[dropId].name}`, '#ffe8a8');
      this.ui.renderHotbar();
    }
  }

  _removeProp(prop) {
    const idx = this.world.props.indexOf(prop);
    if (idx !== -1) this.world.props.splice(idx, 1);
  }

  _render() {
    const ctx = this.ctx;
    const scale = this.camera.scale;
    const camOff = this.camera.getOffset();
    const viewWorldW = this.canvas.width / scale;
    const viewWorldH = this.canvas.height / scale;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#1b5575';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-camOff.x, -camOff.y);

    // 1. Base terrain tiles + tilled plots
    this.world.renderTiles(ctx, this.assets, camOff.x, camOff.y, viewWorldW, viewWorldH, this.farming);

    // 2. Underwater swimming fish shadows & ground footprints/ripples
    this.wildlife.renderWaterShadows(ctx, camOff.x, camOff.y, viewWorldW, viewWorldH);
    this.particles.renderGroundEffects(ctx);

    // 3. Target tile cursor highlight / building placement preview
    if (this.mode === 'playing' && !this.ui.activeModal && !this.fishing.isActive()) {
      this._renderPlacementPreview(ctx);
    }

    // 4. Y-Sorted World Props, Crops, Buildings, Wildlife & Player
    const renderables = [];
    this.world.collectRenderables(renderables, this.assets, camOff.x, camOff.y, viewWorldW, viewWorldH, this.farming, this.weatherTime.getWindStrength());
    this.wildlife.collectRenderables(renderables, this.assets, camOff.x, camOff.y, viewWorldW, viewWorldH, this.weatherTime.isNight());
    renderables.push({
      sortY: this.player.y,
      draw: (c) => this.player.render(c, this.assets)
    });
    renderables.sort((a, b) => a.sortY - b.sortY);
    for (const item of renderables) item.draw(ctx);

    // 5. Fishing line & bobber + particles / rain / floating combat & pickup text
    this.fishing.renderWorldLine(ctx, this.player, this.assets, this.elapsedSec);
    this.particles.renderOverlayEffects(ctx, this.assets);

    ctx.restore();

    // 6. Dynamic Day/Night Lighting & Warm Fire/Lantern/Firefly Glows
    const lights = this.world.getLightSources(this.player);
    const fireflies = this.wildlife.getActiveFireflies(this.weatherTime.isNight());
    this.weatherTime.renderLighting(ctx, this.canvas.width, this.canvas.height, camOff, scale, lights, fireflies, this.elapsedSec);
  }

  _renderPlacementPreview(ctx) {
    const held = this.player.getHeldItem();
    if (!held) return;
    const def = ITEMS[held.id];
    if (!def) return;
    const { tx, ty } = this.player.getTargetTile();

    if (def.type === ITEM_TYPES.BUILDING) {
      const big = def.buildingKind === 'tent' || def.buildingKind === 'hut' || def.buildingKind === 'workbench' || def.buildingKind === 'drying_rack';
      const ok = this.world.canPlaceBuilding(def.buildingKind, tx, ty, this.farming);
      ctx.fillStyle = ok ? 'rgba(122, 224, 98, 0.34)' : 'rgba(235, 82, 68, 0.38)';
      ctx.fillRect(tx * 16, ty * 16, big ? 32 : 16, big ? 32 : 16);
      ctx.strokeStyle = ok ? '#c8ff9e' : '#ff998a';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx * 16 + 0.5, ty * 16 + 0.5, (big ? 32 : 16) - 1, (big ? 32 : 16) - 1);
    } else if (def.toolKind === 'hoe' || def.toolKind === 'watering' || def.type === ITEM_TYPES.SEED || def.type === ITEM_TYPES.FERTILIZER) {
      ctx.strokeStyle = 'rgba(255, 240, 175, 0.72)';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx * 16 + 0.5, ty * 16 + 0.5, 15, 15);
    }
  }
}

const game = new LostIslandGame();
window.__LOST_ISLAND__ = game;
game.boot();
