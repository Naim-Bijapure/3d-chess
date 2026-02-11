import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import { ChessScene } from './chess/components/ChessScene'
import { createPeerSession, type PeerSession } from './chess/network/peerSession'
import type { PeerMessage } from './chess/protocol'
import { useChessStore } from './chess/state/useChessStore'
import { DEFAULT_TIME_CONTROL_MINUTES, TIME_CONTROL_PRESETS, formatClock } from './chess/timeControls'
import './App.css'

function App() {
  const [remotePeerIdInput, setRemotePeerIdInput] = useState('')
  const [customTimeControlMinutes, setCustomTimeControlMinutes] = useState(DEFAULT_TIME_CONTROL_MINUTES)
  const sessionRef = useRef<PeerSession | null>(null)

  const {
    pieces,
    selectedSquare,
    legalTargets,
    lastMove,
    clocks,
    activeColor,
    localColor,
    timeControlMinutes,
    isClockRunning,
    winner,
    statusMessage,
    connectionStatus,
    ownPeerId,
    remotePeerId,
    setSender,
    setConnectionState,
    setLocalColor,
    configureTimeControl,
    startClock,
    stopClock,
    resetGame,
    tickClock,
    selectSquare,
    handlePeerMessage,
    markError,
  } = useChessStore()

  useEffect(() => {
    const session = createPeerSession({
      onStatus: (status, ownId, remoteId) => {
        setConnectionState(status, ownId, remoteId)

        if (status === 'disconnected' || status === 'error') {
          setLocalColor('both')
          stopClock(false)
        }
      },
      onMessage: (message) => {
        handlePeerMessage(message)
      },
      onError: (message) => {
        markError(message)
      },
    })

    sessionRef.current = session
    setSender((message: PeerMessage) => {
      session.send(message)
    })

    return () => {
      session.disconnect()
      sessionRef.current = null
      setSender(null)
    }
  }, [handlePeerMessage, markError, setConnectionState, setLocalColor, setSender, stopClock])

  useEffect(() => {
    if (!isClockRunning || winner) {
      return
    }

    let frameId = 0
    let previous = performance.now()

    const loop = (now: number) => {
      const delta = now - previous
      previous = now
      tickClock(delta)
      frameId = requestAnimationFrame(loop)
    }

    frameId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [isClockRunning, tickClock, winner])

  useEffect(() => {
    if (connectionStatus !== 'connected') {
      return
    }

    const interval = window.setInterval(() => {
      sessionRef.current?.send({
        type: 'clock-sync',
        clocks,
        activeColor,
        isRunning: isClockRunning,
        ts: Date.now(),
      })
    }, 1000)

    return () => {
      window.clearInterval(interval)
    }
  }, [activeColor, clocks, connectionStatus, isClockRunning])

  const handleHost = async () => {
    try {
      const ownId = await sessionRef.current?.host()
      setLocalColor('w')
      resetGame(false)
      if (ownId) {
        setConnectionState('hosting', ownId)
      }
    } catch {
      // Error already handled by session handlers.
    }
  }

  const handleJoin = async () => {
    if (!remotePeerIdInput.trim()) {
      markError('Please enter a host peer id to join.')
      return
    }

    try {
      const ownId = await sessionRef.current?.join(remotePeerIdInput.trim())
      setLocalColor('b')
      resetGame(false)
      if (ownId) {
        setConnectionState('joining', ownId, remotePeerIdInput.trim())
      }
    } catch {
      // Error already handled by session handlers.
    }
  }

  const handleDisconnect = () => {
    sessionRef.current?.disconnect()
    setConnectionState('offline')
    setLocalColor('both')
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <h1>3D P2P Chess</h1>
        <p>React Three Fiber + chess.js + PeerJS</p>
        <a
          className="repo-link"
          href="https://github.com/Naim-Bijapure/3d-chess"
          target="_blank"
          rel="noreferrer"
        >
          View Source on GitHub
        </a>
      </header>

      <section className="control-panel">
        <div className="control-card">
          <h2>Connection</h2>
          <p>Status: {connectionStatus}</p>
          <p>Your peer id: {ownPeerId || 'not assigned'}</p>
          <p>Remote peer id: {remotePeerId || 'not connected'}</p>
          <p>Local color: {localColor === 'both' ? 'local/offline' : localColor.toUpperCase()}</p>
          <div className="control-row">
            <button onClick={handleHost} type="button">
              Host game
            </button>
            <button onClick={handleDisconnect} type="button">
              Disconnect
            </button>
            <button
              type="button"
              onClick={() => {
                setLocalColor('w')
                resetGame(false)
              }}
            >
              Play as white
            </button>
            <button
              type="button"
              onClick={() => {
                setLocalColor('b')
                resetGame(false)
              }}
            >
              Play as black
            </button>
          </div>
          <div className="control-row">
            <input
              value={remotePeerIdInput}
              onChange={(event) => setRemotePeerIdInput(event.target.value)}
              placeholder="Host peer id"
            />
            <button onClick={handleJoin} type="button">
              Join
            </button>
          </div>
        </div>

        <div className="control-card">
          <h2>Clock</h2>
          <p>White: {formatClock(clocks.w)}</p>
          <p>Black: {formatClock(clocks.b)}</p>
          <p>Active: {activeColor.toUpperCase()}</p>
          <div className="control-row">
            {TIME_CONTROL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                className={timeControlMinutes === preset ? 'active-btn' : ''}
                onClick={() => configureTimeControl(preset)}
              >
                {preset}+0
              </button>
            ))}
          </div>
          <div className="control-row">
            <input
              type="number"
              min={1}
              max={120}
              value={customTimeControlMinutes}
              onChange={(event) => setCustomTimeControlMinutes(Number(event.target.value))}
            />
            <button type="button" onClick={() => configureTimeControl(customTimeControlMinutes)}>
              Apply minutes
            </button>
          </div>
          <div className="control-row">
            <button type="button" onClick={() => startClock()}>
              Start
            </button>
            <button type="button" onClick={() => stopClock()}>
              Stop
            </button>
            <button type="button" onClick={() => resetGame()}>
              Reset
            </button>
          </div>
        </div>
      </section>

      <section className="status-bar">
        <span>Turn: {activeColor.toUpperCase()}</span>
        <span>{isClockRunning ? 'Clock running' : 'Clock paused'}</span>
        <span>{winner ? `Winner: ${winner.toUpperCase()}` : 'Game in progress'}</span>
      </section>
      <section className="status-message">{statusMessage}</section>

      <section className="scene-container" aria-label="3d-scene">
        <Canvas shadows camera={{ fov: 40, position: [0, 8.5, 8.5] }}>
          <color attach="background" args={['#0b1120']} />
          <Suspense fallback={null}>
            <ChessScene
              pieces={pieces}
              selectedSquare={selectedSquare}
              legalTargets={legalTargets}
              lastMove={lastMove}
              onSquareSelect={selectSquare}
            />
          </Suspense>
        </Canvas>
      </section>
    </main>
  )
}

export default App
