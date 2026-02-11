import { describe, expect, it } from 'vitest'
import { useChessStore } from './useChessStore'

describe('useChessStore', () => {
  it('applies legal moves and rejects illegal paths', () => {
    const store = useChessStore.getState()
    store.setSender(null)
    store.setLocalColor('both')
    store.resetGame(false)

    store.selectSquare('e2')
    expect(useChessStore.getState().legalTargets).toContain('e4')

    store.selectSquare('e4')
    expect(useChessStore.getState().moveIndex).toBe(1)
    expect(useChessStore.getState().fen).toContain(' b ')

    store.selectSquare('e4')
    store.selectSquare('e8')
    expect(useChessStore.getState().moveIndex).toBe(1)
  })

  it('decrements clock and stops at timeout', () => {
    const store = useChessStore.getState()
    store.setSender(null)
    store.setLocalColor('both')
    store.configureTimeControl(1, false)
    store.startClock(false)

    const before = useChessStore.getState().clocks.w
    store.tickClock(1_500)
    const after = useChessStore.getState().clocks.w

    expect(after).toBeLessThan(before)

    store.tickClock(60_000)
    expect(useChessStore.getState().winner).toBe('b')
    expect(useChessStore.getState().isClockRunning).toBe(false)
  })
})
