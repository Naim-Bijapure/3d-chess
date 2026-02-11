import { describe, expect, it } from 'vitest'
import type { MoveMessage, PeerMessage } from '../protocol'
import { useChessStore } from '../state/useChessStore'

describe('p2p integration flow', () => {
  it('tracks host/join lifecycle state', () => {
    const store = useChessStore.getState()
    store.setConnectionState('hosting', 'host-1')
    expect(useChessStore.getState().connectionStatus).toBe('hosting')
    expect(useChessStore.getState().ownPeerId).toBe('host-1')

    store.setConnectionState('connected', 'joiner-1', 'host-1')
    expect(useChessStore.getState().connectionStatus).toBe('connected')
    expect(useChessStore.getState().remotePeerId).toBe('host-1')
  })

  it('synchronizes move payloads between sessions', () => {
    const captured: PeerMessage[] = []
    const store = useChessStore.getState()
    store.setLocalColor('both')
    store.setSender((message) => {
      captured.push(message)
    })
    store.resetGame(false)

    store.selectSquare('e2')
    store.selectSquare('e4')

    const moveMessage = captured.find((item): item is MoveMessage => item.type === 'move')
    expect(moveMessage).toBeDefined()

    store.resetGame(false)
    store.applyRemoteMove(moveMessage!)
    const syncedState = useChessStore.getState()

    expect(syncedState.fen).toBe(moveMessage!.fen)
    expect(syncedState.moveIndex).toBe(1)
  })
})
