import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { CommonProperties, DirectionProperty, Orientation, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export interface ValueChangeDetails {
  value: string[]
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface ElementIds {
  root?: string | undefined
  item?: ((value: string) => string) | undefined
}

export interface ToggleGroupProps extends DirectionProperty, CommonProperties {
  /**
   * The ids of the elements in the toggle group. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * Whether the toggle group and all its items are disabled.
   */
  disabled?: boolean | undefined
  /**
   * The controlled selected value of the toggle group.
   */
  value?: string[] | undefined
  /**
   * The initial selected value of the toggle group when rendered.
   * Use when you don't need to control the selected value of the toggle group.
   */
  defaultValue?: string[] | undefined
  /**
   * Function called when the pressed items change.
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Whether to loop focus inside the toggle group.
   * @default true
   */
  loopFocus?: boolean | undefined
  /**
   * Whether to use roving tab index to manage focus.
   * @default true
   */
  rovingFocus?: boolean | undefined
  /**
   * The orientation of the toggle group.
   * @default "horizontal"
   */
  orientation?: Orientation | undefined
  /**
   * Whether several items can be pressed at once.
   */
  multiple?: boolean | undefined
  /**
   * Whether the last pressed item can be unpressed, leaving the selection empty.
   *
   * @default true
   */
  deselectable?: boolean | undefined
}

type PropsWithDefault = "loopFocus" | "rovingFocus" | "orientation"

type ComputedContext = Readonly<{
  currentLoopFocus: boolean
}>

interface PrivateContext {
  /**
   * Whether the toggle group was focused by a click.
   */
  isClickFocus: boolean
  /**
   * The value of the toggle that currently holds the roving tabindex.
   * Persists across blur, so tabbing away and back resumes at the same toggle.
   */
  focusedValue: string | null
  /**
   * Whether the root has ever redirected focus to a toggle. Once true, the root
   * permanently cedes its own tabindex to whichever toggle is tracked.
   */
  hasInteracted: boolean
  /**
   * Whether the toggle group is within a toolbar.
   * This is used to determine whether to use roving tab index.
   */
  isWithinToolbar: boolean
  /**
   * The value of the toggle group.
   */
  value: string[]
}

export interface ToggleGroupSchema {
  props: ToggleGroupProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  computed: ComputedContext
  state: "idle" | "focused"
  refs: {
    focusFrame: AnimationFrame
  }
  event: EventObject
  action: string
  effect: string
  guard: string
}

export type ToggleGroupService = Service<ToggleGroupSchema>

export type ToggleGroupMachine = Machine<ToggleGroupSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps {
  /**
   * The value of the item.
   */
  value: string
  /**
   * Whether the item is disabled.
   */
  disabled?: boolean | undefined
}

export interface ItemState {
  /**
   * The underlying id of the item.
   */
  id: string
  /**
   * Whether the toggle item is disabled.
   */
  disabled: boolean
  /**
   * Whether the toggle item is pressed.
   */
  pressed: boolean
  /**
   * Whether the toggle item is focused.
   */
  focused: boolean
}

export interface RootState {
  /**
   * Whether the toggle group is disabled
   */
  disabled: boolean
  /**
   * Whether the toggle group allows multiple pressed items
   */
  multiple: boolean
  /**
   * The orientation of the toggle group
   */
  orientation: Orientation
}

export interface ToggleGroupApi<T extends PropTypes = PropTypes> {
  /**
   * The value of the toggle group.
   */
  value: string[]
  /**
   * Sets the value of the toggle group.
   */
  setValue: (value: string[]) => void
  /**
   * Returns the state of the toggle item.
   */
  getItemState: (props: ItemProps) => ItemState
  /**
   * Returns the state of the toggle group
   */
  getRootState: () => RootState
  /**
   * Props for the root element that groups the items.
   */
  getRootProps: () => T["element"]
  /**
   * Props for an item `button`.
   */
  getItemProps: (props: ItemProps) => T["button"]
}

/* -----------------------------------------------------------------------------
 * Re-exported types
 * -----------------------------------------------------------------------------*/

export type { Orientation }
