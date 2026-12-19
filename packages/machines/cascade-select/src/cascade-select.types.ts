import type { Placement, PlacementAlign, PlacementSide, PositioningOptions } from "@zag-js/popper"
import type { IndexPath, TreeCollection, TreeNode } from "@zag-js/collection"
import type { Point } from "@zag-js/utils/geometry"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { DismissableOptions, LayerSnapshot } from "@zag-js/dom-query/dismissable"
import type { AnimationFrame, Timeout } from "@zag-js/dom-query"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the cascade select value:
 * - `item-select`: an item was clicked or pressed with Enter
 * - `clear-trigger`: the clear trigger was pressed
 * - `form-reset`: the parent form was reset
 * - `script`: `setValue`, `selectValue` or `clearValue` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type ValueChangeReason = "item-select" | "clear-trigger" | "form-reset" | "script"

export interface ValueChangeDetails<T = TreeNode> {
  value: string[][]
  items: T[][]
  reason?: ValueChangeReason | undefined
}

/**
 * The reason for the highlight change
 * - `pointer`: the pointer moved over or clicked an item
 * - `keyboard`: an arrow key, Home or End
 * - `script`: `setHighlightedValue` was called
 */
export type HighlightChangeReason = "pointer" | "keyboard" | "script" | "focus"

export interface HighlightChangeDetails<T = TreeNode> {
  /** The value path of the highlighted item */
  highlightedValue: string[]
  /** The items along the highlighted path */
  highlightedItems: T[]
  /** Undefined when the highlight follows opening, closing or selecting a branch */
  reason?: HighlightChangeReason | undefined
}

/**
 * What opened or closed the cascade select:
 * - `trigger-click`: the trigger was pressed
 * - `arrow-key`: an arrow key was pressed
 * - `item-select`: an item was selected
 * - `escape-key`: Escape was pressed
 * - `interact-outside`: the pointer was pressed outside
 * - `focus-outside`: focus moved outside
 * - `script`: `setOpen` was called
 */
export type OpenChangeReason =
  | "trigger-click"
  | "arrow-key"
  | "item-select"
  | "escape-key"
  | "close-watcher"
  | "interact-outside"
  | "focus-outside"
  | "parent-close"
  | "script"
  | "agent"

export interface OpenChangeDetails {
  open: boolean
  /** The current value when open state changes - for consistency with select */
  value: string[][]
  /**
   * What opened or closed the cascade select
   */
  reason?: OpenChangeReason | undefined
}

export interface ScrollToIndexDetails {
  index: number
  immediate?: boolean | undefined
  depth: number
}

export interface ElementIds {
  root?: string | undefined
  label?: string | undefined
  control?: string | undefined
  trigger?: string | undefined
  indicator?: string | undefined
  clearTrigger?: string | undefined
  positioner?: string | undefined
  content?: string | undefined
  hiddenInput?: string | undefined
  /** Value path of the parent whose children this list displays (e.g. "asia,india") */
  list?: ((valuePath: string) => string) | undefined
  /** Value path of the item (e.g. "asia,india,haryana") */
  item?: ((valuePath: string) => string) | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface CascadeSelectProps<T = any>
  extends DirectionProperty, CommonProperties, FieldProperty, DismissableOptions {
  /**
   * The tree collection data
   */
  collection?: TreeCollection<T> | undefined
  /**
   * The ids of the cascade-select elements. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The name attribute of the underlying input element
   */
  name?: string | undefined
  /**
   * The form attribute of the underlying input element
   */
  form?: string | undefined
  /**
   * The controlled value of the cascade-select
   */
  value?: string[][] | undefined
  /**
   * The initial value of the cascade-select when rendered.
   * Use when you don't need to control the value.
   */
  defaultValue?: string[][] | undefined
  /**
   * The controlled highlighted value of the cascade-select
   */
  highlightedValue?: string[] | undefined
  /**
   * The initial highlighted value of the cascade-select when rendered.
   */
  defaultHighlightedValue?: string[] | undefined
  /**
   * Whether to allow multiple selections
   * @default false
   */
  multiple?: boolean | undefined
  /**
   * The controlled open state of the cascade-select
   */
  open?: boolean | undefined
  /**
   * The initial open state of the cascade-select when rendered.
   * Use when you don't need to control the open state.
   */
  defaultOpen?: boolean | undefined
  /**
   * What triggers highlighting of items
   * @default "click"
   */
  highlightTrigger?: "click" | "hover" | undefined
  /**
   * Whether the cascade-select should close when an item is selected
   * @default true
   */
  closeOnSelect?: boolean | undefined
  /**
   * Whether the cascade-select blocks outside pointers and locks scroll while open
   * @default false
   */
  modal?: boolean | undefined
  /**
   * Whether the cascade-select should loop focus when navigating with keyboard
   * @default false
   */
  loopFocus?: boolean | undefined
  /**
   * Whether the content keeps focus and points at the highlighted item with `aria-activedescendant`.
   * When `false`, the highlighted item takes focus.
   *
   * @default true
   */
  virtualFocus?: boolean | undefined
  /**
   * Whether the cascade-select is disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether the cascade-select is read-only
   */
  readOnly?: boolean | undefined
  /**
   * Whether the cascade-select is required
   */
  required?: boolean | undefined
  /**
   * Whether the cascade-select is invalid
   */
  invalid?: boolean | undefined
  /**
   * The positioning options for the cascade-select content
   */
  positioning?: PositioningOptions | undefined
  /**
   * The element to focus when the cascade select opens. Set or return `false` to leave focus where it is, or return
   * `null` to focus the content.
   */
  initialFocusEl?: false | (() => HTMLElement | null | false) | null | undefined
  /**
   * The element to focus when the cascade select closes. Set `false` to leave focus where it is, or return `null` to
   * focus the trigger.
   */
  finalFocusEl?: false | (() => HTMLElement | null) | undefined
  /**
   * Function to scroll to a specific index in a list
   */
  scrollToIndexFn?: ((details: ScrollToIndexDetails) => void) | undefined
  /**
   * Function to format the display value
   */
  formatValue?: ((selectedItems: T[][]) => string) | undefined
  /**
   * Called when the value changes
   */
  onValueChange?: ((details: ValueChangeDetails<T>) => void) | undefined
  /**
   * Called when the highlighted value changes
   */
  onHighlightChange?: ((details: HighlightChangeDetails<T>) => void) | undefined
  /**
   * Called when the open state changes
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * Whether parent (branch) items can be selectable
   */
  allowParentSelection?: boolean
}

type PropsWithDefault = "collection" | "closeOnSelect" | "loopFocus" | "virtualFocus" | "highlightTrigger" | "modal"

export interface CascadeSelectSchema<T extends TreeNode = TreeNode> {
  state: "idle" | "focused" | "open"
  props: CascadeSelectProps<T>
  defaultPropKey: PropsWithDefault
  context: {
    /**
     * The computed layer stack state used for declarative styles and attributes.
     */
    layer: LayerSnapshot | null
    value: string[][]
    highlightedValue: string[]
    currentPlacement: Placement | undefined
    fieldsetDisabled: boolean
    graceArea: Point[] | null
  }
  computed: {
    isInteractive: boolean
    selectedItems: T[][]
    highlightedIndexPath: IndexPath
    highlightedItems: T[]
    valueAsString: string
  }
  refs: {
    highlightReason: HighlightChangeReason | undefined
    /**
     * The open-time highlight rule, re-applied as the value changes until the user takes over.
     * A cascade select always opens on its most recent selection
     */
    initialHighlight: "selected" | null
    initialFocusFrame: AnimationFrame
    triggerFocusFrame: AnimationFrame
    focusFrame: AnimationFrame
    graceAreaTimeout: Timeout
  }
  action: string
  effect: string
  guard: string
  event: EventObject
}

export type CascadeSelectService<T extends TreeNode = TreeNode> = Service<CascadeSelectSchema<T>>

export type CascadeSelectMachine<T extends TreeNode = TreeNode> = Machine<CascadeSelectSchema<T>>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps<T = TreeNode> {
  /**
   * The item to render
   */
  item: T
  /**
   * The index path of the item
   */
  indexPath: IndexPath
  /**
   * The value path of the item
   */
  value: string[]
}

export interface ItemState<T = TreeNode> {
  /**
   * The value of the item
   */
  value: string[]
  /**
   * Whether the item is disabled
   */
  disabled: boolean
  /**
   * Whether the item is highlighted (part of the highlighted path)
   */
  highlighted: boolean
  /**
   * Whether the item is selected (part of the current value)
   */
  selected: boolean
  /**
   * Whether the item has children
   */
  hasChildren: boolean
  /**
   * The depth of the item in the tree
   */
  depth: number
  /**
   * The highlighted child of the item
   */
  highlightedChild: T | undefined
  /**
   * The index of the highlighted child
   */
  highlightedIndex: number
}

export interface RootState {
  /**
   * Whether the cascade-select is open
   */
  open: boolean
  /**
   * Whether the cascade-select is disabled
   */
  disabled: boolean
  /**
   * Whether the cascade-select is read-only
   */
  readOnly: boolean
  /**
   * Whether the cascade-select is invalid
   */
  invalid: boolean
}

export interface TriggerState {
  /**
   * Whether the cascade-select is open
   */
  open: boolean
  /**
   * Whether the cascade-select is focused
   */
  focused: boolean
  /**
   * Whether the cascade-select is disabled
   */
  disabled: boolean
  /**
   * Whether the cascade-select is invalid
   */
  invalid: boolean
  /**
   * Whether the cascade-select is read-only
   */
  readOnly: boolean
  /**
   * Whether the trigger is showing the placeholder (no selected items)
   */
  placeholderShown: boolean
  /**
   * The current placement of the content relative to the trigger
   */
  placement: Placement | undefined
  /**
   * The side of the trigger the content is placed on
   */
  side: PlacementSide | undefined
  /**
   * How the content aligns with its anchor
   */
  align: PlacementAlign | undefined
}

export interface ContentState {
  /**
   * Whether the cascade-select is open
   */
  open: boolean
  /**
   * Whether the cascade-select is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the cascade-select has nested layered elements within it
   */
  hasNested: boolean
}

export interface CascadeSelectApi<T extends PropTypes = PropTypes, V = TreeNode> {
  /**
   * The tree collection data
   */
  collection: TreeCollection<V>
  /**
   * Whether the cascade-select is open
   */
  open: boolean
  /**
   * Whether the cascade-select is focused
   */
  focused: boolean
  /**
   * Whether the cascade-select allows multiple selections
   */
  multiple: boolean
  /**
   * Whether the cascade-select is disabled
   */
  disabled: boolean
  /**
   * The value of the highlighted item
   */
  highlightedValue: string[]
  /**
   * The items along the highlighted path
   */
  highlightedItems: V[]
  /**
   * The selected items
   */
  selectedItems: V[][]
  /**
   * Whether there's a selected option
   */
  hasSelectedItems: boolean
  /**
   * Whether the cascade-select value is empty
   */
  empty: boolean
  /**
   * The current value of the cascade-select
   */
  value: string[][]
  /**
   * The current value as text
   */
  valueAsString: string
  /**
   * Function to focus on the select input
   */
  focus(): void
  /**
   * Function to set the positioning options of the cascade-select
   */
  reposition(options?: Partial<PositioningOptions>): void
  /**
   * Function to open the cascade-select
   */
  setOpen(open: boolean, reason?: OpenChangeReason): void
  /**
   * Function to set the highlighted value (path or single value to find), or clear it with `null`
   */
  setHighlightedValue(value: string | string[] | null): void
  /**
   * Function to select a value
   */
  selectValue(value: string[]): void
  /**
   * Function to set the value
   */
  setValue(value: string[][]): void
  /**
   * Function to clear the value
   */
  clearValue(value?: string[]): void
  /**
   * Returns the state of a cascade-select item
   */
  getItemState(props: ItemProps<V>): ItemState<V>

  /**
   * Returns the state of the root
   */
  getRootState(): RootState
  getRootProps(): T["element"]
  getLabelProps(): T["element"]
  getControlProps(): T["element"]
  /**
   * Returns the state of the trigger
   */
  getTriggerState(): TriggerState
  getTriggerProps(): T["element"]
  getIndicatorProps(): T["element"]
  getClearTriggerProps(): T["element"]
  getPositionerProps(): T["element"]
  /**
   * Returns the state of the content
   */
  getContentState(): ContentState
  getContentProps(): T["element"]
  getListProps(props: ItemProps<V>): T["element"]
  getItemProps(props: ItemProps<V>): T["element"]
  getItemTextProps(props: ItemProps<V>): T["element"]
  getItemIndicatorProps(props: ItemProps<V>): T["element"]
  getValueTextProps(): T["element"]
  getHiddenInputProps(): T["input"]
}

export type { IndexPath, PositioningOptions, Placement, TreeNode }
