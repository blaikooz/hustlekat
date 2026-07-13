/*
 * Tile-grid prefab library (Mario-Kaboom.js style: the world is authored as a
 * character grid instead of placed at random pixel positions).
 *
 * Each prefab is an array of row strings, read TOP-to-BOTTOM. The LAST string
 * is the ground row -- it lands at floorTop and is SOLID (you can't drop
 * through it; gaps in it are pits). Rows above the ground are elevated shelves,
 * which stay one-way (jump up through them, press Down to drop through).
 *
 * Symbols (see stampPrefab in game.js):
 *   '='  shelf ledge  -- the walkable "land" (bottom row solid, higher rows one-way).
 *                        Shelves 3+ tiles above the floor auto-render as the tall
 *                        stacked-cubby "bookshelf" style.
 *   '|'  post          -- a vertical column-run of '|' becomes one ornate bracket
 *                        post (thin carved column + corbel caps) that runs from the
 *                        shelf above down to the nearest shelf below. Climbable.
 *   '/'  ramp up-right -- brace-tr ramp + brace-bl support beneath (visual only)
 *   '\'  ramp up-left  -- brace-tl ramp + brace-bl support beneath (visual only)
 *   'B'  book obstacle -- solid, jump over (rests on the ledge one row below it)
 *   '*'  decor         -- knockable bonus object (rests on the ledge one row below it)
 *   '@'  bonus token   -- currently aliased to a knockable decor
 *   ' '  empty / pit
 *
 * Grid is 64px wide x 72px tall per cell. Jump physics (-760 / gravity 1850)
 * clears ~2 rows up and ~5 columns across, so the AUTHORING BUDGET is:
 *   - vertical steps between reachable ledges: <= 2 rows
 *   - pit gaps in the ground row: <= 4 columns
 * STITCHING RULE: the leftmost and rightmost ground columns of every prefab
 * are solid '=' (pits only in the interior) so any two prefabs join into a
 * traversable path when streamed back-to-back.
 */

// Calm, wide flat stretch used once at spawn as the "tutorial" run.
const OPENING_PREFAB = [
  "                        ",
  "                        ",
  "                        ",
  "          *       *     ",
  "========================",
];

const SHELF_PREFABS = [
  // Flat run with a book to jump and decor to knock.
  [
    "                    ",
    "                    ",
    "    *     B     *    ",
    "====================",
  ],
  // A single interior pit.
  [
    "                        ",
    "                        ",
    "     *          *       ",
    "=========    ===========",
  ],
  // Two interior pits.
  [
    "                            ",
    "                            ",
    "   *      B       *         ",
    "======   ======   =========",
  ],
  // Stepped climb: ground -> low shelf -> high shelf.
  [
    "                         ",
    "              *    B      ",
    "           =========     ",
    "     *                   ",
    "  ========               ",
    "=========================",
  ],
  // High shelf on posts, bridging a pit below it.
  [
    "                         ",
    "        *                ",
    "     ========            ",
    "        |                ",
    "        |                ",
    "========    =============",
  ],
  // Book gauntlet on flat ground.
  [
    "                      ",
    "                      ",
    "   B    B    B    B    ",
    "======================",
  ],
  // Tall bookshelf tier (the '=' at 3 tiles up auto-uses the stacked-cubby
  // style and reaches ~the ground), an ornate shelf on bracket posts, and two
  // brace ramps near the ground.
  [
    "                              ",
    "                              ",
    "              ==========      ",
    "   =======                    ",
    "   |||||||   /            \\   ",
    "==============================",
  ],
  // Moving shelf hovering over a pit (M = dynamic platform).
  [
    "                              ",
    "                              ",
    "         MMMMM                 ",
    "         |||||                 ",
    "=========    ==================",
  ],
];
