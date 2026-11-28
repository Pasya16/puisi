/* ==================================================================
   DATABASE KARAKTER — menambah karakter cukup edit file ini.
   ================================================================== */
window.CHARACTER_DB = [
  // ---------- POKÉMON ----------
  { id: 'pikachu', name: 'Pikachu', series: 'Pokémon', types: ['electric'], image: 'pikachu.jpg', color: '#facc15', hp: 100, speed: 1, power: 1,
    skill: { type: 'bolt', name: 'Thunderbolt', damage: [3, 5, 5, 8], stun: 0.28 } },
  { id: 'piplup', name: 'Piplup', series: 'Pokémon', types: ['water'], image: 'piplup.jpg', color: '#38bdf8', hp: 100, speed: 1, power: 1,
    skill: { type: 'shots', name: 'Bubble Beam', count: 3, spread: 0.16, speed: 1.15, size: 11, damage: [4, 7], bounces: 1 } },
  { id: 'charmander', name: 'Charmander', series: 'Pokémon', types: ['fire'], image: 'charmander.jpg', color: '#fb923c', hp: 95, speed: 1, power: 1.05,
    skill: { type: 'flame', name: 'Flamethrower', duration: 0.9, range: 0.5, tick: 2 } },
  { id: 'bulbasaur', name: 'Bulbasaur', series: 'Pokémon', types: ['grass', 'poison'], image: 'bulbasaur.jpg', color: '#4ade80', hp: 110, speed: 0.95, power: 0.95,
    skill: { type: 'roots', name: 'Vine Whip', damage: [4, 6], stun: 0.7, drain: 4 } },
  { id: 'squirtle', name: 'Squirtle', series: 'Pokémon', types: ['water'], image: 'squirtle.jpg', color: '#60a5fa', hp: 105, speed: 0.9, power: 1,
    skill: { type: 'shell', name: 'Withdraw', duration: 1.5 } },
  { id: 'gengar', name: 'Gengar', series: 'Pokémon', types: ['ghost', 'poison'], image: 'gengar.jpg', color: '#a78bfa', hp: 90, speed: 1.05, power: 1.1,
    skill: { type: 'blink', name: 'Shadow Sneak', damage: [6, 9] } },
  { id: 'lucario', name: 'Lucario', series: 'Pokémon', types: ['fighting', 'steel'], image: 'lucario.jpg', color: '#3b82f6', hp: 100, speed: 1, power: 1.1,
    skill: { type: 'shots', name: 'Aura Sphere', count: 1, speed: 0.8, size: 12, damage: [6, 8], bounces: 0, homing: 2.2 } },
  { id: 'eevee', name: 'Eevee', series: 'Pokémon', types: ['normal'], image: 'eevee.jpg', color: '#d6a05c', hp: 100, speed: 1.15, power: 0.95,
    skill: { type: 'sonic', name: 'Hyper Voice', damage: [5, 7], cone: 0.6, speed: 0.9 } },

  // ---------- EVOLUSI & LEGENDARIS ----------
  { id: 'sylveon', name: 'Sylveon', series: 'Pokémon', types: ['fairy'], image: 'sylveon.jpg', color: '#f9a8d4', hp: 100, speed: 1.05, power: 1,
    skill: { type: 'rain', name: 'Moonblast', shape: 'moon', count: 1, radius: 54, damage: [9, 12], delay: 0.6 } },
  { id: 'mewtwo', name: 'Mewtwo', series: 'Pokémon', types: ['psychic'], image: 'mewtwo.jpg', color: '#c084fc', hp: 95, speed: 1, power: 1.1,
    skill: { type: 'beam', name: 'Psystrike', charge: 0.5, width: 20, damage: [8, 11], wobble: 14 } },
  { id: 'garchomp', name: 'Garchomp', series: 'Pokémon', types: ['dragon', 'ground'], image: 'garchomp.jpg', color: '#f43f5e', hp: 115, speed: 0.95, power: 1.15,
    skill: { type: 'dash', name: 'Dragon Rush' } },
  { id: 'glaceon', name: 'Glaceon', series: 'Pokémon', types: ['ice'], image: 'glaceon.jpg', color: '#67e8f9', hp: 95, speed: 1, power: 1,
    skill: { type: 'rain', name: 'Blizzard', shape: 'shard', count: 5, radius: 30, damage: [3, 4], delay: 0.5, gap: 0.12 } },
  { id: 'umbreon', name: 'Umbreon', series: 'Pokémon', types: ['dark'], image: 'umbreon.jpg', color: '#6366f1', hp: 110, speed: 0.95, power: 1,
    skill: { type: 'sonic', name: 'Dark Pulse', damage: [5, 7], cone: 3.1, speed: 0.75, glyph: '' } },
  { id: 'scizor', name: 'Scizor', series: 'Pokémon', types: ['bug', 'steel'], image: 'scizor.jpg', color: '#dc2626', hp: 100, speed: 1.05, power: 1.1,
    skill: { type: 'blink', name: 'X-Scissor', tp: false, cross: true, damage: [6, 8] } },
  { id: 'gyarados', name: 'Gyarados', series: 'Pokémon', types: ['water', 'flying'], image: 'gyarados.jpg', color: '#2563eb', hp: 105, speed: 0.95, power: 1.1,
    skill: { type: 'beam', name: 'Hydro Pump', charge: 0.5, width: 24, damage: [8, 10], wobble: 6 } },
  { id: 'snorlax', name: 'Snorlax', series: 'Pokémon', types: ['normal'], image: 'snorlax.jpg', color: '#14b8a6', hp: 125, speed: 0.72, power: 0.95, chargeRate: 0.38,
    skill: { type: 'punch', name: 'Body Slam', damage: [8, 11], stun: 0.35, heal: 6 } },

  // ---------- 10 POKÉMON BARU (JURUS UNIK) ----------
  { id: 'charizard', name: 'Charizard', series: 'Pokémon', types: ['fire', 'flying'], image: 'charizard.jpg', color: '#f97316', hp: 105, speed: 1.02, power: 1.1,
    skill: { type: 'fire_spin', name: 'Fire Spin' } },
  { id: 'greninja', name: 'Greninja', series: 'Pokémon', types: ['water', 'dark'], image: 'greninja.jpg', color: '#0284c7', hp: 92, speed: 1.18, power: 1.05,
    skill: { type: 'shuriken', name: 'Water Shuriken' } },
  { id: 'gardevoir', name: 'Gardevoir', series: 'Pokémon', types: ['psychic', 'fairy'], image: 'gardevoir.jpg', color: '#f472b6', hp: 95, speed: 1.0, power: 1.1,
    skill: { type: 'black_hole', name: 'Singularity' } },
  { id: 'jolteon', name: 'Jolteon', series: 'Pokémon', types: ['electric'], image: 'jolteon.jpg', color: '#eab308', hp: 92, speed: 1.2, power: 1.05,
    skill: { type: 'pin_missile', name: 'Pin Missile' } },
  { id: 'flareon', name: 'Flareon', series: 'Pokémon', types: ['fire'], image: 'flareon.jpg', color: '#ea580c', hp: 100, speed: 1.02, power: 1.12,
    skill: { type: 'lava_plume', name: 'Lava Plume' } },
  { id: 'vaporeon', name: 'Vaporeon', series: 'Pokémon', types: ['water'], image: 'vaporeon.jpg', color: '#06b6d4', hp: 112, speed: 0.94, power: 0.95,
    skill: { type: 'whirlpool', name: 'Whirlpool' } },
  { id: 'blaziken', name: 'Blaziken', series: 'Pokémon', types: ['fire', 'fighting'], image: 'blaziken.jpg', color: '#e11d48', hp: 98, speed: 1.1, power: 1.12,
    skill: { type: 'blaze_kick', name: 'Blaze Kick' } },
  { id: 'tyranitar', name: 'Tyranitar', series: 'Pokémon', types: ['rock', 'dark'], image: 'tyranitar.jpg', color: '#65a30d', hp: 120, speed: 0.85, power: 1.15,
    skill: { type: 'rock_tomb', name: 'Rock Tomb' } },
  { id: 'rayquaza', name: 'Rayquaza', series: 'Pokémon', types: ['dragon', 'flying'], image: 'rayquaza.jpg', color: '#10b981', hp: 110, speed: 1.05, power: 1.15,
    skill: { type: 'dragon_ascent', name: 'Dragon Ascent' } },
  { id: 'mimikyu', name: 'Mimikyu', series: 'Pokémon', types: ['ghost', 'fairy'], image: 'mimikyu.jpg', color: '#d97706', hp: 95, speed: 1.08, power: 1.08,
    skill: { type: 'play_rough', name: 'Play Rough' } }
];

/* TABEL EFEKTIVITAS TIPE */
window.TYPE_CHART = {
  normal:   { rock: 0.5, steel: 0.5, ghost: 0 },
  fire:     { grass: 2, ice: 2, bug: 2, steel: 2, fire: 0.5, water: 0.5, rock: 0.5, dragon: 0.5 },
  water:    { fire: 2, ground: 2, rock: 2, water: 0.5, grass: 0.5, dragon: 0.5 },
  electric: { water: 2, flying: 2, electric: 0.5, grass: 0.5, dragon: 0.5, ground: 0 },
  grass:    { water: 2, ground: 2, rock: 2, fire: 0.5, grass: 0.5, poison: 0.5, flying: 0.5, bug: 0.5, dragon: 0.5, steel: 0.5 },
  ice:      { grass: 2, ground: 2, flying: 2, dragon: 2, fire: 0.5, water: 0.5, ice: 0.5, steel: 0.5 },
  fighting: { normal: 2, ice: 2, rock: 2, dark: 2, steel: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, fairy: 0.5, ghost: 0 },
  poison:   { grass: 2, fairy: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0 },
  ground:   { fire: 2, electric: 2, poison: 2, rock: 2, steel: 2, grass: 0.5, bug: 0.5, flying: 0 },
  flying:   { grass: 2, fighting: 2, bug: 2, electric: 0.5, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, steel: 0.5, dark: 0 },
  bug:      { grass: 2, psychic: 2, dark: 2, fire: 0.5, fighting: 0.5, poison: 0.5, flying: 0.5, ghost: 0.5, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, flying: 2, bug: 2, fighting: 0.5, ground: 0.5, steel: 0.5 },
  ghost:    { psychic: 2, ghost: 2, dark: 0.5, normal: 0 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { psychic: 2, ghost: 2, fighting: 0.5, dark: 0.5, fairy: 0.5 },
  steel:    { ice: 2, rock: 2, fairy: 2, fire: 0.5, water: 0.5, electric: 0.5, steel: 0.5 },
  fairy:    { fighting: 2, dragon: 2, dark: 2, fire: 0.5, poison: 0.5, steel: 0.5 }
};