import type { EventObject, Machine, Service } from "@zag-js/core"
import type { CommonProperties, DirectionProperty, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the page:
 * - `item-click`: a page item was pressed
 * - `previous-trigger` / `next-trigger` / `first-trigger` / `last-trigger`: a navigation trigger was pressed
 * - `script`: `setPage`, `goToNextPage`, `goToPreviousPage`, `goToFirstPage` or `goToLastPage` was called
 * - `page-size-change`: a new page size left the page out of range, so it went back to page 1
 */
export type PageChangeReason =
  | "item-click"
  | "previous-trigger"
  | "next-trigger"
  | "first-trigger"
  | "last-trigger"
  | "script"
  | "page-size-change"

export interface PageChangeDetails {
  page: number
  pageSize: number
  reason?: PageChangeReason | undefined
}

export interface PageSizeChangeDetails {
  pageSize: number
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface ItemLabelDetails {
  page: number
  totalPages: number
}

export interface PageUrlDetails {
  page: number
  pageSize: number
}

export interface IntlTranslations {
  rootLabel?: string | undefined
  firstTriggerLabel?: string | undefined
  previousTriggerLabel?: string | undefined
  nextTriggerLabel?: string | undefined
  lastTriggerLabel?: string | undefined
  itemLabel?: ((details: ItemLabelDetails) => string) | undefined
}

export interface ElementIds {
  root?: string | undefined
  ellipsis?: ((index: number) => string) | undefined
  firstTrigger?: string | undefined
  previousTrigger?: string | undefined
  nextTrigger?: string | undefined
  lastTrigger?: string | undefined
  item?: ((page: number) => string) | undefined
}

export interface PaginationProps extends DirectionProperty, CommonProperties {
  /**
   * The ids of the elements in the accordion. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * Specifies the localized strings that identifies the accessibility elements and their states
   */
  translations?: IntlTranslations | undefined
  /**
   * Total number of data items
   */
  count?: number | undefined
  /**
   * The controlled number of data items per page
   */
  pageSize?: number | undefined
  /**
   * The initial number of data items per page when rendered.
   * Use when you don't need to control the page size of the pagination.
   * @default 10
   */
  defaultPageSize?: number | undefined
  /**
   * Number of pages to show beside active page
   * @default 1
   */
  siblingCount?: number | undefined
  /**
   * Number of pages to show at the beginning and end
   * @default 1
   */
  boundaryCount?: number | undefined
  /**
   * The controlled active page
   */
  page?: number | undefined
  /**
   * The initial active page when rendered.
   * Use when you don't need to control the active page of the pagination.
   * @default 1
   */
  defaultPage?: number | undefined
  /**
   * Called when the page number is changed
   */
  onPageChange?: ((details: PageChangeDetails) => void) | undefined
  /**
   * Called when the page size is changed
   */
  onPageSizeChange?: ((details: PageSizeChangeDetails) => void) | undefined
  /**
   * The type of the trigger element
   * @default "button"
   */
  type?: "button" | "link" | undefined
  /**
   * Function to generate href attributes for pagination links.
   * Only used when `type` is set to "link".
   */
  getPageUrl?: ((details: PageUrlDetails) => string) | undefined
  /**
   * Whether pressing the items and triggers does nothing. The API still changes the page.
   */
  disabled?: boolean | undefined
}

type PropsWithDefault = "defaultPageSize" | "defaultPage" | "siblingCount" | "boundaryCount" | "type" | "count"

interface PrivateContext {
  page: number
  pageSize: number
}

type ComputedContext = Readonly<{
  /**
   * Total number of pages
   */
  totalPages: number
  /**
   * Index of first and last data items on current page
   */
  pageRange: { start: number; end: number }
  /**
   * The previous page index
   */
  previousPage: number | null
  /**
   * The next page index
   */
  nextPage: number | null
  /**
   * Whether the current page is valid
   */
  isValidPage: boolean
}>

export interface PaginationSchema {
  state: "idle"
  props: PaginationProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  computed: ComputedContext
  event: EventObject
  action: string
  guard: string
  effect: string
}

export type PaginationService = Service<PaginationSchema>

export type PaginationMachine = Machine<PaginationSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps {
  type: "page"
  value: number
}

export interface ItemState {
  /**
   * The page number of the item
   */
  value: number
  /**
   * Whether the item is the current page
   */
  current: boolean
}

export interface EllipsisProps {
  index: number
}

export type Pages = Array<{ type: "ellipsis" } | { type: "page"; value: number }>

interface PageRange {
  start: number
  end: number
}

export interface PaginationApi<T extends PropTypes = PropTypes> {
  /**
   * The current page.
   */
  page: number
  /**
   * The total number of data items.
   */
  count: number
  /**
   * The number of data items per page.
   */
  pageSize: number
  /**
   * The total number of pages.
   */
  totalPages: number
  /**
   * The page range. Represented as an array of page numbers (including ellipsis)
   */
  pages: Pages
  /**
   * The previous page.
   */
  previousPage: number | null
  /**
   * The next page.
   */
  nextPage: number | null
  /**
   * The page range. Represented as an object with `start` and `end` properties.
   */
  pageRange: PageRange
  /**
   * The type of the pagination controls.
   */
  type: "button" | "link"
  /**
   * Returns the url for the given page, or `undefined` when `getPageUrl` is not provided.
   */
  getPageUrl: (page: number) => string | undefined
  /**
   * Function to slice an array of data based on the current page.
   */
  slice: <V>(data: V[]) => V[]
  /**
   * Function to set the page size.
   */
  setPageSize: (size: number) => void
  /**
   * Function to set the current page.
   */
  setPage: (page: number) => void
  /**
   * Function to go to the next page.
   */
  goToNextPage: VoidFunction
  /**
   * Function to go to the previous page.
   */
  goToPreviousPage: VoidFunction
  /**
   * Function to go to the first page.
   */
  goToFirstPage: VoidFunction
  /**
   * Function to go to the last page.
   */
  goToLastPage: VoidFunction

  getRootProps: () => T["element"]
  getEllipsisProps: (props: EllipsisProps) => T["element"]
  /**
   * Returns the state of a pagination item
   */
  getItemState: (props: ItemProps) => ItemState
  getItemProps: (props: ItemProps) => T["element"]
  getFirstTriggerProps: () => T["element"]
  getPreviousTriggerProps: () => T["element"]
  getNextTriggerProps: () => T["element"]
  getLastTriggerProps: () => T["element"]
}
