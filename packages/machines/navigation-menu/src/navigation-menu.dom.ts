import type { Scope } from "@zag-js/core"
import { AnimationFrame, escapeSelectorValue, getRelativeDirection, isElementHidden } from "@zag-js/dom-query"
import { getTabbables } from "@zag-js/dom-query/tabbable"
import { resizeObserverContentBox } from "@zag-js/dom-query/observe"
import type { ActivationDirection, Orientation } from "@zag-js/types"
import { parts } from "./navigation-menu.anatomy"
import type { ViewportProps } from "./navigation-menu.types"

// ID generators — only for parts referenced by ARIA attributes
export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getTriggerId = (ctx: Scope, value: string) => ctx.ids?.trigger?.(value) ?? `${ctx.id}:trigger:${value}`
export const getTriggerProxyId = (ctx: Scope, value: string) =>
  ctx.ids?.triggerProxy?.(value) ?? `${ctx.id}:trigger-proxy:${value}`
export const getContentId = (ctx: Scope, value: string) => ctx.ids?.content?.(value) ?? `${ctx.id}:content:${value}`
export const getViewportId = (ctx: Scope) => ctx.ids?.viewport ?? `${ctx.id}:viewport`
export const getListId = (ctx: Scope) => ctx.ids?.list ?? `${ctx.id}:list`
export const getItemId = (ctx: Scope, value: string) => ctx.ids?.item?.(value) ?? `${ctx.id}:item:${value}`

// Element lookups — use querySelector with merged data attributes
export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getViewportEl = (ctx: Scope) => ctx.query(ctx.selector(parts.viewport))
export const getViewportPositionerEl = (ctx: Scope) => ctx.query(ctx.selector(parts.viewportPositioner))

export const getTriggerEl = (ctx: Scope, value: string | null) => {
  if (!value) return null
  return ctx.query(`${ctx.selector(parts.trigger)}[data-value="${escapeSelectorValue(value)}"]`)
}
export const getTriggerProxyEl = (ctx: Scope, value: string | null) => {
  if (!value) return null
  return ctx.getById(getTriggerProxyId(ctx, value))
}

export const getListEl = (ctx: Scope) => ctx.query(ctx.selector(parts.list))
/** The open item's indicator: one inside its content, else one outside any content */
export const getIndicatorEl = (ctx: Scope, value: string | null) => {
  const els = ctx.queryAll<HTMLElement>(ctx.selector(parts.indicator))
  const contentEl = getContentEl(ctx, value)
  return els.find((el) => contentEl?.contains(el)) ?? els.find((el) => !el.closest(ctx.selector(parts.content))) ?? null
}

/** The trigger's box within the indicator's positioned parent, from layout offsets so ancestor transforms don't move it */
export function getTriggerRect(triggerEl: HTMLElement, indicatorEl: HTMLElement | null) {
  const size = { width: triggerEl.offsetWidth, height: triggerEl.offsetHeight }
  const fallback = { x: triggerEl.offsetLeft, y: triggerEl.offsetTop, ...size }

  const container = indicatorEl ? (indicatorEl.offsetParent ?? indicatorEl.parentElement) : null
  if (!(container instanceof HTMLElement)) return fallback

  // measure both from the nearest offset ancestor of the trigger that also holds the container
  let ancestor = triggerEl.offsetParent as HTMLElement | null
  while (ancestor && ancestor !== container && !ancestor.contains(container)) {
    ancestor = ancestor.offsetParent as HTMLElement | null
  }

  const trigger = getOffsetFrom(triggerEl, ancestor)
  const origin = container === ancestor ? { x: 0, y: 0 } : getOffsetFrom(container, ancestor)
  if (!trigger || !origin) return fallback

  return {
    x: trigger.x - origin.x - (container === ancestor ? 0 : container.clientLeft),
    y: trigger.y - origin.y - (container === ancestor ? 0 : container.clientTop),
    ...size,
  }
}

function getOffsetFrom(el: HTMLElement, ancestor: HTMLElement | null) {
  let x = 0
  let y = 0
  let node: HTMLElement | null = el
  while (node && node !== ancestor) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return node === ancestor ? { x, y } : null
}

export const getContentEl = (ctx: Scope, value: string | null) => {
  if (!value) return null
  return ctx.query(`${ctx.selector(parts.content)}[data-value="${escapeSelectorValue(value)}"]`)
}

export const getTabbableEls = (ctx: Scope, value: string) => {
  return getTabbables(getContentEl(ctx, value))
}

export const getTriggerEls = (ctx: Scope) => ctx.queryAll<HTMLElement>(ctx.selector(parts.trigger))

/** Whether a closed menu's panel is still animating out */
export const isPanelExiting = (ctx: Scope) => {
  const viewportEl = getViewportEl(ctx)
  if (viewportEl) return !viewportEl.hidden
  return ctx.queryAll<HTMLElement>(ctx.selector(parts.content)).some((el) => !el.hidden)
}

export const getLinkEls = (ctx: Scope, value: string) => {
  const contentEl = getContentEl(ctx, value)
  const links = contentEl
    ? Array.from(contentEl.querySelectorAll<HTMLElement>(`[${parts.link.attr}="${escapeSelectorValue(ctx.id)}"]`))
    : []
  return links.filter((el) => !isElementHidden(el))
}

export const isTriggerOrLink = (target: Element | null) =>
  !!target?.closest(`[${parts.trigger.attr}], [${parts.link.attr}]`)

export const getNavigableEls = (ctx: Scope) => {
  const listEl = getListEl(ctx)
  if (!listEl) return []
  const topLevelTriggerSelector = `[${parts.trigger.attr}="${escapeSelectorValue(ctx.id)}"]:not([data-disabled])`
  const topLevelLinkSelector = `[${parts.item.attr}="${escapeSelectorValue(ctx.id)}"] > [${parts.link.attr}="${escapeSelectorValue(ctx.id)}"]`
  const els = Array.from(listEl.querySelectorAll<HTMLElement>(`${topLevelTriggerSelector}, ${topLevelLinkSelector}`))
  return els.filter((el) => !isElementHidden(el))
}

interface TrackElementsResizeOptions {
  elements: Array<HTMLElement | null>
  onResize: VoidFunction
  win: Window
}

export function trackElementsResize({ elements, onResize, win }: TrackElementsResizeOptions) {
  if (!elements.length) return
  const frame = AnimationFrame.create()
  const schedule = () => frame.request(onResize, win)

  const stopObserving = elements.map((el) => (el ? resizeObserverContentBox.observe(el, schedule) : undefined))

  return () => {
    frame.cancel()
    stopObserving.forEach((stop) => stop?.())
  }
}

export interface ViewportNodes {
  triggerEl: HTMLElement
  contentEl: HTMLElement
  viewportEl: HTMLElement
  positionerEl: HTMLElement
}

/** The parts the shared viewport is placed with, once the open item's panel has committed */
export function getViewportNodes(ctx: Scope, value: string): ViewportNodes | null {
  const triggerEl = getTriggerEl(ctx, value)
  const contentEl = getContentEl(ctx, value)
  const viewportEl = getViewportEl(ctx)
  const positionerEl = getViewportPositionerEl(ctx)
  if (!triggerEl || !contentEl || !viewportEl || !positionerEl) return null
  if (contentEl.hidden || !positionerEl.contains(viewportEl) || !viewportEl.contains(contentEl)) return null
  return { triggerEl, contentEl, viewportEl, positionerEl }
}

/** The panel's untransformed border box, plus the viewport's borders */
export function getViewportSize({ contentEl, viewportEl }: ViewportNodes) {
  const style = getComputedStyle(viewportEl)
  const borderX = parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth)
  const borderY = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
  return { width: contentEl.offsetWidth + borderX, height: contentEl.offsetHeight + borderY }
}

/** The viewport's `align` wins over the positioner's */
export function getViewportAlign({ viewportEl, positionerEl }: ViewportNodes) {
  return (viewportEl.dataset.align || positionerEl.dataset.align) as ViewportProps["align"]
}

export function focusFirst(scope: Scope, candidates: HTMLElement[]) {
  const previouslyFocusedElement = scope.getActiveElement()
  return candidates.some((candidate) => {
    if (candidate === previouslyFocusedElement) return true
    candidate.focus()
    return scope.getActiveElement() !== previouslyFocusedElement
  })
}

export function removeFromTabOrder(candidates: HTMLElement[]) {
  candidates.forEach((candidate) => {
    candidate.dataset.tabindex = candidate.getAttribute("tabindex") || ""
    candidate.setAttribute("tabindex", "-1")
  })
  return () => {
    candidates.forEach((candidate) => {
      const prevTabIndex = candidate.dataset.tabindex as string
      candidate.setAttribute("tabindex", prevTabIndex)
    })
  }
}

export function getActivationDirection(
  scope: Scope,
  from: string | null,
  to: string | null,
  orientation: Orientation,
): ActivationDirection {
  if (!from || !to) return "none"
  return getRelativeDirection(getTriggerEl(scope, from), getTriggerEl(scope, to), { orientation })
}
