import type { Scope } from "@zag-js/core"
import { escapeSelectorValue, isHTMLElement } from "@zag-js/dom-query"
import type { Direction, Style } from "@zag-js/types"
import { parts } from "./splitter.anatomy"
import type { CursorState, PanelData, ResizeTriggerId } from "./splitter.types"
import { splitResizeTriggerId } from "./utils/panel"

// ID generators — kept for ARIA attributes in connect
export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getResizeTriggerId = (ctx: Scope, id: string) => ctx.ids?.resizeTrigger?.(id) ?? `${ctx.id}:splitter:${id}`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`
export const getPanelId = (ctx: Scope, id: string | number) => ctx.ids?.panel?.(id) ?? `${ctx.id}:panel:${id}`
export const getGlobalCursorId = (ctx: Scope) => `${ctx.id}:global-cursor`

// Element lookups — use querySelector with merged data attributes
export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getPanelEls = (ctx: Scope) => ctx.queryAll(ctx.selector(parts.panel))
export const getResizeTriggerEl = (ctx: Scope, id: string | null | undefined) =>
  id != null ? ctx.query(`${ctx.selector(parts.resizeTrigger)}[data-id="${escapeSelectorValue(id)}"]`) : null
export const getPanelEl = (ctx: Scope, id: string | number) =>
  ctx.query(`${ctx.selector(parts.panel)}[data-id="${escapeSelectorValue(id)}"]`)

const getPanelIdFromEl = (el: Element | null) => {
  return isHTMLElement(el) && el.hasAttribute(parts.panel.attr) ? el.dataset.id : undefined
}

const getPrevPanelId = (el: HTMLElement | null) => {
  let prev = el?.previousElementSibling ?? null
  while (prev) {
    const id = getPanelIdFromEl(prev)
    if (id) return id
    prev = prev.previousElementSibling
  }
}

const getNextPanelId = (el: HTMLElement | null) => {
  let next = el?.nextElementSibling ?? null
  while (next) {
    const id = getPanelIdFromEl(next)
    if (id) return id
    next = next.nextElementSibling
  }
}

export const resolveResizeTriggerId = (
  ctx: Scope,
  id: ResizeTriggerId,
  panels: Pick<PanelData, "id">[],
): `${string}:${string}` | null => {
  const [beforeId, afterId] = splitResizeTriggerId(id, panels)
  if (beforeId && afterId) return id as `${string}:${string}`

  const triggerEl = getResizeTriggerEl(ctx, id)
  const resolvedBeforeId = beforeId || getPrevPanelId(triggerEl)
  const resolvedAfterId = afterId || getNextPanelId(triggerEl)

  return resolvedBeforeId && resolvedAfterId ? `${resolvedBeforeId}:${resolvedAfterId}` : null
}

export const getCursor = (state: CursorState, x: boolean, dir?: Direction) => {
  const isRtl = dir === "rtl"
  let cursor: Style["cursor"] = x ? "col-resize" : "row-resize"
  if (state.isAtMin) cursor = x ? (isRtl ? "w-resize" : "e-resize") : "s-resize"
  if (state.isAtMax) cursor = x ? (isRtl ? "e-resize" : "w-resize") : "n-resize"
  return cursor
}

export const getResizeTriggerEls = (ctx: Scope) => {
  return ctx.queryAll(ctx.selector(parts.resizeTrigger))
}

export const getGlobalCursorEl = (ctx: Scope) => {
  return ctx.getDoc().getElementById(getGlobalCursorId(ctx))
}

interface GlobalCursorOptions {
  state: CursorState
  horizontal: boolean
  dir?: Direction | undefined
  nonce?: string | undefined
}

export const setupGlobalCursor = (ctx: Scope, options: GlobalCursorOptions) => {
  const { state, horizontal, dir, nonce } = options
  const styleEl = getGlobalCursorEl(ctx)
  const textContent = `* { cursor: ${getCursor(state, horizontal, dir)} !important; }`
  if (styleEl) {
    if (styleEl.textContent !== textContent) styleEl.textContent = textContent
  } else {
    const style = ctx.getDoc().createElement("style")
    if (nonce) style.nonce = nonce
    style.id = getGlobalCursorId(ctx)
    style.textContent = textContent
    ctx.getDoc().head.appendChild(style)
  }
}

export const removeGlobalCursor = (ctx: Scope) => {
  const styleEl = getGlobalCursorEl(ctx)
  styleEl?.remove()
}
