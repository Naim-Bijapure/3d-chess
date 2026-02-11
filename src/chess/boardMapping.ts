import type { Square } from './types'

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1] as const

export function allSquares(): Square[] {
  const squares: Square[] = []

  for (const rank of RANKS) {
    for (const file of FILES) {
      squares.push(`${file}${rank}` as Square)
    }
  }

  return squares
}

export function squareToBoardIndex(square: Square): { fileIndex: number; rankIndex: number } {
  const file = square[0]
  const rank = Number(square[1])

  return {
    fileIndex: FILES.indexOf(file as (typeof FILES)[number]),
    rankIndex: 8 - rank,
  }
}

export function squareToWorld(square: Square, tileSize = 1): [number, number, number] {
  const { fileIndex, rankIndex } = squareToBoardIndex(square)
  const centerOffset = 3.5
  const x = (fileIndex - centerOffset) * tileSize
  const z = (rankIndex - centerOffset) * tileSize

  return [x, 0, z]
}

export function isLightSquare(square: Square): boolean {
  const { fileIndex, rankIndex } = squareToBoardIndex(square)
  return (fileIndex + rankIndex) % 2 === 1
}
