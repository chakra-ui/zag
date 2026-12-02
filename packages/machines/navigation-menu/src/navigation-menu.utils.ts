import type { BindableContext, BindableRefs, PropFn } from "@zag-js/core"
import { nextIndex, prevIndex } from "@zag-js/utils/array"
import type { NavigationMenuSchema } from "./navigation-menu.types"

export function setCloseTimeout(
  refs: BindableRefs<NavigationMenuSchema>,
  context: BindableContext<NavigationMenuSchema>,
  prop: PropFn<NavigationMenuSchema>,
) {
  clearCloseTimeout(refs)

  const closeTimeoutId = window.setTimeout(() => {
    refs.set("valueChangeReason", "trigger-hover")
    context.set("value", "")
    context.set("activationDirection", "none")
  }, prop("closeDelay"))

  refs.set("closeTimeoutId", closeTimeoutId)
}

export function clearCloseTimeout(refs: BindableRefs<NavigationMenuSchema>) {
  const closeTimeoutId = refs.get("closeTimeoutId")
  if (closeTimeoutId) {
    clearTimeout(closeTimeoutId)
    refs.set("closeTimeoutId", null)
  }
}

export function setOpenTimeout(refs: BindableRefs<NavigationMenuSchema>, value: string, timeoutId: number) {
  const openTimeoutIds = refs.get("openTimeoutIds")
  refs.set("openTimeoutIds", {
    ...openTimeoutIds,
    [value]: timeoutId,
  })
}

export function clearOpenTimeout(refs: BindableRefs<NavigationMenuSchema>, value: string) {
  const openTimeoutIds = refs.get("openTimeoutIds")
  const timeoutId = openTimeoutIds[value]
  if (timeoutId) {
    clearTimeout(timeoutId)
    // Remove the property by destructuring
    const { [value]: _, ...rest } = openTimeoutIds
    refs.set("openTimeoutIds", rest)
  }
}

export function clearAllOpenTimeouts(refs: BindableRefs<NavigationMenuSchema>) {
  const openTimeoutIds = refs.get("openTimeoutIds")
  Object.values(openTimeoutIds).forEach((timeoutId) => {
    if (timeoutId) clearTimeout(timeoutId)
  })
  refs.set("openTimeoutIds", {})
}

/** Moves between elements with the arrow keys, Home and End */
export interface NavigateOptions {
  key?: string
  orientation?: "both" | "vertical" | "horizontal"
  loop?: boolean
  dir?: "ltr" | "rtl"
}

export function navigate<T extends HTMLElement>(
  items: T[],
  current: T | null,
  options: NavigateOptions = {},
): T | null {
  if (!current) return null

  const { orientation = "both", loop = true, dir = "ltr", key } = options

  if (!items.length || !key) return null
  const isVertical = key === "ArrowUp" || key === "ArrowDown"
  const isHorizontal = key === "ArrowLeft" || key === "ArrowRight"

  if (!isVertical && !isHorizontal && key !== "Home" && key !== "End") return null
  if ((orientation === "vertical" && isHorizontal) || (orientation === "horizontal" && isVertical)) return null

  if (key === "Home") return items[0] || null
  if (key === "End") return items[items.length - 1] || null

  const idx = items.indexOf(current)
  if (idx === -1) return null

  // down, and the reading direction, go forward
  const isForward = isVertical ? key === "ArrowDown" : dir === "ltr" ? key === "ArrowRight" : key === "ArrowLeft"

  const nextIdx = isForward ? nextIndex(items, idx, { loop }) : prevIndex(items, idx, { loop })
  return items[nextIdx] || null
}
