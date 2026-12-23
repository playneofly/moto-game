# MOTO — Neon Stunt Racing

A mobile-first, single-file HTML5 Canvas stunt-riding game. The playable game is self-contained in `index.html`: no build step, external assets, CDN libraries, backend, or database are required.

## Run

Open `index.html` in a modern mobile or desktop browser, or deploy the repository with Cloudflare Pages:

- Framework preset: **None**
- Build command: leave empty
- Build output directory: `/`

## Controls

- Touch and hold anywhere on the game canvas to accelerate.
- While airborne, keep holding to rotate; release to stabilize for landing.
- Keyboard: **Space** or **Arrow Up**.
- Garage and theme controls are available from the ready screen.

## Game systems

- Fixed-timestep physics with wheel/track collision handling and crash recovery.
- Procedurally generated track modules, gaps, loops, gems, spikes, and saw hazards.
- 12 unlockable vehicles and 10 color themes.
- Local progress, best score, gems, and unlocks saved in browser `localStorage`.
- Procedural sound effects and optional synthesized background music.

Progress is local to the browser/device. There are no accounts or server-side player records.
