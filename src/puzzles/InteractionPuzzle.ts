import type { PuzzleBase } from './PuzzleBase'
import type { VerifyResult } from '../types'

// EQ panel on the west wall has 5 frequency-band switches.
// A preset diagram on the panel shows the correct configuration:
// bands 2 and 4 should be boosted (UP), the rest cut (DOWN).
// CORRECT_STATE indices 0-4 → bands 1-5.
const CORRECT_STATE = [false, true, false, true, false]

export class InteractionPuzzle implements PuzzleBase {
  readonly id = 'interaction' as const
  private switchStates: boolean[] = [false, false, false, false, false]

  toggle(index: number): void {
    if (index >= 0 && index < this.switchStates.length) {
      this.switchStates[index] = !this.switchStates[index]
    }
  }

  verify(): VerifyResult {
    return CORRECT_STATE.every((v, i) => v === this.switchStates[i])
      ? { ok: true, normalized: 'EQ_CORRECT' }
      : { ok: false, reason: 'wrong_value' }
  }

  getHint(): string {
    return 'Study the EQ preset diagram on the panel. Boost (UP) bands 2 and 4; cut (DOWN) the rest. Press CONFIRM when set.'
  }

  getStates(): boolean[] {
    return [...this.switchStates]
  }
}
