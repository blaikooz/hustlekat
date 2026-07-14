# Hustlekat — Art / Resource Upgrade Plan

Goal: replace the current mixed-source art with a cohesive, higher-quality set
of **free** platformer resources, without destabilizing the game.

Context: Phaser 3 endless "cat-on-shelves" runner. Loads ~70 loose PNGs from
`/sprites/` (served from `public/sprites/`). Cats are horizontal strip
spritesheets sliced in `GameScene`/`BootScene` via the `CATS` config.

## Phase 0 — Decide the pipeline (do first)

The game loads dozens of individual PNGs today. Two paths:

- **A. Keep loose PNGs** — simplest, no build step. Fine for the current set.
- **B. Revive the atlas pipeline (recommended before adding more art)** —
  `pixel-tools` `atlaspack` is already installed and validated: it packs loose
  art and auto-slices cat sheets into Phaser `.atlas` files (frame names come
  out like `walk_walk00`, `idle_idle00`). Collapses ~70 requests to a handful.
  Note: `tools/atlas.mjs` is currently a placeholder stub and would need to be
  restored to the real packer.

## Phase 1 — Core replaceables (by visual impact)

| Layer | Current | Upgrade target |
|---|---|---|
| Parallax backgrounds | 2 flat `.jpg`s (`scrollFactor 0.5`) | 3–4 layer parallax (sky/far/mid/near) |
| Platform tileset | 27-tile shelf set, 3 themes | Cohesive 9-slice platform tileset (any width) |
| Player cat | `kat`/`akira` strips, 6 anims | Higher-frame cat: idle/run/jump/fall/dash/attack/hurt, consistent cell size |
| Props / decor / books | ~40 mixed-source PNGs | One stylistically-unified prop pack |

## Phase 2 — Free sources (verify license per asset)

- **Kenney.nl** — CC0, no attribution required. Best for tilesets, parallax
  backgrounds, UI, particles, audio. Lowest-friction, safest license.
- **itch.io** free packs (Pixel Adventure, Sunny Land, LimeZu interiors) — good
  character + interior-prop art; **licenses vary** (some CC0, some free-with-attribution).
- **OpenGameArt.org** — filter to CC0 / CC-BY; good for one-off props/effects.

Style guardrail: commit to **one** pixel scale (e.g. 16px or 32px cells) and
palette so tiles/props/cat don't clash — mixed sourcing is the main flaw today.

## Phase 3 — Integration & hygiene

1. Drop packs into `sprites/<pack>/` (source) → served copy under `public/sprites/`.
2. Update key→file maps in `GameScene.preload()` / `CATS` (re-slice cats if cell size changes).
3. If atlasing (Phase 0-B): wire `this.load.atlas(...)` and update `generateFrameNames`.
4. Add `CREDITS.md` — required for CC-BY assets; good practice regardless.
5. Re-tune per-sprite `scale` / `originY` / physics body sizes.

## Suggested first slice

**Kenney (CC0) backgrounds + platform tileset.** Highest visual impact, zero
licensing risk, and it exercises the full asset → loader → render path to
validate the workflow before a full cat/prop swap.

## What's needed to start implementation

- Decision on Phase 0 (A vs B).
- The actual asset files (dropped into the repo), or approval to set up the
  atlas pipeline against existing art first.
