import * as THREE from 'three'
import {
  makeCheckerboardTexture,
  makeKeypadPanelTexture,
  makeJukeboxScreenTexture,
  makeEQPresetTexture,
  makeAlienDoorTexture,
} from './textures'
import { stdMat, neonMat, wallMountedMat, facePlaneMat } from './materials'
import { buildArcadeCabinet, type CabinetConfig } from './ArcadeCabinet'
import { TRACKS } from '../puzzles/LogicPuzzle'
import { type PuzzleId, INTERACTABLE_NAMES } from '../types'

export interface RoomResult {
  interactables: Map<string, THREE.Mesh>
  puzzlePanels: Map<PuzzleId, THREE.Mesh>
}

// Cabinet placement: position (x, z), rotation around Y, accent colour, compass digit and label.
// rotY maps the cabinet's local +z (front face) to point toward the room centre.
const CABINET_CONFIGS: CabinetConfig[] = [
  { pos: [0,    -4.3], rotY: 0,             color: 0xff00ff, digit: '5', label: 'NORTH' },
  { pos: [4.3,   0  ], rotY: -Math.PI / 2,  color: 0x00ffff, digit: '3', label: 'EAST'  },
  { pos: [0,     4.3], rotY: Math.PI,       color: 0xffff00, digit: '7', label: 'SOUTH' },
  { pos: [-4.3,  0  ], rotY: Math.PI / 2,   color: 0xff6600, digit: '4', label: 'WEST'  },
]

export function buildRoom(scene: THREE.Scene): RoomResult {
  const group = new THREE.Group()
  const interactables = new Map<string, THREE.Mesh>()
  const puzzlePanels = new Map<PuzzleId, THREE.Mesh>()

  // ── Floor ──────────────────────────────────────────────────────────────────
  const checkerTex = makeCheckerboardTexture()
  checkerTex.wrapS = THREE.RepeatWrapping
  checkerTex.wrapT = THREE.RepeatWrapping
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshStandardMaterial({ map: checkerTex }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -2
  floor.receiveShadow = true
  group.add(floor)

  // ── Ceiling ────────────────────────────────────────────────────────────────
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), stdMat(0x080010))
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.y = 2
  group.add(ceiling)

  // ── Neon ceiling strips (perimeter) ────────────────────────────────────────
  const ceilStrips: Array<[number, number, number, number, number, number, number]> = [
    [0,   1.95, -6,   12,   0.06, 0.06, 0xff00ff],
    [0,   1.95,  6,   12,   0.06, 0.06, 0xffff00],
    [6,   1.95,  0,   0.06, 0.06, 12,   0x00ffff],
    [-6,  1.95,  0,   0.06, 0.06, 12,   0xff6600],
  ]
  for (const [x, y, z, w, h, d, c] of ceilStrips) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), neonMat(c, 1.2))
    strip.position.set(x, y, z)
    group.add(strip)
  }

  // ── Walls ──────────────────────────────────────────────────────────────────
  const wallMat = stdMat(0x1a0033)
  const walls: Array<[number, number, number, number]> = [
    [0,  0, -6, 0            ],
    [0,  0,  6, Math.PI      ],
    [6,  0,  0, -Math.PI / 2 ],
    [-6, 0,  0, Math.PI / 2  ],
  ]
  for (const [x, y, z, rotY] of walls) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), wallMat.clone())
    wall.position.set(x, y, z)
    wall.rotation.y = rotY
    group.add(wall)
  }

  // ── Baseboard neon trims ───────────────────────────────────────────────────
  const trims: Array<[number, number, number, number, number, number, number]> = [
    [0,     -1.92, -5.99, 12,   0.08, 0.05, 0xff00ff],
    [0,     -1.92,  5.99, 12,   0.08, 0.05, 0xffff00],
    [5.99,  -1.92,  0,    0.05, 0.08, 12,   0x00ffff],
    [-5.99, -1.92,  0,    0.05, 0.08, 12,   0xff6600],
  ]
  for (const [x, y, z, w, h, d, c] of trims) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), neonMat(c, 0.8))
    trim.position.set(x, y, z)
    group.add(trim)
  }

  // ── Arcade cabinets (Puzzle 1 — Observation) ──────────────────────────────
  for (const { pos, rotY, color, digit, label } of CABINET_CONFIGS) {
    const cab = buildArcadeCabinet(color, digit, label)
    cab.position.set(pos[0], -1.15, pos[1])
    cab.rotation.y = rotY
    group.add(cab)
  }

  // ── Observation keypad — north wall (puzzle 1 interaction point) ──────────
  const keypad = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.56, 0.07),
    wallMountedMat(0x1a0033, 0xff00ff, 0.4),
  )
  keypad.position.set(2.5, 0.25, -5.93)
  keypad.name = INTERACTABLE_NAMES.observation
  group.add(keypad)
  interactables.set(INTERACTABLE_NAMES.observation, keypad)
  puzzlePanels.set('observation', keypad)

  const kpFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.40, 0.54),
    facePlaneMat(makeKeypadPanelTexture(), 1.5),
  )
  kpFace.position.set(2.5, 0.25, -5.89)
  group.add(kpFace)

  // ── Jukebox terminal — east wall (Puzzle 2: Logic) ─────────────────────────
  const jukeboxBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 1.8, 1.1),
    stdMat(0x110022, 0.3, 0.7),
  )
  jukeboxBody.position.set(5.725, -1.1, -1)
  jukeboxBody.name = INTERACTABLE_NAMES.logic
  group.add(jukeboxBody)
  interactables.set(INTERACTABLE_NAMES.logic, jukeboxBody)

  // Screen box (emissive glow behind the face texture)
  const jukeboxScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.65, 0.92),
    wallMountedMat(0x000a1a, 0x00ffff, 0.2),
  )
  jukeboxScreen.position.set(5.41, -0.8, -1)
  jukeboxScreen.name = INTERACTABLE_NAMES.logic
  group.add(jukeboxScreen)
  puzzlePanels.set('logic', jukeboxScreen)

  // Face texture — rotation.y = -Math.PI/2 so the plane faces west (toward the player)
  const jbFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.61),
    facePlaneMat(makeJukeboxScreenTexture(TRACKS), 1.5, -4),
  )
  jbFace.rotation.y = -Math.PI / 2
  jbFace.position.set(5.37, -0.8, -1)
  group.add(jbFace)

  for (const dz of [-0.57, 0.57]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.05), neonMat(0x00ffff, 0.9))
    strip.position.set(5.72, -1.1, -1 + dz)
    group.add(strip)
  }

  // ── EQ panel — west wall (Puzzle 3: Interaction) ──────────────────────────
  const eqPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.95, 0.85),
    wallMountedMat(0x1a0800, 0xff6600, 0.8),
  )
  eqPanel.position.set(-5.93, 0.15, 0)
  eqPanel.name = INTERACTABLE_NAMES.interaction
  group.add(eqPanel)
  interactables.set(INTERACTABLE_NAMES.interaction, eqPanel)
  puzzlePanels.set('interaction', eqPanel)

  // Face texture — rotation.y = Math.PI/2 so the plane faces east (toward the player)
  const eqFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.9),
    facePlaneMat(makeEQPresetTexture(), 1.2, -4),
  )
  eqFace.rotation.y = Math.PI / 2
  eqFace.position.set(-5.89, 0.15, 0)
  group.add(eqFace)

  // ── Service exit door — south wall (Puzzle 4: Combination) ────────────────
  const exitDoor = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 3.2, 0.18),
    wallMountedMat(0x1a0030, 0xff0000, 0.22, 0.9, 0.2),
  )
  exitDoor.position.set(0, -0.4, 5.9)
  exitDoor.name = INTERACTABLE_NAMES.combination
  group.add(exitDoor)
  interactables.set(INTERACTABLE_NAMES.combination, exitDoor)
  puzzlePanels.set('combination', exitDoor)

  const doorFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 3.1),
    new THREE.MeshStandardMaterial({
      map: makeAlienDoorTexture(),
      emissive: new THREE.Color(0xff0000),
      emissiveIntensity: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  )
  doorFace.position.set(0, -0.4, 5.995)
  group.add(doorFace)

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.05, 8, 20),
    stdMat(0xaa0000, 0.9, 0.2),
  )
  ring.position.set(0, -0.4, 5.82)
  group.add(ring)

  scene.add(group)
  return { interactables, puzzlePanels }
}
