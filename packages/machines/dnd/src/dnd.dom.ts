import type { Scope } from "@zag-js/core"
import { escapeSelectorValue } from "@zag-js/dom-query"
import { createRect } from "@zag-js/utils/geometry"
import { parts } from "./dnd.anatomy"
import type { DropEntry, DropPlacement } from "./dnd.types"

/* -----------------------------------------------------------------------------
 * ID generators
 * -----------------------------------------------------------------------------*/

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `dnd:${ctx.id}`

export const getDraggableId = (ctx: Scope, value: string) =>
  ctx.ids?.draggable?.(value) ?? `dnd:${ctx.id}:draggable:${value}`

export const getDropTargetId = (ctx: Scope, value: string) =>
  ctx.ids?.dropTarget?.(value) ?? `dnd:${ctx.id}:drop-target:${value}`

export const getDropIndicatorId = (ctx: Scope, value: string, placement: DropPlacement) =>
  ctx.ids?.dropIndicator?.(value, placement) ?? `dnd:${ctx.id}:drop-indicator:${value}:${placement}`

/* -----------------------------------------------------------------------------
 * Element lookups
 * -----------------------------------------------------------------------------*/

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))

export const getDraggableEl = (ctx: Scope, value: string) =>
  ctx.query(`${ctx.selector(parts.draggable)}[data-value="${escapeSelectorValue(value)}"]`)

export const getDropTargetEl = (ctx: Scope, value: string) =>
  ctx.query(`${ctx.selector(parts.dropTarget)}[data-value="${escapeSelectorValue(value)}"]`)

export const getDropTargetEls = (ctx: Scope): HTMLElement[] => ctx.queryAll(ctx.selector(parts.dropTarget))

export const getDraggableEls = (ctx: Scope): HTMLElement[] => ctx.queryAll(ctx.selector(parts.draggable))

/* -----------------------------------------------------------------------------
 * Rect collection for collision detection
 * -----------------------------------------------------------------------------*/

export function getDropEntries(ctx: Scope, visibleOnly = false): DropEntry[] {
  const entries: DropEntry[] = []
  for (const el of getDropTargetEls(ctx)) {
    const value = el.dataset.value
    if (!value) continue

    const rect = el.getBoundingClientRect()
    if (visibleOnly && rect.height <= 0) continue
    entries.push({ value, rect: createRect(rect) })
  }
  return entries
}

/** Rows inside a closed folder are rendered but hidden */
export function getVisibleDropValues(ctx: Scope): string[] {
  const values: string[] = []
  for (const el of getDropTargetEls(ctx)) {
    const value = el.dataset.value
    if (value && el.getBoundingClientRect().height > 0) values.push(value)
  }
  return values
}

/* -----------------------------------------------------------------------------
 * Focus utilities
 * -----------------------------------------------------------------------------*/

export function focusDraggable(ctx: Scope, value: string) {
  const el = getDraggableEl(ctx, value)
  el?.focus({ preventScroll: true })
}

export function focusDropTarget(ctx: Scope, value: string) {
  const el = getDropTargetEl(ctx, value)
  el?.focus({ preventScroll: true })
  el?.scrollIntoView({ block: "nearest", inline: "nearest" })
}
