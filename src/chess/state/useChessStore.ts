import { Chess } from 'chess.js'
import { create } from 'zustand'
import type { BoardPiece, ClockState, Color, ConnectionStatus, MovePayload, Square } from '../types'
import type { ClockControlMessage, ClockSyncMessage, MoveMessage, PeerMessage } from '../protocol'
import { DEFAULT_TIME_CONTROL_MINUTES, minutesToMs } from '../timeControls'

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const

type Sender = ((message: PeerMessage) => void) | null
type LocalColor = Color | 'both'

type ChessStoreState = {
  chess: Chess
  fen: string
  pieces: BoardPiece[]
  selectedSquare: Square | null
  legalTargets: Square[]
  lastMove: MovePayload | null
  moveIndex: number
  clocks: ClockState
  timeControlMinutes: number
  activeColor: Color
  localColor: LocalColor
  isClockRunning: boolean
  winner: Color | 'draw' | null
  statusMessage: string
  connectionStatus: ConnectionStatus
  ownPeerId: string
  remotePeerId: string
  sender: Sender
  setSender: (sender: Sender) => void
  setConnectionState: (status: ConnectionStatus, ownPeerId?: string, remotePeerId?: string) => void
  setLocalColor: (color: LocalColor) => void
  configureTimeControl: (minutes: number, broadcast?: boolean) => void
  startClock: (broadcast?: boolean) => void
  stopClock: (broadcast?: boolean) => void
  resetGame: (broadcast?: boolean) => void
  tickClock: (deltaMs: number) => void
  selectSquare: (square: Square) => void
  applyRemoteMove: (message: MoveMessage) => void
  applyClockSync: (message: ClockSyncMessage) => void
  applyClockControl: (message: ClockControlMessage) => void
  handlePeerMessage: (message: PeerMessage) => void
  markError: (message: string) => void
}

function createChess(): Chess {
  return new Chess()
}

function createInitialClocks(minutes: number): ClockState {
  const clockMs = minutesToMs(minutes)
  return { w: clockMs, b: clockMs }
}

export function piecesFromChess(chess: Chess): BoardPiece[] {
  const board = chess.board()
  const pieces: BoardPiece[] = []

  for (let rowIndex = 0; rowIndex < board.length; rowIndex += 1) {
    const row = board[rowIndex]
    const rank = 8 - rowIndex

    for (let colIndex = 0; colIndex < row.length; colIndex += 1) {
      const piece = row[colIndex]
      if (!piece) {
        continue
      }

      const square = `${FILES[colIndex]}${rank}` as Square
      pieces.push({
        square,
        color: piece.color,
        type: piece.type,
      })
    }
  }

  return pieces
}

function legalTargetsForSquare(chess: Chess, square: Square): Square[] {
  return chess
    .moves({ square, verbose: true })
    .map((move) => move.to)
    .filter((target): target is Square => /^[a-h][1-8]$/.test(target))
}

function winnerFromChess(chess: Chess): Color | 'draw' | null {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? 'b' : 'w'
  }

  if (chess.isDraw() || chess.isStalemate() || chess.isInsufficientMaterial() || chess.isThreefoldRepetition()) {
    return 'draw'
  }

  return null
}

function canControlTurn(localColor: LocalColor, turn: Color, isConnected: boolean): boolean {
  if (!isConnected) {
    return true
  }
  return localColor === 'both' || localColor === turn
}

function switchTurnInFen(chess: Chess, color: Color): boolean {
  const parts = chess.fen().split(' ')
  if (parts.length < 2) {
    return false
  }
  parts[1] = color
  try {
    chess.load(parts.join(' '))
    return true
  } catch {
    return false
  }
}

function normalizePromotion(value: string | undefined): MovePayload['promotion'] {
  if (value === 'q' || value === 'r' || value === 'b' || value === 'n') {
    return value
  }
  return undefined
}

function toSquare(value: string): Square {
  return value as Square
}

export const useChessStore = create<ChessStoreState>((set, get) => {
  const chess = createChess()

  return {
    chess,
    fen: chess.fen(),
    pieces: piecesFromChess(chess),
    selectedSquare: null,
    legalTargets: [],
    lastMove: null,
    moveIndex: 0,
    clocks: createInitialClocks(DEFAULT_TIME_CONTROL_MINUTES),
    timeControlMinutes: DEFAULT_TIME_CONTROL_MINUTES,
    activeColor: 'w',
    localColor: 'both',
    isClockRunning: false,
    winner: null,
    statusMessage: 'Ready to play.',
    connectionStatus: 'offline',
    ownPeerId: '',
    remotePeerId: '',
    sender: null,

    setSender: (sender) => {
      set({ sender })
    },

    setConnectionState: (status, ownPeerId = '', remotePeerId = '') => {
      set({
        connectionStatus: status,
        ownPeerId,
        remotePeerId,
      })
    },

    setLocalColor: (color) => {
      set({ localColor: color })
    },

    configureTimeControl: (minutes, broadcast = true) => {
      const bounded = Math.min(120, Math.max(1, Math.floor(minutes)))
      set({
        timeControlMinutes: bounded,
      })
      get().resetGame(false)

      if (broadcast && get().sender) {
        get().sender?.({
          type: 'clock-control',
          action: 'reset',
          timeControlMinutes: bounded,
        })
      }
    },

    startClock: (broadcast = true) => {
      const state = get()
      if (state.winner) {
        return
      }

      set({ isClockRunning: true, statusMessage: 'Clock running.' })

      if (broadcast && state.sender) {
        state.sender({
          type: 'clock-control',
          action: 'start',
          timeControlMinutes: state.timeControlMinutes,
        })
      }
    },

    stopClock: (broadcast = true) => {
      const state = get()
      set({ isClockRunning: false, statusMessage: 'Clock paused.' })

      if (broadcast && state.sender) {
        state.sender({
          type: 'clock-control',
          action: 'stop',
          timeControlMinutes: state.timeControlMinutes,
        })
      }
    },

    resetGame: (broadcast = true) => {
      const state = get()
      const nextChess = createChess()
      set({
        chess: nextChess,
        fen: nextChess.fen(),
        pieces: piecesFromChess(nextChess),
        selectedSquare: null,
        legalTargets: [],
        lastMove: null,
        moveIndex: 0,
        clocks: createInitialClocks(state.timeControlMinutes),
        activeColor: 'w',
        isClockRunning: false,
        winner: null,
        statusMessage: 'Game reset.',
      })

      if (broadcast && state.sender) {
        state.sender({
          type: 'clock-control',
          action: 'reset',
          timeControlMinutes: state.timeControlMinutes,
        })
      }
    },

    tickClock: (deltaMs) => {
      const state = get()
      if (!state.isClockRunning || state.winner) {
        return
      }

      const nextClocks = { ...state.clocks }
      nextClocks[state.activeColor] = Math.max(0, Math.floor(nextClocks[state.activeColor] - deltaMs))

      if (nextClocks[state.activeColor] <= 0) {
        const winner: Color = state.activeColor === 'w' ? 'b' : 'w'
        set({
          clocks: nextClocks,
          winner,
          isClockRunning: false,
          statusMessage: `${winner.toUpperCase()} wins on time.`,
        })

        state.sender?.({
          type: 'game-over',
          winner,
          reason: 'timeout',
        })
        return
      }

      set({ clocks: nextClocks })
    },

    selectSquare: (square) => {
      const state = get()
      if (state.winner) {
        return
      }

      const turn = state.chess.turn()
      const isConnected = state.connectionStatus === 'connected'
      const allowLocalFreePlay = !isConnected && state.localColor === 'both'
      if (!canControlTurn(state.localColor, turn, isConnected)) {
        set({ statusMessage: 'Waiting for opponent turn (connected 1v1 mode).' })
        return
      }

      if (state.selectedSquare && state.legalTargets.includes(square)) {
        const result = state.chess.move({
          from: state.selectedSquare,
          to: square,
          promotion: 'q',
        })

        if (!result) {
          set({
            statusMessage: 'Illegal move.',
            selectedSquare: null,
            legalTargets: [],
          })
          return
        }

        const moveIndex = state.moveIndex + 1
        const nextWinner = winnerFromChess(state.chess)
        const nextState = {
          fen: state.chess.fen(),
          pieces: piecesFromChess(state.chess),
          selectedSquare: null,
          legalTargets: [],
          lastMove: {
            from: toSquare(result.from),
            to: toSquare(result.to),
            promotion: normalizePromotion(result.promotion),
          },
          moveIndex,
          activeColor: state.chess.turn(),
          winner: nextWinner,
          statusMessage: nextWinner ? `Game over: ${nextWinner === 'draw' ? 'draw' : `${nextWinner.toUpperCase()} wins`}.` : 'Move accepted.',
          isClockRunning: nextWinner ? false : state.isClockRunning,
        } satisfies Partial<ChessStoreState>

        set(nextState)

        state.sender?.({
          type: 'move',
          moveIndex,
          move: {
            from: toSquare(result.from),
            to: toSquare(result.to),
            promotion: normalizePromotion(result.promotion),
          },
          fen: state.chess.fen(),
          clocks: state.clocks,
          activeColor: state.chess.turn(),
        })

        if (nextWinner) {
          state.sender?.({
            type: 'game-over',
            winner: nextWinner,
            reason: nextWinner === 'draw' ? 'draw' : 'checkmate',
          })
        }

        return
      }

      const piece = state.chess.get(square)
      if (!piece) {
        set({
          selectedSquare: null,
          legalTargets: [],
        })
        return
      }

      if (piece.color !== turn) {
        if (allowLocalFreePlay) {
          const switched = switchTurnInFen(state.chess, piece.color)
          if (!switched) {
            set({
              statusMessage: 'Failed to switch local turn.',
              selectedSquare: null,
              legalTargets: [],
            })
            return
          }

          set({
            selectedSquare: square,
            legalTargets: legalTargetsForSquare(state.chess, square),
            activeColor: state.chess.turn(),
            statusMessage: 'Local pass-and-play turn switched.',
          })
          return
        }

        set({
          selectedSquare: null,
          legalTargets: [],
        })
        return
      }

      if (!canControlTurn(state.localColor, piece.color, isConnected)) {
        set({
          statusMessage: 'Cannot move opponent pieces.',
        })
        return
      }

      set({
        selectedSquare: square,
        legalTargets: legalTargetsForSquare(state.chess, square),
      })
    },

    applyRemoteMove: (message) => {
      const state = get()
      if (message.moveIndex !== state.moveIndex + 1) {
        set({
          statusMessage: `Move out of sequence. Expected ${state.moveIndex + 1}, got ${message.moveIndex}.`,
        })
        return
      }

      const result = state.chess.move({
        from: message.move.from,
        to: message.move.to,
        promotion: message.move.promotion ?? 'q',
      })

      if (!result) {
        set({ statusMessage: 'Rejected invalid remote move.' })
        return
      }

      if (state.chess.fen() !== message.fen) {
        try {
          state.chess.load(message.fen)
        } catch {
          set({ statusMessage: 'Remote FEN mismatch and recovery failed.' })
          return
        }
      }

      const nextWinner = winnerFromChess(state.chess)

      set({
        fen: state.chess.fen(),
        pieces: piecesFromChess(state.chess),
        selectedSquare: null,
        legalTargets: [],
        lastMove: {
          from: toSquare(message.move.from),
          to: toSquare(message.move.to),
          promotion: message.move.promotion,
        },
        moveIndex: message.moveIndex,
        clocks: message.clocks,
        activeColor: message.activeColor,
        winner: nextWinner,
        isClockRunning: nextWinner ? false : state.isClockRunning,
        statusMessage: nextWinner ? 'Remote move ended the game.' : 'Remote move applied.',
      })
    },

    applyClockSync: (message) => {
      set({
        clocks: message.clocks,
        activeColor: message.activeColor,
        isClockRunning: message.isRunning,
      })
    },

    applyClockControl: (message) => {
      if (message.action === 'start') {
        get().startClock(false)
      } else if (message.action === 'stop') {
        get().stopClock(false)
      } else {
        set({ timeControlMinutes: message.timeControlMinutes })
        get().resetGame(false)
      }
    },

    handlePeerMessage: (message) => {
      if (message.type === 'move') {
        get().applyRemoteMove(message)
        return
      }

      if (message.type === 'clock-sync') {
        get().applyClockSync(message)
        return
      }

      if (message.type === 'clock-control') {
        get().applyClockControl(message)
        return
      }

      if (message.type === 'resign') {
        const winner: Color = message.color === 'w' ? 'b' : 'w'
        set({
          winner,
          isClockRunning: false,
          statusMessage: `${winner.toUpperCase()} wins by resignation.`,
        })
        return
      }

      if (message.type === 'game-over') {
        set({
          winner: message.winner,
          isClockRunning: false,
          statusMessage: `Game ended: ${message.reason}.`,
        })
      }
    },

    markError: (message) => {
      set({
        statusMessage: message,
      })
    },
  }
})
