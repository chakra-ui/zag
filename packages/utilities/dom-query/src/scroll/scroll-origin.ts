import { getComputedStyle } from "../style"

/** Whether scroll offsets along this axis run from a negative value to zero */
export function isScrollOriginAtEnd(el: HTMLElement, axis: "x" | "y"): boolean {
  const { direction, flexDirection, display } = getComputedStyle(el)
  const flex = display.includes("flex")
  if (axis === "y") return flex && flexDirection === "column-reverse"
  // RTL and row-reverse each flip the horizontal origin
  return (direction === "rtl") !== (flex && flexDirection === "row-reverse")
}
