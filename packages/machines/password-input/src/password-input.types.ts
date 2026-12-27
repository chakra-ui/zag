import type { EventObject, Machine, Service } from "@zag-js/core"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"

/**
 * Why the visibility changed:
 * - `trigger-click`: the visibility trigger was pressed
 * - `form-submit`: the form was submitted, which hides the password
 * - `form-reset`: the form was reset, which restores `defaultVisible`
 * - `page-hide`: the page was hidden, which hides the password
 * - `script`: `setVisible` or `toggleVisible` was called
 */
export type VisibilityChangeReason = "trigger-click" | "form-submit" | "form-reset" | "page-hide" | "script"

export interface VisibilityChangeDetails {
  visible: boolean
  /** Why the visibility changed. Changing the `visible` prop alone doesn't call `onVisibilityChange`. */
  reason: VisibilityChangeReason
}

export interface ElementIds {
  input?: string | undefined
  visibilityTrigger?: string | undefined
}

export interface IntlTranslations {
  /** A stable accessible name for the visibility toggle. The callback always receives `false`. */
  visibilityTrigger?: ((visible: boolean) => string) | undefined
}

export interface PasswordInputProps extends DirectionProperty, CommonProperties, FieldProperty {
  /**
   * The default visibility of the password input.
   */
  defaultVisible?: boolean | undefined
  /**
   * Whether the password input is visible.
   */
  visible?: boolean | undefined
  /**
   * Function called when the visibility changes.
   */
  onVisibilityChange?: ((details: VisibilityChangeDetails) => void) | undefined
  /**
   * The ids of the password input parts
   */
  ids?: ElementIds | undefined
  /**
   * Whether the password input is disabled.
   */
  disabled?: boolean | undefined
  /**
   * The invalid state of the password input.
   */
  invalid?: boolean | undefined
  /**
   * Whether the password input is read only.
   */
  readOnly?: boolean | undefined
  /**
   * Whether the password input is required.
   */
  required?: boolean | undefined
  /**
   * The localized messages to use.
   */
  translations?: IntlTranslations | undefined
  /**
   * When `true`, the input will ignore password managers.
   *
   * **Only works for the following password managers**
   * - 1Password, LastPass, Bitwarden, Dashlane, Proton Pass
   */
  ignorePasswordManagers?: boolean | undefined
  /**
   * The autocomplete attribute for the password input.
   * @default "current-password"
   */
  autoComplete?: "current-password" | "new-password" | undefined
  /**
   * The name of the password input.
   */
  name?: string | undefined
}

export interface PasswordInputSchema {
  state: "idle"
  props: PasswordInputProps
  defaultPropKey: never
  context: {
    visible: boolean
    /** Whether the input is still masked for its first render */
    maskedForMount: boolean
    capsLock: boolean
  }
  event: EventObject
  action: string
  guard: string
  effect: string
}

export type PasswordInputService = Service<PasswordInputSchema>

export type PasswordInputMachine = Machine<PasswordInputSchema>

export interface RootState {
  /**
   * Whether the password input is disabled.
   */
  disabled: boolean
  /**
   * Whether the password input is invalid.
   */
  invalid: boolean
  /**
   * Whether the password input is read only.
   */
  readOnly: boolean
  /**
   * Whether the password input is required.
   */
  required: boolean
  /**
   * Whether the password input value is visible.
   */
  visible: boolean
  /**
   * Whether Caps Lock is on while the input has focus.
   */
  capsLock: boolean
}

export interface PasswordInputApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the password input is visible.
   */
  visible: boolean
  /**
   * Whether Caps Lock is on while the input has focus.
   */
  capsLock: boolean
  /**
   * Whether the password input is disabled.
   */
  disabled: boolean
  /**
   * Whether the password input is invalid.
   */
  invalid: boolean
  /**
   * Focus the password input.
   */
  focus: VoidFunction
  /**
   * Set the visibility of the password input.
   */
  setVisible: (value: boolean) => void
  /**
   * Toggle the visibility of the password input.
   */
  toggleVisible: VoidFunction

  /**
   * Returns the state of the root. Every part shares it.
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getLabelProps: () => T["label"]
  getInputProps: () => T["input"]
  getVisibilityTriggerProps: () => T["button"]
  getIndicatorProps: () => T["element"]
  getControlProps: () => T["element"]
}
