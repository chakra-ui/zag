import { getNativeEvent } from "./event"
import { isMac } from "./platform"
import type { EventKeyOptions } from "./types"

export function isComposingEvent(event: any) {
  return getNativeEvent(event).isComposing || event.keyCode === 229
}

export function isCtrlOrMetaKey(e: Pick<KeyboardEvent, "ctrlKey" | "metaKey">) {
  if (isMac()) return e.metaKey
  return e.ctrlKey
}

// Caps Lock reports "A". Shift and Alt make it a different shortcut
export function isSelectAllKey(e: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey">) {
  return (e.key === "a" || e.key === "A") && isCtrlOrMetaKey(e) && !e.shiftKey && !e.altKey
}

export function isPrintableKey(e: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey">): boolean {
  return e.key.length === 1 && !e.ctrlKey && !e.metaKey
}

export const isModifierKey = (e: Pick<KeyboardEvent, "ctrlKey" | "metaKey" | "altKey">) =>
  e.ctrlKey || e.altKey || e.metaKey

const keyMap: Record<string, string> = {
  Up: "ArrowUp",
  Down: "ArrowDown",
  Esc: "Escape",
  " ": "Space",
  ",": "Comma",
  Left: "ArrowLeft",
  Right: "ArrowRight",
}

const rtlKeyMap: Record<string, string> = {
  ArrowLeft: "ArrowRight",
  ArrowRight: "ArrowLeft",
}

export function getEventKey(event: Pick<KeyboardEvent, "key">, options: EventKeyOptions = {}) {
  const { dir = "ltr", orientation = "horizontal" } = options
  let key = event.key
  key = keyMap[key] ?? key
  const isRtl = dir === "rtl" && orientation === "horizontal"
  if (isRtl && key in rtlKeyMap) key = rtlKeyMap[key]
  return key
}

/** A step in a direction, or a jump to a bound */
export type EventMove = { direction: 1 | -1; size: "step" | "large" | "small" } | { bound: "min" | "max" }

export interface EventMoveOptions extends EventKeyOptions {
  /**
   * Which arrow keys move the value
   * @default "all"
   */
  arrows?: "all" | "horizontal" | "vertical" | undefined
}

/**
 * The move a key asks of a numeric control, as the slider and spinbutton patterns describe it:
 * arrows step (larger with Shift, smaller with Alt), Page keys take a large step, Home and End jump.
 */
export function getEventMove(
  event: Pick<KeyboardEvent, "key" | "shiftKey" | "altKey"> & { isComposing?: boolean },
  options: EventMoveOptions = {},
): EventMove | null {
  if (event.isComposing) return null
  const key = getEventKey(event, options)
  if (key === "Home") return { bound: "min" }
  if (key === "End") return { bound: "max" }
  if (key === "PageUp" || key === "PageDown") return { direction: key === "PageUp" ? 1 : -1, size: "large" }
  const { arrows = "all" } = options
  const vertical = arrows === "horizontal" ? 0 : key === "ArrowUp" ? 1 : key === "ArrowDown" ? -1 : 0
  const horizontal = arrows === "vertical" ? 0 : key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0
  const direction = vertical || horizontal
  if (!direction) return null
  return { direction, size: event.shiftKey ? "large" : event.altKey ? "small" : "step" }
}

const pageKeys = new Set(["PageUp", "PageDown"])
const arrowKeys = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"])

export function getEventStep(event: Pick<KeyboardEvent, "key" | "shiftKey">) {
  const isPageKey = pageKeys.has(event.key)
  const isSkipKey = isPageKey || (event.shiftKey && arrowKeys.has(event.key))
  return isSkipKey ? 10 : 1
}

export interface ModifierKeys {
  /**
   * Whether the meta key (Cmd on macOS) is pressed
   */
  metaKey: boolean
  /**
   * Whether the ctrl key is pressed
   */
  ctrlKey: boolean
  /**
   * Whether the shift key is pressed
   */
  shiftKey: boolean
  /**
   * Whether the alt key (Option on macOS) is pressed
   */
  altKey: boolean
}

export function getModifierKeys(event?: Partial<ModifierKeys> | null): ModifierKeys {
  return {
    metaKey: !!event?.metaKey,
    ctrlKey: !!event?.ctrlKey,
    shiftKey: !!event?.shiftKey,
    altKey: !!event?.altKey,
  }
}
