import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the rating:
 * - `item-click`: an item was clicked
 * - `keyboard`: an arrow, Home, End or Space key
 * - `form-reset`: the parent form was reset
 * - `script`: `setValue` or `clearValue` was called
 */
export type ValueChangeReason = "item-click" | "keyboard" | "form-reset" | "script"

export interface ValueChangeDetails {
  value: number
  /** Undefined when the value is snapped after `step` changes */
  reason?: ValueChangeReason | undefined
}

export interface HoverChangeDetails {
  hoveredValue: number
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface IntlTranslations {
  ratingValueText?: ((index: number) => string) | undefined
}

export interface ElementIds {
  root?: string | undefined
  label?: string | undefined
  hiddenInput?: string | undefined
  control?: string | undefined
  item?: ((id: string) => string) | undefined
}

export interface RatingGroupProps extends DirectionProperty, CommonProperties, FieldProperty {
  /**
   * The ids of the elements in the rating. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * Specifies the localized strings that identifies the accessibility elements and their states
   */
  translations?: IntlTranslations | undefined
  /**
   * The total number of ratings.
   * @default 5
   */
  count?: number | undefined
  /**
   * The name attribute of the rating element (used in forms).
   */
  name?: string | undefined
  /**
   * The associate form of the underlying input element.
   */
  form?: string | undefined
  /**
   * The controlled value of the rating
   */
  value?: number | undefined
  /**
   * The initial value of the rating when rendered.
   * Use when you don't need to control the value of the rating.
   */
  defaultValue?: number | undefined
  /**
   * Whether the rating is readonly.
   */
  readOnly?: boolean | undefined
  /**
   * Whether the rating is disabled.
   */
  disabled?: boolean | undefined
  /**
   * Whether the rating is required.
   */
  required?: boolean | undefined
  /**
   * Whether the rating is invalid.
   */
  invalid?: boolean | undefined
  /**
   * The amount the rating changes by. Use `0.5` for half stars.
   * @default 1
   */
  step?: number | undefined
  /**
   * Whether to autofocus the rating.
   */
  autoFocus?: boolean | undefined
  /**
   * Function to be called when the rating value changes.
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Function to be called when the rating value is hovered.
   */
  onHoverChange?: ((details: HoverChangeDetails) => void) | undefined
}

type PropsWithDefault = "count" | "step"

type ComputedContext = Readonly<{
  /**
   * Whether the rating is interactive
   */
  isInteractive: boolean
  /**
   * Whether the pointer is hovering over the rating
   */
  isHovering: boolean
  /**
   * Whether the rating is disabled
   */
  isDisabled: boolean
}>

interface PrivateContext {
  /**
   * The value of the hovered rating.
   */
  hoveredValue: number
  /**
   * Whether the fieldset is disabled.
   */
  fieldsetDisabled: boolean
  /**
   * The value of the rating group.
   */
  value: number
}

export interface RatingGroupSchema {
  state: "idle" | "hover" | "focus"
  context: PrivateContext
  props: RatingGroupProps
  defaultPropKey: PropsWithDefault
  computed: ComputedContext
  private: PrivateContext
  refs: {
    focusFrame: AnimationFrame
  }
  action: string
  event: EventObject
  effect: string
  guard: string
}

export type RatingGroupService = Service<RatingGroupSchema>

export type RatingGroupMachine = Machine<RatingGroupSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps {
  index: number
}

export interface RootState {
  /**
   * Whether the rating group is disabled
   */
  disabled: boolean
  /**
   * Whether the rating group is read-only
   */
  readOnly: boolean
  /**
   * Whether the rating group is required
   */
  required: boolean
  /**
   * Whether the rating group is invalid
   */
  invalid: boolean
}

export interface ItemState extends RootState {
  /**
   * Whether the rating item is highlighted.
   */
  highlighted: boolean
  /**
   * How much of the item is highlighted, from 0 to 1. Also set as
   * `--rating-group-item-fill`, a percentage.
   */
  fill: number
  /**
   * Whether the rating item is checked.
   */
  checked: boolean
}

export interface RatingGroupApi<T extends PropTypes = PropTypes> {
  /**
   * Sets the value of the rating group
   */
  setValue: (value: number) => void
  /**
   * Clears the value of the rating group
   */
  clearValue: VoidFunction
  /**
   * Focuses the checked item, or the first item when nothing is rated.
   */
  focus: VoidFunction
  /**
   * Whether the rating group is being hovered
   */
  hovering: boolean
  /**
   * The current value of the rating group
   */
  value: number
  /**
   * The value of the currently hovered rating
   */
  hoveredValue: number
  /**
   * The total number of ratings
   */
  count: number
  /**
   * The array of rating values. Returns an array of numbers from 1 to the max value.
   */
  items: number[]
  /**
   * Returns the state of a rating item
   */
  getItemState: (props: ItemProps) => ItemState

  /**
   * Returns the state of the root. The label, control and hidden input share it.
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getHiddenInputProps: () => T["input"]
  getLabelProps: () => T["element"]
  getControlProps: () => T["element"]
  getItemProps: (props: ItemProps) => T["element"]
}
