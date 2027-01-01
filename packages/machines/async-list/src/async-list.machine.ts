import { createGuards, createMachine } from "@zag-js/core"
import { ensure, ensureProps } from "@zag-js/utils"
import type { AsyncListSchema, LoadDependency, SortDescriptor } from "./async-list.types"

const { and } = createGuards<AsyncListSchema<any, any>>()

export const machine = createMachine<AsyncListSchema<any, any>>({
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
      filterText: bindable<string>(() => ({
        defaultValue: prop("initialFilterText") ?? "",
      })),
      sortDescriptor: bindable<SortDescriptor<any> | undefined>(() => ({
        defaultValue: prop("initialSortDescriptor"),
      })),
      error: bindable<any>(() => ({
        defaultValue: undefined,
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

  initialState() {
    return "idle"
  },

  on: {
    RELOAD: {
      target: "loading",
      reenter: true,
      actions: ["clearItems", "clearCursor", "clearPreviousSort"],
    },
  },

  entry: ["loadIfNeeded"],

  states: {
    idle: {
      on: {
        LOAD_MORE: {
          guard: "hasCursor",
          target: "loading",
        },
        SORT: [
          {
            guard: "hasSortFn",
            target: "sorting",
            actions: ["setPreviousSort", "setSortDescriptor", "performSort"],
          },
          {
            target: "loading",
            actions: ["setPreviousSort", "setSortDescriptor", "clearCursor"],
          },
        ],
        FILTER: {
          target: "loading",
          actions: ["setFilterText", "clearCursor", "clearPreviousSort"],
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
          actions: ["clearItems", "clearCursor", "clearPreviousSort"],
        },
        FILTER: {
          reenter: true,
          actions: ["setFilterText", "clearCursor", "clearPreviousSort"],
        },
        SORT: [
          {
            guard: "hasSortFn",
            target: "loading.sortQueued",
            actions: ["setPreviousSort", "setSortDescriptor"],
          },
          {
            reenter: true,
            actions: ["setPreviousSort", "setSortDescriptor", "clearCursor"],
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
          actions: ["setFilterText", "clearCursor", "clearPreviousSort"],
        },
        SORT: [
          {
            guard: "hasSortFn",
            actions: ["setPreviousSort", "setSortDescriptor", "performSort"],
          },
          {
            target: "loading",
            actions: ["setPreviousSort", "setSortDescriptor", "clearCursor"],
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
        return prop("sort") != null && context.get("sortDescriptor") != null
      },
    },

    actions: {
      loadIfNeeded({ prop, send }) {
        // if (prop("dependencies") == null) return
        if (!prop("autoReload")) return
        send({ type: "RELOAD" })
      },

      performFetch({ context, prop, refs, send, event }) {
        const abort = new AbortController()
        refs.set("abort", abort)

        context.set("error", undefined)
        const seq = refs.get("seq") + 1
        refs.set("seq", seq)

        const isLoadMore = event.type === "LOAD_MORE"

        const loadFn = prop("load")
        loadFn({
          signal: abort.signal,
          cursor: isLoadMore ? context.get("cursor") : null,
          filterText: event.filterText ?? context.get("filterText"),
          sortDescriptor: event.sortDescriptor ?? context.get("sortDescriptor"),
        })
          .then(({ items, cursor }) => {
            send({ type: "SUCCESS", seq, items, cursor, append: isLoadMore })
          })
          .catch((error) => {
            if (isAbortError(error)) return
            send({ type: "ERROR", seq, error })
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
            descriptor: context.get("sortDescriptor")!,
            filterText: context.get("filterText"),
          })

        sortItems()
          .then((result) => {
            // If sort function returns undefined or no items, keep existing data
            const sortedItems = result?.items ?? items
            send({ type: "SUCCESS", seq, items: sortedItems, cursor, error: loadError, silent: loadStopped })
          })
          .catch((error) => {
            send({ type: "ERROR", seq, error: loadFailed ? loadError : error, silent: loadFailed })
          })
      },

      setSortDescriptor({ context, event }) {
        context.set("sortDescriptor", event.sortDescriptor)
      },

      setFilterText({ context, event }) {
        context.set("filterText", event.filterText)
      },
      invokeOnSuccess({ prop, event }) {
        if (event.silent) return
        prop("onSuccess")?.({ items: event.items })
      },
      invokeOnError({ prop, event }) {
        if (event.silent) return
        prop("onError")?.({ error: event.error })
      },
      clearItems({ context }) {
        context.set("items", [])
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
        refs.set("previousSort", { sortDescriptor: context.get("sortDescriptor"), cursor: context.get("cursor") })
      },
      clearPreviousSort({ refs }) {
        refs.set("previousSort", null)
      },
      restorePreviousSort({ context, refs }) {
        const previousSort = refs.get("previousSort")
        if (!previousSort) return
        context.set("sortDescriptor", previousSort.sortDescriptor)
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

function hashDeps(deps: LoadDependency[] = []) {
  return deps.filter(Boolean).join(",")
}
