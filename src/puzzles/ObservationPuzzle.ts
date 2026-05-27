import type { PuzzleBase } from './PuzzleBase'

// Four arcade cabinets around the room each display one digit.
// Colour-coded: PINK (north, 5), CYAN (east, 3), YELLOW (south, 7), ORANGE (west, 4).
// Reading them in compass order N→E→S→W gives the 4-digit code.
export const OBSERVATION_ANSWER = '5374' as const

export class ObservationPuzzle implements PuzzleBase {
  readonly id = 'observation' as const

  verify(input: string): boolean {
    return input.trim() === OBSERVATION_ANSWER
  }

  getHint(): string {
    return 'Each arcade cabinet glows a different colour and shows one digit on its marquee. Read them in compass order: PINK (north) → CYAN (east) → YELLOW (south) → ORANGE (west). Enter the 4-digit sequence on the north-wall keypad.'
  }
}
