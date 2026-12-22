import type { CollectionItem, GridCollection, ListCollection, Selection, SelectionMode } from "@zag-js/collection"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { CommonProperties, DirectionProperty, PropTypes } from "@zag-js/types"
import type { Typeahead } from "@zag-js/utils/search"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the selection:
 * - `item-select`: an item was clicked or pressed with Enter or Space
 * - `select-all`: the select-all item or Ctrl/Cmd+A selected every item
 * - `keyboard`: arrow-key navigation moved the selection
 * - `escape-key`: Escape cleared the selection
 * - `script`: `selectValue`, `setValue`, `selectAll` or `clearValue` was called
 */
export type ValueChangeReason = "item-select" | "select-all" | "keyboard" | "escape-key" | "script"

export interface ValueChangeDetails<T extends CollectionItem = CollectionItem> {
  value: string[]
  items: T[]
  reason?: ValueChangeReason | undefined
}

/**
 * The reason for the highlight change
 * - `pointer`: the pointer moved over or clicked an item
 * - `keyboard`: an arrow, Home, End, PageUp or PageDown key
 * - `typeahead`: typing matched an item
 * - `script`: `setHighlightedValue`, `highlightFirst`, `highlightLast`, `highlightNext` or `highlightPrevious` was called
 */
export type HighlightChangeReason = "pointer" | "keyboard" | "typeahead" | "focus" | "script"

export interface HighlightChangeDetails<T extends CollectionItem = CollectionItem> {
  highlightedValue: string | null
  highlightedItem: T | null
  highlightedIndex: number
  /** Undefined when the highlight follows focus, typing in the input or a collection change */
  reason?: HighlightChangeReason | undefined
}

export interface ScrollToIndexDetails {
  index: number
  immediate?: boolean | undefined
  getElement: () => HTMLElement | null
}

export interface SelectionDetails {
  value: string
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export type ElementIds = Partial<{
  root: string
  content: string
  list: string
  label: string
  item: (id: string | number) => string
  itemGroup: (id: string | number) => string
  itemGroupLabel: (id: string | number) => string
}>

export interface ListboxProps<T extends CollectionItem = CollectionItem> extends DirectionProperty, CommonProperties {
  /**
   * The orientation of the listbox.
   * @default "vertical"
   */
  orientation?: "horizontal" | "vertical" | undefined
  /**
   * The item collection
   */
  collection: ListCollection<T> | GridCollection<T>
  /**
   * The ids of the elements in the listbox. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * Whether the listbox is disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether to disallow selecting all items when `meta+a` is pressed
   */
  disallowSelectAll?: boolean | undefined
  /**
   * The callback fired when the highlighted item changes.
   */
  onHighlightChange?: ((details: HighlightChangeDetails<T>) => void) | undefined
  /**
   * The callback fired when the selected item changes.
   */
  onValueChange?: ((details: ValueChangeDetails<T>) => void) | undefined
  /**
   * The controlled keys of the selected items
   */
  value?: string[] | undefined
  /**
   * The initial default value of the listbox when rendered.
   * Use when you don't need to control the value of the listbox.
   *
   * @default []
   */
  defaultValue?: string[] | undefined
  /**
   * The controlled key of the highlighted item
   */
  highlightedValue?: string | null | undefined
  /**
   * The initial value of the highlighted item when opened.
   * Use when you don't need to control the highlighted value of the listbox.
   */
  defaultHighlightedValue?: string | null | undefined
  /**
   * Whether to loop the keyboard navigation through the options
   * @default false
   */
  loopFocus?: boolean | undefined
  /**
   * Whether moving the pointer over an item highlights it. Turn it off to style `:hover` apart from
   * `[data-highlighted]`, which then only follows the keyboard.
   * @default true
   */
  highlightOnHover?: boolean | undefined
  /**
   * Number of items Page Up / Page Down moves the highlight by
   * @default 10
   */
  pageSize?: number | undefined
  /**
   * How multiple selection should behave in the listbox.
   *
   * - `single`: The user can select a single item.
   * - `multiple`: The user can select multiple items without using modifier keys.
   * - `extended`: The user can select multiple items by using modifier keys.
   *
   * @default "single"
   */
  selectionMode?: SelectionMode | undefined
  /**
   * Function to scroll to a specific index
   */
  scrollToIndexFn?: ((details: ScrollToIndexDetails) => void) | undefined
  /**
   * Whether to select the item when it is highlighted
   */
  selectOnHighlight?: boolean | undefined
  /**
   * Whether the selection can be cleared: clicking the selected item in single mode deselects it,
   * and Escape clears the selection
   */
  deselectable?: boolean | undefined
  /**
   * Whether to enable typeahead on the listbox
   */
  typeahead?: boolean | undefined
  /**
   * Whether the list keeps focus and points at the highlighted item with `aria-activedescendant`.
   * When `false`, the highlighted item takes focus and is the tab stop.
   *
   * @default true
   */
  virtualFocus?: boolean | undefined
  /**
   * Function called when an item is selected
   */
  onSelect?: ((details: SelectionDetails) => void) | undefined
}

type PropsWithDefault = "pageSize" | "collection" | "selectionMode" | "virtualFocus" | "highlightOnHover"

export interface ListboxSchema<T extends CollectionItem = CollectionItem> {
  state: "idle"
  props: ListboxProps<T>
  defaultPropKey: PropsWithDefault
  context: {
    value: string[]
    highlightedValue: string | null
    highlightedItem: T | null
    selectedItemMap: Map<string, T>
    focused: boolean
  }
  computed: {
    hasSelectedItems: boolean
    isTypingAhead: boolean
    isInteractive: boolean
    selection: Selection
    multiple: boolean
    selectedItems: T[]
    valueAsString: string
  }
  refs: {
    highlightReason: HighlightChangeReason | undefined
    typeahead: Typeahead
    focusVisible: boolean
    inputState: { autoHighlight: boolean; focused: boolean }
    anchorValue: string | null
    currentValue: string | null
    focusFrame: AnimationFrame
  }
  action: string
  guard: string
  effect: string
  event: EventObject
}

export type ListboxService<T extends CollectionItem = CollectionItem> = Service<ListboxSchema<T>>

export type ListboxMachine<T extends CollectionItem = CollectionItem> = Machine<ListboxSchema<T>>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps<T extends CollectionItem = CollectionItem> {
  /**
   * The item to render
   */
  item: T
}

export interface ItemState {
  /**
   * The underlying value of the item
   */
  value: string
  /**
   * Whether the item is disabled
   */
  disabled: boolean
  /**
   * Whether the item is selected
   */
  selected: boolean
  /**
   * Whether the item is highlighted while the list has focus
   */
  highlighted: boolean
  /**
   * Whether the item is highlighted while the list has keyboard focus
   */
  focusVisible: boolean
}

export interface SelectAllState {
  /**
   * Whether every enabled item is selected
   */
  checked: boolean
  /**
   * Whether some enabled items are selected, but not all
   */
  indeterminate: boolean
  /**
   * Whether the option is highlighted
   */
  highlighted: boolean
  /**
   * Whether there's nothing to select
   */
  disabled: boolean
}

export interface ItemGroupProps {
  id: string
}

export interface ItemGroupLabelProps {
  htmlFor: string
}

export interface ContentState {
  /**
   * The orientation of the listbox
   */
  orientation: "horizontal" | "vertical"
  /**
   * The layout of the listbox content
   */
  layout: "list" | "grid"
  /**
   * Whether the listbox has no items
   */
  empty: boolean
}

export interface ListState {
  /**
   * The orientation of the listbox
   */
  orientation: "horizontal" | "vertical"
  /**
   * The layout of the listbox content
   */
  layout: "list" | "grid"
  /**
   * Whether the listbox has no items
   */
  empty: boolean
  /**
   * Whether the listbox allows multiple selection
   */
  multiple: boolean
}

export interface InputProps {
  /**
   * Whether to automatically highlight the item when typing
   * @default false
   */
  autoHighlight?: boolean | undefined
  /**
   * Determines how keyboard conflicts in the input are resolved.
   * - "caret": keep native text-editing behavior
   * - "navigate": forward supported keys to listbox navigation
   * @default "caret"
   */
  keyboardPriority?: "caret" | "navigate" | undefined
}

export interface ListboxApi<T extends PropTypes = PropTypes, V extends CollectionItem = CollectionItem> {
  /**
   * Whether the select value is empty
   */
  empty: boolean
  /**
   * The value of the highlighted item
   */
  highlightedValue: string | null
  /**
   * The highlighted item
   */
  highlightedItem: V | null
  /**
   * Function to focus the list, or its filter input when it has one.
   * The highlighted item shows only while the list or input has focus.
   */
  focus: VoidFunction
  /**
   * Function to highlight a value, or clear the highlight with `null`
   */
  setHighlightedValue: (value: string | null) => void
  /**
   * Function to highlight the first value
   */
  highlightFirst: VoidFunction
  /**
   * Function to highlight the last value
   */
  highlightLast: VoidFunction
  /**
   * Function to highlight the next value
   */
  highlightNext: VoidFunction
  /**
   * Function to highlight the previous value
   */
  highlightPrevious: VoidFunction
  /**
   * The selected items
   */
  selectedItems: V[]
  /**
   * Whether there's a selected option
   */
  hasSelectedItems: boolean
  /**
   * The selected item keys
   */
  value: string[]
  /**
   * The string representation of the selected items
   */
  valueAsString: string
  /**
   * Function to select a value
   */
  selectValue: (value: string) => void
  /**
   * Function to select all enabled values.
   *
   * **Note**: This should only be called when the selectionMode is `multiple` or `extended`.
   * Otherwise, an exception will be thrown.
   */
  selectAll: VoidFunction
  /**
   * Function to set the value of the select
   */
  setValue: (value: string[]) => void
  /**
   * Function to clear the value of the select.
   * If a value is provided, it will only clear that value, otherwise, it will clear all values.
   */
  clearValue: (value?: string) => void
  /**
   * Returns the state of a select item
   */
  getItemState: (props: ItemProps) => ItemState
  /**
   * Function to toggle the select
   */
  collection: ListCollection<V>
  /**
   * Whether the select is disabled
   */
  disabled: boolean

  getInputProps: (props?: InputProps) => T["input"]
  getRootProps: () => T["element"]
  getLabelProps: () => T["label"]
  getValueTextProps: () => T["element"]
  /**
   * Returns the state of the content
   */
  getContentState: () => ContentState
  getContentProps: () => T["element"]
  /**
   * Returns the state of the list
   */
  getListState: () => ListState
  getListProps: () => T["element"]
  getEmptyProps: () => T["element"]
  getItemProps: (props: ItemProps) => T["element"]
  getItemTextProps: (props: ItemProps) => T["element"]
  getItemIndicatorProps: (props: ItemProps) => T["element"]
  getItemGroupProps: (props: ItemGroupProps) => T["element"]
  getItemGroupLabelProps: (props: ItemGroupLabelProps) => T["element"]
  /**
   * Returns the state of the select-all option
   */
  getSelectAllState: () => SelectAllState
  /**
   * Props for an option that selects every enabled item, or unselects them all.
   * Requires `multiple` or `extended` selection and a list layout.
   */
  getSelectAllProps: () => T["element"]
}
