import type { PuzzleBase } from './PuzzleBase'
import { OBSERVATION_ANSWER } from './ObservationPuzzle'
import { LOGIC_ANSWER } from './LogicPuzzle'

export const COMBINATION_ANSWER = `${OBSERVATION_ANSWER}${LOGIC_ANSWER}`

export class CombinationPuzzle implements PuzzleBase {
  readonly id = 'combination' as const

  verify(input: string): boolean {
    return input.trim() === COMBINATION_ANSWER
  }

  getHint(): string {
    return 'The master code is 6 digits: your CABINET CODE (4 digits) followed by your JUKEBOX KEY (2 digits). Check the bottom-left log for the codes you collected.'
  }
}
