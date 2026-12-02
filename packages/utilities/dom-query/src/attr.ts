import { noop } from "@zag-js/utils/functions"
import { escapeSelectorValue } from "./query"
import type { Booleanish } from "./types"

export const dataAttr = (guard: boolean | undefined) => (guard ? "" : undefined) as Booleanish

export const ariaAttr = (guard: boolean | undefined) => (guard ? "true" : undefined)

const getByOwnerId = (id: string | undefined) => `[data-ownedby~="${escapeSelectorValue(String(id))}"]`

export const isOwnedBy = (el: Element | null | undefined, id: string | undefined) => !!el?.matches(getByOwnerId(id))

export function setAttribute(el: Element, attr: string, v: string) {
  const prev = el.getAttribute(attr)
  const exists = prev != null
  if (prev === v) return noop
  el.setAttribute(attr, v)
  return () => {
    if (!exists) {
      el.removeAttribute(attr)
    } else {
      el.setAttribute(attr, prev)
    }
  }
}

export function setProperty<T extends Element, K extends keyof T & string>(el: T, prop: K, v: T[K]) {
  const exists = prop in el
  const prev = el[prop]
  if (prev === v) return noop
  el[prop] = v
  return () => {
    if (!exists) {
      delete el[prop]
    } else {
      el[prop] = prev
    }
  }
}
