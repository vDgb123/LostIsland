export const RECIPES = [
  // === ESSENTIAL CRAFTING & FARMING ===
  {
    id: 'craft_campfire', category: 'craft', station: 'hand',
    result: { id: 'build_campfire', qty: 1 },
    ingredients: [{ id: 'wood', qty: 4 }, { id: 'stone', qty: 3 }, { id: 'flint', qty: 1 }]
  },
  {
    id: 'craft_workbench', category: 'craft', station: 'hand',
    result: { id: 'build_workbench', qty: 1 },
    ingredients: [{ id: 'wood', qty: 6 }, { id: 'fiber', qty: 4 }]
  },
  {
    id: 'craft_tent', category: 'craft', station: 'hand',
    result: { id: 'build_tent', qty: 1 },
    ingredients: [{ id: 'bamboo', qty: 5 }, { id: 'palm_leaf', qty: 6 }, { id: 'fiber', qty: 4 }]
  },
  {
    id: 'craft_hut', category: 'craft', station: 'workbench',
    result: { id: 'build_hut', qty: 1 },
    ingredients: [{ id: 'wood', qty: 14 }, { id: 'palm_leaf', qty: 8 }, { id: 'stone', qty: 6 }, { id: 'fiber', qty: 6 }]
  },
  {
    id: 'craft_chest', category: 'craft', station: 'hand',
    result: { id: 'build_chest', qty: 1 },
    ingredients: [{ id: 'wood', qty: 6 }, { id: 'fiber', qty: 2 }]
  },
  {
    id: 'craft_lantern', category: 'craft', station: 'hand',
    result: { id: 'build_lantern', qty: 1 },
    ingredients: [{ id: 'wood', qty: 2 }, { id: 'flint', qty: 1 }, { id: 'fiber', qty: 2 }]
  },
  {
    id: 'craft_chair', category: 'craft', station: 'hand',
    result: { id: 'build_chair', qty: 1 },
    ingredients: [{ id: 'wood', qty: 4 }, { id: 'fiber', qty: 2 }]
  },
  {
    id: 'craft_fence', category: 'craft', station: 'hand',
    result: { id: 'build_fence', qty: 4 },
    ingredients: [{ id: 'bamboo', qty: 3 }, { id: 'fiber', qty: 2 }]
  },
  {
    id: 'craft_scarecrow', category: 'craft', station: 'hand',
    result: { id: 'build_scarecrow', qty: 1 },
    ingredients: [{ id: 'wood', qty: 3 }, { id: 'palm_leaf', qty: 4 }, { id: 'fiber', qty: 4 }]
  },
  {
    id: 'craft_rain_catcher', category: 'craft', station: 'hand',
    result: { id: 'build_rain_catcher', qty: 1 },
    ingredients: [{ id: 'wood', qty: 5 }, { id: 'bamboo', qty: 3 }, { id: 'fiber', qty: 2 }]
  },
  {
    id: 'craft_well', category: 'craft', station: 'workbench',
    result: { id: 'build_well', qty: 1 },
    ingredients: [{ id: 'stone', qty: 10 }, { id: 'wood', qty: 5 }, { id: 'fiber', qty: 4 }]
  },
  {
    id: 'craft_drying_rack', category: 'craft', station: 'hand',
    result: { id: 'build_drying_rack', qty: 1 },
    ingredients: [{ id: 'bamboo', qty: 5 }, { id: 'fiber', qty: 3 }]
  },
  {
    id: 'craft_torch', category: 'craft', station: 'hand',
    result: { id: 'torch_hand', qty: 1 },
    ingredients: [{ id: 'wood', qty: 2 }, { id: 'fiber', qty: 2 }, { id: 'flint', qty: 1 }]
  },
  {
    id: 'craft_crushed_shell', category: 'craft', station: 'hand',
    result: { id: 'crushed_shell', qty: 2 },
    ingredients: [{ id: 'seashell', qty: 2 }]
  },
  {
    id: 'craft_fertilizer_shell', category: 'craft', station: 'hand',
    result: { id: 'fertilizer', qty: 3 },
    ingredients: [{ id: 'fiber', qty: 2 }, { id: 'crushed_shell', qty: 1 }]
  },
  {
    id: 'craft_fertilizer_bone', category: 'craft', station: 'hand',
    result: { id: 'fertilizer', qty: 4 },
    ingredients: [{ id: 'seaweed', qty: 2 }, { id: 'fish_bone', qty: 1 }]
  },
  {
    id: 'craft_crab_bait', category: 'craft', station: 'hand',
    result: { id: 'crab_meat', qty: 3 },
    ingredients: [{ id: 'fish_blue_crab', qty: 1 }]
  },
  {
    id: 'craft_salt', category: 'cook', station: 'campfire',
    result: { id: 'salt', qty: 2 },
    ingredients: [{ id: 'seawater', qty: 1 }]
  },
  {
    id: 'craft_iron_ingot', category: 'cook', station: 'campfire',
    result: { id: 'iron_ingot', qty: 1 },
    ingredients: [{ id: 'iron_ore', qty: 2 }, { id: 'wood', qty: 1 }]
  },

  // === TOOL UPGRADES (Tier 2 Stone -> Tier 3 Iron) ===
  { id: 'up_axe_stone', category: 'upgrade', station: 'hand', result: { id: 'axe_stone', qty: 1 }, ingredients: [{ id: 'axe_wood', qty: 1 }, { id: 'stone', qty: 4 }, { id: 'fiber', qty: 2 }] },
  { id: 'up_pick_stone', category: 'upgrade', station: 'hand', result: { id: 'pickaxe_stone', qty: 1 }, ingredients: [{ id: 'pickaxe_wood', qty: 1 }, { id: 'stone', qty: 4 }, { id: 'fiber', qty: 2 }] },
  { id: 'up_hoe_stone', category: 'upgrade', station: 'hand', result: { id: 'hoe_stone', qty: 1 }, ingredients: [{ id: 'hoe_wood', qty: 1 }, { id: 'stone', qty: 3 }, { id: 'fiber', qty: 2 }] },
  { id: 'up_shovel_stone', category: 'upgrade', station: 'hand', result: { id: 'shovel_stone', qty: 1 }, ingredients: [{ id: 'shovel_wood', qty: 1 }, { id: 'stone', qty: 3 }, { id: 'fiber', qty: 2 }] },
  { id: 'up_knife_stone', category: 'upgrade', station: 'hand', result: { id: 'knife_stone', qty: 1 }, ingredients: [{ id: 'knife_wood', qty: 1 }, { id: 'flint', qty: 2 }, { id: 'fiber', qty: 2 }] },
  { id: 'up_water_clay', category: 'upgrade', station: 'hand', result: { id: 'watering_clay', qty: 1 }, ingredients: [{ id: 'watering_gourd', qty: 1 }, { id: 'clay', qty: 4 }] },
  { id: 'up_rod_wood', category: 'upgrade', station: 'hand', result: { id: 'rod_wood', qty: 1 }, ingredients: [{ id: 'rod_bamboo', qty: 1 }, { id: 'wood', qty: 4 }, { id: 'fiber', qty: 4 }] },

  { id: 'up_axe_iron', category: 'upgrade', station: 'workbench', result: { id: 'axe_iron', qty: 1 }, ingredients: [{ id: 'axe_stone', qty: 1 }, { id: 'iron_ingot', qty: 2 }, { id: 'wood', qty: 2 }] },
  { id: 'up_pick_iron', category: 'upgrade', station: 'workbench', result: { id: 'pickaxe_iron', qty: 1 }, ingredients: [{ id: 'pickaxe_stone', qty: 1 }, { id: 'iron_ingot', qty: 2 }, { id: 'wood', qty: 2 }] },
  { id: 'up_hoe_iron', category: 'upgrade', station: 'workbench', result: { id: 'hoe_iron', qty: 1 }, ingredients: [{ id: 'hoe_stone', qty: 1 }, { id: 'iron_ingot', qty: 2 }] },
  { id: 'up_shovel_iron', category: 'upgrade', station: 'workbench', result: { id: 'shovel_iron', qty: 1 }, ingredients: [{ id: 'shovel_stone', qty: 1 }, { id: 'iron_ingot', qty: 2 }, { id: 'seashell', qty: 2 }] },
  { id: 'up_knife_iron', category: 'upgrade', station: 'workbench', result: { id: 'knife_iron', qty: 1 }, ingredients: [{ id: 'knife_stone', qty: 1 }, { id: 'iron_ingot', qty: 2 }] },
  { id: 'up_water_iron', category: 'upgrade', station: 'workbench', result: { id: 'watering_iron', qty: 1 }, ingredients: [{ id: 'watering_clay', qty: 1 }, { id: 'iron_ingot', qty: 2 }] },
  { id: 'up_rod_deep', category: 'upgrade', station: 'workbench', result: { id: 'rod_deep', qty: 1 }, ingredients: [{ id: 'rod_wood', qty: 1 }, { id: 'iron_ingot', qty: 2 }, { id: 'pearl', qty: 1 }, { id: 'fiber', qty: 4 }] },

  // === COOKING AT CAMPFIRE (Combined Multi-Ingredient Recipes!) ===
  {
    id: 'cook_grilled_fish', category: 'cook', station: 'campfire',
    result: { id: 'dish_grilled_fish', qty: 1 },
    bonusItem: { id: 'fish_bone', qty: 1 },
    ingredients: [{ tag: 'any_fish', label: 'Bất kỳ loài cá nào', qty: 1 }, { id: 'salt', qty: 1 }]
  },
  {
    id: 'cook_pineapple_soup', category: 'cook', station: 'campfire',
    result: { id: 'dish_pineapple_soup', qty: 1 },
    bonusItem: { id: 'fish_bone', qty: 1 },
    ingredients: [{ tag: 'any_fish', label: 'Bất kỳ loài cá nào', qty: 1 }, { id: 'pineapple', qty: 1 }, { id: 'fresh_water', qty: 1 }]
  },
  {
    id: 'cook_roasted_potato', category: 'cook', station: 'campfire',
    result: { id: 'dish_roasted_potato', qty: 1 },
    ingredients: [{ id: 'sweet_potato', qty: 1 }]
  },
  {
    id: 'cook_fruit_salad', category: 'cook', station: 'hand',
    result: { id: 'dish_fruit_salad', qty: 1 },
    ingredients: [{ id: 'banana', qty: 1 }, { id: 'forest_berry', qty: 2 }, { id: 'coconut', qty: 1 }]
  },
  {
    id: 'cook_coconut_water', category: 'cook', station: 'hand',
    result: { id: 'dish_coconut_water', qty: 1 },
    ingredients: [{ id: 'coconut', qty: 1 }, { id: 'bamboo', qty: 1 }]
  },
  {
    id: 'cook_herbal_tea', category: 'cook', station: 'campfire',
    result: { id: 'dish_herbal_tea', qty: 1 },
    ingredients: [{ id: 'aloe_herb', qty: 1 }, { id: 'fresh_water', qty: 1 }]
  },
  {
    id: 'cook_island_coffee', category: 'cook', station: 'campfire',
    result: { id: 'dish_island_coffee', qty: 1 },
    ingredients: [{ id: 'island_coffee', qty: 2 }, { id: 'fresh_water', qty: 1 }]
  },
  {
    id: 'cook_flatbread', category: 'cook', station: 'campfire',
    result: { id: 'dish_flatbread', qty: 1 },
    ingredients: [{ id: 'wild_wheat', qty: 2 }, { id: 'fresh_water', qty: 1 }]
  },
  {
    id: 'cook_purify_water', category: 'cook', station: 'campfire',
    result: { id: 'fresh_water', qty: 1 },
    bonusItem: { id: 'salt', qty: 1 },
    ingredients: [{ id: 'seawater', qty: 1 }]
  },
  {
    id: 'cook_dried_fish', category: 'cook', station: 'drying_rack',
    result: { id: 'dish_dried_fish', qty: 1 },
    ingredients: [{ tag: 'any_fish', label: 'Bất kỳ loài cá nào', qty: 1 }, { id: 'salt', qty: 1 }]
  },

  // === SEED EXTRACTION (from harvested crops!) ===
  { id: 'seed_ex_potato', category: 'seeds', station: 'hand', result: { id: 'seed_sweet_potato', qty: 2 }, ingredients: [{ id: 'sweet_potato', qty: 1 }] },
  { id: 'seed_ex_pineapple', category: 'seeds', station: 'hand', result: { id: 'seed_pineapple', qty: 2 }, ingredients: [{ id: 'pineapple', qty: 1 }] },
  { id: 'seed_ex_watermelon', category: 'seeds', station: 'hand', result: { id: 'seed_watermelon', qty: 2 }, ingredients: [{ id: 'watermelon', qty: 1 }] },
  { id: 'seed_ex_tomato', category: 'seeds', station: 'hand', result: { id: 'seed_wild_tomato', qty: 2 }, ingredients: [{ id: 'wild_tomato', qty: 1 }] },
  { id: 'seed_ex_wheat', category: 'seeds', station: 'hand', result: { id: 'seed_wild_wheat', qty: 2 }, ingredients: [{ id: 'wild_wheat', qty: 1 }] },
  { id: 'seed_ex_aloe', category: 'seeds', station: 'hand', result: { id: 'seed_aloe_herb', qty: 2 }, ingredients: [{ id: 'aloe_herb', qty: 1 }] },
  { id: 'seed_ex_coffee', category: 'seeds', station: 'hand', result: { id: 'seed_island_coffee', qty: 2 }, ingredients: [{ id: 'island_coffee', qty: 1 }] },
  { id: 'seed_ex_berry', category: 'seeds', station: 'hand', result: { id: 'seed_forest_berry', qty: 2 }, ingredients: [{ id: 'forest_berry', qty: 1 }] }
];

export const RAFT_STAGES = [
  {
    stage: 1,
    title: 'Giai đoạn 1: Khung bè gỗ',
    desc: 'Ghép những thân gỗ chắc và tre dẻo làm bộ khung chịu sóng.',
    ingredients: [{ id: 'wood', qty: 10 }, { id: 'bamboo', qty: 8 }, { id: 'fiber', qty: 6 }]
  },
  {
    stage: 2,
    title: 'Giai đoạn 2: Sàn gỗ & Dây buộc',
    desc: 'Lát sàn kín gió và chằng buộc thật chặt bằng dây thừng.',
    ingredients: [{ id: 'wood', qty: 14 }, { id: 'fiber', qty: 10 }, { id: 'iron_ingot', qty: 2 }]
  },
  {
    stage: 3,
    title: 'Giai đoạn 3: Cột buồm & Cánh buồm lá',
    desc: 'Dựng cột gỗ cao và dệt cánh buồm lớn đón gió khơi.',
    ingredients: [{ id: 'wood', qty: 8 }, { id: 'palm_leaf', qty: 14 }, { id: 'fiber', qty: 8 }]
  },
  {
    stage: 4,
    title: 'Giai đoạn 4: Hoàn thiện lương thực & Đèn hải trình',
    desc: 'Chất đủ cá khô, nước ngọt và ngọn đèn trước mũi cho chuyến vượt biển.',
    ingredients: [{ id: 'dish_dried_fish', qty: 3 }, { id: 'fresh_water', qty: 4 }, { id: 'build_lantern', qty: 1 }, { id: 'pearl', qty: 1 }]
  }
];
