type Vec = [number, number]

export interface StrokeOptions {
  /**
   * The width of the stroke.
   * @default 2
   */
  size?: number | undefined
  /**
   * How much pressure changes the width, from `-1` to `1`. `0` keeps it even.
   * @default 0.7
   */
  thinning?: number | undefined
  /**
   * How much to soften the stroke's edges, from `0` to `1`.
   * @default 0.4
   */
  smoothing?: number | undefined
  /**
   * How much to steady the line against pointer jitter, from `0` to `1`.
   * @default 0.6
   */
  streamline?: number | undefined
  /**
   * Whether to derive pressure from drawing speed. Otherwise only a pen's pressure changes the width.
   * @default false
   */
  simulatePressure?: boolean | undefined
}

export interface StrokeInputPoint {
  x: number
  y: number
  pressure?: number | undefined
}

interface StrokePoint {
  point: Vec
  pressure: number
  runningLength: number
}

const CAP_STEPS = 12
const DEFAULT_PRESSURE = 0.5
const SIMULATED_PRESSURE_RATE = 0.275

/**
 * Returns the outline of a variable-width stroke drawn through the points, as a closed polygon.
 */
export function getStroke(input: StrokeInputPoint[], options: StrokeOptions = {}): Vec[] {
  const { size = 2, thinning = 0.7, smoothing = 0.4, streamline = 0.6, simulatePressure = false } = options

  const points = getStrokePoints(input, streamline)
  if (points.length === 0) return []

  const radii = getRadii(points, { size, thinning, simulatePressure })

  // A tap, or a stroke too short to have a direction, draws a dot
  const totalLength = points[points.length - 1].runningLength
  if (points.length === 1 || totalLength === 0) {
    return getCircle(points[0].point, radii[0])
  }

  const left: Vec[] = []
  const right: Vec[] = []
  const lastIndex = points.length - 1

  for (let i = 0; i < points.length; i++) {
    const { point } = points[i]
    const radius = radii[i]
    const prev = points[Math.max(0, i - 1)].point
    const next = points[Math.min(lastIndex, i + 1)].point
    const normal = perpendicular(unit(sub(next, prev)))

    // A sharp turn rounds the corner on both sides, so the outline doesn't fold over itself
    if (i > 0 && i < lastIndex) {
      const incoming = unit(sub(point, prev))
      const outgoing = unit(sub(next, point))
      if (dot(incoming, outgoing) < 0) {
        const incomingNormal = perpendicular(incoming)
        for (let step = 0; step <= CAP_STEPS; step++) {
          const angle = (Math.PI * step) / CAP_STEPS
          left.push(add(point, rotate(scale(incomingNormal, radius), -angle)))
          right.push(add(point, rotate(scale(incomingNormal, -radius), angle)))
        }
        continue
      }
    }

    const leftPoint = add(point, scale(normal, radius))
    const rightPoint = sub(point, scale(normal, radius))

    // Spacing the outline out by the smoothing softens its edges
    const minDistance = radius * smoothing
    const isEnd = i === 0 || i === lastIndex
    if (isEnd || left.length === 0 || distance(left[left.length - 1], leftPoint) >= minDistance) left.push(leftPoint)
    if (isEnd || right.length === 0 || distance(right[right.length - 1], rightPoint) >= minDistance) {
      right.push(rightPoint)
    }
  }

  const startCap: Vec[] = []
  const endCap: Vec[] = []

  // Round both ends of the stroke
  const first = points[0].point
  const startNormal = perpendicular(unit(sub(points[1].point, first)))
  for (let step = 1; step < CAP_STEPS; step++) {
    startCap.push(add(first, rotate(scale(startNormal, -radii[0]), (-Math.PI * step) / CAP_STEPS)))
  }

  const final = points[lastIndex].point
  const endNormal = perpendicular(unit(sub(final, points[lastIndex - 1].point)))
  for (let step = 1; step < CAP_STEPS; step++) {
    endCap.push(add(final, rotate(scale(endNormal, radii[lastIndex]), (-Math.PI * step) / CAP_STEPS)))
  }

  return [...left, ...endCap, ...right.reverse(), ...startCap]
}

/* -----------------------------------------------------------------------------
 * Steps
 * -----------------------------------------------------------------------------*/

function getStrokePoints(input: StrokeInputPoint[], streamline: number): StrokePoint[] {
  if (input.length === 0) return []

  // How far each point moves toward the pointer; less streamline follows it more closely
  const follow = 0.15 + (1 - streamline) * 0.85
  const first = input[0]
  const points: StrokePoint[] = [
    { point: [first.x, first.y], pressure: first.pressure ?? DEFAULT_PRESSURE, runningLength: 0 },
  ]

  for (let i = 1; i < input.length; i++) {
    const raw: Vec = [input[i].x, input[i].y]
    const prev = points[points.length - 1]
    const point = lerp(prev.point, raw, follow)
    const length = distance(prev.point, point)

    // Points that barely move add noise, not shape
    if (length < 1) continue

    points.push({
      point,
      pressure: input[i].pressure ?? DEFAULT_PRESSURE,
      runningLength: prev.runningLength + length,
    })
  }

  return points
}

interface RadiusOptions {
  size: number
  thinning: number
  simulatePressure: boolean
}

function getRadii(points: StrokePoint[], options: RadiusOptions): number[] {
  const { size, thinning, simulatePressure } = options
  const radii: number[] = []
  let pressure = points[0].pressure

  for (let i = 0; i < points.length; i++) {
    if (simulatePressure) {
      // Faster strokes press lighter, so they draw thinner
      const length = i === 0 ? 0 : points[i].runningLength - points[i - 1].runningLength
      const speed = Math.min(1, length / size)
      pressure = Math.min(1, pressure + (1 - speed - pressure) * speed * SIMULATED_PRESSURE_RATE)
    } else {
      pressure = points[i].pressure
    }

    radii.push(size * (0.5 + thinning * (pressure - 0.5)))
  }

  return radii
}

function getCircle(center: Vec, radius: number): Vec[] {
  const points: Vec[] = []
  const steps = CAP_STEPS * 2
  for (let step = 0; step < steps; step++) {
    points.push(add(center, rotate([radius, 0], (2 * Math.PI * step) / steps)))
  }
  return points
}

/* -----------------------------------------------------------------------------
 * Vector math
 * -----------------------------------------------------------------------------*/

function add(a: Vec, b: Vec): Vec {
  return [a[0] + b[0], a[1] + b[1]]
}

function sub(a: Vec, b: Vec): Vec {
  return [a[0] - b[0], a[1] - b[1]]
}

function scale(a: Vec, n: number): Vec {
  return [a[0] * n, a[1] * n]
}

function dot(a: Vec, b: Vec) {
  return a[0] * b[0] + a[1] * b[1]
}

function distance(a: Vec, b: Vec) {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

function unit(a: Vec): Vec {
  const length = Math.hypot(a[0], a[1])
  return length === 0 ? [0, 0] : [a[0] / length, a[1] / length]
}

// Turns the vector a quarter turn: the normal of a direction
function perpendicular(a: Vec): Vec {
  return [-a[1], a[0]]
}

function rotate(a: Vec, angle: number): Vec {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return [a[0] * cos - a[1] * sin, a[0] * sin + a[1] * cos]
}

function lerp(a: Vec, b: Vec, t: number): Vec {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
