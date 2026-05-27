import type { PuzzleId, VerifyResult } from '../types'

export interface PuzzleBase {
  readonly id: PuzzleId
  getHint(): string
  verify(input?: string): VerifyResult
}
