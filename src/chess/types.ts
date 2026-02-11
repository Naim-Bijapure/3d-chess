export type Color = 'w' | 'b'

export type PieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k'

export type Square = `${'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h'}${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`

export type MovePayload = {
  from: Square
  to: Square
  promotion?: 'q' | 'r' | 'b' | 'n'
}

export type BoardPiece = {
  square: Square
  color: Color
  type: PieceType
}

export type ClockState = {
  w: number
  b: number
}

export type ConnectionStatus = 'offline' | 'hosting' | 'joining' | 'connected' | 'disconnected' | 'error'
