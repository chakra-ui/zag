import { getPointsBounds } from "./rect"
import type { Point, RectInit, Size } from "./types"

/**
 * A 2D affine transform, laid out like CSS `matrix(a, b, c, d, e, f)`:
 * `x' = a·x + c·y + e`, `y' = b·x + d·y + f`.
 * Name each one for the spaces it maps between, like `screenToWorld`.
 */
export interface Matrix {
  a: number
  b: number
  c: number
  d: number
  e: number
  f: number
}

/* -----------------------------------------------------------------------------
 * Building
 * -----------------------------------------------------------------------------*/

const identity = (): Matrix => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 })

export const translateMatrix = (x: number, y: number): Matrix => ({ a: 1, b: 0, c: 0, d: 1, e: x, f: y })

/** Scales about `origin`, or about (0, 0) without one. */
export function scaleMatrix(sx: number, sy = sx, origin?: Point): Matrix {
  const m = { a: sx, b: 0, c: 0, d: sy, e: 0, f: 0 }
  return origin ? aboutOrigin(m, origin) : m
}

/** Rotates clockwise on screen, in degrees, about `origin`, or about (0, 0) without one. */
export function rotateMatrix(degrees: number, origin?: Point): Matrix {
  const [cos, sin] = cosSin(degrees)
  const m = { a: cos, b: sin, c: -sin, d: cos, e: 0, f: 0 }
  return origin ? aboutOrigin(m, origin) : m
}

/**
 * Combines transforms in CSS order: `composeMatrix(translateMatrix(…), rotateMatrix(…))` matches
 * `transform: translateMatrix(…) rotateMatrix(…)`, so the last one applies to the point first.
 */
export function composeMatrix(...matrices: Matrix[]): Matrix {
  return matrices.reduce(multiply, identity())
}

/** The transform that undoes `m`, or `null` when `m` flattens space (a zero scale). */
export function invertMatrix(m: Matrix): Matrix | null {
  const det = m.a * m.d - m.b * m.c
  if (det === 0 || !Number.isFinite(det)) return null
  return {
    a: m.d / det,
    b: -m.b / det,
    c: -m.c / det,
    d: m.a / det,
    e: (m.c * m.f - m.d * m.e) / det,
    f: (m.b * m.e - m.a * m.f) / det,
  }
}

/* -----------------------------------------------------------------------------
 * Applying
 * -----------------------------------------------------------------------------*/

export const applyMatrix = (m: Matrix, p: Point): Point => ({
  x: m.a * p.x + m.c * p.y + m.e,
  y: m.b * p.x + m.d * p.y + m.f,
})

/** The axis-aligned box around `rect` after `m`, like the bounds of a rotated shape. */
export function getTransformedBounds(m: Matrix, rect: RectInit): RectInit {
  const right = rect.x + rect.width
  const bottom = rect.y + rect.height
  return getPointsBounds([
    applyMatrix(m, { x: rect.x, y: rect.y }),
    applyMatrix(m, { x: right, y: rect.y }),
    applyMatrix(m, { x: right, y: bottom }),
    applyMatrix(m, { x: rect.x, y: bottom }),
  ])
}

export interface CropTransform {
  /** Clockwise, in degrees */
  rotation?: number | undefined
  flipX?: boolean | undefined
  flipY?: boolean | undefined
}

/**
 * Maps an image's own pixels into crop space: the image flipped, then rotated,
 * with its rotated box starting at (0, 0). `size` is the image's natural size.
 */
export function getCropMatrix(size: Size, transform: CropTransform = {}): Matrix {
  const rotation = transform.rotation ?? 0
  const turned = getTransformedBounds(rotateMatrix(rotation), { x: 0, y: 0, ...size })
  return composeMatrix(
    translateMatrix(turned.width / 2, turned.height / 2),
    rotateMatrix(rotation),
    scaleMatrix(transform.flipX ? -1 : 1, transform.flipY ? -1 : 1),
    translateMatrix(-size.width / 2, -size.height / 2),
  )
}

export const toCssMatrix = (m: Matrix): string => `matrix(${m.a}, ${m.b}, ${m.c}, ${m.d}, ${m.e}, ${m.f})`

/* -----------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------*/

function multiply(m1: Matrix, m2: Matrix): Matrix {
  return {
    a: m1.a * m2.a + m1.c * m2.b,
    b: m1.b * m2.a + m1.d * m2.b,
    c: m1.a * m2.c + m1.c * m2.d,
    d: m1.b * m2.c + m1.d * m2.d,
    e: m1.a * m2.e + m1.c * m2.f + m1.e,
    f: m1.b * m2.e + m1.d * m2.f + m1.f,
  }
}

const aboutOrigin = (m: Matrix, o: Point) => composeMatrix(translateMatrix(o.x, o.y), m, translateMatrix(-o.x, -o.y))

// exact at quarter turns, so 90° doesn't leave 6e-17 in every rect it touches
function cosSin(degrees: number): [number, number] {
  const turn = ((degrees % 360) + 360) % 360
  if (turn === 0) return [1, 0]
  if (turn === 90) return [0, 1]
  if (turn === 180) return [-1, 0]
  if (turn === 270) return [0, -1]
  const theta = (turn * Math.PI) / 180
  return [Math.cos(theta), Math.sin(theta)]
}
