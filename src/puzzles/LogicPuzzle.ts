import type { PuzzleBase } from './PuzzleBase'
import type { VerifyResult } from '../types'

export interface Track {
  id: string
  title: string
  plays: number
  featured: boolean
}

export const TRACKS: Track[] = [
  { id: 'TRK-001', title: 'PAC-MAN FEVER',     plays: 31, featured: true  },
  { id: 'TRK-002', title: 'SPACE INVADER MIX', plays:  8, featured: false },
  { id: 'TRK-003', title: 'GALAGA GROOVE',     plays: 32, featured: true  },
  { id: 'TRK-004', title: 'DONKEY KONG FUNK',  plays: 14, featured: false },
  { id: 'TRK-005', title: 'FROGGER BLUES',     plays:  7, featured: false },
  { id: 'TRK-006', title: 'CENTIPEDE JAM',     plays: 11, featured: false },
]

export const LOGIC_ANSWER = TRACKS
  .filter(t => t.featured)
  .reduce((sum, t) => sum + t.plays, 0)
  .toString()

if (LOGIC_ANSWER.length !== 2) throw new Error(`LOGIC_ANSWER must be 2 digits, got "${LOGIC_ANSWER}"`)

export class LogicPuzzle implements PuzzleBase {
  readonly id = 'logic' as const

  verify(code: string): VerifyResult {
    const v = code.trim()
    if (v.length === 0) return { ok: false, reason: 'empty' }
    if (v !== LOGIC_ANSWER) return { ok: false, reason: 'wrong_value' }
    return { ok: true, normalized: v }
  }

  getHint(): string {
    return 'The jukebox log shows play counts for each track. Add up the plays for every FEATURED track and enter the 2-digit total on the jukebox keypad.'
  }

  getTrackDisplay(): string[] {
    return [
      '=== JUKEBOX PLAY LOG ===',
      'ID       TITLE                PLAYS  TAG',
      '-------  -------------------  -----  --------',
      ...TRACKS.map(t =>
        `${t.id}   ${t.title.padEnd(19)}  ${String(t.plays).padStart(3)}    ${t.featured ? 'FEATURED' : '--'}`,
      ),
      '=========================================',
      'HINT: Sum plays for FEATURED tracks',
      'Enter 2-digit key on keypad: [__]',
    ]
  }
}
