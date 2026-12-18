import type { Scope } from "@zag-js/core"
import { getByOwnerId, isElementHidden, nextById, prevById, queryAll } from "@zag-js/dom-query"
import { first, last } from "@zag-js/utils"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `tabs:${ctx.id}`
export const getListId = (ctx: Scope) => ctx.ids?.list ?? `tabs:${ctx.id}:list`
export const getContentId = (ctx: Scope, value: string) =>
  ctx.ids?.content?.(value) ?? `tabs:${ctx.id}:content-${value}`
export const getTriggerId = (ctx: Scope, value: string) =>
  ctx.ids?.trigger?.(value) ?? `tabs:${ctx.id}:trigger-${value}`
export const getIndicatorId = (ctx: Scope) => ctx.ids?.indicator ?? `tabs:${ctx.id}:indicator`

export const getListEl = (ctx: Scope) => ctx.getById(getListId(ctx))
export const getContentEl = (ctx: Scope, value: string) => ctx.getById(getContentId(ctx, value))
export const getTriggerEl = (ctx: Scope, value: string | null) =>
  value != null ? ctx.getById(getTriggerId(ctx, value)) : null
export const getIndicatorEl = (ctx: Scope) => ctx.getById(getIndicatorId(ctx))
export const getTriggerEls = (ctx: Scope) => queryAll(getListEl(ctx), `[role=tab]${getByOwnerId(getListId(ctx))}`)

export const getElements = (ctx: Scope) => {
  return getTriggerEls(ctx).filter((el) => !el.hasAttribute("disabled") && !isElementHidden(el))
}

export const getFirstTriggerEl = (ctx: Scope) => first(getElements(ctx))
export const getLastTriggerEl = (ctx: Scope) => last(getElements(ctx))
export const getNextTriggerEl = (ctx: Scope, opts: { value: string; loopFocus?: boolean | undefined }) =>
  nextById(getElements(ctx), getTriggerId(ctx, opts.value), opts.loopFocus)
export const getPrevTriggerEl = (ctx: Scope, opts: { value: string; loopFocus?: boolean | undefined }) =>
  prevById(getElements(ctx), getTriggerId(ctx, opts.value), opts.loopFocus)

export const getOffsetRect = (el: HTMLElement | undefined) => {
  let x = el?.offsetLeft ?? 0
  let y = el?.offsetTop ?? 0

  // Offsets ignore a scrolled list; without an offset parent, don't count the page's scroll
  const offsetParent = el?.offsetParent
  for (let node = el?.parentElement; offsetParent && node && node !== offsetParent; node = node.parentElement) {
    x -= node.scrollLeft
    y -= node.scrollTop
  }

  return { x, y, width: el?.offsetWidth ?? 0, height: el?.offsetHeight ?? 0 }
}

export const getRectByValue = (ctx: Scope, value: string) => {
  return getOffsetRect(getTriggerEl(ctx, value) ?? undefined)
}
