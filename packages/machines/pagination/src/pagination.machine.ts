import { createMachine, memo } from "@zag-js/core"
import type { PageChangeReason, PaginationSchema } from "./pagination.types"

export const machine = createMachine<PaginationSchema>({
  props({ props }) {
    return {
      defaultPageSize: 10,
      siblingCount: 1,
      boundaryCount: 1,
      defaultPage: 1,
      type: "button",
      count: 1,
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable, getContext, getEvent }) {
    return {
      page: bindable(() => ({
        value: prop("page"),
        defaultValue: prop("defaultPage"),
        onChange(value) {
          const context = getContext()
          const reason = getEvent().src as PageChangeReason | undefined
          prop("onPageChange")?.({ page: value, pageSize: context.get("pageSize"), reason })
        },
      })),
      pageSize: bindable(() => ({
        value: prop("pageSize"),
        defaultValue: prop("defaultPageSize"),
        onChange(value) {
          prop("onPageSizeChange")?.({ pageSize: value })
        },
      })),
    }
  },

  entry: ["clampPageIfNeeded"],

  watch({ track, context, prop, send }) {
    track([() => context.get("pageSize")], () => {
      send({ type: "PAGE_SIZE.CHANGE", src: "page-size-change" })
    })
    track([() => prop("count")], () => {
      send({ type: "COUNT.CHANGE" })
    })
  },

  computed: {
    totalPages: memo(
      ({ prop, context }) => [context.get("pageSize"), prop("count")],
      // An empty list still has one page
      ([pageSize, count]) => Math.max(1, Math.ceil(count / pageSize)),
    ),
    pageRange: memo(
      ({ context, prop }) => [context.get("page"), context.get("pageSize"), prop("count")],
      ([page, pageSize, count]) => {
        const start = (page - 1) * pageSize
        return { start, end: Math.min(start + pageSize, count) }
      },
    ),
    previousPage: ({ context }) => (context.get("page") === 1 ? null : context.get("page") - 1),
    nextPage: ({ context, computed }) =>
      context.get("page") === computed("totalPages") ? null : context.get("page") + 1,
    isValidPage: ({ context, computed }) => context.get("page") >= 1 && context.get("page") <= computed("totalPages"),
  },

  on: {
    "PAGE.SET": {
      actions: ["setPage"],
    },
    "PAGE_SIZE.SET": {
      actions: ["setPageSize"],
    },
    "PAGE_SIZE.CHANGE": {
      actions: ["resetPageIfNeeded"],
    },
    "COUNT.CHANGE": {
      actions: ["clampPageIfNeeded"],
    },
    "PAGE.FIRST": {
      actions: ["goToFirstPage"],
    },
    "PAGE.LAST": {
      actions: ["goToLastPage"],
    },
    "PAGE.PREV": {
      guard: "canGoToPreviousPage",
      actions: ["goToPreviousPage"],
    },
    "PAGE.NEXT": {
      guard: "canGoToNextPage",
      actions: ["goToNextPage"],
    },
  },

  states: {
    idle: {},
  },

  implementations: {
    guards: {
      canGoToNextPage: ({ context, computed }) => context.get("page") < computed("totalPages"),
      canGoToPreviousPage: ({ context }) => context.get("page") > 1,
    },

    actions: {
      setPage({ context, event, computed }) {
        if (!Number.isFinite(event.page)) return
        context.set("page", clampPage(Math.trunc(event.page), computed("totalPages")))
      },
      setPageSize({ context, event }) {
        context.set("pageSize", event.size)
      },
      goToFirstPage({ context }) {
        context.set("page", 1)
      },
      goToLastPage({ context, computed }) {
        context.set("page", computed("totalPages"))
      },
      goToPreviousPage({ context, computed }) {
        context.set("page", (prev) => clampPage(prev - 1, computed("totalPages")))
      },
      goToNextPage({ context, computed }) {
        context.set("page", (prev) => clampPage(prev + 1, computed("totalPages")))
      },
      resetPageIfNeeded({ context, computed }) {
        if (computed("isValidPage")) return
        context.set("page", 1)
      },
      clampPageIfNeeded({ context, computed }) {
        if (computed("isValidPage")) return
        context.set("page", clampPage(context.get("page"), computed("totalPages")))
      },
    },
  },
})

const clampPage = (page: number, totalPages: number) => Math.min(Math.max(page, 1), totalPages)
