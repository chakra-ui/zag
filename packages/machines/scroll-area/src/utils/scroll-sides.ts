import type { ScrollRecord } from "../scroll-area.types"

type EdgeThreshold = number | Partial<ScrollRecord<number>> | undefined

function getEdgeThresholds(value: EdgeThreshold): ScrollRecord<number> {
  if (value == null) return { top: 1, right: 1, bottom: 1, left: 1 }
  if (typeof value === "number") return { top: value, right: value, bottom: value, left: value }
  return { top: value.top ?? 1, right: value.right ?? 1, bottom: value.bottom ?? 1, left: value.left ?? 1 }
}

export function getScrollSides(node: HTMLElement, dir?: "ltr" | "rtl", edgeThreshold?: EdgeThreshold) {
  const scrollTop = node.scrollTop
  const scrollLeft = node.scrollLeft
  const isRtl = dir === "rtl"

  // Small threshold to account for sub-pixel rendering differences
  const threshold = 1
  const edge = getEdgeThresholds(edgeThreshold)

  // Determine if there's actual scrollable content in each direction
  const hasVerticalScroll = node.scrollHeight - node.clientHeight > threshold
  const hasHorizontalScroll = node.scrollWidth - node.clientWidth > threshold

  const maxScrollLeft = node.scrollWidth - node.clientWidth
  const maxScrollTop = node.scrollHeight - node.clientHeight

  let atLeft = false
  let atRight = false
  let atTop = false
  let atBottom = false

  // Only calculate horizontal sides if there's horizontal overflow
  if (hasHorizontalScroll) {
    if (isRtl) {
      // Handle RTL scroll position detection
      if (scrollLeft <= 0) {
        // Chrome/Safari RTL behavior (negative scrollLeft)
        atLeft = Math.abs(scrollLeft) >= maxScrollLeft - edge.left
        atRight = Math.abs(scrollLeft) <= edge.right
      } else {
        // Firefox RTL behavior (positive scrollLeft)
        atLeft = scrollLeft <= edge.left
        atRight = scrollLeft >= maxScrollLeft - edge.right
      }
    } else {
      // Standard LTR behavior
      atLeft = scrollLeft <= edge.left
      atRight = scrollLeft >= maxScrollLeft - edge.right
    }
  }

  // Only calculate vertical sides if there's vertical overflow
  if (hasVerticalScroll) {
    atTop = scrollTop <= edge.top
    atBottom = scrollTop >= maxScrollTop - edge.bottom
  }

  return {
    top: atTop,
    right: atRight,
    bottom: atBottom,
    left: atLeft,
  }
}
