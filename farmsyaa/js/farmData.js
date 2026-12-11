const FARM_THEMES = {
  day: {
    skyTop: "#60b5f7",
    skyBottom: "#cbeafe",
    hillBack: "#78c850",
    hillFront: "#5eb038",
    ground: "#6ec043",
    path: "#e6c697",
    sunColor: "#fde047"
  },
  sunset: {
    skyTop: "#f97316",
    skyBottom: "#fde68a",
    hillBack: "#65a30d",
    hillFront: "#4d7c0f",
    ground: "#5c9e31",
    path: "#d9b382",
    sunColor: "#fb7185"
  },
  pastel: {
    skyTop: "#93c5fd",
    skyBottom: "#fce7f3",
    hillBack: "#86efac",
    hillFront: "#6ee7b7",
    ground: "#7dd3a8",
    path: "#f3e5d0",
    sunColor: "#fef08a"
  }
};

const FARM_DATA = {
  initialCoins: 150,
  plotCount: 9, // 3x3 petak lahan
  initialUnlocked: 4,
  unlockBaseCost: 75,

  tools: [
    { id: "water", name: "Siram", sub: "2x Cepat", color: "#0284c7", code: "AIR" },
    { id: "harvest", name: "Panen", sub: "Ambil Semua", color: "#d97706", code: "PN" }
  ],

  crops: [
    { id: "strawberry", name: "Stroberi", seedCost: 15, sellPrice: 35, growTime: 7, xp: 12, color: "#f43f5e", leaf: "#16a34a" },
    { id: "corn", name: "Jagung", seedCost: 30, sellPrice: 68, growTime: 12, xp: 20, color: "#eab308", leaf: "#15803d" },
    { id: "tomato", name: "Tomat", seedCost: 50, sellPrice: 115, growTime: 18, xp: 30, color: "#ef4444", leaf: "#166534" },
    { id: "blueberry", name: "Bluberi", seedCost: 85, sellPrice: 200, growTime: 25, xp: 45, color: "#3b82f6", leaf: "#15803d" }
  ],

  animals: [
    { id: "chicken", name: "Ayam", product: "Telur", buyCost: 90, sellPrice: 28, cycleTime: 11, xp: 15, bodyColor: "#ffffff", accent: "#ef4444" },
    { id: "cow", name: "Sapi", product: "Susu", buyCost: 220, sellPrice: 70, cycleTime: 18, xp: 28, bodyColor: "#f8fafc", accent: "#334155" },
    { id: "sheep", name: "Domba", product: "Wol", buyCost: 400, sellPrice: 135, cycleTime: 24, xp: 42, bodyColor: "#f1f5f9", accent: "#64748b" }
  ]
};