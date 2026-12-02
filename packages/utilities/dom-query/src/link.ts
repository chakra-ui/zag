import { getModifierKeys, isCtrlOrMetaKey, type ModifierKeys } from "./keyboard"
import { getWindow } from "./node"
import { isFirefox, isIPad, isMac, isWebKit } from "./platform"
import { queueBeforeEvent } from "./raf"

function hasModifierKey(modifiers: ModifierKeys) {
  return modifiers.metaKey || modifiers.ctrlKey || modifiers.shiftKey || modifiers.altKey
}

export function clickIfLink(el: HTMLAnchorElement, modifiers?: ModifierKeys) {
  const init = getModifierKeys(modifiers)
  const hasModifier = hasModifierKey(init)

  const click = () => {
    const win = getWindow(el)
    // WebKit on macOS ignores modifiers on synthetic clicks, but honors them on a synthetic Enter keydown
    if (hasModifier && isWebKit() && isMac() && !isIPad()) {
      el.dispatchEvent(new win.KeyboardEvent("keydown", { keyIdentifier: "Enter", ...init } as KeyboardEventInit))
    } else {
      el.dispatchEvent(new win.MouseEvent("click", init))
    }
  }

  if (isFirefox()) {
    queueBeforeEvent(el, "keyup", click)
  } else {
    queueMicrotask(click)
  }
}

export function isOpeningInNewTab(event: Pick<MouseEvent, "currentTarget" | "metaKey" | "ctrlKey" | "button">) {
  const element = event.currentTarget as HTMLAnchorElement | HTMLButtonElement | HTMLInputElement | null
  if (!element) return false

  const validElement = element.matches("a[href], button[type='submit'], input[type='submit']")
  if (!validElement) return false

  const isMiddleClick = event.button === 1
  const isModKeyClick = isCtrlOrMetaKey(event)

  return isMiddleClick || isModKeyClick
}

export function isDownloadingEvent(event: Pick<MouseEvent, "altKey" | "currentTarget">) {
  const element = event.currentTarget as HTMLAnchorElement | HTMLButtonElement | HTMLInputElement | null
  if (!element) return false
  const localName = element.localName
  if (!event.altKey) return false
  if (localName === "a") return true
  if (localName === "button" && element.type === "submit") return true
  if (localName === "input" && element.type === "submit") return true
  return false
}
