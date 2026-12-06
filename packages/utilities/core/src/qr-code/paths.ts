import type { QrCodeGenerateResult, QrCodePathOptions, QrCodePaths, QrCodeRect, QrCodeShape } from "./types"
import { QrCodeDataType } from "./types"

/** SVG path data for the data modules and the corner markers, in module units */
export function getPaths(encoded: QrCodeGenerateResult, options: QrCodePathOptions = {}): QrCodePaths {
  const { shape = {}, border = 1, excavation = null } = options
  const { size } = encoded

  // Inverted codes have light finders, so draw every module as data
  if (options.invert) {
    return { pattern: getPatternPath(encoded, shape.pattern, null, false), finder: "", finderDot: "" }
  }

  const end = size - border - 7
  const origins = [
    [border, border],
    [end, border],
    [border, end],
  ]

  let finder = ""
  let finderDot = ""
  for (const [x, y] of origins) {
    finder += getFinderPath(x, y, shape.finder)
    finderDot += getShapePath(x + 2, y + 2, 3, 3, getRadius(shape.finderDot, 3))
  }

  return { pattern: getPatternPath(encoded, shape.pattern, excavation, true), finder, finderDot }
}

/* -----------------------------------------------------------------------------
 * Pattern
 * -----------------------------------------------------------------------------*/

function getPatternPath(
  encoded: QrCodeGenerateResult,
  shape: QrCodeShape = "square",
  excavation: QrCodeRect | null,
  skipFinders: boolean,
) {
  const { size, data, types } = encoded

  const isDark = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= size || y >= size || !data[y][x]) return false
    if (skipFinders && types[y][x] === QrCodeDataType.Position) return false
    return !excavation || !isInside(x, y, excavation)
  }

  let path = ""

  for (let y = 0; y < size; y++) {
    let x = 0
    while (x < size) {
      if (!isDark(x, y)) {
        x++
        continue
      }

      if (shape === "circle") {
        path += getCirclePath(x + 0.5, y + 0.5, 0.5)
        x++
        continue
      }

      // One rectangle per horizontal run of dark modules
      const start = x
      while (isDark(x, y)) x++

      if (shape === "square") {
        path += `M${start} ${y}h${x - start}v1h${start - x}z`
        continue
      }

      // Round the run's outer corners where nothing sits above or below
      const last = x - 1
      path += getRoundedRunPath(start, y, x - start, {
        topLeft: !isDark(start, y - 1),
        topRight: !isDark(last, y - 1),
        bottomRight: !isDark(last, y + 1),
        bottomLeft: !isDark(start, y + 1),
      })
    }
  }

  return path
}

function isInside(x: number, y: number, rect: QrCodeRect) {
  return x + 1 > rect.x && x < rect.x + rect.width && y + 1 > rect.y && y < rect.y + rect.height
}

interface Corners {
  topLeft: boolean
  topRight: boolean
  bottomRight: boolean
  bottomLeft: boolean
}

function getRoundedRunPath(x: number, y: number, width: number, corners: Corners) {
  const r = 0.5
  const tl = corners.topLeft ? r : 0
  const tr = corners.topRight ? r : 0
  const br = corners.bottomRight ? r : 0
  const bl = corners.bottomLeft ? r : 0

  let path = `M${x + tl} ${y}H${x + width - tr}`
  if (tr) path += `a${r} ${r} 0 0 1 ${r} ${r}`
  path += `V${y + 1 - br}`
  if (br) path += `a${r} ${r} 0 0 1 ${-r} ${r}`
  path += `H${x + bl}`
  if (bl) path += `a${r} ${r} 0 0 1 ${-r} ${-r}`
  path += `V${y + tl}`
  if (tl) path += `a${r} ${r} 0 0 1 ${r} ${-r}`
  return path + "z"
}

/* -----------------------------------------------------------------------------
 * Finder patterns
 * -----------------------------------------------------------------------------*/

// A 7x7 ring with a 5x5 hole. The hole winds the other way, so it stays empty with the default `nonzero` fill.
function getFinderPath(x: number, y: number, shape: QrCodeShape = "square") {
  const outer = getShapePath(x, y, 7, 7, getRadius(shape, 7))
  const inner = getShapePath(x + 1, y + 1, 5, 5, getRadius(shape, 5), false)
  return outer + inner
}

function getRadius(shape: QrCodeShape = "square", side: number) {
  if (shape === "circle") return side / 2
  if (shape === "rounded") return side / 3.5
  return 0
}

function getShapePath(x: number, y: number, width: number, height: number, r: number, clockwise = true) {
  if (r * 2 >= width) return getCirclePath(x + width / 2, y + height / 2, width / 2, clockwise)

  if (!clockwise) {
    return (
      `M${x} ${y + r}v${height - r * 2}` +
      (r ? `a${r} ${r} 0 0 0 ${r} ${r}` : "") +
      `h${width - r * 2}` +
      (r ? `a${r} ${r} 0 0 0 ${r} ${-r}` : "") +
      `v${r * 2 - height}` +
      (r ? `a${r} ${r} 0 0 0 ${-r} ${-r}` : "") +
      `h${r * 2 - width}` +
      (r ? `a${r} ${r} 0 0 0 ${-r} ${r}` : "") +
      "z"
    )
  }

  if (!r) return `M${x} ${y}h${width}v${height}h${-width}z`
  return (
    `M${x + r} ${y}h${width - r * 2}a${r} ${r} 0 0 1 ${r} ${r}` +
    `v${height - r * 2}a${r} ${r} 0 0 1 ${-r} ${r}` +
    `h${r * 2 - width}a${r} ${r} 0 0 1 ${-r} ${-r}` +
    `v${r * 2 - height}a${r} ${r} 0 0 1 ${r} ${-r}z`
  )
}

function getCirclePath(cx: number, cy: number, r: number, clockwise = true) {
  const sweep = clockwise ? 1 : 0
  return `M${cx - r} ${cy}a${r} ${r} 0 1 ${sweep} ${r * 2} 0a${r} ${r} 0 1 ${sweep} ${-r * 2} 0z`
}
