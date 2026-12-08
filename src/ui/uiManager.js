import { ITEMS, ITEM_TYPES } from '../data/items.js';
import { RECIPES, RAFT_STAGES } from '../data/recipes.js';
import { FISH_SPECIES } from '../data/fishingData.js';
import { BOTTLE_LETTERS, ENDING_TEXT } from '../data/storyData.js';
import { TILE } from '../world/mapGen.js';

export class UIManager {
  constructor(game) {
    this.game = game;
    this.activeModal = null; // null | 'inventory' | 'chest' | 'craft' | 'journal' | 'letters' | 'map' | 'raft' | 'ending'
    this.craftTab = 'craft'; // 'craft' | 'upgrade' | 'cook' | 'seeds'
    this.selectedInvSlot = 0;
    this.activeChest = null;
    this.selectedLetterId = null;
    this._mountedIcons = false;

    this.el = {
      titleScreen: document.getElementById('title-screen'),
      btnContinue: document.getElementById('btn-continue'),
      btnNewGame: document.getElementById('btn-new-game'),
      hud: document.getElementById('hud'),
      barHp: document.getElementById('bar-hp'),
      valHp: document.getElementById('val-hp'),
      barHunger: document.getElementById('bar-hunger'),
      valHunger: document.getElementById('val-hunger'),
      barThirst: document.getElementById('bar-thirst'),
      valThirst: document.getElementById('val-thirst'),
      barStamina: document.getElementById('bar-stamina'),
      valStamina: document.getElementById('val-stamina'),
      buffPill: document.getElementById('buff-pill'),
      weatherIconSlot: document.getElementById('weather-icon-slot'),
      dayTime: document.getElementById('hud-day-time'),
      biome: document.getElementById('hud-biome'),
      contextHint: document.getElementById('context-hint'),
      toastBar: document.getElementById('toast-bar'),
      hotbar: document.getElementById('hotbar'),
      heldInfo: document.getElementById('held-info'),
      fishingUI: document.getElementById('fishing-ui'),
      fishingZoneLabel: document.getElementById('fishing-zone-label'),
      fishingZone: document.getElementById('fishing-zone'),
      fishingMarker: document.getElementById('fishing-marker'),
      fishingProgFill: document.getElementById('fishing-prog-fill'),
      dialogueBox: document.getElementById('dialogue-box'),
      dialoguePortrait: document.getElementById('dialogue-portrait'),
      dialogueSpeaker: document.getElementById('dialogue-speaker'),
      dialogueText: document.getElementById('dialogue-text'),
      dialogueNext: document.getElementById('dialogue-next'),
      modalBackdrop: document.getElementById('modal-backdrop'),
      modalTitle: document.getElementById('modal-title'),
      modalContent: document.getElementById('modal-content'),
      modalClose: document.getElementById('modal-close'),
      btnSaveNow: document.getElementById('btn-save-now'),
      btnMute: document.getElementById('btn-mute')
    };

    this._bindEvents();
  }

  _bindEvents() {
    this.el.btnNewGame.addEventListener('click', () => {
      this.game.audio.unlock();
      this.game.audio.playUiClick();
      this.game.startNewGame();
    });

    this.el.btnContinue.addEventListener('click', () => {
      this.game.audio.unlock();
      this.game.audio.playUiClick();
      this.game.continueSavedGame();
    });

    document.querySelectorAll('[data-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.game.audio.unlock();
        const type = btn.getAttribute('data-open');
        if (this.activeModal === type) this.closeModal();
        else this.openModal(type);
      });
    });

    this.el.modalClose.addEventListener('click', () => this.closeModal());
    this.el.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.el.modalBackdrop) this.closeModal();
    });

    this.el.dialogueBox.addEventListener('click', () => {
      this.game.audio.unlock();
      this.game.story.advance(this.game.audio);
    });

    this.el.btnSaveNow.addEventListener('click', () => {
      this.game.audio.unlock();
      this.game.saveNow(true);
    });

    this.el.btnMute.addEventListener('click', () => {
      this.game.audio.unlock();
      const muted = this.game.audio.toggleMute();
      this.el.btnMute.textContent = muted ? 'Tắt âm' : 'Âm';
    });
  }

  mountPixelIcons() {
    if (this._mountedIcons) return;
    this._mountedIcons = true;
    document.querySelectorAll('[data-ui-icon]').forEach(span => {
      const idx = parseInt(span.getAttribute('data-ui-icon'), 10);
      span.innerHTML = '';
      span.appendChild(this.game.assets.createUIIconCanvas(idx, 18));
    });
  }

  showTitleScreen(hasSave) {
    this.el.titleScreen.classList.remove('hidden');
    this.el.hud.classList.add('hidden');
    this.el.btnContinue.classList.toggle('hidden', !hasSave);
  }

  showHud() {
    this.el.titleScreen.classList.add('hidden');
    this.el.hud.classList.remove('hidden');
    this.renderHotbar();
  }

  toast(msg) {
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = msg;
    this.el.toastBar.appendChild(item);
    setTimeout(() => item.remove(), 3000);
  }

  setContextHint(text) {
    if (!text) {
      this.el.contextHint.classList.add('hidden');
      return;
    }
    this.el.contextHint.textContent = text;
    this.el.contextHint.classList.remove('hidden');
  }

  updateDialogue(state) {
    const hudBottom = document.querySelector('.hud-bottom');
    if (!state) {
      this.el.dialogueBox.classList.add('hidden');
      if (hudBottom) hudBottom.classList.remove('hidden');
      return;
    }
    this.el.dialogueBox.classList.remove('hidden');
    if (hudBottom) hudBottom.classList.add('hidden');
    this.el.dialogueSpeaker.textContent = state.speaker;
    this.el.dialogueText.textContent = state.text;
    this.el.dialogueNext.textContent = state.done ? 'Bấm Space / Click để tiếp tục' : 'Bấm để hiện nhanh...';
    const ctx = this.el.dialoguePortrait.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    this.game.assets.drawPortrait(ctx, state.portrait ?? 0, 0, 0, 64);
  }

  updateHud(player, weatherTime, world, fishing) {
    const setBar = (bar, valEl, val, max) => {
      const pct = Math.max(0, Math.min(100, Math.round((val / max) * 100)));
      bar.style.width = `${pct}%`;
      valEl.textContent = Math.round(val);
    };
    setBar(this.el.barHp, this.el.valHp, player.hp, player.maxHp);
    setBar(this.el.barHunger, this.el.valHunger, player.hunger, player.maxHunger);
    setBar(this.el.barThirst, this.el.valThirst, player.thirst, player.maxThirst);
    setBar(this.el.barStamina, this.el.valStamina, player.stamina, player.maxStamina);

    if (player.speedBuffTimer > 0) {
      this.el.buffPill.classList.remove('hidden');
      this.el.buffPill.textContent = `Cà phê đảo (+tốc độ ${Math.ceil(player.speedBuffTimer)}s)`;
    } else {
      this.el.buffPill.classList.add('hidden');
    }

    const tx = Math.floor(player.x / 16);
    const ty = Math.floor(player.y / 16);
    this.el.dayTime.textContent = `Ngày ${weatherTime.day} • ${weatherTime.getTimeLabel()}`;
    this.el.biome.textContent = `${world.getBiomeLabel(tx, ty)} • ${weatherTime.getWeatherLabel()}`;

    const iconIdx = weatherTime.isRaining() ? 8
      : weatherTime.getTimeOfDay() === 'night' ? 7
      : weatherTime.getTimeOfDay() === 'dusk' || weatherTime.getTimeOfDay() === 'dawn' ? 6 : 5;
    if (this._lastWeatherIcon !== iconIdx) {
      this._lastWeatherIcon = iconIdx;
      this.el.weatherIconSlot.innerHTML = '';
      this.el.weatherIconSlot.appendChild(this.game.assets.createUIIconCanvas(iconIdx, 20));
    }

    // Fishing Minigame HUD update
    if (fishing.state === 'minigame' && fishing.currentFish) {
      this.el.fishingUI.classList.remove('hidden');
      this.el.fishingZoneLabel.textContent = `Đang kéo cá...`;
      this.el.fishingZone.style.bottom = `${fishing.barPos * 100}%`;
      this.el.fishingZone.style.height = `${fishing.barSize * 100}%`;
      this.el.fishingMarker.style.bottom = `calc(${fishing.fishPos * 100}% - 11px)`;
      this.el.fishingProgFill.style.height = `${Math.max(0, Math.min(100, fishing.progress * 100))}%`;

      if (this._lastHookedFishId !== fishing.currentFish.id) {
        this._lastHookedFishId = fishing.currentFish.id;
        this.el.fishingMarker.innerHTML = '';
        this.el.fishingMarker.appendChild(this.game.assets.createItemCanvas(`fish_${fishing.currentFish.id}`, 32));
      }
    } else {
      this.el.fishingUI.classList.add('hidden');
      this._lastHookedFishId = null;
    }
  }

  renderHotbar() {
    const inv = this.game.inventory;
    this.el.hotbar.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const slotEl = this._buildSlotEl(inv.slots[i], i, i === inv.selectedHotbar, String(i + 1));
      slotEl.addEventListener('click', () => {
        inv.selectedHotbar = i;
        this.game.audio.playUiClick();
        this.renderHotbar();
      });
      this.el.hotbar.appendChild(slotEl);
    }

    const sel = inv.getSelected();
    if (!sel) {
      this.el.heldInfo.textContent = 'Tay không — Bấm [E] để rung cây dừa/chuối hoặc vuốt ve thú';
    } else {
      const def = ITEMS[sel.id];
      let extra = '';
      if (def.toolKind === 'watering') extra = ` (${sel.water ?? 0}/${def.maxWater} nước)`;
      if (def.toolKind === 'rod') {
        const bait = inv.getActiveBait();
        extra = bait ? ` • Mồi: ${bait.name} (${inv.countItem(bait.id)})` : ' • Chưa gắn mồi';
      }
      if (sel.quality === 'gold') extra += ' [Vàng ★]';
      this.el.heldInfo.textContent = `${def.name}${extra}`;
    }
  }

  _buildSlotEl(item, idx, isSelected, keyHint = null) {
    const div = document.createElement('div');
    div.className = 'inv-slot' + (isSelected ? ' selected' : '');
    if (keyHint) {
      const k = document.createElement('span');
      k.className = 'slot-key';
      k.textContent = keyHint;
      div.appendChild(k);
    }
    if (item && ITEMS[item.id]) {
      const def = ITEMS[item.id];
      div.appendChild(this.game.assets.createItemCanvas(item.id, 34));
      if (item.qty > 1) {
        const q = document.createElement('span');
        q.className = 'slot-qty';
        q.textContent = String(item.qty);
        div.appendChild(q);
      }
      if (item.quality === 'gold') {
        const st = document.createElement('span');
        st.className = 'slot-star';
        st.appendChild(this.game.assets.createUIIconCanvas(4, 14));
        div.appendChild(st);
      }
      if (def.toolKind === 'watering') {
        const bar = document.createElement('div');
        bar.className = 'slot-water-bar';
        const fill = document.createElement('div');
        fill.className = 'slot-water-fill';
        fill.style.width = `${Math.round(((item.water ?? 0) / def.maxWater) * 100)}%`;
        bar.appendChild(fill);
        div.appendChild(bar);
      }
      div.title = def.name;
    }
    return div;
  }

  openModal(type, opts = {}) {
    this.activeModal = type;
    if (opts.tab) this.craftTab = opts.tab;
    if (opts.chest) this.activeChest = opts.chest;
    if (opts.letterId) this.selectedLetterId = opts.letterId;
    this.el.modalBackdrop.classList.remove('hidden');
    this.game.audio.playOpenBook();
    this.refreshModal();
  }

  closeModal() {
    if (!this.activeModal) return;
    this.activeModal = null;
    this.activeChest = null;
    this.el.modalBackdrop.classList.add('hidden');
    this.game.audio.playUiClick();
    this.renderHotbar();
  }

  refreshModal() {
    if (!this.activeModal) return;
    if (this.activeModal === 'inventory' || this.activeModal === 'chest') this._renderInventoryModal();
    else if (this.activeModal === 'craft') this._renderCraftModal();
    else if (this.activeModal === 'journal') this._renderJournalModal();
    else if (this.activeModal === 'letters') this._renderLettersModal();
    else if (this.activeModal === 'map') this._renderMapModal();
    else if (this.activeModal === 'raft') this._renderRaftModal();
    else if (this.activeModal === 'ending') this._renderEndingModal();
  }

  _renderInventoryModal() {
    const inv = this.game.inventory;
    const isChest = this.activeModal === 'chest' && this.activeChest;
    this.el.modalTitle.textContent = isChest ? 'Rương Gỗ Chứa Đồ' : 'Túi Hành Trang';
    const root = this.el.modalContent;
    root.innerHTML = '';

    if (isChest) {
      const t = document.createElement('div');
      t.className = 'inv-section-title';
      t.textContent = 'Trong Rương (Click ô để rút về túi)';
      root.appendChild(t);
      const grid = document.createElement('div');
      grid.className = 'inv-grid';
      this.activeChest.chestSlots.forEach((item, idx) => {
        const s = this._buildSlotEl(item, idx, false);
        s.addEventListener('click', () => {
          if (item && inv.transferFromChest(idx, this.activeChest.chestSlots)) {
            this.game.audio.playUiClick();
            this.refreshModal();
            this.renderHotbar();
          }
        });
        grid.appendChild(s);
      });
      root.appendChild(grid);
    }

    const hTitle = document.createElement('div');
    hTitle.className = 'inv-section-title';
    hTitle.textContent = isChest ? 'Túi của bạn (Click để cất vào rương)' : 'Thanh đồ nhanh (1–9) & Ba lô (Click chọn, click ô thứ 2 để đổi chỗ)';
    root.appendChild(hTitle);

    const grid = document.createElement('div');
    grid.className = 'inv-grid';
    inv.slots.forEach((item, idx) => {
      const s = this._buildSlotEl(item, idx, !isChest && idx === this.selectedInvSlot, idx < 9 ? String(idx + 1) : null);
      s.addEventListener('click', () => {
        if (isChest) {
          if (item && inv.transferToChest(idx, this.activeChest.chestSlots)) {
            this.game.audio.playUiClick();
            this.refreshModal();
            this.renderHotbar();
          }
          return;
        }
        if (this._swapFrom !== undefined && this._swapFrom !== null && this._swapFrom !== idx) {
          inv.swapSlots(this._swapFrom, idx);
          this._swapFrom = null;
          this.selectedInvSlot = idx;
          this.game.audio.playUiClick();
          this.refreshModal();
          this.renderHotbar();
        } else {
          this.selectedInvSlot = idx;
          this._swapFrom = idx;
          this.game.audio.playUiClick();
          this.refreshModal();
        }
      });
      grid.appendChild(s);
    });
    root.appendChild(grid);

    if (!isChest) {
      const selItem = inv.slots[this.selectedInvSlot];
      const detail = document.createElement('div');
      detail.className = 'inv-detail-bar';
      const info = document.createElement('div');
      info.className = 'inv-detail-text';
      const actions = document.createElement('div');
      actions.className = 'inv-detail-actions';

      if (selItem && ITEMS[selItem.id]) {
        const def = ITEMS[selItem.id];
        info.innerHTML = `<h4>${def.name}${selItem.quality === 'gold' ? ' (Chất lượng Vàng ★)' : ''}</h4><p>${def.desc}</p>`;

        if (def.type === ITEM_TYPES.FOOD || def.type === ITEM_TYPES.CROP || def.type === ITEM_TYPES.FISH) {
          const btnEat = document.createElement('button');
          btnEat.className = 'pixel-btn primary';
          btnEat.textContent = 'Ăn / Uống';
          btnEat.addEventListener('click', () => {
            this.game.useInventoryItem(this.selectedInvSlot);
            this._swapFrom = null;
            this.refreshModal();
          });
          actions.appendChild(btnEat);
        }
        if (def.baitPower) {
          const btnBait = document.createElement('button');
          btnBait.className = 'pixel-btn teal';
          btnBait.textContent = inv.equippedBaitId === def.id ? 'Đang gắn làm mồi' : 'Gắn làm mồi câu';
          btnBait.addEventListener('click', () => {
            inv.setBait(def.id);
            this.game.audio.playUiClick();
            this.toast(`Đã gắn ${def.name} vào cần câu`);
            this.refreshModal();
            this.renderHotbar();
          });
          actions.appendChild(btnBait);
        }
        if (def.id === 'rusty_box' || def.id === 'bottle_letter') {
          const btnOpen = document.createElement('button');
          btnOpen.className = 'pixel-btn primary';
          btnOpen.textContent = def.id === 'bottle_letter' ? 'Mở đọc thư' : 'Cạy hộp sắt';
          btnOpen.addEventListener('click', () => {
            this.game.useInventoryItem(this.selectedInvSlot);
            this._swapFrom = null;
          });
          actions.appendChild(btnOpen);
        }
      } else {
        info.innerHTML = `<h4>Ô trống</h4><p>Chọn một vật phẩm trong túi để xem công dụng, ăn uống, gắn mồi câu hoặc đổi vị trí.</p>`;
      }

      detail.appendChild(info);
      detail.appendChild(actions);
      root.appendChild(detail);
    }
  }

  _renderCraftModal() {
    this.el.modalTitle.textContent = 'Chế Tạo, Nâng Cấp & Nấu Ăn';
    const root = this.el.modalContent;
    root.innerHTML = '';

    const stations = this.game.getNearbyStations();
    const badges = document.createElement('div');
    badges.className = 'station-badges';
    badges.innerHTML = `
      <span class="station-tag ${stations.campfire ? 'on' : ''}">Lửa trại: ${stations.campfire ? 'Đang ở gần' : 'Cần đứng gần lửa trại'}</span>
      <span class="station-tag ${stations.workbench ? 'on' : ''}">Bàn chế tạo: ${stations.workbench ? 'Đang ở gần' : 'Cần đứng gần bàn chế tạo'}</span>
      <span class="station-tag ${stations.drying_rack ? 'on' : ''}">Giàn phơi cá: ${stations.drying_rack ? 'Đang ở gần' : 'Cần đứng gần giàn phơi'}</span>
    `;
    root.appendChild(badges);

    const tabs = [
      { id: 'craft', label: 'Chế tạo & Công trình' },
      { id: 'cook', label: 'Nấu ăn & Chế biến' },
      { id: 'upgrade', label: 'Nâng cấp dụng cụ' },
      { id: 'seeds', label: 'Tách hạt giống' }
    ];
    const tabBar = document.createElement('div');
    tabBar.className = 'tab-bar';
    for (const t of tabs) {
      const btn = document.createElement('button');
      btn.className = `pixel-btn mini tab-btn ${this.craftTab === t.id ? 'active' : ''}`;
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        this.craftTab = t.id;
        this.game.audio.playUiClick();
        this.refreshModal();
      });
      tabBar.appendChild(btn);
    }
    root.appendChild(tabBar);

    const list = document.createElement('div');
    list.className = 'recipe-list';
    const filtered = RECIPES.filter(r => r.category === this.craftTab);
    const inv = this.game.inventory;

    for (const r of filtered) {
      const resDef = ITEMS[r.result.id];
      const can = inv.canCraft(r, stations);
      const row = document.createElement('div');
      row.className = 'recipe-row';

      const left = document.createElement('div');
      left.className = 'recipe-left';
      const iconBox = document.createElement('div');
      iconBox.className = 'recipe-icon-box';
      iconBox.appendChild(this.game.assets.createItemCanvas(r.result.id, 30));

      const meta = document.createElement('div');
      const stationHint = r.station === 'campfire' ? ' [Lửa trại]' : r.station === 'workbench' ? ' [Bàn chế tạo]' : r.station === 'drying_rack' ? ' [Giàn phơi]' : '';
      meta.innerHTML = `<div class="recipe-name">${resDef.name}${r.result.qty > 1 ? ` ×${r.result.qty}` : ''}${stationHint}</div>`;

      const ingsDiv = document.createElement('div');
      ingsDiv.className = 'recipe-ings';
      for (const ing of r.ingredients) {
        const have = ing.tag ? inv.countByTag(ing.tag) : inv.countItem(ing.id);
        const label = ing.tag ? ing.label : (ITEMS[ing.id]?.name || ing.id);
        const sp = document.createElement('span');
        sp.className = have >= ing.qty ? 'ing-ok' : 'ing-miss';
        sp.textContent = `${label} ${have}/${ing.qty}`;
        ingsDiv.appendChild(sp);
      }
      meta.appendChild(ingsDiv);
      left.appendChild(iconBox);
      left.appendChild(meta);

      const btn = document.createElement('button');
      btn.className = 'pixel-btn mini primary';
      btn.textContent = r.category === 'cook' ? 'Nấu' : (r.category === 'upgrade' ? 'Nâng cấp' : 'Chế tạo');
      btn.disabled = !can;
      btn.addEventListener('click', () => {
        const crafted = inv.craft(r.id, stations);
        if (crafted) {
          if (r.category === 'cook') this.game.audio.playCook();
          else this.game.audio.playBuild();
          this.toast(`Đã nhận: ${resDef.name} ×${r.result.qty}`);
          this.renderHotbar();
          this.refreshModal();
        }
      });

      row.appendChild(left);
      row.appendChild(btn);
      list.appendChild(row);
    }

    root.appendChild(list);
  }

  _renderJournalModal() {
    const discovered = this.game.fishing.getDiscoveredCount();
    this.el.modalTitle.textContent = `Sổ Tay Cá & Đảo (${discovered}/${FISH_SPECIES.length} loài)`;
    const root = this.el.modalContent;
    root.innerHTML = '';

    const summary = document.createElement('p');
    summary.style.marginBottom = '10px';
    summary.style.fontSize = '13px';
    summary.textContent = `Nông sản đã thu hoạch: ${this.game.farming.totalHarvested} • Thư trong chai: ${this.game.story.foundLetters.length}/${BOTTLE_LETTERS.length} • Chú Vẹt Đảo: ${this.game.wildlife.parrot?.befriended ? 'Bạn đồng hành thân thiết' : `Thân thiết ${this.game.wildlife.parrot?.friendship || 0}/3`}`;
    root.appendChild(summary);

    const grid = document.createElement('div');
    grid.className = 'journal-grid';

    for (const f of FISH_SPECIES) {
      const rec = this.game.fishing.journal[f.id];
      const known = !!rec && rec.count > 0;
      const card = document.createElement('div');
      card.className = 'fish-card';

      const head = document.createElement('div');
      head.className = 'fish-card-head';

      const sprWrap = document.createElement('div');
      sprWrap.className = 'fish-sprite-wrap' + (known ? '' : ' unknown');
      sprWrap.appendChild(this.game.assets.createItemCanvas(`fish_${f.id}`, 44));

      const titleDiv = document.createElement('div');
      const rarityText = f.rarity === 'rare' ? '<span class="rarity-rare"> • Hiếm</span>' : '';
      titleDiv.innerHTML = `<div class="recipe-name">${known ? f.name : '???'}${rarityText}</div><div class="fish-meta">${known ? `Kỷ lục: ${rec.maxCm}cm • Bắt: ${rec.count}` : 'Chưa câu được'}</div>`;

      head.appendChild(sprWrap);
      head.appendChild(titleDiv);

      const meta = document.createElement('div');
      meta.className = 'fish-meta';
      meta.innerHTML = `<b>Vùng:</b> ${f.habitatLabel}<br><b>Thời điểm:</b> ${f.timeLabel}<br>${known ? f.note : 'Hãy thử thả cần đúng vùng nước và thời tiết.'}`;

      card.appendChild(head);
      card.appendChild(meta);
      grid.appendChild(card);
    }

    root.appendChild(grid);
  }

  _renderLettersModal() {
    const found = this.game.story.foundLetters;
    this.el.modalTitle.textContent = `Những Bức Thư Trong Chai (${found.length}/${BOTTLE_LETTERS.length})`;
    const root = this.el.modalContent;
    root.innerHTML = '';

    if (!this.selectedLetterId || !found.includes(this.selectedLetterId)) {
      this.selectedLetterId = found[0] || null;
    }

    const layout = document.createElement('div');
    layout.className = 'letters-layout';

    const list = document.createElement('div');
    list.className = 'letter-list';
    for (const l of BOTTLE_LETTERS) {
      const unlocked = found.includes(l.id);
      const btn = document.createElement('button');
      btn.className = `letter-item ${unlocked ? '' : 'locked'} ${this.selectedLetterId === l.id ? 'active' : ''}`;
      btn.textContent = unlocked ? l.title : `Bức thư #${l.id} (Chưa tìm thấy)`;
      if (unlocked) {
        btn.addEventListener('click', () => {
          this.selectedLetterId = l.id;
          this.game.audio.playPage();
          this.refreshModal();
        });
      }
      list.appendChild(btn);
    }

    const paper = document.createElement('div');
    paper.className = 'letter-paper';
    const cur = BOTTLE_LETTERS.find(l => l.id === this.selectedLetterId);
    if (cur && found.includes(cur.id)) {
      paper.innerHTML = `
        <h3>${cur.title}</h3>
        <div class="letter-date">${cur.date}</div>
        <p>${cur.body}</p>
        <div class="letter-sign">— ${cur.author}</div>
      `;
    } else {
      paper.innerHTML = `<h3>Chưa có bức thư nào</h3><p>Hãy dạo quanh bãi cát, mũi tàu đắm, hang đá phía Bắc hoặc thả cần câu — những chai thủy tinh chứa nhật ký của người từng sống trên đảo vẫn trôi dạt đâu đó quanh đây.</p>`;
    }

    layout.appendChild(list);
    layout.appendChild(paper);
    root.appendChild(layout);
  }

  _renderMapModal() {
    this.el.modalTitle.textContent = 'Bản Đồ Đảo LostIsland';
    const root = this.el.modalContent;
    root.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'map-wrap';

    const world = this.game.world;
    const scale = 5;
    const c = document.createElement('canvas');
    c.width = world.width * scale;
    c.height = world.height * scale;
    c.className = 'map-canvas';
    const ctx = c.getContext('2d');

    const colors = {
      [TILE.DEEP_OCEAN]: '#1b5575',
      [TILE.SHALLOW_WATER]: '#3ea8b8',
      [TILE.REEF_WATER]: '#2c7e91',
      [TILE.FRESHWATER]: '#58cdd9',
      [TILE.WATERFALL]: '#a6f2f5',
      [TILE.WET_SAND]: '#d2a868',
      [TILE.SAND]: '#ebd094',
      [TILE.MEADOW]: '#6eb04d',
      [TILE.FERTILE]: '#80bd57',
      [TILE.JUNGLE]: '#47823a',
      [TILE.HIGHLAND]: '#8c8a7a',
      [TILE.CLIFF_TOP]: '#66635b',
      [TILE.CLIFF_WALL]: '#4d4841',
      [TILE.CAVE_FLOOR]: '#403933',
      [TILE.DIRT_PATH]: '#c29963',
      [TILE.DOCK]: '#945f36',
      [TILE.TIDEPOOL]: '#656e6e'
    };

    for (let y = 0; y < world.height; y++) {
      for (let x = 0; x < world.width; x++) {
        ctx.fillStyle = colors[world.getTile(x, y)] || '#1b5575';
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }

    // Farm plots
    ctx.fillStyle = '#5c381f';
    for (const p of this.game.farming.plots.values()) {
      ctx.fillRect(p.tx * scale, p.ty * scale, scale, scale);
    }

    // Buildings
    ctx.fillStyle = '#ffbf47';
    for (const b of world.buildings) {
      ctx.fillRect(b.tx * scale, b.ty * scale, (b.w || 1) * scale, (b.h || 1) * scale);
    }

    // Raft Site
    ctx.fillStyle = '#e84a3c';
    ctx.fillRect(world.raftSite.tx * scale - 2, world.raftSite.ty * scale - 2, 12, 10);

    // Player Marker
    const px = (this.game.player.x / 16) * scale;
    const py = (this.game.player.y / 16) * scale;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(px - 4), Math.round(py - 4), 8, 8);
    ctx.fillStyle = '#d9362b';
    ctx.fillRect(Math.round(px - 2), Math.round(py - 2), 4, 4);

    // Region labels
    ctx.font = 'bold 11px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    const labels = [
      ['Vách Đá & Mỏ', 29, 13],
      ['Thung Lũng Nông Trại', 37, 34],
      ['Rừng Dừa', 58, 28],
      ['Tàu Đắm', 19, 46],
      ['Mũi Đá San Hô', 79, 43],
      ['Bãi Cát & Bè Gỗ', 54, 65]
    ];
    for (const [txt, tx, ty] of labels) {
      ctx.fillStyle = '#1f120b';
      ctx.fillText(txt, tx * scale + 1, ty * scale + 1);
      ctx.fillStyle = '#fff5d9';
      ctx.fillText(txt, tx * scale, ty * scale);
    }

    const legend = document.createElement('div');
    legend.className = 'map-legend';
    legend.innerHTML = `
      <span><i class="legend-dot" style="background:#d9362b"></i>Vị trí của bạn</span>
      <span><i class="legend-dot" style="background:#ffbf47"></i>Công trình đã dựng</span>
      <span><i class="legend-dot" style="background:#5c381f"></i>Vườn cây trồng</span>
      <span><i class="legend-dot" style="background:#e84a3c"></i>Vị trí đóng bè gỗ</span>
    `;

    wrap.appendChild(c);
    wrap.appendChild(legend);
    root.appendChild(wrap);
  }

  _renderRaftModal() {
    const stage = this.game.world.raftStage;
    this.el.modalTitle.textContent = `Đóng Chiếc Bè Gỗ (${stage}/4 giai đoạn)`;
    const root = this.el.modalContent;
    root.innerHTML = '';

    if (stage >= 4) {
      const box = document.createElement('div');
      box.className = 'raft-stage-box';
      box.innerHTML = `
        <h3>Chiếc Bè Đã Hoàn Thành!</h3>
        <p style="margin:8px 0 14px; line-height:1.6;">Cánh buồm trắng đã căng gió, nước ngọt và cá khô cũng xếp gọn gàng trên sàn. Bạn muốn dong buồm trở về đất liền hay tiếp tục ở lại tận hưởng cuộc sống bình yên trên LostIsland?</p>
      `;
      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.gap = '10px';
      row.style.flexWrap = 'wrap';

      const btnSail = document.createElement('button');
      btnSail.className = 'pixel-btn primary';
      btnSail.textContent = 'Dong buồm trở về đất liền';
      btnSail.addEventListener('click', () => {
        this.game.story.endingCompleted = true;
        this.game.saveNow(false);
        this.openModal('ending');
      });

      const btnStay = document.createElement('button');
      btnStay.className = 'pixel-btn teal';
      btnStay.textContent = 'Ở lại sống tiếp trên LostIsland';
      btnStay.addEventListener('click', () => {
        this.toast('Hòn đảo vẫn luôn ở đây chờ bạn khám phá thêm!');
        this.closeModal();
      });

      row.appendChild(btnSail);
      row.appendChild(btnStay);
      box.appendChild(row);
      root.appendChild(box);
      return;
    }

    const next = RAFT_STAGES[stage];
    const inv = this.game.inventory;
    const can = inv.canBuildRaftStage(stage);

    const box = document.createElement('div');
    box.className = 'raft-stage-box';
    box.innerHTML = `<h3>${next.title}</h3><p style="margin:6px 0 10px; font-size:13px;">${next.desc}</p>`;

    const ings = document.createElement('div');
    ings.className = 'recipe-ings';
    ings.style.marginBottom = '12px';
    ings.style.fontSize = '13px';
    for (const ing of next.ingredients) {
      const have = inv.countItem(ing.id);
      const sp = document.createElement('span');
      sp.className = have >= ing.qty ? 'ing-ok' : 'ing-miss';
      sp.textContent = `${ITEMS[ing.id].name}: ${have}/${ing.qty}`;
      ings.appendChild(sp);
    }
    box.appendChild(ings);

    const btnBuild = document.createElement('button');
    btnBuild.className = 'pixel-btn primary';
    btnBuild.disabled = !can;
    btnBuild.textContent = `Hoàn thiện giai đoạn ${stage + 1}/4`;
    btnBuild.addEventListener('click', () => {
      if (inv.consumeRaftStage(stage)) {
        this.game.world.raftStage += 1;
        this.game.audio.playSuccess();
        this.game.particles.burst(this.game.world.raftSite.tx * 16 + 16, this.game.world.raftSite.ty * 16 + 8, ['#f2c641', '#ffffff', '#ba7a47'], 16);
        this.game.saveNow(false);
        this.renderHotbar();
        if (this.game.world.raftStage >= 4) {
          this.closeModal();
          this.game.story.triggerMilestone('raft_complete');
        } else {
          this.game.story.triggerMilestone('raft_stage_up');
          this.refreshModal();
        }
      }
    });
    box.appendChild(btnBuild);
    root.appendChild(box);
  }

  _renderEndingModal() {
    this.el.modalTitle.textContent = ENDING_TEXT.sail_title;
    const root = this.el.modalContent;
    root.innerHTML = '';

    const paper = document.createElement('div');
    paper.className = 'letter-paper';
    paper.innerHTML = ENDING_TEXT.sail_paragraphs.map(p => `<p style="margin-bottom:10px;">${p}</p>`).join('');

    const stats = document.createElement('div');
    stats.className = 'ending-stats';
    stats.innerHTML = `
      <div class="ending-stat-box"><strong>${this.game.weatherTime.day}</strong>Ngày trên đảo</div>
      <div class="ending-stat-box"><strong>${this.game.farming.totalHarvested}</strong>Nông sản thu hoạch</div>
      <div class="ending-stat-box"><strong>${this.game.fishing.getDiscoveredCount()}/${FISH_SPECIES.length}</strong>Loài cá đã câu</div>
      <div class="ending-stat-box"><strong>${this.game.story.foundLetters.length}/${BOTTLE_LETTERS.length}</strong>Thư chai tìm thấy</div>
      <div class="ending-stat-box"><strong>${this.game.wildlife.parrot?.befriended ? 'Tri kỷ' : 'Quen biết'}</strong>Chú Vẹt Đảo</div>
    `;

    const actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.justifyContent = 'center';
    actions.style.gap = '12px';
    actions.style.marginTop = '12px';

    const btnReturn = document.createElement('button');
    btnReturn.className = 'pixel-btn teal';
    btnReturn.textContent = 'Quay lại LostIsland tiếp tục khám phá';
    btnReturn.addEventListener('click', () => this.closeModal());

    actions.appendChild(btnReturn);
    root.appendChild(paper);
    root.appendChild(stats);
    root.appendChild(actions);
  }
}
