import { dataAttr, isOpeningInNewTab } from "@zag-js/dom-query"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { mergeWithDefault } from "@zag-js/utils/object"
import { parts } from "./pagination.anatomy"
import * as dom from "./pagination.dom"
import { defaultTranslations } from "./pagination.translations"
import type { ItemProps, ItemState, PaginationService, PaginationApi } from "./pagination.types"
import { getTransformedRange } from "./pagination.utils"

export function connect<T extends PropTypes>(
  service: PaginationService,
  normalize: NormalizeProps<T>,
): PaginationApi<T> {
  const { send, scope, prop, computed, context } = service

  const totalPages = computed("totalPages")
  const page = context.get("page")
  const pageSize = context.get("pageSize")
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  const count = prop("count")
  const getPageUrl = prop("getPageUrl")
  const type = prop("type")

  const previousPage = computed("previousPage")
  const nextPage = computed("nextPage")
  const pageRange = computed("pageRange")

  const disabled = !!prop("disabled")
  const isFirstPage = page === 1
  const isLastPage = page >= totalPages

  const getTriggerTypeProps = (targetPage: number | null, inactive: boolean) => {
    if (type === "button") return { type: "button" }
    // Without `href` an anchor drops out of the tab order, so keep it focusable
    if (inactive || targetPage == null) return { role: "link", tabIndex: 0 }
    if (getPageUrl) return { href: getPageUrl({ page: targetPage, pageSize }) }
  }

  // Triggers stay focusable at the ends, so paging with the keyboard never drops focus
  const getTriggerProps = (targetPage: number | null, atEnd: boolean) => {
    const inactive = disabled || atEnd
    return {
      "aria-disabled": inactive || undefined,
      "data-disabled": dataAttr(inactive),
      ...getTriggerTypeProps(targetPage, inactive),
    }
  }

  // A disabled link mustn't navigate, and a link opened in a new tab mustn't page this one
  const ignorePress = (event: PressEvent, inactive: boolean) => {
    if (inactive) {
      event.preventDefault()
      return true
    }
    return type === "link" && isOpeningInNewTab(event)
  }

  const pages = getTransformedRange({
    page,
    totalPages,
    siblingCount: prop("siblingCount"),
    boundaryCount: prop("boundaryCount"),
  })

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getItemState(props: ItemProps): ItemState {
    return { value: props.value, current: props.value === page }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    count,
    page,
    pageSize,
    totalPages,
    pages,
    previousPage,
    nextPage,
    pageRange,
    type,
    getPageUrl(page) {
      return getPageUrl?.({ page, pageSize })
    },
    slice(data) {
      return data.slice(pageRange.start, pageRange.end)
    },
    setPageSize(size) {
      send({ type: "PAGE_SIZE.SET", size, src: "script" })
    },
    setPage(page) {
      send({ type: "PAGE.SET", page, src: "script" })
    },
    goToNextPage() {
      send({ type: "PAGE.NEXT", src: "script" })
    },
    goToPreviousPage() {
      send({ type: "PAGE.PREV", src: "script" })
    },
    goToFirstPage() {
      send({ type: "PAGE.FIRST", src: "script" })
    },
    goToLastPage() {
      send({ type: "PAGE.LAST", src: "script" })
    },

    getRootProps() {
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "aria-label": translations.rootLabel,
        "data-disabled": dataAttr(disabled),
      })
    },

    getEllipsisProps(props) {
      return normalize.element({
        ...parts.ellipsis.attrs(scope.id),
        dir: prop("dir"),
        "data-index": props.index,
        "aria-hidden": true,
      })
    },

    getItemState,
    getItemProps(props) {
      const index = props.value
      const itemState = getItemState(props)

      return normalize.element({
        id: dom.getItemId(scope, index),
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        "data-index": index,
        "data-selected": dataAttr(itemState.current),
        "aria-current": itemState.current ? "page" : undefined,
        "aria-label": translations.itemLabel?.({ page: index, totalPages }),
        "aria-disabled": disabled || undefined,
        "data-disabled": dataAttr(disabled),
        onClick(event) {
          if (ignorePress(event, disabled)) return
          send({ type: "PAGE.SET", page: index, src: "item-click" })
        },
        ...(type === "button" && { type: "button" }),
        ...(type === "link" &&
          getPageUrl && {
            href: getPageUrl({ page: index, pageSize }),
          }),
      })
    },

    getPreviousTriggerProps() {
      return normalize.element({
        ...parts.previousTrigger.attrs(scope.id),
        dir: prop("dir"),
        "aria-label": translations.previousTriggerLabel,
        ...getTriggerProps(previousPage, isFirstPage),
        onClick(event) {
          if (ignorePress(event, disabled || isFirstPage)) return
          send({ type: "PAGE.PREV", src: "previous-trigger" })
        },
      })
    },

    getFirstTriggerProps() {
      return normalize.element({
        ...parts.firstTrigger.attrs(scope.id),
        dir: prop("dir"),
        "aria-label": translations.firstTriggerLabel,
        ...getTriggerProps(1, isFirstPage),
        onClick(event) {
          if (ignorePress(event, disabled || isFirstPage)) return
          send({ type: "PAGE.FIRST", src: "first-trigger" })
        },
      })
    },

    getNextTriggerProps() {
      return normalize.element({
        ...parts.nextTrigger.attrs(scope.id),
        dir: prop("dir"),
        "aria-label": translations.nextTriggerLabel,
        ...getTriggerProps(nextPage, isLastPage),
        onClick(event) {
          if (ignorePress(event, disabled || isLastPage)) return
          send({ type: "PAGE.NEXT", src: "next-trigger" })
        },
      })
    },

    getLastTriggerProps() {
      return normalize.element({
        ...parts.lastTrigger.attrs(scope.id),
        dir: prop("dir"),
        "aria-label": translations.lastTriggerLabel,
        ...getTriggerProps(totalPages, isLastPage),
        onClick(event) {
          if (ignorePress(event, disabled || isLastPage)) return
          send({ type: "PAGE.LAST", src: "last-trigger" })
        },
      })
    },
  }
}

type PressEvent = Pick<MouseEvent, "preventDefault" | "currentTarget" | "metaKey" | "ctrlKey" | "button">
