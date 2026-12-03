import { dataAttr } from "@zag-js/dom-query"
import type { NormalizeProps, PropTypes, Required } from "@zag-js/types"
import { mergeWithDefault } from "@zag-js/utils/object"
import { parts } from "./pagination.anatomy"
import * as dom from "./pagination.dom"
import type { IntlTranslations, ItemProps, ItemState, PaginationService, PaginationApi } from "./pagination.types"
import { getTransformedRange } from "./pagination.utils"

const defaultTranslations: Required<IntlTranslations> = {
  rootLabel: "pagination",
  firstTriggerLabel: "first page",
  previousTriggerLabel: "previous page",
  nextTriggerLabel: "next page",
  lastTriggerLabel: "last page",
  itemLabel({ page, totalPages }) {
    const isLastPage = totalPages > 1 && page === totalPages
    return `${isLastPage ? "last page, " : ""}page ${page}`
  },
}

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

  const isFirstPage = page === 1
  const isLastPage = page >= totalPages

  const getTriggerLinkProps = (targetPage: number | null, disabled: boolean) => {
    if (type !== "link") return
    if (disabled || targetPage == null) return { role: "link", "aria-disabled": true }
    if (!getPageUrl) return
    return { href: getPageUrl({ page: targetPage, pageSize }) }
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
      send({ type: "SET_PAGE_SIZE", size, src: "script" })
    },
    setPage(page) {
      send({ type: "SET_PAGE", page, src: "script" })
    },
    goToNextPage() {
      send({ type: "NEXT_PAGE", src: "script" })
    },
    goToPreviousPage() {
      send({ type: "PREVIOUS_PAGE", src: "script" })
    },
    goToFirstPage() {
      send({ type: "FIRST_PAGE", src: "script" })
    },
    goToLastPage() {
      send({ type: "LAST_PAGE", src: "script" })
    },

    getRootProps() {
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "aria-label": translations.rootLabel,
      })
    },

    getEllipsisProps(props) {
      return normalize.element({
        ...parts.ellipsis.attrs(scope.id),
        dir: prop("dir"),
        "data-index": props.index,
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
        onClick() {
          send({ type: "SET_PAGE", page: index, src: "item-click" })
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
        "data-disabled": dataAttr(isFirstPage),
        "aria-label": translations.previousTriggerLabel,
        onClick() {
          send({ type: "PREVIOUS_PAGE", src: "prev-trigger" })
        },
        ...(type === "button" && { disabled: isFirstPage, type: "button" }),
        ...getTriggerLinkProps(previousPage, isFirstPage),
      })
    },

    getFirstTriggerProps() {
      return normalize.element({
        ...parts.firstTrigger.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(isFirstPage),
        "aria-label": translations.firstTriggerLabel,
        onClick() {
          send({ type: "FIRST_PAGE", src: "first-trigger" })
        },
        ...(type === "button" && { disabled: isFirstPage, type: "button" }),
        ...getTriggerLinkProps(1, isFirstPage),
      })
    },

    getNextTriggerProps() {
      return normalize.element({
        ...parts.nextTrigger.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(isLastPage),
        "aria-label": translations.nextTriggerLabel,
        onClick() {
          send({ type: "NEXT_PAGE", src: "next-trigger" })
        },
        ...(type === "button" && { disabled: isLastPage, type: "button" }),
        ...getTriggerLinkProps(nextPage, isLastPage),
      })
    },

    getLastTriggerProps() {
      return normalize.element({
        ...parts.lastTrigger.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(isLastPage),
        "aria-label": translations.lastTriggerLabel,
        onClick() {
          send({ type: "LAST_PAGE", src: "last-trigger" })
        },
        ...(type === "button" && { disabled: isLastPage, type: "button" }),
        ...getTriggerLinkProps(totalPages, isLastPage),
      })
    },
  }
}
