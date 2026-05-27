import type { PuzzleBase } from './PuzzleBase'
import type { VerifyResult } from '../types'
import { OBSERVATION_ANSWER } from './ObservationPuzzle'
import { LOGIC_ANSWER } from './LogicPuzzle'

export const COMBINATION_ANSWER = `${OBSERVATION_ANSWER}${LOGIC_ANSWER}`

export class CombinationPuzzle implements PuzzleBase {
  readonly id = 'combination' as const

  verify(code: string): VerifyResult {
    const v = code.trim()
    if (v.length === 0) return { ok: false, reason: 'empty' }
    if (v !== COMBINATION_ANSWER) return { ok: false, reason: 'wrong_value' }
    return { ok: true, normalized: v }
  }

  getHint(): string {
    return 'The master code is 6 digits: your CABINET CODE (4 digits) followed by your JUKEBOX KEY (2 digits). Check the bottom-left log for the codes you collected.'
  }
}
