import type { EventObject, Machine, Service } from "@zag-js/core"
import type { CommonProperties, PropTypes } from "@zag-js/types"

export interface PressedChangeDetails {
  pressed: boolean
}

export interface ToggleProps extends CommonProperties {
  /**
   * Whether the toggle is disabled.
   */
  disabled?: boolean | undefined
  /**
   * The default pressed state of the toggle.
   */
  defaultPressed?: boolean | undefined
  /**
   * The pressed state of the toggle.
   */
  pressed?: boolean | undefined
  /**
   * Event handler called when the pressed state of the toggle changes.
   */
  onPressedChange?: ((details: PressedChangeDetails) => void) | undefined
}

export interface ToggleSchema {
  state: "idle"
  props: ToggleProps
  defaultPropKey: never
  context: {
    pressed: boolean
  }
  event: EventObject
  action: string
  guard: string
  effect: string
}

export type ToggleService = Service<ToggleSchema>

export type ToggleMachine = Machine<ToggleSchema>

export interface RootState {
  /**
   * Whether the toggle is pressed
   */
  pressed: boolean
  /**
   * Whether the toggle is disabled
   */
  disabled: boolean
}

export interface ToggleApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the toggle is pressed.
   */
  pressed: boolean
  /**
   * Whether the toggle is disabled.
   */
  disabled: boolean
  /**
   * Sets the pressed state of the toggle.
   */
  setPressed: (pressed: boolean) => void

  /**
   * Returns the state of the toggle
   */
  getRootState: () => RootState
  /**
   * Props for the root `button` element.
   */
  getRootProps: () => T["element"]
  /**
   * Props for the optional visual indicator (e.g. icon) element.
   */
  getIndicatorProps: () => T["element"]
}
