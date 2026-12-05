import type { Point, RectInit, Size } from "../geometry/types"
import { hasEdge, isCorner, type HandlePlacement } from "./handle"

// a handle on the middle of a side, not a corner
const isSideX = (h: HandlePlacement) => h === "e" || h === "w"
const isSideY = (h: HandlePlacement) => h === "n" || h === "s"

/* -----------------------------------------------------------------------------
 * Options
 * ---------------------------------------------------------------------------*/

export interface MoveOptions {
  /** Containing boundary rect. Move is unconstrained if omitted. */
  boundary?: RectInit | undefined
  /** The grid the box's position lands on. Default: 1 (no snapping). */
  gridSize?: number | undefined
}

export interface ResizeOptions {
  /** Containing boundary rect. Resize is unconstrained if omitted. */
  boundary?: RectInit | undefined
  /** Minimum allowed size. */
  minSize?: Size | undefined
  /** Maximum allowed size. */
  maxSize?: Size | undefined
  /** Fixed width/height ratio. Omit for free resize. */
  aspectRatio?: number | undefined
  /** Scale from the opposite corner ("extent") or center ("center"). Default: "extent". */
  origin?: "extent" | "center" | undefined
  /** The grid the moving edges land on. Default: 1 (no snapping). */
  gridSize?: number | undefined
}

/* -----------------------------------------------------------------------------
 * Internal helpers
 * ---------------------------------------------------------------------------*/

const { min, max, abs, round } = Math
const clamp = (v: number, lo: number, hi: number): number => min(max(v, lo), hi)

// without a grid, fractional positions pass through untouched
const snapToGrid = (value: number, grid: number) => (grid > 1 ? round(value / grid) * grid : value)

interface Edges {
  left: number
  top: number
  right: number
  bottom: number
}

interface Limits {
  minW: number
  minH: number
  maxW: number
  maxH: number
}

function resolveLimits(opts: ResizeOptions): Limits {
  const minW = opts.minSize?.width ?? 0
  const minH = opts.minSize?.height ?? 0
  let maxW = opts.maxSize?.width ?? Infinity
  let maxH = opts.maxSize?.height ?? Infinity

  if (opts.boundary) {
    if (Number.isFinite(maxW)) maxW = min(maxW, opts.boundary.width)
    else maxW = opts.boundary.width
    if (Number.isFinite(maxH)) maxH = min(maxH, opts.boundary.height)
    else maxH = opts.boundary.height
  }

  return { minW: max(0, minW), minH: max(0, minH), maxW: max(minW, maxW), maxH: max(minH, maxH) }
}

function resolveLimitsWithAspect(limits: Limits, boundary: RectInit | undefined, ar: number): Limits {
  let { minW, minH, maxW, maxH } = limits
  const bw = boundary?.width ?? Infinity
  const bh = boundary?.height ?? Infinity

  const minWa = max(minW, minH * ar)
  const minHa = minWa / ar
  minW = min(minWa, bw)
  minH = min(minHa, bh)

  let cmw = min(maxW, maxH * ar, bw)
  let cmh = cmw / ar
  if (cmh > maxH || cmh > bh) {
    cmh = min(maxH, bh)
    cmw = cmh * ar
  }
  maxW = max(minW, min(cmw, bw))
  maxH = max(minH, min(cmh, bh))

  return { minW, minH, maxW, maxH }
}

function applyDelta(edges: Edges, delta: Point, handle: HandlePlacement, limits: Limits, boundary?: RectInit): Edges {
  let { left, top, right, bottom } = edges
  const { minW, minH, maxW, maxH } = limits

  if (hasEdge(handle, "w")) {
    const lo = boundary ? max(boundary.x, right - maxW) : right - maxW
    const hi = right - minW
    left = clamp(left + delta.x, lo, hi)
  }

  if (hasEdge(handle, "e")) {
    const lo = left + minW
    const hi = boundary ? min(boundary.x + boundary.width, left + maxW) : left + maxW
    right = clamp(right + delta.x, lo, hi)
  }

  if (hasEdge(handle, "n")) {
    const lo = boundary ? max(boundary.y, bottom - maxH) : bottom - maxH
    const hi = bottom - minH
    top = clamp(top + delta.y, lo, hi)
  }

  if (hasEdge(handle, "s")) {
    const lo = top + minH
    const hi = boundary ? min(boundary.y + boundary.height, top + maxH) : top + maxH
    bottom = clamp(bottom + delta.y, lo, hi)
  }

  return { left, top, right, bottom }
}

/* -----------------------------------------------------------------------------
 * Aspect ratio enforcement
 * ---------------------------------------------------------------------------*/

function clampAspectSize(wHint: number, hHint: number, ar: number, lim: Limits, bw: number, bh: number): Size {
  const fromHeight = (h: number): Size => {
    const w = clamp(h * ar, lim.minW, min(lim.maxW, bw))
    return { width: w, height: w / ar }
  }

  const tryWidth = (value: number): Size => {
    let w = clamp(value, lim.minW, min(lim.maxW, bw))
    let h = w / ar

    if (h < lim.minH) ({ width: w, height: h } = fromHeight(lim.minH))
    if (h > min(lim.maxH, bh)) ({ width: w, height: h } = fromHeight(min(lim.maxH, bh)))
    if (h > bh) {
      ;({ width: w, height: h } = fromHeight(bh))
      if (h < lim.minH) ({ width: w, height: h } = fromHeight(lim.minH))
    }

    return { width: w, height: h }
  }

  const tryHeight = (value: number): Size => {
    let h = clamp(value, lim.minH, min(lim.maxH, bh))
    let w = clamp(h * ar, lim.minW, min(lim.maxW, bw))
    let ah = w / ar

    if (ah < lim.minH) ({ width: w, height: ah } = fromHeight(lim.minH))
    if (ah > min(lim.maxH, bh)) ({ width: w, height: ah } = fromHeight(min(lim.maxH, bh)))
    if (w > bw) {
      w = bw
      ah = w / ar
      if (ah > min(lim.maxH, bh)) ({ width: w, height: ah } = fromHeight(min(lim.maxH, bh)))
      if (ah < lim.minH) ({ width: w, height: ah } = fromHeight(lim.minH))
    }

    return { width: w, height: ah }
  }

  const byW = tryWidth(wHint)
  const byH = tryHeight(hHint)
  const dw = abs(byW.width - wHint) + abs(byW.height - hHint)
  const dh = abs(byH.width - wHint) + abs(byH.height - hHint)
  return dh < dw ? byH : byW
}

function enforceAspect(edges: Edges, handle: HandlePlacement, ar: number, lim: Limits, boundary?: RectInit): Edges {
  const { left, top, right, bottom } = edges
  const bw = boundary?.width ?? Infinity
  const bh = boundary?.height ?? Infinity
  const bx = boundary?.x ?? 0
  const by = boundary?.y ?? 0

  if (isCorner(handle)) {
    let w = right - left
    let h = w / ar

    if (h > bottom - top || (boundary && (top + h > by + bh || left + w > bx + bw))) {
      h = bottom - top
      w = h * ar
    }

    const s = clampAspectSize(w, h, ar, lim, bw, bh)
    w = s.width
    h = s.height

    if (hasEdge(handle, "e") && hasEdge(handle, "s")) {
      return { left, top, right: left + w, bottom: top + h }
    }
    if (hasEdge(handle, "e") && hasEdge(handle, "n")) {
      return { left, top: bottom - h, right: left + w, bottom }
    }
    if (hasEdge(handle, "w") && hasEdge(handle, "s")) {
      return { left: right - w, top, right, bottom: top + h }
    }
    return { left: right - w, top: bottom - h, right, bottom }
  }

  if (isSideX(handle)) {
    const centerY = (top + bottom) / 2
    let w = right - left
    let h = w / ar

    const s = clampAspectSize(w, h, ar, lim, bw, bh)
    w = s.width
    h = s.height

    const halfH = h / 2
    let newTop = centerY - halfH
    let newBottom = centerY + halfH

    if (boundary) {
      if (newTop < by) {
        newTop = by
        newBottom = newTop + h
      }
      if (newBottom > by + bh) {
        newBottom = by + bh
        newTop = newBottom - h
      }
    }

    return {
      left: hasEdge(handle, "e") ? left : right - w,
      top: newTop,
      right: hasEdge(handle, "e") ? left + w : right,
      bottom: newBottom,
    }
  }

  if (isSideY(handle)) {
    const centerX = (left + right) / 2
    let h = bottom - top
    let w = h * ar

    const s = clampAspectSize(w, h, ar, lim, bw, bh)
    w = s.width
    h = s.height

    const halfW = w / 2
    let newLeft = centerX - halfW
    let newRight = centerX + halfW

    if (boundary) {
      if (newLeft < bx) {
        newLeft = bx
        newRight = newLeft + w
      }
      if (newRight > bx + bw) {
        newRight = bx + bw
        newLeft = newRight - w
      }
    }

    return {
      left: newLeft,
      top: hasEdge(handle, "s") ? top : bottom - h,
      right: newRight,
      bottom: hasEdge(handle, "s") ? top + h : bottom,
    }
  }

  return edges
}

/* -----------------------------------------------------------------------------
 * Public API: centerIn / centerOn
 * ---------------------------------------------------------------------------*/

/**
 * Compute the position that centers a `size` within a boundary rect.
 */
export function centerIn(size: Size, boundary: RectInit): Point {
  return {
    x: boundary.x + max(0, (boundary.width - size.width) / 2),
    y: boundary.y + max(0, (boundary.height - size.height) / 2),
  }
}

/**
 * Center a rect (given by size) on a point, then clamp within a boundary.
 */
export function centerOn(size: Size, center: Point, boundary: RectInit): Point {
  const pos = {
    x: center.x - size.width / 2,
    y: center.y - size.height / 2,
  }
  return {
    x: clamp(pos.x, boundary.x, boundary.x + boundary.width - size.width),
    y: clamp(pos.y, boundary.y, boundary.y + boundary.height - size.height),
  }
}

/* -----------------------------------------------------------------------------
 * Public API: clampBetween
 * ---------------------------------------------------------------------------*/

/**
 * Clamp a point's x/y independently between a min and max point.
 * Useful for constraining offsets, positions, or pan values.
 */
export function clampBetween(point: Point, minPoint: Point, maxPoint: Point): Point {
  return {
    x: clamp(point.x, minPoint.x, maxPoint.x),
    y: clamp(point.y, minPoint.y, maxPoint.y),
  }
}

/* -----------------------------------------------------------------------------
 * Public API: moveBox
 * ---------------------------------------------------------------------------*/

/**
 * Compute a new rect after moving by a pointer delta.
 * Snaps the position to the grid and clamps it within the boundary.
 */
export function moveBox(rect: RectInit, delta: Point, options: MoveOptions = {}): RectInit {
  const { boundary, gridSize = 1 } = options

  let x = snapToGrid(rect.x + delta.x, gridSize)
  let y = snapToGrid(rect.y + delta.y, gridSize)

  if (boundary) {
    x = clamp(x, boundary.x, boundary.x + boundary.width - rect.width)
    y = clamp(y, boundary.y, boundary.y + boundary.height - rect.height)
  }

  return { x, y, width: rect.width, height: rect.height }
}

/* -----------------------------------------------------------------------------
 * Public API: resizeBox
 * ---------------------------------------------------------------------------*/

export type FitBoxOptions = Pick<ResizeOptions, "boundary" | "minSize" | "maxSize" | "aspectRatio">

/**
 * Pulls a box back inside its rules after its surroundings change, like a boundary that shrinks:
 * the size first (limits, boundary, ratio), then the position. A broken ratio shrinks to fit inside the box.
 */
export function fitBox(box: RectInit, options: FitBoxOptions = {}): RectInit {
  const { boundary, aspectRatio } = options
  const limits = resolveLimits(options)

  let size: Size
  if (aspectRatio != null && aspectRatio > 0) {
    const arLimits = resolveLimitsWithAspect(limits, boundary, aspectRatio)
    const bw = boundary?.width ?? Infinity
    const bh = boundary?.height ?? Infinity
    const width = min(box.width, box.height * aspectRatio)
    size = clampAspectSize(width, width / aspectRatio, aspectRatio, arLimits, bw, bh)
  } else {
    size = { width: clamp(box.width, limits.minW, limits.maxW), height: clamp(box.height, limits.minH, limits.maxH) }
  }

  if (!boundary) return { x: box.x, y: box.y, ...size }

  const x = clamp(box.x, boundary.x, max(boundary.x, boundary.x + boundary.width - size.width))
  const y = clamp(box.y, boundary.y, max(boundary.y, boundary.y + boundary.height - size.height))
  return { x, y, ...size }
}

/**
 * Compute a new rect after resizing via a handle drag.
 * Handles size limits, boundary containment, aspect ratio, and scaling origin.
 */
export function resizeBox(
  rect: RectInit,
  delta: Point,
  handle: HandlePlacement,
  options: ResizeOptions = {},
): RectInit {
  const { boundary, aspectRatio, origin = "extent", gridSize = 1 } = options

  const baseLimits = resolveLimits(options)

  // the moving edges land on grid lines, not just move in whole steps
  const rectRight = rect.x + rect.width
  const rectBottom = rect.y + rect.height
  const snapped = {
    x: hasEdge(handle, "w")
      ? snapToGrid(rect.x + delta.x, gridSize) - rect.x
      : hasEdge(handle, "e")
        ? snapToGrid(rectRight + delta.x, gridSize) - rectRight
        : delta.x,
    y: hasEdge(handle, "n")
      ? snapToGrid(rect.y + delta.y, gridSize) - rect.y
      : hasEdge(handle, "s")
        ? snapToGrid(rectBottom + delta.y, gridSize) - rectBottom
        : delta.y,
  }
  const effectiveDelta = origin === "center" ? { x: snapped.x * 2, y: snapped.y * 2 } : snapped

  // Step 1: Apply delta to edges with size constraints
  let edges = applyDelta(
    { left: rect.x, top: rect.y, right: rect.x + rect.width, bottom: rect.y + rect.height },
    effectiveDelta,
    handle,
    baseLimits,
    boundary,
  )

  // Step 2: Enforce aspect ratio
  if (aspectRatio != null && aspectRatio > 0) {
    const arLimits = resolveLimitsWithAspect(baseLimits, boundary, aspectRatio)
    edges = enforceAspect(edges, handle, aspectRatio, arLimits, boundary)
  }

  let { left, top, right, bottom } = edges

  // Step 3: Re-center for center origin
  if (origin === "center") {
    const cx = rect.x + rect.width / 2
    const cy = rect.y + rect.height / 2
    const w = right - left
    const h = bottom - top
    left = cx - w / 2
    top = cy - h / 2
    right = cx + w / 2
    bottom = cy + h / 2

    if (boundary) {
      if (left < boundary.x) {
        right += boundary.x - left
        left = boundary.x
      }
      if (right > boundary.x + boundary.width) {
        left -= right - (boundary.x + boundary.width)
        right = boundary.x + boundary.width
      }
      if (top < boundary.y) {
        bottom += boundary.y - top
        top = boundary.y
      }
      if (bottom > boundary.y + boundary.height) {
        top -= bottom - (boundary.y + boundary.height)
        bottom = boundary.y + boundary.height
      }
    }
  }

  // Step 4: Final safety clamp
  if (boundary) {
    const maxLeft = max(boundary.x, boundary.x + boundary.width - baseLimits.minW)
    const maxTop = max(boundary.y, boundary.y + boundary.height - baseLimits.minH)
    left = clamp(left, boundary.x, maxLeft)
    top = clamp(top, boundary.y, maxTop)
    right = clamp(right, left + baseLimits.minW, min(boundary.x + boundary.width, left + baseLimits.maxW))
    bottom = clamp(bottom, top + baseLimits.minH, min(boundary.y + boundary.height, top + baseLimits.maxH))
  }

  return { x: left, y: top, width: right - left, height: bottom - top }
}
