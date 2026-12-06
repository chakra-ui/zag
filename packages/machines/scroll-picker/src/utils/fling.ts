const MAX_VELOCITY = 30
const DECELERATION = 30

/**
 * How many rows a released drag carries on for, from its speed in px/ms.
 * Positive when the picker moves down the list.
 */
export function getFlingDistance(velocityY: number, itemHeight: number) {
  const rowsPerSecond = (-velocityY * 1000) / itemHeight
  const velocity = Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, rowsPerSecond))
  return (velocity * Math.abs(velocity)) / (2 * DECELERATION)
}
