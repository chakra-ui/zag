import type { Scope } from "@zag-js/core"
import { getByOwnerId, getWindow, isHTMLElement, queryAll, nextTick } from "@zag-js/dom-query"
import { isFunction } from "@zag-js/utils"

export const getContentId = (ctx: Scope) => ctx.ids?.content ?? `drawer:${ctx.id}:content`
export const getPositionerId = (ctx: Scope) => ctx.ids?.positioner ?? `drawer:${ctx.id}:positioner`
export const getTitleId = (ctx: Scope) => ctx.ids?.title ?? `drawer:${ctx.id}:title`
export const getDescriptionId = (ctx: Scope) => ctx.ids?.description ?? `drawer:${ctx.id}:description`
export const getTriggerId = (ctx: Scope, value?: string) => {
  const customId = ctx.ids?.trigger
  if (customId != null) return isFunction(customId) ? customId(value) : customId
  return value ? `drawer:${ctx.id}:trigger:${value}` : `drawer:${ctx.id}:trigger`
}

export const getTriggerEls = (ctx: Scope): HTMLElement[] =>
  queryAll<HTMLElement>(ctx.getRootNode(), `[data-scope="drawer"][data-part="trigger"]${getByOwnerId(ctx.id)}`)

export const getActiveTriggerEl = (ctx: Scope, value: string | null): HTMLElement | null => {
  if (value == null) return getTriggerEl(ctx) ?? getTriggerEls(ctx)[0]
  return ctx.getById(getTriggerId(ctx, value))
}

interface ReturnFocusOptions {
  finalFocusEl: (() => HTMLElement | null) | undefined
  triggerValue: string | null
}

/** Where focus goes when the drawer closes: `finalFocusEl`, then the active trigger, then any trigger. */
export const getReturnFocusEl = (ctx: Scope, options: ReturnFocusOptions): HTMLElement | null => {
  const finalFocusEl = options.finalFocusEl?.()
  if (finalFocusEl) return finalFocusEl
  if (options.triggerValue) {
    const activeTriggerEl = getActiveTriggerEl(ctx, options.triggerValue)
    if (activeTriggerEl) return activeTriggerEl
  }
  return getTriggerEls(ctx)[0] ?? null
}
export const getBackdropId = (ctx: Scope) => ctx.ids?.backdrop ?? `drawer:${ctx.id}:backdrop`
export const getHeaderId = (ctx: Scope) => ctx.ids?.header ?? `drawer:${ctx.id}:header`
export const getGrabberId = (ctx: Scope) => ctx.ids?.grabber ?? `drawer:${ctx.id}:grabber`
export const getGrabberIndicatorId = (ctx: Scope) => ctx.ids?.grabberIndicator ?? `drawer:${ctx.id}:grabber-indicator`
export const getCloseTriggerId = (ctx: Scope) => ctx.ids?.closeTrigger ?? `drawer:${ctx.id}:close-trigger`
export const getSwipeAreaId = (ctx: Scope) => ctx.ids?.swipeArea ?? `drawer:${ctx.id}:swipe-area`

export const getContentEl = (ctx: Scope) => ctx.getById(getContentId(ctx))
export const getPositionerEl = (ctx: Scope) => ctx.getById(getPositionerId(ctx))
export const getTitleEl = (ctx: Scope) => ctx.getById(getTitleId(ctx))
export const getDescriptionEl = (ctx: Scope) => ctx.getById(getDescriptionId(ctx))
export const getTriggerEl = (ctx: Scope) => ctx.getById(getTriggerId(ctx))
export const getBackdropEl = (ctx: Scope) => ctx.getById(getBackdropId(ctx))
export const getHeaderEl = (ctx: Scope) => ctx.getById(getHeaderId(ctx))
export const getGrabberEl = (ctx: Scope) => ctx.getById(getGrabberId(ctx))
export const getGrabberIndicatorEl = (ctx: Scope) => ctx.getById(getGrabberIndicatorId(ctx))
export const getCloseTriggerEl = (ctx: Scope) => ctx.getById(getCloseTriggerId(ctx))
export const getSwipeAreaEl = (ctx: Scope) => ctx.getById(getSwipeAreaId(ctx))

/** Whether the event target lies inside the drawer content or swipe-area subtree. */
export function isPointerWithinContentOrSwipeArea(
  target: EventTarget | null,
  content: HTMLElement | null,
  swipeArea: HTMLElement | null,
): boolean {
  if (!isHTMLElement(target)) return false
  return Boolean((content && content.contains(target)) || (swipeArea && swipeArea.contains(target)))
}

export const getScrollEls = (scope: Scope) => {
  const els: Record<"x" | "y", HTMLElement[]> = { x: [], y: [] }

  const contentEl = getContentEl(scope)
  if (!contentEl) return els

  const nodes = queryAll(contentEl, "*")
  nodes.forEach((node) => {
    const y = node.scrollHeight > node.clientHeight
    if (y) els.y.push(node)

    const x = node.scrollWidth > node.clientWidth
    if (x) els.x.push(node)
  })

  return els
}

const isHeightTransition = (animation: Animation) =>
  "transitionProperty" in animation && animation.transitionProperty === "height"

/** Calls back once the element, or anything in it, has finished transitioning its height */
export const waitForHeightTransition = (el: HTMLElement, fn: VoidFunction): VoidFunction => {
  let active = true

  const check = () => {
    if (!active) return
    const transitions = (el.getAnimations?.({ subtree: true }) ?? []).filter(isHeightTransition)
    Promise.all(transitions.map((transition) => transition.finished)).then(
      () => {
        if (active) fn()
      },
      // Canceled: another transition may have replaced it
      check,
    )
  }

  // The transition starts after the next render
  const cancel = nextTick(check, getWindow(el))

  return () => {
    active = false
    cancel()
  }
}
