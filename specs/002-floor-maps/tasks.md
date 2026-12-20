# Tasks: Floor Maps

## Phase 1: Data
- [x] T001 `FLOOR_NAMES`, `MAP_THEME`, `ROOM_FEATURE` in `index.html`

## Phase 2: Layout (US: a new map for every floor)
- [x] T002 `floorOf`, `floorRooms`, `seedRng`, `floorExplored`
- [x] T003 `floorLayout`: seeded walk, chambers, passages, side caves, stairs, torches

## Phase 3: Drawing (US: every dungeon looks like itself)
- [x] T004 `floorMapSVG`: rock, walls, grid, water, features, fog, marker, compass, scale

## Phase 4: View (US: see the floor you are on)
- [x] T005 Map tab, menu entry, `G.renderMap`, `G.mapSel`, room panel
- [x] T006 `sync()` floor-change detection, log line, badge

## Phase 5: Verify
- [x] T007 `tests/maps.test.js`
- [x] T008 README feature line
