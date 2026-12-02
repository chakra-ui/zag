import type { Service } from "@zag-js/core"
import { dataAttr, getWindow, isDownloadingEvent, isOpeningInNewTab } from "@zag-js/dom-query"
import { scrollToElement } from "@zag-js/dom-query/scroll"
import type { NormalizeProps, PropTypes, Rect } from "@zag-js/types"
import { first, last } from "@zag-js/utils/array"
import { toPx } from "@zag-js/utils/number"
import { parts } from "./toc.anatomy"
import * as dom from "./toc.dom"
import type { IndicatorState, ItemProps, ItemState, ScrollToDetails, TocApi, TocSchema } from "./toc.types"

export function connect<T extends PropTypes>(service: Service<TocSchema>, normalize: NormalizeProps<T>): TocApi<T> {
  const { send, context, scope, computed, prop } = service

  const items = prop("items")
  const activeItems = computed("activeItems")
  const activeIds = context.get("activeIds")

  const firstActiveId = first(activeIds)
  const lastActiveId = last(activeIds)

  function scrollTo(value: string, details?: ScrollToDetails) {
    const headingEl = dom.getHeadingEl(scope, value)
    if (!headingEl) return false

    const behavior = details?.behavior ?? prop("scrollBehavior")
    const scrollEl = prop("scrollEl")?.()
    if (!scrollEl) {
      headingEl.scrollIntoView({ behavior, block: "start" })
      return true
    }

    return scrollToElement(headingEl, { rootEl: scrollEl, behavior })
  }

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getItemState(props: ItemProps): ItemState {
    const { item } = props
    return {
      active: activeIds.includes(item.value),
      first: item.value === firstActiveId,
      last: item.value === lastActiveId,
      depth: item.depth,
    }
  }

  function getIndicatorState(): IndicatorState {
    return { visible: !isRectEmpty(context.get("indicatorRect")) }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    activeIds,
    activeItems,
    items,

    setActiveIds(value) {
      send({ type: "ACTIVE_IDS.SET", value })
    },

    scrollTo(value, details) {
      if (!scrollTo(value, details)) return
      send({ type: "SCROLL_TO", value })
    },

    getItemState,

    getRootProps() {
      const rect = context.get("indicatorRect")
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        style: {
          "--top": toPx(rect?.y),
          "--left": toPx(rect?.x),
          "--width": toPx(rect?.width),
          "--height": toPx(rect?.height),
        },
      })
    },

    getNavProps() {
      return normalize.element({
        ...parts.nav.attrs(scope.id),
        id: dom.getNavId(scope),
        dir: prop("dir"),
        "aria-labelledby": dom.getTitleId(scope),
      })
    },

    getTitleProps() {
      return normalize.element({
        ...parts.title.attrs(scope.id),
        id: dom.getTitleId(scope),
        dir: prop("dir"),
      })
    },

    getListProps() {
      return normalize.element({
        ...parts.list.attrs(scope.id),
        dir: prop("dir"),
      })
    },

    getItemProps(props) {
      const { item } = props
      const itemState = getItemState(props)

      return normalize.element({
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        "data-value": item.value,
        "data-depth": String(itemState.depth),
        "data-active": dataAttr(itemState.active),
        "data-first": dataAttr(itemState.first),
        "data-last": dataAttr(itemState.last),
        style: {
          "--depth": itemState.depth,
        },
      })
    },

    getLinkProps(props) {
      const { item } = props
      const itemState = getItemState(props)

      return normalize.element({
        ...parts.link.attrs(scope.id),
        dir: prop("dir"),
        "data-value": item.value,
        "data-active": dataAttr(itemState.active),
        "aria-current": itemState.active ? "location" : undefined,
        onClick(event) {
          if (event.defaultPrevented) return
          if (isDownloadingEvent(event)) return
          if (isOpeningInNewTab(event)) return

          const value = getSamePageHash(event.currentTarget)
          if (!value || !dom.getHeadingEl(scope, value)) return

          send({ type: "SCROLL_TO", value })

          // Without a scroll container, the browser handles the hash navigation
          const scrollEl = prop("scrollEl")?.()
          if (!scrollEl) return

          const scrolled = scrollTo(value)
          if (!scrolled) return

          event.preventDefault()
          pushHash(scope.getWin(), value)
        },
      })
    },

    getIndicatorState,
    getIndicatorProps() {
      const indicatorState = getIndicatorState()

      return normalize.element({
        ...parts.indicator.attrs(scope.id),
        "aria-hidden": true,
        hidden: !indicatorState.visible,
        style: {
          position: "absolute",
        },
      })
    },
  }
}

const isRectEmpty = (rect: Rect | null) =>
  rect == null || (rect.width === 0 && rect.height === 0 && rect.x === 0 && rect.y === 0)

const getSamePageHash = (el: HTMLElement) => {
  const href = el.getAttribute("href")
  if (!href) return null
  const win = getWindow(el)

  const url = new win.URL(href, win.location.href)
  if (url.origin !== win.location.origin) return null
  if (url.pathname !== win.location.pathname) return null
  if (url.search !== win.location.search) return null

  try {
    return decodeURIComponent(url.hash.slice(1)) || null
  } catch {
    return null
  }
}

const pushHash = (win: typeof window, value: string) => {
  const oldURL = win.location.href
  win.history.pushState(null, "", `#${value}`)
  win.dispatchEvent(new win.HashChangeEvent("hashchange", { oldURL, newURL: win.location.href }))
}
