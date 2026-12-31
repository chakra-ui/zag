import type { CollectionItem, CollectionOptions, ListCollection } from "@zag-js/collection"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { DismissableOptions, LayerSnapshot } from "@zag-js/dom-query/dismissable"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { LiveRegion } from "@zag-js/dom-query/live-region"
import type { Placement, PlacementAlign, PlacementSide, PositioningOptions } from "@zag-js/popper"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"
import type { AutoScrollHandlers } from "./select.dom"
import type { Typeahead } from "@zag-js/utils/search"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the select value:
 * - `item-select`: an item was clicked, pressed with Enter, or released after press-and-drag
 * - `select-all`: the select-all option was chosen
 * - `keyboard`: an arrow, Home or End key on the closed trigger selected an item
 * - `typeahead`: typing on the closed trigger selected a matching item
 * - `clear-trigger`: the clear trigger was pressed
 * - `autofill`: the browser autofilled the hidden select
 * - `form-reset`: the parent form was reset
 * - `script`: `setValue`, `selectValue`, `selectAll` or `clearValue` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type ValueChangeReason =
  | "item-select"
  | "select-all"
  | "keyboard"
  | "typeahead"
  | "clear-trigger"
  | "autofill"
  | "form-reset"
  | "script"

export interface ValueChangeDetails<T extends CollectionItem = CollectionItem> {
  value: string[]
  items: T[]
  /**
   * What changed the value
   */
  reason?: ValueChangeReason | undefined
}

/**
 * What moved the highlight:
 * - `pointer`: the pointer moved over or left an item
 * - `keyboard`: an arrow key, Home, End, PageUp or PageDown
 * - `typeahead`: typing jumped to a matching item
 * - `script`: `setHighlightedValue` was called
 */
export type HighlightChangeReason = "pointer" | "keyboard" | "typeahead" | "script" | "focus"

/**
 * Where the highlight goes as the list opens: the first selected item, or else the first or last item.
 * `"selected"` leaves the highlight alone when nothing is selected
 */
export type InitialHighlight = "first" | "last" | "selected"

export interface HighlightChangeDetails<T extends CollectionItem = CollectionItem> {
  highlightedValue: string | null
  highlightedItem: T | null
  highlightedIndex: number
  /** Undefined when the highlight follows opening, closing or a collection change */
  reason?: HighlightChangeReason | undefined
}

/**
 * What opened or closed the select:
 * - `trigger-click`: the trigger was pressed by pointer or Enter/Space
 * - `arrow-key`: an arrow key on the trigger opened the select
 * - `item-select`: an item was selected
 * - `select-all`: the select-all option was chosen
 * - `escape-key`: Escape was pressed
 * - `interact-outside`: the pointer was pressed outside
 * - `focus-outside`: focus moved outside
 * - `tab-key`: Tab moved focus out of the content
 * - `script`: `setOpen` was called
 */
export type OpenChangeReason =
  | "trigger-click"
  | "arrow-key"
  | "item-select"
  | "select-all"
  | "escape-key"
  | "close-watcher"
  | "interact-outside"
  | "focus-outside"
  | "parent-close"
  | "tab-key"
  | "script"
  | "agent"

export interface OpenChangeDetails {
  open: boolean
  value: string[]
  /**
   * What opened or closed the select
   */
  reason?: OpenChangeReason | undefined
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

export interface ItemAnnouncementDetails {
  value: string
  label: string
  selected: boolean
}

export interface IntlTranslations {
  clearTriggerLabel?: string | undefined
  /**
   * Format the live-region announcement when the highlighted item changes.
   * Useful for localizing the "selected" suffix or customizing the message.
   */
  itemAnnouncement?: ((details: ItemAnnouncementDetails) => string) | undefined
}

export type ElementIds = Partial<{
  root: string
  content: string
  list: string
  input: string
  control: string
  trigger: string
  clearTrigger: string
  label: string
  hiddenSelect: string
  positioner: string
  item: (id: string | number) => string
  itemGroup: (id: string | number) => string
  itemGroupLabel: (id: string | number) => string
}>

export interface SelectProps<T extends CollectionItem = CollectionItem>
  extends DirectionProperty, CommonProperties, FieldProperty, DismissableOptions {
  /**
   * Specifies the localized strings that identifies the accessibility elements and their states
   */
  translations?: IntlTranslations | undefined
  /**
   * The item collection
   */
  collection: ListCollection<T>
  /**
   * The ids of the elements in the select. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The `name` attribute of the underlying select.
   */
  name?: string | undefined
  /**
   * The associate form of the underlying select.
   */
  form?: string | undefined
  /**
   * The autocomplete attribute for the hidden select. Enables browser autofill (e.g. "address-level1" for state).
   */
  autoComplete?: string | undefined
  /**
   * Whether the select is disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether the select is invalid
   */
  invalid?: boolean | undefined
  /**
   * Whether the select is read-only
   */
  readOnly?: boolean | undefined
  /**
   * Whether the select is required
   */
  required?: boolean | undefined
  /**
   * Whether the select should close after an item is selected
   * @default true
   */
  closeOnSelect?: boolean | undefined
  /**
   * Whether the select blocks outside pointers and locks scroll while open
   * @default false
   */
  modal?: boolean | undefined
  /**
   * Function called when an item is selected
   */
  onSelect?: ((details: SelectionDetails) => void) | undefined
  /**
   * The callback fired when the highlighted item changes.
   */
  onHighlightChange?: ((details: HighlightChangeDetails<T>) => void) | undefined
  /**
   * The callback fired when the selected item changes.
   */
  onValueChange?: ((details: ValueChangeDetails<T>) => void) | undefined
  /**
   * Function called when the popup is opened
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * The positioning options of the menu.
   */
  positioning?: PositioningOptions | undefined
  /**
   * The controlled keys of the selected items
   */
  value?: string[] | undefined
  /**
   * The initial default value of the select when rendered.
   * Use when you don't need to control the value of the select.
   */
  defaultValue?: string[] | undefined
  /**
   * The controlled key of the highlighted item
   */
  highlightedValue?: string | null | undefined
  /**
   * The initial value of the highlighted item when opened.
   * Use when you don't need to control the highlighted value of the select.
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
   * Whether the list keeps focus and points at the highlighted item with `aria-activedescendant`.
   * When `false`, the highlighted item takes focus. A select with a filter input always keeps focus in the input.
   *
   * @default true
   */
  virtualFocus?: boolean | undefined
  /**
   * Number of items Page Up / Page Down moves the highlight by
   * @default 10
   */
  pageSize?: number | undefined
  /**
   * Whether to allow multiple selection
   */
  multiple?: boolean | undefined
  /**
   * With `multiple`, the most items that can be selected.
   * Once reached, the other items are disabled until one is deselected.
   */
  maxSelected?: number | undefined
  /**
   * Whether the select menu is open
   */
  open?: boolean | undefined
  /**
   * Whether the select's open state is controlled by the user
   */
  defaultOpen?: boolean | undefined
  /**
   * Function to scroll to a specific index
   */
  scrollToIndexFn?: ((details: ScrollToIndexDetails) => void) | undefined
  /**
   * Whether the value can be cleared by clicking the selected item.
   *
   * **Note:** this is only applicable for single selection
   */
  deselectable?: boolean | undefined
  /**
   * Whether the positioner overlaps the trigger so the selected item's text is
   * aligned with the trigger's value text. Only applies to mouse/keyboard input
   * and is automatically disabled for touch or when there is not enough space.
   * @default false
   */
  alignItemWithTrigger?: boolean | undefined
  /**
   * The element to focus when the select opens. Set or return `false` to leave focus where it is, or return
   * `null` to focus the first tabbable element in the content, usually the list.
   */
  initialFocusEl?: false | (() => HTMLElement | null | false) | null | undefined
  /**
   * The element to focus when the select closes. Set `false` to leave focus where it is, or return `null` to
   * focus the trigger.
   */
  finalFocusEl?: false | (() => HTMLElement | null) | undefined
  /**
   * The ARIA pattern of the popup. Drives `aria-haspopup` on the trigger and
   * the `role` of the content element.
   * - `"listbox"` (default): content is a passthrough wrapper; the list bears `role="listbox"`.
   * - `"dialog"`: content is announced as a dialog; useful when composing search inputs, tabs, or other widgets inside the popup.
   *
   * @default "listbox"
   */
  popupType?: "listbox" | "dialog" | undefined
}

type PropsWithDefault =
  | "pageSize"
  | "positioning"
  | "closeOnSelect"
  | "loopFocus"
  | "highlightOnHover"
  | "virtualFocus"
  | "popupType"
  | "collection"
  | "defaultValue"
  | "modal"

export interface SelectSchema<T extends CollectionItem = CollectionItem> {
  state: "idle" | "focused" | "open"
  props: SelectProps<T>
  defaultPropKey: PropsWithDefault
  context: {
    /**
     * The computed layer stack state used for declarative styles and attributes.
     */
    layer: LayerSnapshot | null
    rendered: { label: boolean }
    currentPlacement: Placement | undefined
    value: string[]
    highlightedValue: string | null
    fieldsetDisabled: boolean
    highlightedItem: T | null
    selectedItemMap: Map<string, T>
    scrollArrowVisibility: "none" | "top" | "bottom" | "both"
    aligned: boolean
    alignStyles: Record<string, string> | null
    inputFocused: boolean
  }
  computed: {
    hasSelectedItems: boolean
    isMaxSelected: boolean
    isTypingAhead: boolean
    isInteractive: boolean
    isDisabled: boolean
    selectedItems: T[]
    valueAsString: string
  }
  refs: {
    /** The event that asked a controlled popup to close, until it closes or the user's next key or press */
    closeRequest: EventObject | undefined
    typeahead: Typeahead
    highlightReason: HighlightChangeReason | undefined
    openMethod: "mouse" | "touch" | "keyboard" | null
    autoScrollTop: AutoScrollHandlers | null
    autoScrollBottom: AutoScrollHandlers | null
    realignWithTrigger: VoidFunction | null
    autoGrow: VoidFunction | null
    liveRegion: LiveRegion | null
    initialFocusFrame: AnimationFrame
    /** The open-time highlight rule, re-applied as the value or items change until the user takes over */
    initialHighlight: InitialHighlight | null
    triggerFocusFrame: AnimationFrame
    selectFrame: AnimationFrame
    focusFrame: AnimationFrame
    pressOrigin: { x: number; y: number; time: number } | null
    triggerPointerType: string | null
  }
  action: string
  guard: string
  effect: string
  event: EventObject
}

export type SelectService<T extends CollectionItem = CollectionItem> = Service<SelectSchema<T>>

export type SelectMachine<T extends CollectionItem = CollectionItem> = Machine<SelectSchema<T>>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps<T extends CollectionItem = CollectionItem> {
  /**
   * The item to render
   */
  item: T
  /**
   * Whether hovering outside should clear the highlighted state
   */
  persistFocus?: boolean | undefined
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
   * Whether the item is highlighted
   */
  highlighted: boolean
}

export interface RootState {
  /**
   * Whether the select is open
   */
  open: boolean
  /**
   * Whether the select is disabled
   */
  disabled: boolean
  /**
   * Whether the select is invalid
   */
  invalid: boolean
  /**
   * Whether the select is read-only
   */
  readOnly: boolean
  /**
   * Whether the select is required
   */
  required: boolean
  /**
   * Whether the trigger is focused
   */
  focused: boolean
}

export interface TriggerState extends RootState {
  /**
   * Whether the trigger is showing the placeholder (no selected items)
   */
  placeholderShown: boolean
}

export interface ContentState {
  /**
   * Whether the select is open
   */
  open: boolean
  /**
   * Whether the select is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the select has nested layered elements within it
   */
  hasNested: boolean
  /**
   * The current placement of the content relative to the trigger
   */
  placement: Placement | undefined
  /**
   * The side of the trigger the content is placed on
   */
  side: PlacementSide | undefined
  /**
   * How the content aligns with the trigger
   */
  align: PlacementAlign | undefined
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

export interface ScrollArrowProps {
  /**
   * Where the scroll arrow is placed.
   * - `"top"`: the arrow shown at the top of the popup (scrolls content up)
   * - `"bottom"`: the arrow shown at the bottom of the popup (scrolls content down)
   */
  placement: "top" | "bottom"
}

export interface SelectApi<T extends PropTypes = PropTypes, V extends CollectionItem = CollectionItem> {
  /**
   * Which scroll arrows should be visible based on the content's scroll position.
   * - `"none"`: content fits, no scrolling needed
   * - `"top"`: scrolled past the top (top arrow visible)
   * - `"bottom"`: more content below (bottom arrow visible)
   * - `"both"`: scrolled somewhere in the middle (both arrows visible)
   */
  scrollArrowVisibility: "none" | "top" | "bottom" | "both"
  /**
   * Whether the select is focused
   */
  focused: boolean
  /**
   * Whether the select is open
   */
  open: boolean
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
   * Function to highlight a value, or clear the highlight with `null`
   */
  setHighlightedValue: (value: string | null) => void
  /**
   * The selected items
   */
  selectedItems: V[]
  /**
   * Whether there's a selected option
   */
  hasSelectedItems: boolean
  /**
   * Whether `maxSelected` items are selected
   */
  isMaxSelected: boolean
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
   * Function to select all enabled values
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
   * Function to focus on the select input
   */
  focus: VoidFunction
  /**
   * Returns the state of a select item
   */
  getItemState: (props: ItemProps) => ItemState
  /**
   * Function to open or close the select
   */
  setOpen: (open: boolean, reason?: OpenChangeReason) => void
  /**
   * Function to toggle the select
   */
  collection: ListCollection<V>
  /**
   * Function to set the positioning options of the select
   */
  reposition: (options?: Partial<PositioningOptions>) => void
  /**
   * Whether the select allows multiple selections
   */
  multiple: boolean
  /**
   * Whether the select is disabled
   */
  disabled: boolean

  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getLabelProps: () => T["label"]
  getControlProps: () => T["element"]
  /**
   * Returns the state of the trigger
   */
  getTriggerState: () => TriggerState
  getTriggerProps: () => T["button"]
  getIndicatorProps: () => T["element"]
  getClearTriggerProps: () => T["button"]
  getValueTextProps: () => T["element"]
  getPositionerProps: () => T["element"]
  /**
   * Returns the state of the content
   */
  getContentState: () => ContentState
  getContentProps: () => T["element"]
  getListProps: () => T["element"]
  getInputProps: () => T["input"]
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
   * Props for an option that selects every enabled item, or unselects them all. Requires `multiple`.
   */
  getSelectAllProps: () => T["element"]
  getScrollArrowProps: (props: ScrollArrowProps) => T["element"]
  getHiddenSelectProps: () => T["select"]
}

/* -----------------------------------------------------------------------------
 * Re-exported types
 * -----------------------------------------------------------------------------*/

export type { CollectionItem, CollectionOptions, PositioningOptions }
