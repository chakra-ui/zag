import { noop } from "@zag-js/utils/functions"
import { getWindow } from "./node"

export const MAX_Z_INDEX = 2147483647

const styleCache = new WeakMap<Element, CSSStyleDeclaration>()

export function getComputedStyle(el: Element) {
  if (!styleCache.has(el)) {
    styleCache.set(el, getWindow(el).getComputedStyle(el))
  }
  return styleCache.get(el)!
}

export function setStyle(el: HTMLElement | null | undefined, style: Partial<CSSStyleDeclaration>) {
  if (!el) return noop
  const prev = Object.keys(style).reduce<Record<string, string>>((acc, key) => {
    // camelCase keys: `getPropertyValue` only reads kebab-case
    acc[key] = (el.style as any)[key] ?? ""
    return acc
  }, {})
  if (isEqual(prev, style)) return noop
  Object.assign(el.style, style)
  return () => {
    Object.assign(el.style, prev)
    if (el.style.length === 0) {
      el.removeAttribute("style")
    }
  }
}

export function setStyleProperty(el: HTMLElement | null | undefined, prop: string, value: string) {
  if (!el) return noop
  const prev = el.style.getPropertyValue(prop)
  if (prev === value) return noop
  el.style.setProperty(prop, value)
  return () => {
    el.style.setProperty(prop, prev)
    if (el.style.length === 0) {
      el.removeAttribute("style")
    }
  }
}

function isEqual(a: Record<string, any>, b: Record<string, any>): boolean {
  return Object.keys(a).every((key) => a[key] === b[key])
}

export const visuallyHiddenStyle = {
  border: "0",
  clip: "rect(0 0 0 0)",
  height: "1px",
  margin: "-1px",
  overflow: "hidden",
  padding: "0",
  position: "absolute",
  width: "1px",
  whiteSpace: "nowrap",
  wordWrap: "normal",
} as const
