# Arcade Escape — Crossmint Engineering Challenge

A browser-based first-person 3D escape room. You are locked in a retro arcade after closing time.
Find the master code hidden across four machines to unlock the service exit.

**Live demo:** https://challenge-crossmint-arcade-escape.vercel.app

---

## How to run locally

```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm run build     # production build → dist/
npm run preview   # serve the production build locally
npm run test      # run unit tests (32 tests, 5 suites)
```

Requirements: Node.js 18+.

### Controls

| Key / Action | Effect |
|---|---|
| Click | Lock pointer / start |
| WASD or Arrow keys | Move |
| Mouse | Look around |
| E | Interact with highlighted object |
| H | Show hint for current stage |
| ESC | Release pointer lock |

---

## The four stages

1. **Observation** — Four arcade cabinets stand in front of each wall (north, east, south, west).
   Each cabinet's marquee glows a unique colour and displays one digit. Read the digits in compass
   order (N → E → S → W) and enter the 4-digit sequence on the north-wall keypad.

2. **Logic** — The jukebox terminal on the east wall shows a play-count log for every track in the
   machine. Sum the play counts of all `FEATURED` tracks and enter the 2-digit total on the keypad.

3. **Interaction** — The EQ panel on the west wall has five frequency-band switches. A preset
   diagram is mounted on the panel face. Toggle the bands to match the diagram and confirm.

4. **Combination** — The service exit on the south wall requires the 6-digit master code: your
   cabinet code (4 digits) followed by your jukebox key (2 digits). The bottom-left log tracks
   codes you have already collected.

---

## Architecture

```
src/
  types.ts              — shared types + PUZZLE_ORDER; single source of truth
  core/
    Engine.ts           — Three.js renderer/camera/scene, dt-capped animation loop
    EventBus.ts         — typed publish/subscribe; decouples puzzles, state, and UI
    InputManager.ts     — pointer-lock first-person controls, consume-pattern input
  state/
    GameState.ts        — sequential state machine; append-only audit log; localStorage
  scene/
    textures.ts         — canvas texture factories (marquee, EQ diagram, jukebox screen…)
    materials.ts        — Three.js material factories (stdMat, neonMat, facePlaneMat…)
    ArcadeCabinet.ts    — compound cabinet group builder; returns THREE.Group
    Room.ts             — slim assembler: floor, walls, trims, puzzles; imports the above
    Lighting.ts         — ambient + accent point lights
  puzzles/
    PuzzleBase.ts       — PuzzleBase interface (id, getHint, verify → VerifyResult)
    ObservationPuzzle.ts — exports OBSERVATION_ANSWER as const
    LogicPuzzle.ts      — exports LOGIC_ANSWER derived from TRACKS data
    InteractionPuzzle.ts
    CombinationPuzzle.ts — COMBINATION_ANSWER = OBSERVATION_ANSWER + LOGIC_ANSWER
    PuzzleManager.ts    — raycasting dispatch, modal open/close, puzzle orchestration
  ui/
    HUD.ts              — HTML overlays: start screen, progress, hints, win screen
    Modal.ts            — per-puzzle input modals with error/success feedback
  index.ts              — entry point: wires all modules, runs game loop
```

---

## Key design decisions

**Event-driven architecture.** `EventBus` is a typed publish/subscribe bus. Puzzles emit
`puzzle:solved`; the HUD, GameState, and win-screen subscribe independently. Neither the puzzle
nor the UI knows the other exists. This mirrors the webhook/event model used in payment systems
to decouple processing stages without tight coupling between services.

**Immutable-style state machine with audit log.** `GameState` appends every transition to an
in-memory log with a monotonic `seq` counter (mirroring an append-only ledger). `solvePuzzle`
returns a `SolveResult` discriminated union: `{ ok: true, unlockedNext, wonGame }` on success or
`{ ok: false, reason: 'already_solved' | 'not_active' }` on rejection — the same pattern as
`Captured | AlreadyCaptured | NotAuthorized` in payment capture flows, where collapsing distinct
failure modes into a single `false` destroys retry semantics. State serialises to `localStorage`
with a `schemaVersion` field so future migrations can detect and reject stale blobs.

**Puzzle answer constants are derived, not duplicated.** `OBSERVATION_ANSWER = '5374' as const`
is exported from `ObservationPuzzle.ts`. `LOGIC_ANSWER` is computed at module load from the
`TRACKS` data in `LogicPuzzle.ts`. `COMBINATION_ANSWER = OBSERVATION_ANSWER + LOGIC_ANSWER` in
`CombinationPuzzle.ts`. Changing the track list or the cabinet digits propagates automatically —
no magic strings scattered across files.

**Scene layer separation.** The original monolithic `Room.ts` (~750 lines) is split into three
focused modules — `textures.ts` (canvas factories), `materials.ts` (Three.js material factories),
`ArcadeCabinet.ts` (group builder) — and a slim `Room.ts` assembler (~170 lines) that imports
them. Each module has a single responsibility and can be read and modified independently.

**emissiveMap for per-pixel glow.** Wall-mounted panel faces use `emissiveMap: texture` alongside
`emissive: 0xffffff`. This modulates glow pixel-by-pixel via the canvas texture: black background
pixels emit zero (stay dark), bright text pixels emit brightly. Using a uniform `emissive` colour
without an emissive map applies the same glow to every pixel, which washes to white under
ACESFilmic tone-mapping at any non-zero intensity. The `facePlaneMat` factory in `materials.ts`
encodes this pattern as a single reusable call.

**HTML overlay UI.** All text and input (modals, HUD, hints) live in the DOM, not on the
Three.js canvas. This gives pixel-perfect font rendering at any resolution, keeps the render
loop free of font-atlas management, and makes UI logic trivially unit-testable without Three.js.

**Z-fighting prevention.** All wall-flush surfaces use `polygonOffset` (`factor: -2, units: -2`)
rather than nudging object positions by hand. This is the GPU-correct fix: the depth buffer
comparison is shifted at the rasteriser level, so it holds at all camera distances and angles.

**No game framework.** Three.js handles the 3D layer directly. No Babylon.js, A-Frame, or game
engine — this keeps the bundle small, the dependency surface minimal, and the architecture
transparent to any TypeScript engineer reading the code.

---

## Testing

```bash
npm run test
```

32 unit tests across 5 suites. All puzzle `verify()` logic and the `GameState` state machine
are tested in isolation — no Three.js or DOM dependencies in the test layer.

```
✓ src/__tests__/CombinationPuzzle.test.ts  (6)
✓ src/__tests__/EventBus.test.ts            (6)
✓ src/__tests__/GameState.test.ts          (10)
✓ src/__tests__/LogicPuzzle.test.ts         (5)
✓ src/__tests__/ObservationPuzzle.test.ts   (5)
```

---

## AI usage

Built with Claude (Anthropic) as the primary implementation partner.

**Delegated to AI:**
- Boilerplate: Three.js renderer setup, Vite config, TypeScript tsconfig
- First-person camera math (yaw/pitch clamping, movement vectors)
- Canvas texture generation for marquee signs, EQ diagram, jukebox screen
- DOM/CSS for the HUD and modal system
- Test scaffolding structure
- Execution of the scene-layer refactor (textures/materials/ArcadeCabinet split)

**Kept / directed personally:**
- Theme choice and all four puzzle designs — deliberate mapping to the evaluation criteria
- Architectural decisions: event bus decoupling, idempotent state machine, append-only log
- The `polygonOffset` fix for z-fighting rather than the naive positional nudge
- The `emissiveMap` pattern for per-pixel glow (fixing tone-mapped white blowout)
- Decision to use HTML overlays rather than Three.js canvas text
- Module boundary decisions during refactoring: what belongs in textures vs materials vs ArcadeCabinet
- Code review of every file; rejected flat drafts and iterated until each module owned exactly its domain
- Decision to derive `COMBINATION_ANSWER` from exported puzzle constants rather than hardcode it

**Where AI helped most:**
- 10× speed-up on Three.js geometry setup and material configuration
- Canvas 2D API texture drawing (repetitive boilerplate)
- Mechanical refactoring: extracting functions across files with consistent import wiring

**Where it needed correction:**
- Initial raycasting missed the `recursive: true` flag for group children
- First `GameState` draft lacked idempotency guard on `solvePuzzle` and collapsed all failure
  modes into a single `boolean` — pushed back to use `SolveResult` / `VerifyResult` discriminated
  unions so callers are forced to handle `already_solved` vs `not_active` separately
- Had to explicitly request `polygonOffset` instead of the naive z-nudge approach
- Needed to specify `emissiveMap` pattern to prevent white blowout under tone-mapping
- First `EventBus` rewrite erased type safety internally while keeping it at the boundary —
  corrected to use a mapped-type handler store end-to-end
