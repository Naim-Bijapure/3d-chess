export const TIME_CONTROL_PRESETS = [5, 10, 15] as const

export const DEFAULT_TIME_CONTROL_MINUTES = 10

export function minutesToMs(minutes: number): number {
  return Math.max(1, Math.floor(minutes)) * 60_000
}

export function formatClock(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(clamped / 60)
  const seconds = clamped % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
