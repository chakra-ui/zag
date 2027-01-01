import type { EventObject, Service, Machine } from "@zag-js/core"

export type SortDirection = "ascending" | "descending"

export interface SortDescriptor<Item> {
  column: keyof Item
  direction: SortDirection
}

export interface LoadDetails<Item, Filter, Sorting, Cursor> {
  signal: AbortSignal | undefined
  /**
   * The items currently in the list when the load begins.
   * Empty on reload (unless `keepPreviousItems` is set); the existing items when loading more.
   */
  items: Item[]
  filter: Filter
  cursor?: Cursor | undefined
  sorting?: Sorting | undefined
}

export interface LoadResult<Item, Cursor> {
  items: Item[]
  cursor?: Cursor | undefined
}

export interface SortDetails<Item, Filter, Sorting> {
  items: Item[]
  sorting: Sorting
  filter: Filter
}

export type LoadDependency = string | number | boolean | undefined | null

export interface AsyncListProps<Item, Filter = string, Sorting = SortDescriptor<Item>, Cursor = string> {
  /**
   * The function to call when the list is loaded
   */
  load: (args: LoadDetails<Item, Filter, Sorting, Cursor>) => Promise<LoadResult<Item, Cursor>>
  /**
   * The function to call when the list is sorted client-side.
   * When provided, sorting is performed locally instead of triggering a new load.
   */
  sort?:
    | ((args: SortDetails<Item, Filter, Sorting>) => Promise<{ items: Item[] }> | { items: Item[] } | undefined)
    | undefined
  /**
   * The initial items to display
   */
  initialItems?: Item[] | undefined
  /**
   * The initial sorting state
   */
  initialSorting?: Sorting | undefined
  /**
   * The initial filter state
   */
  initialFilter?: Filter | undefined
  /**
   * Whether to keep the previous items visible while new data is loading.
   * Prevents content flash when filter or sort changes.
   * @default false
   */
  keepPreviousItems?: boolean | undefined
  /**
   * The dependencies to watch for changes
   */
  dependencies?: LoadDependency[] | undefined
  /**
   * Whether to automatically reload the list when the dependencies change
   */
  autoReload?: boolean | undefined
  /**
   * The function to call when the list is loaded successfully
   */
  onSuccess?: ((details: { items: Item[] }) => void | undefined) | undefined
  /**
   * The function to call when the list fails to load
   */
  onError?: ((details: { error: Error }) => void | undefined) | undefined
}

export interface AsyncListSchema<Item, Filter, Sorting, Cursor> {
  state: "idle" | "loading" | "loading.fetching" | "loading.sortQueued" | "sorting"
  props: AsyncListProps<Item, Filter, Sorting, Cursor>
  defaultPropKey: never
  context: {
    items: Item[]
    filter: Filter
    cursor?: Cursor | undefined
    sorting?: Sorting | undefined
    error?: Error | undefined
    isLoadingMore: boolean
  }
  refs: {
    abort: AbortController | null
    seq: number
    /** Fetched items waiting to be sorted */
    unsortedResult: { items: Item[]; cursor?: Cursor | undefined } | null
    /** What to go back to when a pending sort is cancelled */
    previousSort: { sorting?: Sorting | undefined; cursor?: Cursor | undefined } | null
  }
  event: EventObject
  action: string
  guard: string
  effect: string
}

export type AsyncListService<Item, Filter = string, Sorting = SortDescriptor<Item>, Cursor = string> = Service<
  AsyncListSchema<Item, Filter, Sorting, Cursor>
>

export type AsyncListMachine<Item, Filter = string, Sorting = SortDescriptor<Item>, Cursor = string> = Machine<
  AsyncListSchema<Item, Filter, Sorting, Cursor>
>

type Updater<T> = T | ((prev: T) => T)

export interface AsyncListApi<Item, Filter = string, Sorting = SortDescriptor<Item>, Cursor = string> {
  /**
   * The items in the list.
   */
  items: Item[]
  /**
   * The current filter state.
   */
  filter: Filter
  /**
   * The cursor for pagination.
   */
  cursor: Cursor | undefined
  /**
   * The current sorting state.
   */
  sorting: Sorting | undefined
  /**
   * Whether the list is loading (includes both fetching and sorting).
   */
  isLoading: boolean
  /**
   * Whether the list is loading more items via pagination.
   */
  isLoadingMore: boolean
  /**
   * Whether a client-side sort is in progress.
   */
  isSorting: boolean
  /**
   * Whether the list is empty.
   */
  isEmpty: boolean
  /**
   * Whether there are more items to load. `true` during a first load or reload, before the page says otherwise.
   */
  hasMore: boolean
  /**
   * The error instance returned by the last fetch.
   */
  error: Error | undefined
  /**
   * Function to abort the current fetch.
   */
  abort: VoidFunction
  /**
   * Function to reload the list
   */
  reload: VoidFunction
  /**
   * Function to load more items
   */
  loadMore: VoidFunction
  /**
   * Function to update the sorting state and trigger a sort.
   * Accepts a value or an updater function.
   */
  setSorting: (sorting: Updater<Sorting | undefined>) => void
  /**
   * Function to update the filter state and trigger a reload.
   * Accepts a value or an updater function.
   */
  setFilter: (filter: Updater<Filter>) => void
  /**
   * Function to reset the filter to `initialFilter`.
   * No-op if `initialFilter` was not provided.
   */
  clearFilter: VoidFunction
}
