import type { Scope } from "@zag-js/core"
import { getWindow, isElementHidden, isHTMLElement } from "@zag-js/dom-query"
import { next, prev } from "@zag-js/utils/array"
import { parts } from "./menubar.anatomy"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `menubar:${ctx.id}`

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))

// The closest menu or menubar a menuitem belongs to
const getItemOwner = (el: HTMLElement) => el.closest("[role=menu],[role=menubar]")

/**
 * The menubar's items are the menuitems it owns directly. A menu rendered inside the
 * root (not portalled) has its own menuitems, which belong to that menu instead.
 */
export const getTriggerEls = (ctx: Scope): HTMLElement[] => {
  const rootEl = getRootEl(ctx)
  if (!rootEl) return []
  const els = rootEl.querySelectorAll<HTMLElement>("[role=menuitem]")
  // a natively disabled trigger can't be focused, so skip it too
  return Array.from(els).filter(
    (el) =>
      getItemOwner(el) === rootEl &&
      !isElementHidden(el) &&
      !el.hasAttribute("data-disabled") &&
      !el.hasAttribute("disabled") &&
      el.getAttribute("aria-disabled") !== "true",
  )
}

export const isTriggerEl = (el: EventTarget | null): el is HTMLElement => {
  return (
    isHTMLElement(el) && el.getAttribute("role") === "menuitem" && getItemOwner(el)?.getAttribute("role") === "menubar"
  )
}

export const getFirstTriggerEl = (ctx: Scope) => getTriggerEls(ctx)[0]
export const getLastTriggerEl = (ctx: Scope) => {
  const els = getTriggerEls(ctx)
  return els[els.length - 1]
}
export const getNextTriggerEl = (ctx: Scope, id: string, loop: boolean) => {
  const els = getTriggerEls(ctx)
  return next(
    els,
    els.findIndex((el) => el.id === id),
    { loop },
  )
}
export const getPrevTriggerEl = (ctx: Scope, id: string, loop: boolean) => {
  const els = getTriggerEls(ctx)
  return prev(
    els,
    els.findIndex((el) => el.id === id),
    { loop },
  )
}

export const getValidActiveId = (ctx: Scope, activeId: string | null) => {
  const triggers = getTriggerEls(ctx)
  if (!triggers.length) return null
  return triggers.some((el) => el.id === activeId) ? activeId : triggers[0].id
}

// Ask the menu owning a trigger to open (arrow-switching between open menus).
export const requestOpenMenu = (ctx: Scope, triggerId: string) => {
  const rootEl = getRootEl(ctx)
  if (!rootEl) return
  const win = getWindow(rootEl)
  rootEl.dispatchEvent(new win.CustomEvent("menubar:open-request", { detail: { triggerId } }))
}
