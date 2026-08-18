// Underlore sprite manifest — maps engine concepts to vendored CC0 art.
// Primary art: 0x72 DungeonTileset II (CC0). Effects: o_lobster Dungeon Crawler (CC0).
// All paths are local; the game never touches a network at runtime.
const II = 'assets/dungeon-tileset-ii/frames/';
const FX = 'assets/dungeon-crawler-effects/';

// Multi-frame animations reference an ordered list; single sprites a lone path.
const anim = (base, frames) => Array.from({length: frames}, (_, i) => `${II}${base}${i}.png`);

export const SPRITES = {
  // Hero — idle + run cycles (knight)
  hero: {
    idle: anim('knight_m_idle_anim_f', 4),
    run: anim('knight_m_run_anim_f', 4),
    hit: [`${II}knight_m_hit_anim_f0.png`],
    anchor: 'bottom',
  },

  // Floor variants (16x16) chosen per-tile by a stable hash for texture.
  floors: [1, 2, 3, 4, 5, 6, 7, 8].map(n => `${II}floor_${n}.png`),
  floorLadder: `${II}floor_ladder.png`,
  stairs: `${II}floor_stairs.png`,
  spikes: anim('floor_spikes_anim_f', 4),

  // Wall autotile pieces (3x3 minimal from README).
  wall: {
    mid: `${II}wall_mid.png`,
    top_mid: `${II}wall_top_mid.png`,
    left: `${II}wall_left.png`,
    right: `${II}wall_right.png`,
    top_left: `${II}wall_top_left.png`,
    top_right: `${II}wall_top_right.png`,
    edge_left: `${II}wall_edge_left.png`,
    edge_right: `${II}wall_edge_right.png`,
    edge_mid_left: `${II}wall_edge_mid_left.png`,
    edge_mid_right: `${II}wall_edge_mid_right.png`,
    edge_top_left: `${II}wall_edge_top_left.png`,
    edge_top_right: `${II}wall_edge_top_right.png`,
    column: `${II}column.png`,
    banners: [`${II}wall_banner_red.png`, `${II}wall_banner_blue.png`, `${II}wall_banner_green.png`, `${II}wall_banner_yellow.png`],
    hole: [`${II}wall_hole_1.png`, `${II}wall_hole_2.png`],
    goo: `${II}wall_goo.png`,
    fountain: anim('wall_fountain_mid_blue_anim_f', 3),
  },

  doorClosed: `${II}doors_leaf_closed.png`,
  doorOpen: `${II}doors_leaf_open.png`,
  doorFrameLeft: `${II}doors_frame_left.png`,
  doorFrameRight: `${II}doors_frame_right.png`,
  doorFrameTop: `${II}doors_frame_top.png`,

  // Props / features
  crate: `${II}crate.png`,
  skull: `${II}skull.png`,
  coin: anim('coin_anim_f', 4),

  // Items by kind (bottom-anchored small sprites)
  item: {
    weapon: `${II}weapon_regular_sword.png`,
    armor: `${II}weapon_knight_sword.png`,
    consumable: `${II}flask_red.png`,
    artifact: `${II}flask_big_blue.png`,
  },
  weaponIcons: [
    'weapon_rusty_sword', 'weapon_regular_sword', 'weapon_knight_sword', 'weapon_golden_sword',
    'weapon_red_gem_sword', 'weapon_axe', 'weapon_mace', 'weapon_hammer', 'weapon_katana',
    'weapon_saw_sword', 'weapon_cleaver', 'weapon_duel_sword', 'weapon_lavish_sword',
    'weapon_green_magic_staff', 'weapon_red_magic_staff', 'weapon_spear', 'weapon_baton_with_spikes',
  ].map(n => `${II}${n}.png`),
  flasks: ['flask_red', 'flask_big_red', 'flask_blue', 'flask_big_blue', 'flask_green', 'flask_big_green', 'flask_yellow', 'flask_big_yellow']
    .map(n => `${II}${n}.png`),

  // Enemy families — each an idle animation, bottom-anchored.
  // Ordered roughly by difficulty so deeper floors pick nastier art.
  enemies: [
    anim('tiny_zombie_idle_anim_f', 4),
    anim('goblin_idle_anim_f', 4),
    anim('slug_anim_f', 4),
    anim('imp_idle_anim_f', 4),
    anim('skelet_idle_anim_f', 4),
    [`${II}zombie_anim_f10.png`, `${II}zombie_anim_f1.png`, `${II}zombie_anim_f2.png`, `${II}zombie_anim_f3.png`],
    anim('masked_orc_idle_anim_f', 4),
    anim('swampy_anim_f', 4),
    anim('muddy_anim_f', 4),
    anim('wogol_idle_anim_f', 4),
    anim('chort_idle_anim_f', 4),
    anim('orc_warrior_idle_anim_f', 4),
    anim('orc_shaman_idle_anim_f', 4),
    anim('ice_zombie_anim_f', 4),
    anim('pumpkin_dude_idle_anim_f', 4),
    anim('big_zombie_idle_anim_f', 4),
    anim('ogre_idle_anim_f', 4),
    anim('big_demon_idle_anim_f', 4),
    anim('necromancer_anim_f', 4),
  ],

  // NPCs — friendly humanoids distinct from enemies.
  npcs: [
    anim('elf_f_idle_anim_f', 4),
    anim('wizzard_m_idle_anim_f', 4),
    anim('dwarf_f_idle_anim_f', 4),
    anim('angel_idle_anim_f', 4),
    anim('knight_f_idle_anim_f', 4),
  ],

  // Combat FX (o_lobster CC0)
  fx: {
    slash: anim('', 0).length ? [] : [`${FX}slash_effect_anim_f0.png`, `${FX}slash_effect_anim_f1.png`, `${FX}slash_effect_anim_f2.png`],
    hit: [`${FX}hit_effect_anim_f0.png`, `${FX}hit_effect_anim_f1.png`, `${FX}hit_effect_anim_f2.png`],
    death: [`${FX}enemy_afterdead_explosion_anim_f0.png`, `${FX}enemy_afterdead_explosion_anim_f1.png`, `${FX}enemy_afterdead_explosion_anim_f2.png`, `${FX}enemy_afterdead_explosion_anim_f3.png`],
  },

  heart: {full: `${II}ui_heart_full.png`, half: `${II}ui_heart_half.png`, empty: `${II}ui_heart_empty.png`},
};

// Every unique path the game references — used by the loader and by verify.js.
export function allSpritePaths() {
  const out = new Set();
  const walk = v => {
    if (typeof v === 'string') { if (v.endsWith('.png')) out.add(v); }
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(SPRITES);
  return [...out];
}
