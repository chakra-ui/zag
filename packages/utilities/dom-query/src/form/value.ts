import { getWindow } from "../node"
import type { HTMLElementWithValue } from "../types"
import { markAsInternalChangeEvent } from "./change-event"

interface DescriptorOptions {
  type?: "HTMLInputElement" | "HTMLTextAreaElement" | "HTMLSelectElement" | undefined
  property?: "value" | "checked" | undefined
}

function getDescriptor(el: HTMLElement, options: DescriptorOptions) {
  const { type = "HTMLInputElement", property = "value" } = options
  const proto = getWindow(el)[type].prototype
  return Object.getOwnPropertyDescriptor(proto, property) ?? {}
}

function getElementType(el: HTMLElementWithValue) {
  if (el.localName === "input") return "HTMLInputElement"
  if (el.localName === "textarea") return "HTMLTextAreaElement"
  if (el.localName === "select") return "HTMLSelectElement"
}

export function setElementValue(
  el: HTMLElementWithValue | null,
  value: string,
  property: "value" | "checked" = "value",
) {
  if (!el) return
  const type = getElementType(el)
  if (type) {
    const descriptor = getDescriptor(el, { type, property })
    descriptor.set?.call(el, value)
  }
  el.setAttribute(property, value)
}

export function setElementChecked(el: HTMLInputElement | null, checked: boolean) {
  if (!el) return
  const descriptor = getDescriptor(el, { type: "HTMLInputElement", property: "checked" })
  descriptor.set?.call(el, checked)
  // React mirrors the descriptor into the attribute; plain DOM doesn't, so do it here too
  if (checked) el.setAttribute("checked", "")
  else el.removeAttribute("checked")
}

export interface InputValueEventOptions {
  value: string | number
  bubbles?: boolean | undefined
}

export function dispatchInputValueEvent(el: HTMLElementWithValue | null, options: InputValueEventOptions) {
  const { value, bubbles = true } = options

  if (!el) return

  const win = getWindow(el)
  if (!(el instanceof win.HTMLInputElement)) return

  setElementValue(el, `${value}`)

  const event = new win.Event("input", { bubbles })
  el.dispatchEvent(markAsInternalChangeEvent(event))
}

export interface CheckedEventOptions {
  checked: boolean
  bubbles?: boolean | undefined
}

export function dispatchInputCheckedEvent(el: HTMLInputElement | null, options: CheckedEventOptions) {
  const { checked, bubbles = true } = options
  if (!el) return

  const win = getWindow(el)
  if (!(el instanceof win.HTMLInputElement)) return

  setElementChecked(el, checked)

  const event = new win.Event("click", { bubbles })
  el.dispatchEvent(markAsInternalChangeEvent(event))
}

/** Clears a custom validity message, unless something else has set its own since */
export function clearCustomValidity(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, message: string) {
  // A disabled control reports no message
  if (!el.validationMessage || el.validationMessage === message) el.setCustomValidity("")
}
