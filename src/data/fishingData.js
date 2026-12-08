export const FISH_SPECIES = [
  // === SHALLOW SEA ===
  {
    id: 'sardine', name: 'Cá mòi', zones: ['shallow'], times: ['dawn', 'day', 'dusk', 'night'], weather: ['any'],
    rarity: 'common', minCm: 12, maxCm: 24, difficulty: 0.25, behavior: 'smooth',
    habitatLabel: 'Biển nông', timeLabel: 'Cả ngày', note: 'Thường bơi thành đàn nhỏ sát bãi cát.'
  },
  {
    id: 'clownfish', name: 'Cá hề', zones: ['shallow'], times: ['dawn', 'day'], weather: ['clear', 'breezy'],
    rarity: 'common', minCm: 8, maxCm: 16, difficulty: 0.32, behavior: 'playful',
    habitatLabel: 'Biển nông nắng trong', timeLabel: 'Ban ngày', note: 'Rực rỡ sắc cam trắng, thích vùng nước ấm gần san hô.'
  },
  {
    id: 'herring', name: 'Cá trích', zones: ['shallow'], times: ['dawn', 'day', 'dusk'], weather: ['any'],
    rarity: 'common', minCm: 18, maxCm: 32, difficulty: 0.34, behavior: 'smooth',
    habitatLabel: 'Biển nông', timeLabel: 'Sáng & Chiều', note: 'Vảy bạc lấp lánh dưới nắng sớm, nướng muối rất thơm.'
  },
  {
    id: 'sea_shrimp', name: 'Tôm biển', zones: ['shallow'], times: ['dusk', 'night'], weather: ['any'],
    rarity: 'uncommon', minCm: 10, maxCm: 20, difficulty: 0.36, behavior: 'dart',
    habitatLabel: 'Biển nông', timeLabel: 'Hoàng hôn & Đêm', note: 'Hoạt động mạnh khi thủy triều lên lúc chập tối.'
  },
  {
    id: 'blue_crab', name: 'Cua xanh', zones: ['shallow'], times: ['dawn', 'day', 'dusk', 'night'], weather: ['any'],
    rarity: 'uncommon', minCm: 14, maxCm: 26, difficulty: 0.38, behavior: 'steady',
    habitatLabel: 'Bãi cát & Biển nông', timeLabel: 'Cả ngày', note: 'Thịt ngọt, còn làm mồi câu cá biển sâu cực nhạy.'
  },
  {
    id: 'butterflyfish', name: 'Cá bướm rạn', zones: ['shallow', 'deep'], times: ['day'], weather: ['clear'],
    rarity: 'uncommon', minCm: 14, maxCm: 25, difficulty: 0.44, behavior: 'playful',
    habitatLabel: 'Viền rạn san hô', timeLabel: 'Trưa nắng', note: 'Dáng bơi uyển chuyển như cánh bướm dưới làn nước trong.'
  },

  // === DEEP SEA / REEF CAPE ===
  {
    id: 'mackerel', name: 'Cá thu', zones: ['deep'], times: ['dawn', 'day', 'dusk'], weather: ['any'],
    rarity: 'common', minCm: 38, maxCm: 72, difficulty: 0.50, behavior: 'dart',
    habitatLabel: 'Mũi đá biển sâu', timeLabel: 'Ngày & Hoàng hôn', note: 'Thân thuôn khỏe, kéo cần rất đã tay.'
  },
  {
    id: 'red_snapper', name: 'Cá hồng', zones: ['deep'], times: ['dawn', 'day', 'dusk', 'night'], weather: ['any'],
    rarity: 'uncommon', minCm: 34, maxCm: 64, difficulty: 0.54, behavior: 'steady',
    habitatLabel: 'Rạn san hô biển sâu', timeLabel: 'Cả ngày', note: 'Thịt trắng dày, nấu súp dứa thì tuyệt vời.'
  },
  {
    id: 'ocean_tuna', name: 'Cá ngừ đại dương', zones: ['deep'], times: ['dawn', 'day', 'dusk'], weather: ['any'],
    rarity: 'rare', minCm: 95, maxCm: 185, difficulty: 0.82, behavior: 'wild',
    habitatLabel: 'Biển sâu (quăng xa)', timeLabel: 'Bình minh & Hoàng hôn', note: 'Loài cá lớn hiếm gặp, quẫy dữ dội và đầy thách thức.'
  },
  {
    id: 'lagoon_ray', name: 'Cá đuối chấm xanh', zones: ['deep'], times: ['day', 'dusk'], weather: ['clear', 'breezy'],
    rarity: 'rare', minCm: 65, maxCm: 130, difficulty: 0.70, behavior: 'heavy',
    habitatLabel: 'Mũi đá biển sâu', timeLabel: 'Ngày & Hoàng hôn', note: 'Lướt êm như cánh diều sát đáy cát đại dương.'
  },
  {
    id: 'glow_squid', name: 'Mực phát sáng', zones: ['deep'], times: ['night'], weather: ['any'],
    rarity: 'rare', minCm: 28, maxCm: 56, difficulty: 0.72, behavior: 'dart',
    habitatLabel: 'Biển sâu ban đêm', timeLabel: 'Chỉ ban đêm', note: 'Phát ánh lam dịu kỳ ảo dưới bầu trời sao.'
  },
  {
    id: 'lobster', name: 'Tôm hùm rạn đá', zones: ['deep'], times: ['dusk', 'night'], weather: ['any'],
    rarity: 'rare', minCm: 30, maxCm: 58, difficulty: 0.66, behavior: 'heavy',
    habitatLabel: 'Hốc đá biển sâu', timeLabel: 'Hoàng hôn & Đêm', note: 'Ẩn trong khe đá san hô, chỉ bò ra kiếm ăn lúc tối.'
  },

  // === FRESHWATER STREAM & POND ===
  {
    id: 'stream_perch', name: 'Cá rô suối', zones: ['freshwater'], times: ['dawn', 'day', 'dusk', 'night'], weather: ['any'],
    rarity: 'common', minCm: 14, maxCm: 28, difficulty: 0.28, behavior: 'smooth',
    habitatLabel: 'Suối & Hồ nước ngọt', timeLabel: 'Cả ngày', note: 'Dễ câu, sống khỏe nơi dòng suối mát trong.'
  },
  {
    id: 'golden_carp', name: 'Cá chép vàng', zones: ['freshwater'], times: ['dawn', 'day'], weather: ['clear', 'breezy'],
    rarity: 'uncommon', minCm: 26, maxCm: 54, difficulty: 0.46, behavior: 'playful',
    habitatLabel: 'Hồ nước ngọt thung lũng', timeLabel: 'Sáng & Trưa nắng', note: 'Vảy ánh vàng rực dưới mặt hồ tĩnh lặng.'
  },
  {
    id: 'snakehead', name: 'Cá lóc đảo', zones: ['freshwater'], times: ['dusk', 'night', 'dawn'], weather: ['any'],
    rarity: 'uncommon', minCm: 35, maxCm: 75, difficulty: 0.58, behavior: 'dart',
    habitatLabel: 'Hồ nước ngọt sâu', timeLabel: 'Hoàng hôn & Đêm', note: 'Săn mồi gọn lẹ gần khóm cỏ ven hồ.'
  },
  {
    id: 'stream_eel', name: 'Lươn suối', zones: ['freshwater'], times: ['dawn', 'day', 'dusk', 'night'], weather: ['rain'],
    rarity: 'rare', minCm: 42, maxCm: 88, difficulty: 0.68, behavior: 'wild',
    habitatLabel: 'Suối nước ngọt', timeLabel: 'Chỉ khi trời mưa', note: 'Trơn trượt và nhanh nhẹn, chỉ rời hang khi mưa rào đổ xuống.'
  }
];

export const FISH_MAP = Object.fromEntries(FISH_SPECIES.map(f => [f.id, f]));

export const FISHING_JUNK_TREASURE = [
  { itemId: 'bottle_letter', weight: 18, onlyIfUnreadLetters: true },
  { itemId: 'wood', weight: 28 },
  { itemId: 'seaweed', weight: 30 },
  { itemId: 'pearl', weight: 10 },
  { itemId: 'rusty_box', weight: 14 }
];
