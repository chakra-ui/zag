import { noop } from "./shared"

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
