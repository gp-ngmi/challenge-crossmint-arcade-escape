import type { PuzzleId } from '../types'

export interface PuzzleBase {
  readonly id: PuzzleId
  getHint(): string
}
