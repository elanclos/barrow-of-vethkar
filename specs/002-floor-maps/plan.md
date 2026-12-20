# Plan: Floor Maps

**Stack**: unchanged. Vanilla JS in `index.html`, no new dependencies, no build step.

## Data
- `FLOOR_NAMES` per dungeon: three titles (Surface, Depth, The Deep flavour names).
- `MAP_THEME` per dungeon: rock, wall, floor, grid, water, glow, torch colours, plus wet / rails / roots flags.
- `ROOM_FEATURE` keyword rules: room name to feature (`water`, `roots`, `rails`, `bones`, `embers`, `altar`, `coral`, `vault`).

## Functions
- `floorOf(i)`, `floorRooms(map, f)`.
- `seedRng(seed)`: mulberry32 over `hashStr(dun + room names)`.
- `floorLayout(dun, map, f)`: self-avoiding walk on a 3x3 cell grid, one chamber per room in run order, 1-2 dead-end side caves, entry stair and exit stair (vault floors have none out). Returns plain data: chambers `{i, x, y, r, pts[]}`, passages `[[x,y]...]`, side caves, stairs, torches.
- `floorExplored(map, at, i)`: explored rule from FR-003.
- `floorMapSVG(layout, theme, state)`: draws rock, wall halo, floor (mask), 5 ft grid, water, features, torches, fog over unexplored rooms, party marker, compass and scale.

## UI
- Third tab `Map` (badge "new" after a floor change) and a 🗺 menu entry. `G.tab('map')`, `G.renderMap()`, `G.mapSel(i)`.
- Panel lists the floor's rooms with status; tapping a room selects it.
- `sync()` tracks `G._floorKey = dun:floor`; on change it logs one quiet local line and lights the badge; the map re-renders when visible.

## Testing
`tests/maps.test.js`, same jsdom harness as roots: determinism, no overlaps, banding, fog leaks nothing, floor-change detection.
