import type { Service } from "@zag-js/core"
import { getElementText, query } from "@zag-js/dom-query"
import { toPx } from "@zag-js/utils/number"
import type { Style } from "@zag-js/types"
import { parts } from "./toast.anatomy"
import type {
  Placement,
  SwipeDirection,
  ToastGroupSchema,
  ToastGroupService,
  ToastHeight,
  ToastSchema,
  Type,
} from "./toast.types"

export const defaultTimeouts: Record<Type, number> = {
  info: 5000,
  error: 5000,
  success: 2000,
  loading: Infinity,
  warning: 5000,
  DEFAULT: 5000,
}

export function getToastDuration(duration: number | undefined, type: Type) {
  return duration ?? defaultTimeouts[type] ?? defaultTimeouts.DEFAULT
}

const getOffsets = (offsets: string | Record<"left" | "right" | "bottom" | "top", string>) =>
  typeof offsets === "string" ? { left: offsets, right: offsets, bottom: offsets, top: offsets } : offsets

export function getGroupPlacementStyle(service: ToastGroupService, placement: Placement): Style {
  const { prop, computed, context } = service
  const { offsets, gap } = prop("store").attrs

  const heights = context.get("heights")
  const computedOffset = getOffsets(offsets)

  const rtl = prop("dir") === "rtl"
  const computedPlacement = placement
    .replace("-start", rtl ? "-right" : "-left")
    .replace("-end", rtl ? "-left" : "-right")

  const isRighty = computedPlacement.includes("right")
  const isLefty = computedPlacement.includes("left")

  const styles: Style = {
    position: "fixed",
    pointerEvents: computed("count") > 0 ? undefined : "none",
    display: "flex",
    flexDirection: "column",
    "--gap": toPx(gap),
    "--viewport-offset-left": computedOffset.left,
    "--viewport-offset-right": computedOffset.right,
    "--viewport-offset-top": computedOffset.top,
    "--viewport-offset-bottom": computedOffset.bottom,
  }

  // Unset until measured: a 0px height would be clamped by `min-height`, then animate to the real one
  const firstHeight = heights[0]?.height
  if (firstHeight) styles["--first-height"] = toPx(firstHeight)

  let alignItems: Style["alignItems"] = "center"
  if (isRighty) alignItems = "flex-end"
  if (isLefty) alignItems = "flex-start"

  styles.alignItems = alignItems

  if (computedPlacement.includes("top")) {
    const offset = computedOffset.top
    styles.top = `max(env(safe-area-inset-top, 0px), ${offset})`
  }

  if (computedPlacement.includes("bottom")) {
    const offset = computedOffset.bottom
    styles.bottom = `max(env(safe-area-inset-bottom, 0px), ${offset})`
  }

  if (!computedPlacement.includes("left")) {
    const offset = computedOffset.right
    styles.insetInlineEnd = `calc(env(safe-area-inset-right, 0px) + ${offset})`
  }

  if (!computedPlacement.includes("right")) {
    const offset = computedOffset.left
    styles.insetInlineStart = `calc(env(safe-area-inset-left, 0px) + ${offset})`
  }

  return styles
}

export function getPlacementStyle(service: Service<ToastSchema>, visible: boolean): Style {
  const { prop, context, computed } = service

  const parent = prop("parent")
  const placement = parent.computed("placement")

  const [side] = placement.split("-")

  const mounted = context.get("mounted")

  const height = computed("height")
  const frontmost = computed("frontmost")
  const sibling = !frontmost

  const stacked = prop("parent").state.matches("stack")
  const overlap = !stacked
  const type = prop("type")

  const totalDuration = getToastDuration(prop("duration"), type)
  const duration = type === "loading" || !Number.isFinite(totalDuration) ? Number.MAX_SAFE_INTEGER : totalDuration
  const offset = computed("offset")

  const swipeOffset = context.get("swipeOffset")
  // Dismissed by a swipe: leave the way it was thrown instead of the default exit
  const swipedOut = !visible ? context.get("swipeDirection") : null
  const exiting = !visible && !swipedOut

  const styles: Style = {
    position: "absolute",
    pointerEvents: "auto",
    "--opacity": "0",
    "--remove-delay": `${prop("removeDelay")}ms`,
    "--duration": `${duration}ms`,
    "--initial-height": toPx(height),
    "--offset": toPx(offset),
    "--index": prop("index"),
    "--z-index": computed("zIndex"),
    "--lift-amount": "calc(var(--lift) * var(--gap))",
    "--y": "100%",
    "--x": "0px",
    "--swipe-x": toPx(swipeOffset.x),
    "--swipe-y": toPx(swipeOffset.y),
  }

  const assign = (overrides: Style) => Object.assign(styles, overrides)

  if (side === "top") {
    //
    assign({
      top: "0",
      "--sign": "-1",
      "--y": "-100%",
      "--lift": "1",
    })
    //
  } else if (side === "bottom") {
    //
    assign({
      bottom: "0",
      "--sign": "1",
      "--y": "100%",
      "--lift": "-1",
    })
  }

  if (mounted) {
    assign({
      "--y": "0",
      "--opacity": "1",
    })

    if (stacked) {
      assign({
        "--y": "calc(var(--lift) * var(--offset))",
        "--height": "var(--initial-height)",
      })
    }
  }

  if (!visible) {
    assign({
      "--opacity": "0",
      pointerEvents: "none",
    })
  }

  if (sibling && overlap) {
    assign({
      "--base-scale": "var(--index) * 0.05 + 1",
      "--y": "calc(var(--lift-amount) * var(--index))",
      "--scale": "calc(-1 * var(--base-scale))",
      "--height": "var(--first-height)",
    })

    if (exiting) {
      assign({
        "--y": "calc(var(--sign) * 40%)",
      })
    }
  }

  if (sibling && stacked && exiting) {
    assign({
      "--y": "calc(var(--lift) * var(--offset) + var(--lift) * -100%)",
    })
  }

  if (frontmost && exiting) {
    assign({
      "--y": "calc(var(--lift) * -100%)",
    })
  }

  const [throwX, throwY] = swipedOut ? swipeThrow[swipedOut] : ["0px", "0px"]
  assign({
    "--x": `calc(${styles["--x"]} + var(--swipe-x) + ${throwX})`,
    "--y": `calc(${styles["--y"]} + var(--swipe-y) + ${throwY})`,
  })

  return styles
}

const swipeThrow: Record<SwipeDirection, [string, string]> = {
  up: ["0px", "-100%"],
  down: ["0px", "100%"],
  left: ["-100%", "0px"],
  right: ["100%", "0px"],
}

export function getGhostBeforeStyle(service: Service<ToastSchema>, visible: boolean): Style {
  const { computed } = service
  const styles: Style = {
    position: "absolute",
    inset: "0",
    scale: "1 2",
    pointerEvents: visible ? "none" : "auto",
  }

  const assign = (overrides: Style) => Object.assign(styles, overrides)

  if (computed("frontmost") && !visible) {
    assign({
      height: "calc(var(--initial-height) + 80%)",
    })
  }

  return styles
}

export function getGhostAfterStyle(): Style {
  return {
    position: "absolute",
    left: "0",
    height: "calc(var(--gap) + 2px)",
    bottom: "100%",
    width: "100%",
  }
}

export function setHeight(parent: Service<ToastGroupSchema>, item: ToastHeight) {
  const { id, height } = item
  parent.context.set("heights", (prev) => {
    const existing = prev.find((i) => i.id === id)
    if (existing) {
      if (existing.height === height) return prev
      return prev.map((i) => (i.id === id ? { ...i, height } : i))
    }
    // Toasts mounted in the same flush measure in any order, so insert by `toasts` position
    const toasts = parent.context.get("toasts")
    const rank = (id: string) => toasts.findIndex((t) => t.id === id)
    const index = rank(id)
    let insertAt = prev.findIndex((i) => {
      const r = rank(i.id)
      return r === -1 || r > index
    })
    if (insertAt === -1) insertAt = prev.length
    return [...prev.slice(0, insertAt), { id, height }, ...prev.slice(insertAt)]
  })
}

/** Swipe toward the nearest edges: the placement's side, plus the aligned edge */
export function getDefaultSwipeDirections(placement: Placement, dir: "ltr" | "rtl" = "ltr"): SwipeDirection[] {
  const [side, align] = placement.split("-")
  const directions: SwipeDirection[] = [side === "top" ? "up" : "down"]
  if (align) {
    const towardEnd = align === "end"
    directions.push(towardEnd !== (dir === "rtl") ? "right" : "left")
  }
  return directions
}

/** Whether both directions on `direction`'s axis can dismiss */
export function isTwoWay(directions: SwipeDirection[], direction: SwipeDirection) {
  const pair: SwipeDirection[] = direction === "left" || direction === "right" ? ["left", "right"] : ["up", "down"]
  return pair.every((each) => directions.includes(each))
}

/** What a screen reader reads for a toast: its title and description, when they're text */
interface AnnouncedToast {
  title?: unknown
  description?: unknown
}

// Rich content is read from its rendered element
function getPartText(value: unknown, el: Element | null) {
  if (typeof value === "string") return value.trim()
  if (value == null || value === false || !el) return ""
  return getElementText(el)
}

export function getAnnouncement(toast: AnnouncedToast, rootEl?: HTMLElement | null) {
  const titleEl = query(rootEl, `[${parts.title.attr}]`)
  const descriptionEl = query(rootEl, `[${parts.description.attr}]`)
  return [getPartText(toast.title, titleEl), getPartText(toast.description, descriptionEl)].filter(Boolean).join(". ")
}

export function removeHeight(parent: Service<ToastGroupSchema>, id: string) {
  parent.context.set("heights", (prev) => {
    if (!prev.some((i) => i.id === id)) return prev
    return prev.filter((i) => i.id !== id)
  })
}
