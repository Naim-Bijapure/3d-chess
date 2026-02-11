import { describe, expect, it } from 'vitest'
import { parsePeerMessage } from './protocol'

describe('peer protocol validation', () => {
  it('accepts valid move payloads', () => {
    const parsed = parsePeerMessage({
      type: 'move',
      moveIndex: 1,
      move: { from: 'e2', to: 'e4' },
      fen: 'fen-value',
      clocks: { w: 600000, b: 600000 },
      activeColor: 'b',
    })

    expect(parsed).not.toBeNull()
    expect(parsed?.type).toBe('move')
  })

  it('rejects malformed payloads', () => {
    const parsed = parsePeerMessage({
      type: 'move',
      moveIndex: 'one',
      move: { from: 'z2', to: 'e4' },
    })

    expect(parsed).toBeNull()
  })
})
