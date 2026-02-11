import { z } from 'zod'
import type { MovePayload } from './types'

const squareSchema = z.string().regex(/^[a-h][1-8]$/)

const movePayloadSchema = z.object({
  from: squareSchema,
  to: squareSchema,
  promotion: z.enum(['q', 'r', 'b', 'n']).optional(),
})

const clocksSchema = z.object({
  w: z.number().nonnegative(),
  b: z.number().nonnegative(),
})

const sessionJoinSchema = z.object({
  type: z.literal('session-join'),
  peerId: z.string().min(1),
  role: z.enum(['host', 'guest']),
  ts: z.number().int().nonnegative(),
})

const moveSchema = z.object({
  type: z.literal('move'),
  moveIndex: z.number().int().positive(),
  move: movePayloadSchema,
  fen: z.string().min(1),
  clocks: clocksSchema,
  activeColor: z.enum(['w', 'b']),
})

const clockSyncSchema = z.object({
  type: z.literal('clock-sync'),
  clocks: clocksSchema,
  activeColor: z.enum(['w', 'b']),
  isRunning: z.boolean(),
  ts: z.number().int().nonnegative(),
})

const clockControlSchema = z.object({
  type: z.literal('clock-control'),
  action: z.enum(['start', 'stop', 'reset']),
  timeControlMinutes: z.number().int().min(1).max(120),
})

const gameOverSchema = z.object({
  type: z.literal('game-over'),
  winner: z.enum(['w', 'b', 'draw']),
  reason: z.enum(['checkmate', 'timeout', 'resign', 'disconnect', 'draw']),
})

const heartbeatSchema = z.object({
  type: z.literal('heartbeat'),
  ts: z.number().int().nonnegative(),
})

const drawOfferSchema = z.object({
  type: z.literal('draw-offer'),
  ts: z.number().int().nonnegative(),
})

const resignSchema = z.object({
  type: z.literal('resign'),
  color: z.enum(['w', 'b']),
  ts: z.number().int().nonnegative(),
})

export const peerMessageSchema = z.discriminatedUnion('type', [
  sessionJoinSchema,
  moveSchema,
  clockSyncSchema,
  clockControlSchema,
  gameOverSchema,
  heartbeatSchema,
  drawOfferSchema,
  resignSchema,
])

export type PeerMessage = z.infer<typeof peerMessageSchema>
export type MoveMessage = z.infer<typeof moveSchema>
export type ClockSyncMessage = z.infer<typeof clockSyncSchema>
export type ClockControlMessage = z.infer<typeof clockControlSchema>

export function parsePeerMessage(raw: unknown): PeerMessage | null {
  const parsed = peerMessageSchema.safeParse(raw)
  return parsed.success ? parsed.data : null
}

export function toMovePayload(move: MovePayload) {
  return movePayloadSchema.parse(move)
}
