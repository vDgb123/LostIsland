export const CROPS = {
  sweet_potato: {
    id: 'sweet_potato',
    name: 'Khoai lang đảo',
    seedId: 'seed_sweet_potato',
    harvestId: 'sweet_potato',
    daysToGrow: 2,
    regrowDays: 0,
    yieldMin: 2,
    yieldMax: 3,
    sheet: 'crops',
    row: 7,
    stageCols: [5, 4, 2, 1]
  },
  pineapple: {
    id: 'pineapple',
    name: 'Dứa đảo',
    seedId: 'seed_pineapple',
    harvestId: 'pineapple',
    daysToGrow: 3,
    regrowDays: 0,
    yieldMin: 1,
    yieldMax: 2,
    sheet: 'crops',
    row: 4,
    stageCols: [5, 4, 2, 1]
  },
  watermelon: {
    id: 'watermelon',
    name: 'Dưa hấu',
    seedId: 'seed_watermelon',
    harvestId: 'watermelon',
    daysToGrow: 3,
    regrowDays: 0,
    yieldMin: 1,
    yieldMax: 2,
    sheet: 'crops',
    row: 2,
    stageCols: [11, 10, 8, 7]
  },
  wild_tomato: {
    id: 'wild_tomato',
    name: 'Cà chua rừng',
    seedId: 'seed_wild_tomato',
    harvestId: 'wild_tomato',
    daysToGrow: 2,
    regrowDays: 2,
    yieldMin: 2,
    yieldMax: 3,
    sheet: 'crops',
    row: 2,
    stageCols: [5, 4, 2, 1]
  },
  wild_wheat: {
    id: 'wild_wheat',
    name: 'Lúa mì dại',
    seedId: 'seed_wild_wheat',
    harvestId: 'wild_wheat',
    daysToGrow: 2,
    regrowDays: 0,
    yieldMin: 2,
    yieldMax: 4,
    sheet: 'crops',
    row: 5,
    stageCols: [5, 4, 2, 1]
  },
  aloe_herb: {
    id: 'aloe_herb',
    name: 'Nha đam thảo mộc',
    seedId: 'seed_aloe_herb',
    harvestId: 'aloe_herb',
    daysToGrow: 2,
    regrowDays: 2,
    yieldMin: 1,
    yieldMax: 2,
    sheet: 'aloe',
    row: 0,
    stageCols: [5, 4, 2, 1]
  },
  island_coffee: {
    id: 'island_coffee',
    name: 'Cà phê đảo',
    seedId: 'seed_island_coffee',
    harvestId: 'island_coffee',
    daysToGrow: 3,
    regrowDays: 2,
    yieldMin: 2,
    yieldMax: 3,
    sheet: 'crops',
    row: 7,
    stageCols: [11, 10, 8, 7]
  },
  forest_berry: {
    id: 'forest_berry',
    name: 'Quả mọng rừng',
    seedId: 'seed_forest_berry',
    harvestId: 'forest_berry',
    daysToGrow: 2,
    regrowDays: 1,
    yieldMin: 2,
    yieldMax: 3,
    sheet: 'crops',
    row: 6,
    stageCols: [5, 4, 2, 1]
  }
};

export const CROP_LIST = Object.values(CROPS);
