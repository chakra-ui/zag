import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type {
  CommonProperties,
  DirectionProperty,
  FieldProperty,
  PropTypes,
  Rect,
  ToolbarProperty,
} from "@zag-js/types"

export interface ValueChangeDetails {
  value: string | null
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface ElementIds {
  root?: string | undefined
  label?: string | undefined
  indicator?: string | undefined
  hiddenInput?: string | undefined
  item?: ((value: string) => string) | undefined
  itemText?: ((value: string) => string) | undefined
}

export interface SegmentedControlProps extends DirectionProperty, CommonProperties, FieldProperty, ToolbarProperty {
  /**
   * The ids of the elements in the segmented control. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The controlled value of the segmented control
   */
  value?: string | null | undefined
  /**
   * The initial value of the checked item when rendered.
   * Use when you don't need to control the value of the segmented control.
   */
  defaultValue?: string | null | undefined
  /**
   * The name of the hidden input, for form submission
   */
  name?: string | undefined
  /**
   * The id of the form the hidden input belongs to
   */
  form?: string | undefined
  /**
   * If `true`, the segmented control will be disabled
   */
  disabled?: boolean | undefined
  /**
   * If `true`, the segmented control is marked as invalid.
   */
  invalid?: boolean | undefined
  /**
   * If `true`, the segmented control is marked as required.
   */
  required?: boolean | undefined
  /**
   * Whether the segmented control is read-only. Arrow keys still move focus, but nothing changes the value.
   */
  readOnly?: boolean | undefined
  /**
   * Whether arrow keys wrap from the last item to the first
   * @default true
   */
  loopFocus?: boolean | undefined
  /**
   * Function called once an item is checked
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Orientation of the segmented control
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical" | undefined
  /**
   * Whether the indicator moves to the hovered item as a preview. It goes back to the checked item
   * when the pointer leaves the control. Hovering doesn't change the value.
   */
  previewOnHover?: boolean | undefined
}

interface PrivateContext {
  rendered: { label: boolean }
  /**
   * The value of the checked item
   */
  value: string | null
  /**
   * The id of the active item
   */
  activeValue: string | null
  /**
   * The id of the focused item
   */
  focusedValue: string | null
  /**
   * The id of the item that has focus-visible
   */
  focusVisibleValue: string | null
  /**
   * The id of the hovered item
   */
  hoveredValue: string | null
  /**
   * With `previewOnHover`, the enabled item the pointer last moved over, until it leaves the control
   */
  previewValue: string | null
  /**
   * The indicator's dom rect
   */
  indicatorRect: Rect | null
  /**
   * The item that takes focus on Tab when the checked one can't: nothing checked, or it's disabled
   */
  tabStopValue: string | null
  /**
   * Whether the indicator should skip transitions for the current frame
   */
  indicatorInstant: boolean
  /**
   * Whether the segmented control's fieldset is disabled
   */
  fieldsetDisabled: boolean
  /**
   * Whether the segmented control is in server-side rendering
   */
  ssr: boolean
}

type PropsWithDefault = "orientation" | "loopFocus"

type ComputedContext = Readonly<{
  /**
   * Whether the segmented control is disabled
   */
  isDisabled: boolean
  /**
   * The item the indicator sits on: the hovered item with `previewOnHover`, else the checked one
   */
  indicatorValue: string | null
}>

interface Refs {
  /**
   * Stops observing the item and control sizes
   */
  indicatorCleanup: VoidFunction | null
  /**
   * Frame that clears `indicatorInstant`
   */
  indicatorFrame: AnimationFrame
}

export interface SegmentedControlSchema {
  state: "idle"
  props: SegmentedControlProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  computed: ComputedContext
  refs: Refs
  event: EventObject
  action: string
  effect: string
  guard: string
}

export type SegmentedControlService = Service<SegmentedControlSchema>

export type SegmentedControlMachine = Machine<SegmentedControlSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps {
  /**
   * The value of the item
   */
  value: string
  /**
   * Whether the item is disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether the item is invalid
   */
  invalid?: boolean | undefined
}

export interface ItemState {
  /**
   * The value of the item
   */
  value: string
  /**
   * Whether the item is invalid
   */
  invalid: boolean
  /**
   * Whether the item is disabled
   */
  disabled: boolean
  /**
   * Whether the item is checked
   */
  checked: boolean
  /**
   *  Whether the item is focused
   */
  focused: boolean
  /**
   * Whether the item is focused and the focus is visible
   */
  focusVisible: boolean
  /**
   * Whether the item is hovered
   */
  hovered: boolean
  /**
   * Whether the item is active or pressed
   */
  active: boolean
}

export interface RootState {
  /**
   * Whether the segmented control is disabled
   */
  disabled: boolean
  /**
   * Whether the segmented control is invalid
   */
  invalid: boolean
  /**
   * Whether the segmented control is required
   */
  required: boolean
  /**
   * Whether the segmented control is read-only
   */
  readOnly: boolean
  /**
   * The orientation of the segmented control
   */
  orientation: "horizontal" | "vertical" | undefined
}

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface SegmentedControlApi<T extends PropTypes = PropTypes> {
  /**
   * The current value of the segmented control
   */
  value: string | null
  /**
   * Function to set the value of the segmented control
   */
  setValue: (value: string) => void
  /**
   * Function to clear the value of the segmented control
   */
  clearValue: VoidFunction
  /**
   * Focuses the checked item, or the first enabled one
   */
  focus: VoidFunction
  /**
   * Returns the state details of an item
   */
  getItemState: (props: ItemProps) => ItemState
  /**
   * Returns the state of the segmented control
   */
  getRootState: () => RootState

  getRootProps: () => T["element"]
  getLabelProps: () => T["element"]
  getItemProps: (props: ItemProps) => T["button"]
  getItemTextProps: (props: ItemProps) => T["element"]
  getIndicatorProps: () => T["element"]
  getHiddenInputProps: () => T["input"]
}
