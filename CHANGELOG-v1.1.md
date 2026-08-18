# Underlore v1.1 — UX and Gameplay Enhancements

Released 2026-08-18

## What's New

### Expanded Equipment System
- **Six wearable slots**: weapon, head, body, hands, feet, charm
- 88 total items across all categories (up from 64)
- Slot-specific armor pieces with distinct stat profiles
- Charms provide unique passive bonuses
- Equipment swapping returns the previous item to your bag

### Item Combining
- Combine two compatible items for a chance at stronger gear
- Displayed success probability based on item tier and affixes
- Deterministic seeded outcomes (replay produces identical results)
- Fragments salvaged from some failed combinations
- Two-step UI: select first item, select second, see chance, confirm

### One-Screen Inventory Interface
- **9×9 grid** (81 slots) replaces the vertical scrolling list
- **50% opacity floating bag button** remains visible during play
- Health, ATK, DEF, equipped gear, and bag access all visible without opening overlays
- Click, arrow keys, Home/End, Enter/Space navigation
- Contextual action button: "Equip weapon", "Use item", "Combine · 70% chance"
- Touch-optimized 44×44 px cells on mobile

### Improved HUD
- Compact always-visible health, renown, attack, defense, and depth indicators
- Six equipment slot icons show what you're wearing at a glance
- Unequip directly from the bag's worn-gear section
- True `100dvh` layout: desktop and mobile fit in one viewport with no page scrolling

### Quality of Life
- Accurate enemy health bars (monsters now store `maxHp`)
- Inspector updates immediately when opening a populated bag
- Reduced-motion support honors `prefers-reduced-motion: reduce`
- 44×44 px close controls on mobile
- ARIA labels, focus management, and accessible slot announcements

## Technical

- **18/18 tests pass** (up from 14/14)
- New test coverage: six-slot equipment, 81-item capacity, deterministic combining, inventory cap enforcement, 9×9 grid navigation, contextual action labels
- Balance simulation unchanged: 12.14% completion rate preserved
- Desktop verified at 1470×802, mobile at 375×667
- Browser QA: keyboard navigation, equip/use/combine flows, HUD sync, touch targets

## Breaking Changes

- Inventory capacity is now hard-capped at 81 slots
- Full bags leave new loot on the floor with an explicit message
- Old `equipment: {weapon, armor}` structure is now `{weapon, head, body, hands, feet, charm}`
- `totalAtk` and `totalDef` now sum all equipped items, not just weapon/armor

## Migration

Existing saved games from v1.0.x will initialize with the new six-slot structure. Scores and progress are preserved.

## Files Changed

- `src/engine.js` — six slots, capacity check, combine logic, `maxHp` tracking
- `src/data.js` — 88 items with explicit `slot` and `tier` fields
- `src/ui.js` — 9×9 grid modal, floating bag button, inspector/action/combine flow
- `src/inventory-ui.js` — **NEW** — pure grid navigation and label helpers
- `src/styles.css` — one-screen flex layout, modal grid, responsive mobile bag
- `test/game.test.js` — six new engine tests
- `test/inventory-ui.test.js` — **NEW** — four UI behavior tests
- `index.html` — new HUD structure, bag dialog, worn-gear section
- `package.json` — version bump to 1.1.0

## Known Limitations

- Drag-and-drop reordering is not yet implemented
- Item stacking remains unimplemented (each consumable occupies one slot)
- No equipment comparison tooltip
- Combine recipes are tier-based rather than explicitly authored

---

For the complete v1.0 → v1.1 implementation record, see `docs/V1.1-UX-ENHANCEMENT-PLAN.md`.
