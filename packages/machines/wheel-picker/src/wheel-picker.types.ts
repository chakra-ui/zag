import type { CollectionItem, CollectionOptions, ListCollection } from "@zag-js/collection"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { Typeahead } from "@zag-js/utils/search"
import type { CommonProperties, DirectionProperty, PropTypes, RequiredBy } from "@zag-js/types"

export type { CollectionItem, CollectionOptions }

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the value:
 * - `scroll`: the wheel came to rest after a mouse-wheel, trackpad or touch scroll
 * - `drag`: a mouse drag was released
 * - `keyboard`: an arrow, Page Up, Page Down, Home or End key
 * - `typeahead`: typing matched an item
 * - `item-click`: an item was clicked
 * - `form-reset`: the parent form was reset
 * - `script`: `setValue` was called
 */
export type ValueChangeReason = "scroll" | "drag" | "keyboard" | "typeahead" | "item-click" | "form-reset" | "script"

export interface ValueChangeDetails<T extends CollectionItem = CollectionItem> {
  value: string | null
  item: T | null
  /** Undefined when the value follows a `value` prop or `collection` change */
  reason?: ValueChangeReason | undefined
}

export interface ElementIds {
  root?: string | undefined
  label?: string | undefined
  viewport?: string | undefined
  hiddenInput?: string | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface WheelPickerProps<T extends CollectionItem = CollectionItem>
  extends DirectionProperty, CommonProperties {
  /**
   * The items to pick from
   */
  collection: ListCollection<T>
  /**
   * The ids of the elements in the wheel picker. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The controlled value of the wheel picker
   */
  value?: string | null | undefined
  /**
   * The initial value of the wheel picker when rendered.
   * Use when you don't need to control the value.
   * Defaults to the first enabled item.
   */
  defaultValue?: string | null | undefined
  /**
   * Function called when the value changes
   */
  onValueChange?: ((details: ValueChangeDetails<T>) => void) | undefined
  /**
   * Whether the wheel wraps from the last item back to the first
   * @default false
   */
  loop?: boolean | undefined
  /**
   * The height of each item, in pixels. Scrolling snaps to it.
   * @default 36
   */
  itemHeight?: number | undefined
  /**
   * How many items show at once. Keep it odd so one item sits in the middle.
   * @default 5
   */
  visibleCount?: number | undefined
  /**
   * Whether the wheel picker is disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether the wheel picker is read-only
   */
  readOnly?: boolean | undefined
  /**
   * Whether the wheel picker is invalid
   */
  invalid?: boolean | undefined
  /**
   * The name of the hidden input, for form submission
   */
  name?: string | undefined
  /**
   * The id of the form the hidden input belongs to
   */
  form?: string | undefined
  /**
   * The accessible name of the wheel, when there's no label part
   */
  "aria-label"?: string | undefined
  /**
   * The id of the element that labels the wheel, when it's outside the wheel picker
   */
  "aria-labelledby"?: string | undefined
}

type PropsWithDefault = "collection" | "dir" | "itemHeight" | "loop" | "visibleCount"

export interface WheelPickerSchema<T extends CollectionItem = CollectionItem> {
  state: "idle" | "scrolling" | "dragging" | "settling"
  props: RequiredBy<WheelPickerProps<T>, PropsWithDefault>
  context: {
    value: string | null
    focused: boolean
    focusVisible: boolean
    fieldsetDisabled: boolean
    rendered: { label: boolean }
  }
  computed: {
    disabled: boolean
    interactive: boolean
  }
  refs: {
    dragStartScrollTop: number
    targetRow: number | null
    valueReason: ValueChangeReason | undefined
    typeahead: Typeahead
  }
  action: string
  effect: string
  guard: string
  event: EventObject
}

export type WheelPickerService<T extends CollectionItem = CollectionItem> = Service<WheelPickerSchema<T>>

export type WheelPickerMachine<T extends CollectionItem = CollectionItem> = Machine<WheelPickerSchema<T>>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface WheelPickerItem<T extends CollectionItem = CollectionItem> {
  /** The collection item this row shows */
  item: T
  /** The row's position in `api.items`. A looping wheel repeats each item on several rows */
  index: number
}

export interface ItemProps<T extends CollectionItem = CollectionItem> extends WheelPickerItem<T> {}

export interface ItemState {
  /** The item's value */
  value: string | null
  /** Whether the item is the picked value */
  selected: boolean
  /** Whether the item is disabled */
  disabled: boolean
}

export interface RootState {
  /** Whether the wheel picker is disabled */
  disabled: boolean
  /** Whether the wheel picker is read-only */
  readOnly: boolean
  /** Whether the wheel picker is invalid */
  invalid: boolean
  /** Whether the wheel is moving, from a user scroll or a key press */
  scrolling: boolean
  /** Whether the wheel is being dragged with a mouse */
  dragging: boolean
  /** Whether the viewport has focus */
  focused: boolean
  /** Whether the viewport has keyboard focus */
  focusVisible: boolean
}

export interface WheelPickerApi<T extends PropTypes = PropTypes, V extends CollectionItem = CollectionItem> {
  /**
   * The picked value
   */
  value: string | null
  /**
   * The picked item
   */
  selectedItem: V | null
  /**
   * The picked item's text
   */
  valueAsString: string
  /**
   * Whether the wheel is moving
   */
  scrolling: boolean
  /**
   * The rows to render. A looping wheel repeats its items so it never reaches an end.
   */
  items: WheelPickerItem<V>[]
  /**
   * Picks a value and scrolls the wheel to it
   */
  setValue: (value: string) => void
  /**
   * Focuses the wheel
   */
  focus: VoidFunction
  /**
   * Returns the state of the wheel picker. Every part shares it.
   */
  getRootState: () => RootState
  /**
   * Returns the state of an item
   */
  getItemState: (props: ItemProps<V>) => ItemState

  getRootProps: () => T["element"]
  getLabelProps: () => T["label"]
  getControlProps: () => T["element"]
  getViewportProps: () => T["element"]
  getItemGroupProps: () => T["element"]
  getItemProps: (props: ItemProps<V>) => T["element"]
  getHighlightProps: () => T["element"]
  getHiddenInputProps: () => T["input"]
}
