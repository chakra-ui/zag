import { warn } from "@zag-js/utils/guard"
import type { Edge, Orientation } from "./infinite-scroll.types"

export interface RootMarginOptions {
  offset: number | string
  orientation: Orientation
  edge: Edge
  dir: "ltr" | "rtl"
}

export function toMarginValue(offset: number | string): string {
  if (typeof offset !== "number") return offset
  warn(
    offset > 10,
    `[zag-js/infinite-scroll] \`offset={${offset}}\` means ${offset} viewports, not pixels. Did you mean \`offset="${offset}px"\`?`,
  )
  return `${offset * 100}%`
}

/**
 * Expands only the leading edge of the observer root. Expanding all four sides
 * causes cross-axis false positives on horizontal scrollers.
 */
export function getRootMargin(options: RootMarginOptions): string {
  const { orientation, edge, dir } = options
  const margin = toMarginValue(options.offset)

  if (orientation === "vertical") {
    return edge === "end" ? `0px 0px ${margin} 0px` : `${margin} 0px 0px 0px`
  }

  const atRightEdge = dir === "rtl" ? edge === "start" : edge === "end"
  return atRightEdge ? `0px ${margin} 0px 0px` : `0px 0px 0px ${margin}`
}
