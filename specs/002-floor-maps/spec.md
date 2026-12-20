# Feature Spec: Floor Maps

**Branch**: `feature/floor-maps` · **Status**: Implemented

## Why
The delve is a run of ten rooms with no sense of place beyond the prose. A battle-map style chart of the floor the party is on (cave walls, 5-foot grid, compass, water, light) gives the run a shape, and redrawing it in a new look each time the party goes down a floor makes the descent feel like a descent.

## User stories

### P1: See the floor you are on
As a player, I open the Map tab at any time (it never costs a turn) and see a top-down map of the current floor: its rooms, the passages between them, the stairs in and out, and a marker for where the party stands.

- **Given** the party in room 2 of the barrow, **when** I open the Map tab, **then** I see the Surface floor of the barrow with rooms 1 to 4, room 3 marked as here, rooms 1 and 2 shown, the passage on to room 4 fading into the dark with a ? marker, and nothing beyond it drawn.
- **Given** a room I tap, **when** it has been explored, **then** its name, description and status (cleared, searched, lock) show beside the map. **When** it has not, **then** it shows only as unexplored; nothing about its monster or loot leaks.

### P1: A new map for every floor
- Each dungeon has three floors: Surface (rooms 1-4), Depth (5-7) and The Deep (8-10, with the vault). These match the Roots bands and the monster tables.
- **Given** the party moves from room 4 to room 5, **when** the move lands, **then** the map redraws as the Depth floor, the log says so in one line, and the Map tab shows a "new" badge until opened.
- **Given** a teleport trap throws the party into another dungeon, **then** the map redraws in that dungeon's theme.

### P1: Every dungeon looks like itself
Barrow (bone stone and ash, ember torches), Verdant Wake (moss floor, roots, still water), Drowned Chancel (flooded flagstones, channels), Sunken Reef (seabed, coral, open water), Underline (tile, tracks, culverts). The Deep is darker than the Surface on every dungeon; the vault glows in the dungeon's colour. Room features follow the room's name (water rooms get water, track rooms get rails, root rooms get roots, and so on).

### P2: Same map for every player
Host and guests see the identical layout. The layout is derived from the run's own room list, so nothing new is sent over the wire or written to saves.

## Functional requirements
- FR-001 `floorOf(i)` gives 0, 1 or 2 for a room index (0-3, 4-6, 7+).
- FR-002 `floorLayout(dun, map, floor)` is a pure, seeded function of the dungeon and the floor's room names: same input, same layout, on every machine.
- FR-003 Each room gains a `seen` flag, set by `apply()` when the party enters it (moves and teleports, on the host, synced like everything else). A room is explored if seen, cleared or searched. Old saves have no `seen` field; for them a room is explored if its index is at or before the party's room. Old saves load unchanged.
- FR-004 Map tab and menu entry; viewing never spends a turn and works mid-fight.
- FR-005 SVG with a viewBox, works at phone width. Every room is reachable through a 44px row in the room list; map rooms are also tappable and keyboard focusable.

## Success criteria
- Layout determinism and no room overlap across many generated runs (tested).
- Each floor holds the rooms of its band, vault on The Deep (tested).
- Unexplored rooms never put their name, monster or loot in the map markup (tested).
- Floor change is detected on the move into room 5 and room 8 (tested).
