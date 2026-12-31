import type { CollectionItem, CollectionOptions, ListCollection } from "@zag-js/collection"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { DismissableOptions, LayerSnapshot } from "@zag-js/dom-query/dismissable"
import type { AnimationFrame, ModifierKeys } from "@zag-js/dom-query"
import type { Placement, PlacementAlign, PlacementSide, PositioningOptions } from "@zag-js/popper"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"
import type { LiveRegion } from "@zag-js/dom-query/live-region"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the combobox value:
 * - `item-select`: an item was clicked or selected with Enter
 * - `select-all`: the select-all item was chosen
 * - `clear-trigger`: the clear trigger was pressed
 * - `chip-remove`: a chip was removed
 * - `input-clear`: emptying the text cleared a single selection
 * - `escape-key`: Escape brought back a value cleared by emptying the text
 * - `form-reset`: the parent form was reset
 * - `script`: `setValue`, `selectValue` or `clearValue` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type ValueChangeReason =
  | "item-select"
  | "select-all"
  | "clear-trigger"
  | "chip-remove"
  | "input-clear"
  | "escape-key"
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
 * Where the highlight goes as the list opens: the first selected item, or else the first or last item.
 * `"selected"` leaves the highlight alone when nothing is selected
 */
export type InitialHighlight = "first" | "last" | "selected"

/**
 * What moved the highlight:
 * - `pointer`: the pointer moved over or left an item
 * - `keyboard`: an arrow key, Home, End, PageUp or PageDown
 * - `script`: `setHighlightedValue` was called
 */
export type HighlightChangeReason = "pointer" | "keyboard" | "script"

export interface HighlightChangeDetails<T extends CollectionItem = CollectionItem> {
  highlightedValue: string | null
  highlightedItem: T | null
  /** Undefined when the highlight follows typing, opening, closing or a collection change */
  reason?: HighlightChangeReason | undefined
}

/**
 * The reason for the input value change
 */
export type InputValueChangeReason =
  | "input-change" // User typed in the input
  | "item-select" // Item was selected and input value changed based on selection behavior
  | "clear-trigger" // Clear button was clicked
  | "script" // Programmatically changed
  | "agent" // An agent changed it on the user's behalf
  | "interact-outside" // User clicked outside or blurred the input
  | "escape-key" // Escape closed the list
  | "trigger-click" // The trigger closed the list
  | "arrow-key" // Alt+ArrowUp closed the list
  | "form-reset" // The parent form was reset

export interface InputValueChangeDetails {
  inputValue: string
  reason?: InputValueChangeReason | undefined
}

/**
 * The reason for the combobox open/close state change
 */
export type OpenChangeReason =
  | "input-click" // User clicked the input
  | "trigger-click" // User clicked the trigger button
  | "script" // Programmatically changed
  | "agent" // An agent changed it on the user's behalf
  | "arrow-key" // User pressed arrow keys or used the listbox navigation keys
  | "input-change" // Input value changed
  | "interact-outside" // User clicked outside
  | "escape-key" // User pressed escape
  | "close-watcher" // User pressed Android's Back
  | "item-select" // User selected an item
  | "select-all" // User chose the select-all option
  | "clear-trigger" // User clicked clear button

export interface OpenChangeDetails {
  open: boolean
  reason?: OpenChangeReason | undefined
  value: string[]
}

export interface ScrollToIndexDetails {
  index: number
  immediate?: boolean | undefined
  getElement: () => HTMLElement | null
}

export interface NavigateDetails {
  value: string
  node: HTMLAnchorElement
  href: string
  /**
   * The modifier keys held when the item was activated
   */
  modifiers: ModifierKeys
}

export interface SelectionDetails {
  value: string[]
  itemValue: string
  /**
   * The modifier keys held when the item was activated
   */
  modifiers: ModifierKeys
}

export interface CreateDetails {
  /**
   * The trimmed text to create an item from
   */
  inputValue: string
  /**
   * Aborted when the list closes or the text changes
   */
  signal: AbortSignal
}

export interface CreateItemFailedDetails {
  /**
   * The text the create was started with
   */
  inputValue: string
  /**
   * The reason the create failed
   */
  error: Error
}

export interface HighlightedItemDetails {
  label: string
  selected: boolean
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface IntlTranslations {
  triggerLabel?: string | undefined
  clearTriggerLabel?: string | undefined
  /**
   * The label of a chip's remove trigger
   */
  removeChipTriggerLabel?: ((label: string) => string) | undefined
  /**
   * The message announced when a chip is removed.
   * Return an empty string to disable the announcement.
   */
  chipRemoved?: ((label: string) => string) | undefined
  /**
   * The message announced to screen readers when the results settle after typing.
   * Return an empty string to disable the announcement.
   */
  resultsCount?: ((count: number) => string) | undefined
  /**
   * The message announced to screen readers when typing yields no results.
   * Set to an empty string to disable the announcement.
   */
  noResults?: string | undefined
  /**
   * The message announced to screen readers while results are loading.
   * Set to an empty string to disable the announcement.
   */
  loading?: string | undefined
  /**
   * The message announced on Apple platforms when an option is highlighted.
   * Return an empty string to disable the announcement.
   */
  highlightedItem?: ((details: HighlightedItemDetails) => string) | undefined
  /**
   * The message announced when an async create starts
   */
  creatingItem?: ((inputValue: string) => string) | undefined
  /**
   * The message announced when an async create fails
   */
  createItemFailed?: ((details: CreateItemFailedDetails) => string) | undefined
  /**
   * The message announced when selecting another item would pass `maxSelected`.
   * Return an empty string to disable the announcement.
   */
  maxSelectedReached?: ((max: number) => string) | undefined
}

export interface HiddenInputProps {
  /**
   * The value to submit. Pass one per selected value with `multiple`
   */
  value?: string | undefined
}

export type ElementIds = Partial<{
  root: string
  label: string
  control: string
  input: string
  content: string
  list: string
  trigger: string
  clearTrigger: string
  item: (id: string, index?: number) => string
  positioner: string
  hiddenInput: string
  itemGroup: (id: string | number) => string
  itemGroupLabel: (id: string | number) => string
  chip: (value: string) => string
}>

export interface ComboboxProps<T extends CollectionItem = CollectionItem>
  extends DirectionProperty, CommonProperties, FieldProperty, DismissableOptions {
  /**
   * The controlled open state of the combobox
   */
  open?: boolean | undefined
  /**
   * The initial open state of the combobox when rendered.
   * Use when you don't need to control the open state of the combobox.
   */
  defaultOpen?: boolean | undefined
  /**
   * The ids of the elements in the combobox. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The controlled value of the combobox's input
   */
  inputValue?: string | undefined
  /**
   * The initial value of the combobox's input when rendered.
   * Use when you don't need to control the value of the combobox's input.
   * @default ""
   */
  defaultInputValue?: string | undefined
  /**
   * The `name` of the hidden input that submits the value. Render it with `getHiddenInputProps`
   */
  name?: string | undefined
  /**
   * The id of the form the hidden input belongs to
   */
  form?: string | undefined
  /**
   * Whether the combobox is disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether the combobox is readonly. This puts the combobox in a "non-editable" mode
   * but the user can still interact with it
   */
  readOnly?: boolean | undefined
  /**
   * Whether the combobox is invalid
   */
  invalid?: boolean | undefined
  /**
   * Whether the combobox is required
   */
  required?: boolean | undefined
  /**
   * The placeholder text of the combobox's input
   */
  placeholder?: string | undefined
  /**
   * The initial highlighted value of the combobox when rendered.
   * Use when you don't need to control the highlighted value of the combobox.
   */
  defaultHighlightedValue?: string | null | undefined
  /**
   * The controlled highlighted value of the combobox
   */
  highlightedValue?: string | null | undefined
  /**
   * The controlled value of the combobox's selected items
   */
  value?: string[] | undefined
  /**
   * The initial value of the combobox's selected items when rendered.
   * Use when you don't need to control the value of the combobox's selected items.
   * @default []
   */
  defaultValue?: string[] | undefined
  /**
   * Whether to highlight the first item as the user types
   * @default false
   */
  autoHighlight?: boolean | undefined
  /**
   * The behavior of the combobox input when an item is selected
   *
   * - `replace`: The selected item string is set as the input value
   * - `clear`: The input value is cleared
   * - `preserve`: The input value is kept as typed
   *
   * @default "replace"
   */
  selectionBehavior?: "clear" | "replace" | "preserve" | undefined
  /**
   * Whether to autofocus the input on mount
   */
  autoFocus?: boolean | undefined
  /**
   * Whether to open the combobox popup on initial click on the input
   * @default false
   */
  openOnClick?: boolean | undefined
  /**
   * Whether to show the combobox when the input value changes
   * @default true
   */
  openOnChange?: boolean | ((details: InputValueChangeDetails) => boolean) | undefined
  /**
   * Whether to allow typing custom values in the input
   */
  allowCustomValue?: boolean | undefined
  /**
   * Whether to loop the keyboard navigation through the items
   * @default true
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
   * The positioning options to dynamically position the menu
   * @default { placement: "bottom", sameWidth: true }
   */
  positioning?: PositioningOptions | undefined
  /**
   * Function called when the input's value changes
   */
  onInputValueChange?: ((details: InputValueChangeDetails) => void) | undefined
  /**
   * Function called when a new item is selected
   */
  onValueChange?: ((details: ValueChangeDetails<T>) => void) | undefined
  /**
   * Function called when an item is highlighted using the pointer
   * or keyboard navigation.
   */
  onHighlightChange?: ((details: HighlightChangeDetails<T>) => void) | undefined
  /**
   * Function called when an item is selected
   */
  onSelect?: ((details: SelectionDetails) => void) | undefined
  /**
   * Function called when the popup is opened
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * Function called when the create option is chosen. Return the new item's value, or a
   * Promise of it, to select it.
   */
  onCreate?: ((details: CreateDetails) => string | void | PromiseLike<string | void>) | undefined
  /**
   * Specifies the localized strings that identifies the accessibility elements and their states
   */
  translations?: IntlTranslations | undefined
  /**
   * The collection of items
   */
  collection?: ListCollection<T> | undefined
  /**
   * Whether to allow multiple selection.
   *
   * **Good to know:** When `multiple` is `true`, the `selectionBehavior` is automatically set to `clear`.
   * It is recommended to render the selected items in a separate container.
   */
  multiple?: boolean | undefined
  /**
   * With `multiple`, the most items that can be selected.
   * Once reached, the other items are disabled until one is deselected.
   */
  maxSelected?: number | undefined
  /**
   * Whether to close the combobox when an item is selected.
   */
  closeOnSelect?: boolean | undefined
  /**
   * Whether the list blocks outside pointers and locks scroll while open. The input, triggers and chips stay usable.
   * Ignored when `inline` is set.
   * @default false
   */
  modal?: boolean | undefined
  /**
   * Whether to open the combobox on arrow key press
   * @default true
   */
  openOnKeyPress?: boolean | undefined
  /**
   * Function to scroll to a specific index
   */
  scrollToIndexFn?: ((details: ScrollToIndexDetails) => void) | undefined
  /**
   * Whether the list renders inline: always open, not positioned or dismissable
   */
  inline?: boolean | undefined
  /**
   * Function to navigate to the selected item
   */
  navigate?: ((details: NavigateDetails) => void) | null | undefined
  /**
   * The ARIA pattern of the popup. Drives `aria-haspopup` on the trigger, the
   * `role` of the content element, the trigger's keyboard handling, and the
   * label's click target.
   * - `"listbox"` (default): input-driven combobox; popup is a passive listbox.
   * - `"dialog"`: popover-style combobox; popup is announced as a dialog,
   *   trigger is keyboard-active, label-click focuses the trigger.
   *
   * @default "listbox"
   */
  popupType?: "listbox" | "dialog" | undefined
  /**
   * Whether the results are being loaded (e.g. fetched from a server).
   *
   * While loading, the listbox is marked with `aria-busy`, the loading message is
   * announced instead of the result count, and "no results" is never announced.
   */
  loading?: boolean | undefined
}

type PropsWithDefault =
  | "pageSize"
  | "openOnChange"
  | "openOnKeyPress"
  | "loopFocus"
  | "highlightOnHover"
  | "popupType"
  | "positioning"
  | "openOnClick"
  | "openOnChange"
  | "collection"
  | "selectionBehavior"
  | "closeOnSelect"
  | "positioning"
  | "defaultValue"
  | "defaultInputValue"
  | "modal"

export interface ComboboxSchema<T extends CollectionItem = CollectionItem> {
  props: ComboboxProps<T>
  defaultPropKey: PropsWithDefault
  state: "closed.idle" | "closed.focused" | "open.suggesting" | "open.interacting"
  tag: "open" | "focused" | "idle" | "closed"
  context: {
    fieldsetDisabled: boolean
    /**
     * The computed layer stack state used for declarative styles and attributes.
     */
    layer: LayerSnapshot | null
    rendered: { label: boolean }
    value: string[]
    inputValue: string
    /** Text an input method is still composing. Shown in the input, not committed yet */
    composingText: string | null
    highlightedValue: string | null
    currentPlacement?: Placement | undefined
    highlightedItem: T | null
    selectedItemMap: Map<string, T>
    createPending: boolean
    createError: Error | undefined
  }
  refs: {
    highlightReason: HighlightChangeReason | undefined
    liveRegion: LiveRegion | null
    chipRegion: LiveRegion | null
    resultsRegion: LiveRegion | null
    finalFocusFrame: AnimationFrame
    highlightFrame: AnimationFrame
    initialFocusFrame: AnimationFrame
    reconcileFrame: AnimationFrame
    chipFocusFrame: AnimationFrame
    warnFrame: AnimationFrame
    autoHighlightPending: boolean
    /** The open-time highlight rule, re-applied as the value or items change until the user takes over */
    initialHighlight: InitialHighlight | null
    /** The value the text was last synced with, to tell added items from removed ones */
    syncedValue: string[]
    /** Labels of created items by value, needed until the collection has the item */
    createdLabels: Map<string, string>
    createController: AbortController | null
    /** The event that asked a controlled list to close, until it closes or the user's next key or press */
    closeRequest: EventObject | undefined
    clearedValue: { value: string[]; label: string; items: (readonly [string, CollectionItem])[] } | null
  }
  computed: {
    isCustomValue: boolean
    isInputValueEmpty: boolean
    isInteractive: boolean
    hasSelectedItems: boolean
    isMaxSelected: boolean
    selectedItems: T[]
    valueAsString: string
    hiddenInputValue: string
    createVisible: boolean
  }
  event: EventObject
  action: string
  effect: string
  guard: string
}

export type ComboboxService<T extends CollectionItem = CollectionItem> = Service<ComboboxSchema<T>>

export type ComboboxMachine<T extends CollectionItem = CollectionItem> = Machine<ComboboxSchema<T>>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface TriggerProps {
  /**
   * Whether the trigger is focusable
   */
  focusable?: boolean | undefined
}

export interface ItemProps {
  /**
   * Whether hovering outside should clear the highlighted state
   */
  persistFocus?: boolean | undefined
  /**
   * The item to render
   */
  item: CollectionItem
}

export interface ItemState {
  /**
   * The value of the item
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
   * Whether the item is highlighted via pointer or keyboard navigation
   */
  highlighted: boolean
}

export interface RootState {
  /**
   * Whether the combobox is open
   */
  open: boolean
  /**
   * Whether the combobox is disabled
   */
  disabled: boolean
  /**
   * Whether the combobox is invalid
   */
  invalid: boolean
  /**
   * Whether the combobox is read-only
   */
  readOnly: boolean
  /**
   * Whether the combobox is required
   */
  required: boolean
  /**
   * Whether the combobox is focused
   */
  focused: boolean
}

export interface TriggerState extends RootState {
  /**
   * Whether the trigger is focusable
   */
  focusable: boolean
}

export interface ContentState {
  /**
   * Whether the combobox is open
   */
  open: boolean
  /**
   * Whether the list renders inline
   */
  inline: boolean
  /**
   * Whether the combobox is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the combobox has nested layered elements within it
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
  /**
   * Whether the combobox has no items to show
   */
  empty: boolean
  /**
   * Whether the items are loading
   */
  loading: boolean
}

export interface ChipProps {
  /**
   * The selected item the chip shows
   */
  item: CollectionItem
}

export interface ChipState {
  /**
   * The value of the item
   */
  value: string
  /**
   * Whether the chip can't be removed
   */
  disabled: boolean
}

export interface SelectAllState {
  /**
   * Whether every selectable item is selected
   */
  checked: boolean
  /**
   * Whether some selectable items are selected, but not all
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

export interface CreateItemState {
  /**
   * Whether the input has text that no item is labelled with
   */
  visible: boolean
  /**
   * Whether the option is highlighted
   */
  highlighted: boolean
  /**
   * The trimmed text the option creates an item from
   */
  inputValue: string
  /**
   * Whether an async create is running
   */
  pending: boolean
  /**
   * The error from the last async create
   */
  error: Error | undefined
}

export interface ItemGroupProps {
  id: string
}

export interface ItemGroupLabelProps {
  htmlFor: string
}

export interface ComboboxApi<T extends PropTypes = PropTypes, V extends CollectionItem = CollectionItem> {
  /**
   * Whether the combobox is focused
   */
  focused: boolean
  /**
   * Whether the combobox is open
   */
  open: boolean
  /**
   * Whether the list renders inline
   */
  inline: boolean
  /**
   * Whether the results are being loaded
   */
  loading: boolean
  /**
   * The value of the combobox input
   */
  inputValue: string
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
   * Function to sync the selected items with the value.
   * Useful when `value` is updated from async sources.
   */
  syncSelectedItems: VoidFunction
  /**
   * The selected items
   */
  selectedItems: V[]
  /**
   * Whether there's a selected item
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
   * Function to set the value of the combobox
   */
  setValue: (value: string[]) => void
  /**
   * Function to clear the value of the combobox
   */
  clearValue: (value?: string) => void
  /**
   * Function to select every selectable item in the collection. Requires `multiple`.
   */
  selectAll: VoidFunction
  /**
   * Function to focus on the combobox input
   */
  focus: VoidFunction
  /**
   * Function to set the input value of the combobox
   */
  setInputValue: (value: string, reason?: InputValueChangeReason) => void
  /**
   * Returns the state of a combobox item
   */
  getItemState: (props: ItemProps) => ItemState
  /**
   * Function to open or close the combobox
   */
  setOpen: (open: boolean, reason?: OpenChangeReason) => void
  /**
   * The collection of items
   */
  collection: ListCollection<V>
  /**
   * Function to set the positioning options
   */
  reposition: (options?: Partial<PositioningOptions>) => void
  /**
   * Whether the combobox allows multiple selections
   */
  multiple: boolean
  /**
   * Whether the combobox is disabled
   */
  disabled: boolean

  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getLabelProps: () => T["label"]
  getControlProps: () => T["element"]
  getPositionerProps: () => T["element"]
  getInputProps: () => T["input"]
  /**
   * Props for a hidden input that submits the value in a form.
   * Render one with no `value` for a single combobox, or one per item in `value` with `multiple`.
   */
  getHiddenInputProps: (props?: HiddenInputProps) => T["input"]
  /**
   * Returns the state of the content
   */
  getContentState: () => ContentState
  getContentProps: () => T["element"]
  /**
   * Returns the state of the trigger
   */
  getTriggerState: (props?: TriggerProps) => TriggerState
  getTriggerProps: (props?: TriggerProps) => T["button"]
  getClearTriggerProps: () => T["button"]
  getListProps: () => T["element"]
  getEmptyProps: () => T["element"]
  getItemProps: (props: ItemProps) => T["element"]
  getItemTextProps: (props: ItemProps) => T["element"]
  getItemIndicatorProps: (props: ItemProps) => T["element"]
  getItemGroupProps: (props: ItemGroupProps) => T["element"]
  getItemGroupLabelProps: (props: ItemGroupLabelProps) => T["element"]
  getSeparatorProps: () => T["element"]
  /**
   * Returns the state of the select-all option
   */
  getSelectAllState: () => SelectAllState
  /**
   * Props for an option that selects every item, or unselects them all. Requires `multiple`.
   */
  getSelectAllProps: () => T["element"]
  /**
   * Returns the state of the create option
   */
  getCreateItemState: () => CreateItemState
  /**
   * Props for an option that creates an item from the typed text. Requires `onCreate`.
   */
  getCreateItemProps: () => T["element"]
  /**
   * Props for the element around the chips. With `multiple`, render one chip per selected item.
   */
  getChipGroupProps: () => T["element"]
  /**
   * Returns the state of a chip
   */
  getChipState: (props: ChipProps) => ChipState
  /**
   * Props for a chip showing a selected item
   */
  getChipProps: (props: ChipProps) => T["element"]
  /**
   * Props for the button that removes a chip
   */
  getChipRemoveTriggerProps: (props: ChipProps) => T["button"]
}

/* -----------------------------------------------------------------------------
 * Re-exported types
 * -----------------------------------------------------------------------------*/

export type { CollectionItem, CollectionOptions, Placement, PositioningOptions }
