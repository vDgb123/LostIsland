export const ITEM_TYPES = {
  TOOL: 'tool',
  RESOURCE: 'resource',
  SEED: 'seed',
  CROP: 'crop',
  FISH: 'fish',
  FOOD: 'food',
  BAIT: 'bait',
  FERTILIZER: 'fertilizer',
  BUILDING: 'building',
  SPECIAL: 'special'
};

export const ITEMS = {
  // === TOOLS TIER 1 (Wood / Bamboo) ===
  axe_wood: { id: 'axe_wood', name: 'Rìu gỗ', type: ITEM_TYPES.TOOL, toolKind: 'axe', tier: 1, icon: [0, 0], stackable: false, desc: 'Chặt cây và tre trên đảo.' },
  pickaxe_wood: { id: 'pickaxe_wood', name: 'Cuốc chim gỗ', type: ITEM_TYPES.TOOL, toolKind: 'pickaxe', tier: 1, icon: [1, 0], stackable: false, desc: 'Đập đá cuội và mỏ khoáng.' },
  hoe_wood: { id: 'hoe_wood', name: 'Cuốc đất gỗ', type: ITEM_TYPES.TOOL, toolKind: 'hoe', tier: 1, icon: [2, 0], stackable: false, desc: 'Xới đất màu thành luống trồng trọt.' },
  shovel_wood: { id: 'shovel_wood', name: 'Xẻng gỗ', type: ITEM_TYPES.TOOL, toolKind: 'shovel', tier: 1, icon: [3, 0], stackable: false, desc: 'Đào đất sét, giun mồi và điểm đánh dấu X.' },
  knife_wood: { id: 'knife_wood', name: 'Giáo tre', type: ITEM_TYPES.TOOL, toolKind: 'knife', tier: 1, icon: [4, 0], stackable: false, desc: 'Phát cỏ, tách dừa và tự vệ khi cần.' },
  watering_gourd: { id: 'watering_gourd', name: 'Gáo dừa tưới cây', type: ITEM_TYPES.TOOL, toolKind: 'watering', tier: 1, maxWater: 8, icon: [5, 0], stackable: false, desc: 'Múc nước suối hoặc giếng để tưới luống cây.' },
  rod_bamboo: { id: 'rod_bamboo', name: 'Cần tre thô', type: ITEM_TYPES.TOOL, toolKind: 'rod', tier: 1, castBonus: 0, barSize: 0.25, icon: [6, 0], stackable: false, desc: 'Cần câu buộc dây thô, hợp câu gần bờ và suối.' },
  torch_hand: { id: 'torch_hand', name: 'Đuốc cầm tay', type: ITEM_TYPES.TOOL, toolKind: 'torch', tier: 1, icon: [7, 0], stackable: false, desc: 'Soi sáng lối đi trong đêm tối.' },

  // === TOOLS TIER 2 (Stone) ===
  axe_stone: { id: 'axe_stone', name: 'Rìu đá', type: ITEM_TYPES.TOOL, toolKind: 'axe', tier: 2, icon: [8, 0], stackable: false, desc: 'Bén hơn, chặt gỗ nhanh và đỡ tốn sức.' },
  pickaxe_stone: { id: 'pickaxe_stone', name: 'Cuốc chim đá', type: ITEM_TYPES.TOOL, toolKind: 'pickaxe', tier: 2, icon: [9, 0], stackable: false, desc: 'Đào được quặng sắt thô và đập đá gọn.' },
  hoe_stone: { id: 'hoe_stone', name: 'Cuốc đất đá', type: ITEM_TYPES.TOOL, toolKind: 'hoe', tier: 2, icon: [10, 0], stackable: false, desc: 'Xới luống sâu, tốn ít thể lực hơn.' },
  shovel_stone: { id: 'shovel_stone', name: 'Xẻng đá', type: ITEM_TYPES.TOOL, toolKind: 'shovel', tier: 2, icon: [11, 0], stackable: false, desc: 'Đào nhanh và dễ tìm được kho báu chôn vùi.' },
  knife_stone: { id: 'knife_stone', name: 'Dao đá lửa', type: ITEM_TYPES.TOOL, toolKind: 'knife', tier: 2, icon: [12, 0], stackable: false, desc: 'Lưỡi đá mài sắc, cắt cỏ và tự vệ tốt.' },
  watering_clay: { id: 'watering_clay', name: 'Bình tưới đất nung', type: ITEM_TYPES.TOOL, toolKind: 'watering', tier: 2, maxWater: 16, icon: [13, 0], stackable: false, desc: 'Chứa được gấp đôi nước so với gáo dừa.' },
  rod_wood: { id: 'rod_wood', name: 'Cần gỗ chắc', type: ITEM_TYPES.TOOL, toolKind: 'rod', tier: 2, castBonus: 1.5, barSize: 0.31, icon: [14, 0], stackable: false, desc: 'Dẻo dai, quăng xa hơn và dễ giữ cá lớn.' },

  // === TOOLS TIER 3 (Iron / Hard Shell) ===
  axe_iron: { id: 'axe_iron', name: 'Rìu sắt đảo', type: ITEM_TYPES.TOOL, toolKind: 'axe', tier: 3, icon: [0, 1], stackable: false, desc: 'Rèn chắc tay, hạ cây gỗ cứng chỉ vài nhát.' },
  pickaxe_iron: { id: 'pickaxe_iron', name: 'Cuốc chim sắt', type: ITEM_TYPES.TOOL, toolKind: 'pickaxe', tier: 3, icon: [1, 1], stackable: false, desc: 'Khai thác quặng sắt nhanh và nhiều hơn.' },
  hoe_iron: { id: 'hoe_iron', name: 'Cuốc đất sắt', type: ITEM_TYPES.TOOL, toolKind: 'hoe', tier: 3, icon: [2, 1], stackable: false, desc: 'Nhẹ tay, xới đất cực mượt.' },
  shovel_iron: { id: 'shovel_iron', name: 'Xẻng sắt vỏ cứng', type: ITEM_TYPES.TOOL, toolKind: 'shovel', tier: 3, icon: [3, 1], stackable: false, desc: 'Đào sâu, dễ gặp ngọc trai và hạt giống quý.' },
  knife_iron: { id: 'knife_iron', name: 'Dao thép rèn', type: ITEM_TYPES.TOOL, toolKind: 'knife', tier: 3, icon: [4, 1], stackable: false, desc: 'Sắc bén, bền bỉ trong mọi chuyến thám hiểm.' },
  watering_iron: { id: 'watering_iron', name: 'Bình tưới sắt', type: ITEM_TYPES.TOOL, toolKind: 'watering', tier: 3, maxWater: 28, icon: [5, 1], stackable: false, desc: 'Dung tích lớn, tưới cả vườn không cần đi lại nhiều.' },
  rod_deep: { id: 'rod_deep', name: 'Cần câu biển sâu', type: ITEM_TYPES.TOOL, toolKind: 'rod', tier: 3, castBonus: 3.0, barSize: 0.37, icon: [6, 1], stackable: false, desc: 'Quăng tới rạn san hô sâu, chế ngự cả cá ngừ đại dương.' },

  // === RESOURCES ===
  wood: { id: 'wood', name: 'Gỗ cứng', type: ITEM_TYPES.RESOURCE, icon: [8, 1], stackable: true, desc: 'Gỗ chắc để đốt lửa, làm nhà và đóng bè.' },
  bamboo: { id: 'bamboo', name: 'Tre đảo', type: ITEM_TYPES.RESOURCE, icon: [9, 1], stackable: true, desc: 'Nhẹ, dẻo, hợp làm hàng rào, cần câu và khung bè.' },
  stone: { id: 'stone', name: 'Đá cuội', type: ITEM_TYPES.RESOURCE, icon: [10, 1], stackable: true, desc: 'Đá tự nhiên để chế dụng cụ và xây giếng.' },
  iron_ore: { id: 'iron_ore', name: 'Quặng sắt thô', type: ITEM_TYPES.RESOURCE, icon: [11, 1], stackable: true, desc: 'Nung trên lửa trại để lấy thỏi sắt.' },
  iron_ingot: { id: 'iron_ingot', name: 'Thỏi sắt', type: ITEM_TYPES.RESOURCE, icon: [12, 1], stackable: true, desc: 'Sắt đã tinh luyện để nâng cấp dụng cụ tốt nhất.' },
  clay: { id: 'clay', name: 'Đất sét', type: ITEM_TYPES.RESOURCE, icon: [13, 1], stackable: true, desc: 'Đào gần bờ suối, nặn bình tưới và nồi nấu.' },
  flint: { id: 'flint', name: 'Đá lửa', type: ITEM_TYPES.RESOURCE, icon: [14, 1], stackable: true, desc: 'Đánh tia lửa nhóm bếp và mài dao đá.' },
  fiber: { id: 'fiber', name: 'Sợi dây thừng', type: ITEM_TYPES.RESOURCE, icon: [15, 1], stackable: true, desc: 'Bện từ cỏ dại và lá cọ, dùng buộc bè và chế tạo.' },
  palm_leaf: { id: 'palm_leaf', name: 'Lá dừa', type: ITEM_TYPES.RESOURCE, icon: [0, 2], stackable: true, desc: 'Dùng lợp lều lá và dệt cánh buồm.' },
  seashell: { id: 'seashell', name: 'Vỏ sò biển', type: ITEM_TYPES.RESOURCE, icon: [1, 2], stackable: true, desc: 'Nhặt dọc bờ cát, có thể nghiền làm phân bón.' },
  pearl: { id: 'pearl', name: 'Ngọc trai', type: ITEM_TYPES.RESOURCE, icon: [2, 2], stackable: true, desc: 'Viên ngọc sáng dịu từ hàu rạn san hô.' },
  seaweed: { id: 'seaweed', name: 'Tảo biển', type: ITEM_TYPES.FOOD, icon: [7, 2], stackable: true, hunger: 8, thirst: 4, desc: 'Vị mặn dịu của biển, ăn tạm hoặc ủ phân.' },
  rusty_box: { id: 'rusty_box', name: 'Hộp sắt gỉ', type: ITEM_TYPES.SPECIAL, icon: [8, 2], stackable: true, desc: 'Bấm dùng để cạy mở xem bên trong có gì.' },
  salt: { id: 'salt', name: 'Muối biển', type: ITEM_TYPES.RESOURCE, icon: [12, 2], stackable: true, desc: 'Muối hạt để nướng cá và phơi khô.' },
  fish_bone: { id: 'fish_bone', name: 'Xương cá', type: ITEM_TYPES.RESOURCE, icon: [13, 2], stackable: true, desc: 'Ủ làm phân bón giàu dinh dưỡng cho vườn.' },
  crushed_shell: { id: 'crushed_shell', name: 'Bột vỏ sò', type: ITEM_TYPES.RESOURCE, icon: [9, 4], stackable: true, desc: 'Giàu khoáng, trộn vào đất giúp cây khỏe.' },
  seawater: { id: 'seawater', name: 'Bình nước biển', type: ITEM_TYPES.RESOURCE, icon: [15, 2], stackable: true, desc: 'Mặn chát, cần đun lọc trên lửa trại mới uống được.' },
  fresh_water: { id: 'fresh_water', name: 'Bình nước ngọt', type: ITEM_TYPES.FOOD, icon: [14, 2], stackable: true, thirst: 45, stamina: 8, desc: 'Mát lành và trong vắt.' },

  // === BAIT & FERTILIZER ===
  worm: { id: 'worm', name: 'Giun đất', type: ITEM_TYPES.BAIT, baitPower: 1.35, rareBonus: 0.14, icon: [3, 2], stackable: true, desc: 'Mồi câu tự nhiên đào từ đất, cá nước ngọt rất mê.' },
  crab_meat: { id: 'crab_meat', name: 'Thịt cua mồi', type: ITEM_TYPES.BAIT, baitPower: 1.5, rareBonus: 0.25, icon: [4, 2], stackable: true, desc: 'Mồi câu hảo hạng để dụ cá biển sâu quý hiếm.' },
  fertilizer: { id: 'fertilizer', name: 'Phân bón tự nhiên', type: ITEM_TYPES.FERTILIZER, icon: [5, 2], stackable: true, desc: 'Bón lên luống giúp cây lớn nhanh và dễ ra nông sản Vàng ★.' },
  bottle_letter: { id: 'bottle_letter', name: 'Chai thư cũ', type: ITEM_TYPES.SPECIAL, icon: [6, 2], stackable: true, desc: 'Bên trong có cuộn giấy ố vàng của người từng sống trên đảo.' },

  // === FORAGED FRUIT / FOOD ===
  coconut: { id: 'coconut', name: 'Quả dừa', type: ITEM_TYPES.FOOD, icon: [9, 2], stackable: true, hunger: 12, thirst: 26, stamina: 8, parrotFav: true, desc: 'Rung cây dừa để nhặt. Bổ ra uống mát ruột.' },
  banana: { id: 'banana', name: 'Chuối rừng', type: ITEM_TYPES.FOOD, icon: [10, 2], stackable: true, hunger: 20, thirst: 5, stamina: 14, parrotFav: true, desc: 'Chín vàng ngọt lịm, chim vẹt rất thích.' },
  mushroom: { id: 'mushroom', name: 'Nấm rừng', type: ITEM_TYPES.FOOD, icon: [11, 2], stackable: true, hunger: 14, hp: 5, desc: 'Mọc dưới tán cây ẩm trong rừng sâu.' },

  // === CROPS (8 types) ===
  sweet_potato: { id: 'sweet_potato', name: 'Khoai lang đảo', type: ITEM_TYPES.CROP, cropId: 'sweet_potato', icon: [0, 3], stackable: true, hunger: 18, stamina: 10, desc: 'Củ bùi ngọt, nướng tro thì hết sảy.' },
  pineapple: { id: 'pineapple', name: 'Dứa đảo', type: ITEM_TYPES.CROP, cropId: 'pineapple', icon: [1, 3], stackable: true, hunger: 22, thirst: 18, stamina: 12, parrotFav: true, desc: 'Thơm lừng nắng gió nhiệt đới.' },
  watermelon: { id: 'watermelon', name: 'Dưa hấu', type: ITEM_TYPES.CROP, cropId: 'watermelon', icon: [2, 3], stackable: true, hunger: 20, thirst: 36, stamina: 14, desc: 'Mọng nước, giải khát cực đã giữa trưa nắng.' },
  wild_tomato: { id: 'wild_tomato', name: 'Cà chua rừng', type: ITEM_TYPES.CROP, cropId: 'wild_tomato', icon: [3, 3], stackable: true, hunger: 16, thirst: 14, hp: 6, desc: 'Chua dịu mọng đỏ, thu hoạch được nhiều đợt.' },
  wild_wheat: { id: 'wild_wheat', name: 'Lúa mì dại', type: ITEM_TYPES.CROP, cropId: 'wild_wheat', icon: [4, 3], stackable: true, hunger: 10, desc: 'Giã và nướng trên lửa thành bánh mì ấm bụng.' },
  aloe_herb: { id: 'aloe_herb', name: 'Nha đam thảo mộc', type: ITEM_TYPES.CROP, cropId: 'aloe_herb', icon: [5, 3], stackable: true, hp: 22, thirst: 12, desc: 'Nhựa mát dịu, pha trà hồi sức rất tốt.' },
  island_coffee: { id: 'island_coffee', name: 'Hạt cà phê đảo', type: ITEM_TYPES.CROP, cropId: 'island_coffee', icon: [6, 3], stackable: true, stamina: 16, desc: 'Rang pha trên lửa cho tách cà phê tỉnh táo cả ngày.' },
  forest_berry: { id: 'forest_berry', name: 'Quả mọng rừng', type: ITEM_TYPES.CROP, cropId: 'forest_berry', baitPower: 1.2, rareBonus: 0.08, icon: [7, 3], stackable: true, hunger: 12, thirst: 8, stamina: 8, parrotFav: true, desc: 'Vị ngọt thanh, có thể làm mồi câu hoặc tặng chú vẹt.' },

  // === SEEDS (8 types) ===
  seed_sweet_potato: { id: 'seed_sweet_potato', name: 'Giống khoai lang', type: ITEM_TYPES.SEED, cropId: 'sweet_potato', icon: [8, 3], stackable: true, desc: 'Gieo trên luống đất xới, lớn sau 2 ngày.' },
  seed_pineapple: { id: 'seed_pineapple', name: 'Chồi giống dứa', type: ITEM_TYPES.SEED, cropId: 'pineapple', icon: [9, 3], stackable: true, desc: 'Gieo trên luống đất xới, chín sau 3 ngày.' },
  seed_watermelon: { id: 'seed_watermelon', name: 'Hạt dưa hấu', type: ITEM_TYPES.SEED, cropId: 'watermelon', icon: [10, 3], stackable: true, desc: 'Gieo trên luống đất xới, chín sau 3 ngày.' },
  seed_wild_tomato: { id: 'seed_wild_tomato', name: 'Hạt cà chua rừng', type: ITEM_TYPES.SEED, cropId: 'wild_tomato', icon: [11, 3], stackable: true, desc: 'Gieo 1 lần, sau khi chín tiếp tục ra trái.' },
  seed_wild_wheat: { id: 'seed_wild_wheat', name: 'Hạt lúa mì dại', type: ITEM_TYPES.SEED, cropId: 'wild_wheat', icon: [12, 3], stackable: true, desc: 'Dễ sống, chín vàng sau 2 ngày.' },
  seed_aloe_herb: { id: 'seed_aloe_herb', name: 'Hạt nha đam', type: ITEM_TYPES.SEED, cropId: 'aloe_herb', icon: [13, 3], stackable: true, desc: 'Thảo mộc hồi sức, lớn sau 2 ngày.' },
  seed_island_coffee: { id: 'seed_island_coffee', name: 'Hạt giống cà phê', type: ITEM_TYPES.SEED, cropId: 'island_coffee', icon: [14, 3], stackable: true, desc: 'Cây quý của đảo, ra hạt thơm sau 3 ngày.' },
  seed_forest_berry: { id: 'seed_forest_berry', name: 'Hạt quả mọng', type: ITEM_TYPES.SEED, cropId: 'forest_berry', icon: [15, 3], stackable: true, desc: 'Bụi nhỏ nhanh lớn, thu hoạch nhiều lần.' },

  // === COOKED DISHES & DRINKS (9 recipes!) ===
  dish_grilled_fish: { id: 'dish_grilled_fish', name: 'Cá nướng muối', type: ITEM_TYPES.FOOD, icon: [0, 4], stackable: true, hunger: 42, hp: 12, stamina: 24, desc: 'Da giòn rụm, thơm mùi khói gỗ và muối biển.' },
  dish_pineapple_soup: { id: 'dish_pineapple_soup', name: 'Súp cá nấu dứa', type: ITEM_TYPES.FOOD, icon: [1, 4], stackable: true, hunger: 56, thirst: 28, hp: 24, stamina: 34, desc: 'Nước dùng chua ngọt thanh tao, ấm bụng cả buổi.' },
  dish_roasted_potato: { id: 'dish_roasted_potato', name: 'Khoai nướng tro', type: ITEM_TYPES.FOOD, icon: [2, 4], stackable: true, hunger: 36, stamina: 26, hp: 8, desc: 'Vỏ sém nhẹ, ruột vàng ươm ngọt bùi.' },
  dish_fruit_salad: { id: 'dish_fruit_salad', name: 'Salad trái cây nhiệt đới', type: ITEM_TYPES.FOOD, icon: [3, 4], stackable: true, hunger: 34, thirst: 40, hp: 16, stamina: 30, desc: 'Tươi mát từ dứa, dưa hấu, chuối và quả mọng.' },
  dish_coconut_water: { id: 'dish_coconut_water', name: 'Nước dừa tươi', type: ITEM_TYPES.FOOD, icon: [4, 4], stackable: true, hunger: 10, thirst: 55, stamina: 20, desc: 'Ngọt thanh giải nhiệt tức thì.' },
  dish_herbal_tea: { id: 'dish_herbal_tea', name: 'Trà thảo mộc ấm', type: ITEM_TYPES.FOOD, icon: [5, 4], stackable: true, hp: 45, thirst: 42, stamina: 22, desc: 'Dịu êm vết trầy, phục hồi sức khỏe nhanh chóng.' },
  dish_island_coffee: { id: 'dish_island_coffee', name: 'Cà phê đảo', type: ITEM_TYPES.FOOD, icon: [6, 4], stackable: true, thirst: 20, stamina: 70, speedBuff: 90, desc: 'Hương rang nồng ấm. Hồi mạnh thể lực và đi nhanh hơn 90 giây.' },
  dish_flatbread: { id: 'dish_flatbread', name: 'Bánh mì lúa dại', type: ITEM_TYPES.FOOD, icon: [7, 4], stackable: true, hunger: 44, stamina: 28, desc: 'Nướng thơm lừng trên đá nóng, giữ no rất lâu.' },
  dish_dried_fish: { id: 'dish_dried_fish', name: 'Cá phơi khô', type: ITEM_TYPES.FOOD, icon: [8, 4], stackable: true, hunger: 50, stamina: 25, desc: 'Phơi nắng gió biển, gọn nhẹ cho chuyến ra khơi.' },

  // === PLACEABLE BUILDINGS ===
  build_campfire: { id: 'build_campfire', name: 'Lửa trại & Nồi nấu', type: ITEM_TYPES.BUILDING, buildingKind: 'campfire', icon: [0, 5], stackable: true, desc: 'Thắp sáng ban đêm, sưởi ấm và nấu các món ngon.' },
  build_chest: { id: 'build_chest', name: 'Rương gỗ', type: ITEM_TYPES.BUILDING, buildingKind: 'chest', icon: [1, 5], stackable: true, desc: 'Cất giữ gọn gàng 18 ngăn đồ dùng.' },
  build_lantern: { id: 'build_lantern', name: 'Đèn lồng gỗ', type: ITEM_TYPES.BUILDING, buildingKind: 'lantern', icon: [2, 5], stackable: true, desc: 'Ánh lửa hổ phách dịu ấm soi sáng lối đi ban đêm.' },
  build_chair: { id: 'build_chair', name: 'Ghế gỗ nghỉ chân', type: ITEM_TYPES.BUILDING, buildingKind: 'chair', icon: [3, 5], stackable: true, desc: 'Ngồi xuống ngắm biển hoặc bên bếp lửa để hồi thể lực.' },
  build_rain_catcher: { id: 'build_rain_catcher', name: 'Máng hứng nước mưa', type: ITEM_TYPES.BUILDING, buildingKind: 'rain_catcher', icon: [4, 5], stackable: true, desc: 'Tự đầy nước ngọt khi trời mưa, đặt cạnh vườn rất tiện.' },
  build_fence: { id: 'build_fence', name: 'Hàng rào tre gỗ', type: ITEM_TYPES.BUILDING, buildingKind: 'fence', icon: [5, 5], stackable: true, desc: 'Rào quanh ruộng ngăn lợn rừng lẻn vào ăn cây.' },
  build_scarecrow: { id: 'build_scarecrow', name: 'Bù nhìn rơm', type: ITEM_TYPES.BUILDING, buildingKind: 'scarecrow', icon: [6, 5], stackable: true, desc: 'Bảo vệ hoa màu trong bán kính 5 ô khỏi chim và lợn rừng.' },
  build_tent: { id: 'build_tent', name: 'Lều lá dừa', type: ITEM_TYPES.BUILDING, buildingKind: 'tent', icon: [7, 5], stackable: true, desc: 'Nơi trú mưa nắng, ngủ qua đêm và lưu lại hành trình.' },
  build_hut: { id: 'build_hut', name: 'Chòi gỗ ấm cúng', type: ITEM_TYPES.BUILDING, buildingKind: 'hut', icon: [8, 5], stackable: true, desc: 'Ngôi nhà nhỏ vững chắc, ngủ dậy hồi đầy sức lực.' },
  build_workbench: { id: 'build_workbench', name: 'Bàn chế tạo', type: ITEM_TYPES.BUILDING, buildingKind: 'workbench', icon: [9, 5], stackable: true, desc: 'Mở khóa dụng cụ sắt, chòi gỗ và đồ tiện ích cao cấp.' },
  build_drying_rack: { id: 'build_drying_rack', name: 'Giàn phơi cá', type: ITEM_TYPES.BUILDING, buildingKind: 'drying_rack', icon: [10, 5], stackable: true, desc: 'Phơi cá tươi thành cá khô bổ dưỡng.' },
  build_well: { id: 'build_well', name: 'Giếng nước ngọt', type: ITEM_TYPES.BUILDING, buildingKind: 'well', icon: [11, 5], stackable: true, desc: 'Nguồn nước ngọt vô tận ngay cạnh khu vườn.' }
};

export function registerFishItems(fishSpeciesList) {
  for (const fish of fishSpeciesList) {
    ITEMS[`fish_${fish.id}`] = {
      id: `fish_${fish.id}`,
      name: fish.name,
      type: ITEM_TYPES.FISH,
      fishId: fish.id,
      fishSprite: fish.id,
      stackable: true,
      hunger: 14,
      stamina: 8,
      parrotFav: fish.rarity === 'common',
      desc: `${fish.habitatLabel}. Có thể nướng, nấu súp hoặc phơi khô.`
    };
  }
}
