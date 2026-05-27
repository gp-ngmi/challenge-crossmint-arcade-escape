import * as THREE from 'three'
import { Engine } from './core/Engine'
import { InputManager } from './core/InputManager'
import { EventBus } from './core/EventBus'
import { GameState } from './state/GameState'
import { buildRoom } from './scene/Room'
import { setupLighting } from './scene/Lighting'
import { PuzzleManager } from './puzzles/PuzzleManager'
import { HUD } from './ui/HUD'
import { Modal } from './ui/Modal'
import { PUZZLE_ORDER } from './types'

const appEl = document.getElementById('app')
if (!appEl) throw new Error('Missing #app element')

const engine = new Engine(appEl)
const bus = new EventBus()
const gameState = new GameState()
const input = new InputManager(engine.renderer.domElement)
const modal = new Modal(bus)
const hud = new HUD(bus, modal)
const { interactables, puzzlePanels } = buildRoom(engine.scene)
setupLighting(engine.scene)

const puzzleManager = new PuzzleManager(gameState, bus, modal, puzzlePanels)
puzzleManager.onCodeCollected = (label, code) => hud.addCollectedCode(label, code)

gameState.reset()
hud.init()
hud.showStartScreen()

const player = { yaw: 0, pitch: 0, speed: 3 }

const raycaster = new THREE.Raycaster()
const interactableObjects = [...interactables.values()]

let controlsLocked = false
bus.on('ui:lockControls',   () => { controlsLocked = true;  input.pointerLockEnabled = false })
bus.on('ui:unlockControls', () => { controlsLocked = false; input.pointerLockEnabled = true  })

bus.on('puzzle:solved', () => {
  const solved = PUZZLE_ORDER.filter(id => gameState.isPuzzleSolved(id)).length
  hud.setProgress(solved, PUZZLE_ORDER.length)
})

bus.on('game:won', ({ elapsedMs }) => {
  hud.showWinScreen(elapsedMs, () => {
    gameState.reset()
    hud.hideWinScreen()
    hud.setProgress(0, PUZZLE_ORDER.length)
    hud.clearCodesLog()
    hud.showStartScreen()
  })
})

engine.start((dt) => {
  if (controlsLocked || !input.isLocked) {
    input.consumeMouseDelta()
    input.consumeInteract()
    input.consumeHint()
    return
  }

  // Mouse look
  const { x: dx, y: dy } = input.consumeMouseDelta()
  player.yaw   -= dx * 0.002
  player.pitch  = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, player.pitch - dy * 0.002))
  engine.camera.rotation.y = player.yaw
  engine.camera.rotation.x = player.pitch

  // WASD movement
  const speed = player.speed * dt
  const fw    = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw))
  const right = new THREE.Vector3( Math.cos(player.yaw), 0, -Math.sin(player.yaw))

  if (input.isPressed('KeyW') || input.isPressed('ArrowUp'))    engine.camera.position.addScaledVector(fw,     speed)
  if (input.isPressed('KeyS') || input.isPressed('ArrowDown'))  engine.camera.position.addScaledVector(fw,    -speed)
  if (input.isPressed('KeyA') || input.isPressed('ArrowLeft'))  engine.camera.position.addScaledVector(right, -speed)
  if (input.isPressed('KeyD') || input.isPressed('ArrowRight')) engine.camera.position.addScaledVector(right,  speed)

  // Boundary clamp
  engine.camera.position.x = Math.max(-5.5, Math.min(5.5, engine.camera.position.x))
  engine.camera.position.z = Math.max(-5.5, Math.min(5.5, engine.camera.position.z))
  engine.camera.position.y = 0

  puzzleManager.update(dt)

  // Raycast for interactable highlight
  raycaster.setFromCamera(new THREE.Vector2(0, 0), engine.camera)
  const hits = raycaster.intersectObjects(interactableObjects, true)

  if (hits.length > 0 && hits[0].distance < 4) {
    const obj = hits[0].object
    const name = obj.name || (obj.parent?.name ?? '')
    const handler = puzzleManager.getInteractableAt(name)
    if (handler) {
      hud.showInteractionPrompt(puzzleManager.getLabelFor(name))
      puzzleManager.setHovered(name)
      if (input.consumeInteract()) handler()
    } else {
      hud.hideInteractionPrompt()
      puzzleManager.setHovered(null)
      input.consumeInteract()
    }
  } else {
    hud.hideInteractionPrompt()
    puzzleManager.setHovered(null)
    input.consumeInteract()
  }

  if (input.consumeHint()) {
    const hint = puzzleManager.getCurrentHint()
    if (hint) hud.showHint(hint)
  }
})
