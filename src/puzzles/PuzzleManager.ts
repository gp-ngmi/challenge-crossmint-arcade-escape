import * as THREE from 'three'
import type { PuzzleId } from '../types'
import { PUZZLE_ORDER, INTERACTABLE_NAMES } from '../types'
import type { GameState } from '../state/GameState'
import type { EventBus } from '../core/EventBus'
import type { Modal } from '../ui/Modal'
import { ObservationPuzzle } from './ObservationPuzzle'
import { LogicPuzzle } from './LogicPuzzle'
import { InteractionPuzzle } from './InteractionPuzzle'
import { CombinationPuzzle } from './CombinationPuzzle'

const LABELS: Record<string, string> = {
  [INTERACTABLE_NAMES.observation]:  'CABINET CODE KEYPAD',
  [INTERACTABLE_NAMES.logic]:        'JUKEBOX PLAY LOG TERMINAL',
  [INTERACTABLE_NAMES.interaction]:  'EQ PANEL — FREQUENCY PRESET',
  [INTERACTABLE_NAMES.combination]:  'SERVICE EXIT — MASTER CODE PANEL',
}

const PANEL_FOR_PUZZLE: Record<PuzzleId, string> = {
  observation:  INTERACTABLE_NAMES.observation,
  logic:        INTERACTABLE_NAMES.logic,
  interaction:  INTERACTABLE_NAMES.interaction,
  combination:  INTERACTABLE_NAMES.combination,
}

export class PuzzleManager {
  private observation: ObservationPuzzle
  private logic: LogicPuzzle
  private interaction: InteractionPuzzle
  private combination: CombinationPuzzle
  private pulseTime = 0
  private hoveredPanel: string | null = null

  onCodeCollected?: (label: string, code: string) => void

  constructor(
    private gameState: GameState,
    private bus: EventBus,
    private modal: Modal,
    private puzzlePanels: Map<PuzzleId, THREE.Mesh>,
  ) {
    this.observation = new ObservationPuzzle()
    this.logic = new LogicPuzzle()
    this.interaction = new InteractionPuzzle()
    this.combination = new CombinationPuzzle()
  }

  setHovered(name: string | null): void {
    this.hoveredPanel = name
  }

  update(dt: number): void {
    this.pulseTime += dt
    const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 3)

    for (const [id, mesh] of this.puzzlePanels) {
      const mat = mesh.material as THREE.MeshStandardMaterial
      const panelName = PANEL_FOR_PUZZLE[id] ?? null
      const isHovered = panelName !== null && this.hoveredPanel === panelName
      if (this.gameState.isPuzzleActive(id)) {
        mat.emissiveIntensity = isHovered ? 2.5 : 0.5 + 0.8 * pulse
      }
    }
  }

  getLabelFor(name: string): string {
    return LABELS[name] ?? name
  }

  getCurrentHint(): string | null {
    for (const id of PUZZLE_ORDER) {
      if (this.gameState.isPuzzleActive(id)) {
        switch (id) {
          case 'observation':  return this.observation.getHint()
          case 'logic':        return this.logic.getHint()
          case 'interaction':  return this.interaction.getHint()
          case 'combination':  return this.combination.getHint()
        }
      }
    }
    return null
  }

  getInteractableAt(objectName: string): (() => void) | null {
    switch (objectName) {
      case INTERACTABLE_NAMES.observation:
        if (!this.gameState.isPuzzleActive('observation')) return null
        return () => this.openObservation()

      case INTERACTABLE_NAMES.logic:
        if (!this.gameState.isPuzzleActive('logic')) return null
        return () => this.openLogic()

      case INTERACTABLE_NAMES.interaction:
        if (!this.gameState.isPuzzleActive('interaction')) return null
        return () => this.openInteraction()

      case INTERACTABLE_NAMES.combination:
        if (!this.gameState.isPuzzleActive('combination')) return null
        return () => this.openCombination()

      default:
        return null
    }
  }

  private openObservation(): void {
    this.modal.showObservationPuzzle((code) => {
      if (this.observation.verify(code)) {
        this.gameState.solvePuzzle('observation', code)
        this.modal.showSuccess('CODE ACCEPTED — CABINET SEQUENCE LOGGED')
        this.bus.emit('puzzle:solved', { puzzleId: 'observation', code })
        this.onCodeCollected?.('Cabinet Code (N→E→S→W)', code)
      } else {
        this.modal.showError('WRONG SEQUENCE — CHECK THE CABINET MARQUEES')
        this.bus.emit('puzzle:failed', { puzzleId: 'observation', attempt: code })
      }
    })
  }

  private openLogic(): void {
    this.modal.showJukeboxPuzzle(this.logic.getTrackDisplay(), (code) => {
      if (this.logic.verify(code)) {
        this.gameState.solvePuzzle('logic', code)
        this.modal.showSuccess('JUKEBOX KEY ACCEPTED — TRACK LOG VERIFIED')
        this.bus.emit('puzzle:solved', { puzzleId: 'logic', code })
        this.onCodeCollected?.('Jukebox Key', code)
      } else {
        this.modal.showError('INCORRECT KEY — RECOUNT FEATURED TRACK PLAYS')
        this.bus.emit('puzzle:failed', { puzzleId: 'logic', attempt: code })
      }
    })
  }

  private openInteraction(): void {
    const refresh = (): void => {
      this.modal.showEQPuzzle(
        this.interaction.getStates(),
        (idx) => { this.interaction.toggle(idx); refresh() },
        () => {
          if (this.interaction.verify()) {
            this.gameState.solvePuzzle('interaction', 'EQ_CORRECT')
            this.modal.showSuccess('EQ PRESET MATCHED — SYSTEM UNLOCKED')
            this.bus.emit('puzzle:solved', { puzzleId: 'interaction', code: 'EQ_CORRECT' })
          } else {
            this.modal.showError('WRONG CONFIGURATION — CHECK THE EQ DIAGRAM')
            this.bus.emit('puzzle:failed', { puzzleId: 'interaction', attempt: 'EQ_WRONG' })
          }
        },
      )
    }
    refresh()
  }

  private openCombination(): void {
    this.modal.showExitDoorPuzzle(this.combination.getHint(), (code) => {
      if (this.combination.verify(code)) {
        const elapsed = Date.now() - this.gameState.getStartTime()
        this.gameState.solvePuzzle('combination', code)
        this.modal.showSuccess('MASTER CODE ACCEPTED — DOOR UNLOCKED')
        this.bus.emit('puzzle:solved', { puzzleId: 'combination', code })
        this.bus.emit('game:won', { elapsedMs: elapsed })
      } else {
        this.modal.showError('INVALID MASTER CODE — ACCESS DENIED')
        this.bus.emit('puzzle:failed', { puzzleId: 'combination', attempt: code })
      }
    })
  }
}
