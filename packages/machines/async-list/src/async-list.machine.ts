import { createGuards, createMachine } from "@zag-js/core"
import { ensure, ensureProps } from "@zag-js/utils/guard"
import type { AsyncListSchema, LoadDependency } from "./async-list.types"

const { and } = createGuards<AsyncListSchema<any, any, any, any>>()

export const machine = createMachine<AsyncListSchema<any, any, any, any>>({
  props({ props }) {
    ensureProps(props, ["load"], "load is required")
    return props
  },

  context({ prop, bindable }) {
    return {
      items: bindable<any[]>(() => ({
        defaultValue: prop("initialItems") ?? [],
      })),
      cursor: bindable<any>(() => ({
        defaultValue: null,
      })),
      filter: bindable<any>(() => ({
        defaultValue: prop("initialFilter"),
      })),
      sorting: bindable<any>(() => ({
        defaultValue: prop("initialSorting"),
      })),
      error: bindable<any>(() => ({
        defaultValue: undefined,
      })),
      isLoadingMore: bindable<boolean>(() => ({
        defaultValue: false,
      })),
    }
  },

  refs() {
    return {
      abort: null,
      seq: 0,
      unsortedResult: null,
      previousSort: null,
    }
  },

  watch({ prop, track, send }) {
    track([() => hashDeps(prop("dependencies"))], () => {
      send({ type: "RELOAD" })
    })
  },

  // with autoReload, the first render already reports loading
  initialState({ prop }) {
    return prop("autoReload") ? "loading" : "idle"
  },

  on: {
    RELOAD: {
      target: "loading",
      reenter: true,
      actions: ["resetList", "clearIsLoadingMore"],
    },
  },

  states: {
    idle: {
      on: {
        LOAD_MORE: {
          guard: "hasCursor",
          target: "loading",
          actions: ["setIsLoadingMore"],
        },
        SORT: [
          {
            guard: "hasSortFn",
            target: "sorting",
            actions: ["setPreviousSort", "setSorting", "performSort"],
          },
          {
            target: "loading",
            actions: ["setPreviousSort", "setSorting", "clearCursor", "clearIsLoadingMore"],
          },
        ],
        FILTER: {
          target: "loading",
          actions: ["setFilter", "clearCursor", "clearPreviousSort", "clearIsLoadingMore"],
        },
      },
    },
    loading: {
      initial: "fetching",
      entry: ["performFetch"],
      exit: ["cancelFetch"],
      on: {
        SUCCESS: [
          {
            guard: and("isLatestRequest", "shouldSortItems"),
            target: "sorting",
            actions: ["setUnsortedResult", "performSort"],
          },
          {
            guard: "isLatestRequest",
            target: "idle",
            actions: ["setItems", "setCursor", "clearPreviousSort", "clearError", "invokeOnSuccess"],
          },
        ],
        RELOAD: {
          reenter: true,
          actions: ["resetList", "clearIsLoadingMore"],
        },
        FILTER: {
          reenter: true,
          actions: ["setFilter", "clearCursor", "clearPreviousSort", "clearIsLoadingMore"],
        },
        SORT: [
          {
            guard: "hasSortFn",
            target: "loading.sortQueued",
            actions: ["setPreviousSort", "setSorting"],
          },
          {
            reenter: true,
            actions: ["setPreviousSort", "setSorting", "clearCursor", "clearIsLoadingMore"],
          },
        ],
      },
      states: {
        fetching: {
          on: {
            ERROR: {
              guard: "isLatestRequest",
              target: "idle",
              actions: ["restorePreviousSort", "setError", "invokeOnError"],
            },
            ABORT: {
              target: "idle",
              actions: ["restorePreviousSort"],
            },
          },
        },
        // A local sort waits here for the request, and still applies to the loaded items without it
        sortQueued: {
          on: {
            ERROR: [
              {
                guard: and("isLatestRequest", "hasItems", "shouldSortItems"),
                target: "sorting",
                actions: ["setError", "invokeOnError", "performSort"],
              },
              {
                guard: "isLatestRequest",
                target: "idle",
                actions: ["restorePreviousSort", "setError", "invokeOnError"],
              },
            ],
            ABORT: [
              {
                guard: and("hasItems", "shouldSortItems"),
                target: "sorting",
                actions: ["performSort"],
              },
              {
                target: "idle",
                actions: ["restorePreviousSort"],
              },
            ],
          },
        },
      },
    },
    sorting: {
      exit: ["clearUnsortedResult"],
      on: {
        SUCCESS: {
          guard: "isLatestRequest",
          target: "idle",
          actions: ["setItems", "setCursor", "clearPreviousSort", "setError", "invokeOnSuccess"],
        },
        ERROR: {
          guard: "isLatestRequest",
          target: "idle",
          actions: ["restorePreviousSort", "setError", "invokeOnError"],
        },
        ABORT: {
          target: "idle",
          actions: ["restorePreviousSort"],
        },
        FILTER: {
          target: "loading",
          actions: ["setFilter", "clearCursor", "clearPreviousSort", "clearIsLoadingMore"],
        },
        SORT: [
          {
            guard: "hasSortFn",
            actions: ["setPreviousSort", "setSorting", "performSort"],
          },
          {
            target: "loading",
            actions: ["setPreviousSort", "setSorting", "clearCursor", "clearIsLoadingMore"],
          },
        ],
      },
    },
  },

  implementations: {
    guards: {
      isLatestRequest({ event, refs }) {
        return event.seq === refs.get("seq")
      },
      hasCursor({ context }) {
        return context.get("cursor") != null
      },
      hasItems({ context }) {
        return context.get("items").length > 0
      },
      hasSortFn({ prop }) {
        return prop("sort") != null
      },
      shouldSortItems({ context, prop }) {
        return prop("sort") != null && context.get("sorting") != null
      },
    },

    actions: {
      setIsLoadingMore({ context }) {
        context.set("isLoadingMore", true)
      },

      clearIsLoadingMore({ context }) {
        context.set("isLoadingMore", false)
      },

      performFetch({ context, prop, refs, send, event }) {
        const abort = new AbortController()
        refs.set("abort", abort)

        context.set("error", undefined)
        const seq = refs.get("seq") + 1
        refs.set("seq", seq)

        // Entry actions run before React's bindable settles, so the context flag is stale here.
        // `LOAD_MORE` is the only path into this state that appends.
        const isLoadingMore = event.type === "LOAD_MORE"

        const loadFn = prop("load")
        loadFn({
          signal: abort.signal,
          items: context.get("items"),
          cursor: isLoadingMore ? context.get("cursor") : null,
          filter: event.filter ?? context.get("filter"),
          sorting: event.sorting ?? context.get("sorting"),
        })
          .then(({ items, cursor }) => {
            send({ type: "SUCCESS", seq, items, cursor, append: isLoadingMore })
          })
          .catch((error) => {
            if (isAbortError(error)) return
            send({ type: "ERROR", seq, error: toError(error) })
          })
      },

      performSort({ context, prop, send, event, refs }) {
        const sortFn = prop("sort")
        ensure(sortFn, () => "[zag-js/async-list] sort is required")

        const seq = refs.get("seq") + 1
        refs.set("seq", seq)

        const { items, cursor } = refs.get("unsortedResult") ?? {
          items: context.get("items"),
          cursor: context.get("cursor"),
        }

        // Sorting after a failed or aborted load doesn't report success, and keeps the load error
        const loadFailed = event.type === "ERROR"
        const loadError = loadFailed ? event.error : undefined
        const loadStopped = loadFailed || event.type === "ABORT"

        const sortItems = async () =>
          sortFn({
            // A copy, since `items.sort()` sorts in place
            items: items.slice(),
            sorting: context.get("sorting"),
            filter: context.get("filter"),
          })

        sortItems()
          .then((result) => {
            // If sort function returns undefined or no items, keep existing data
            const sortedItems = result?.items ?? items
            send({ type: "SUCCESS", seq, items: sortedItems, cursor, error: loadError, silent: loadStopped })
          })
          .catch((error) => {
            send({ type: "ERROR", seq, error: loadFailed ? loadError : toError(error), silent: loadFailed })
          })
      },

      setSorting({ context, event }) {
        context.set("sorting", event.sorting)
      },

      setFilter({ context, event }) {
        context.set("filter", event.filter)
      },
      invokeOnSuccess({ prop, event }) {
        if (event.silent) return
        prop("onSuccess")?.({ items: event.items })
      },
      invokeOnError({ prop, event }) {
        if (event.silent) return
        prop("onError")?.({ error: event.error })
      },
      resetList({ context, prop, refs }) {
        if (prop("keepPreviousItems")) return
        context.set("items", [])
        context.set("cursor", null)
        refs.set("previousSort", null)
      },
      setItems({ context, event }) {
        context.set("items", (prev) => (event.append ? [...prev, ...event.items] : event.items))
      },
      setCursor({ context, event }) {
        context.set("cursor", event.cursor)
      },
      setUnsortedResult({ context, event, refs }) {
        const items = event.append ? [...context.get("items"), ...event.items] : event.items
        refs.set("unsortedResult", { items, cursor: event.cursor })
      },
      clearUnsortedResult({ refs }) {
        refs.set("unsortedResult", null)
      },
      setPreviousSort({ context, refs }) {
        // Keep the sort the items are in, if there are any
        if (refs.get("previousSort") || context.get("items").length === 0) return
        refs.set("previousSort", { sorting: context.get("sorting"), cursor: context.get("cursor") })
      },
      clearPreviousSort({ refs }) {
        refs.set("previousSort", null)
      },
      restorePreviousSort({ context, refs }) {
        const previousSort = refs.get("previousSort")
        if (!previousSort) return
        context.set("sorting", previousSort.sorting)
        context.set("cursor", previousSort.cursor)
        refs.set("previousSort", null)
      },
      setError({ context, event }) {
        context.set("error", event.error)
      },
      clearError({ context }) {
        context.set("error", undefined)
      },
      clearCursor({ context }) {
        context.set("cursor", null)
      },
      cancelFetch({ refs }) {
        refs.get("abort")?.abort()
        refs.set("abort", null)
      },
    },
  },
})

function isAbortError(err: unknown): err is DOMException {
  return err instanceof Error && err.name === "AbortError"
}

function toError(err: unknown): Error {
  return err instanceof Error ? err : new Error(String(err))
}

function hashDeps(deps: LoadDependency[] = []) {
  return deps.filter(Boolean).join(",")
}
