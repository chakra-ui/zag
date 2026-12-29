import type { Machine, Service } from "@zag-js/core"
import type { CommonProperties, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export interface CopyStatusDetails {
  /**
   * Whether the value is copied. Turns `false` once the `timeout` ends, or when copying fails.
   */
  copied: boolean
  /**
   * Why copying failed, such as a denied permission or a page not served over https
   */
  error?: unknown
}

export interface ValueChangeDetails {
  value: string
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface IntlTranslations {
  triggerLabel?: ((copied: boolean) => string) | undefined
}

export interface ElementIds {
  root?: string | undefined
  input?: string | undefined
  label?: string | undefined
}

export interface ClipboardProps extends CommonProperties {
  /**
   * Specifies the localized strings that identifies the accessibility elements and their states
   */
  translations?: IntlTranslations | undefined
  /**
   * The ids of the elements in the clipboard. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The controlled value of the clipboard
   */
  value?: string | undefined
  /**
   * The initial value to be copied to the clipboard when rendered.
   * Use when you don't need to control the value of the clipboard.
   */
  defaultValue?: string | undefined
  /**
   * The function to be called when the value changes
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * The function to be called when the copied status changes, or copying fails
   */
  onStatusChange?: ((details: CopyStatusDetails) => void) | undefined
  /**
   * The timeout for the copy operation
   * @default 3000
   */
  timeout?: number | undefined
}

export interface ClipboardSchema {
  state: "idle" | "copied"
  props: ClipboardProps
  defaultPropKey: "timeout" | "defaultValue"
  context: {
    value: string
  }
  refs: {
    /** The value last copied, to tell when the current one is newer */
    copiedValue: string | null
  }
  effect: "waitForTimeout"
  action:
    | "setCopiedValue"
    | "setValue"
    | "copyToClipboard"
    | "invokeOnCopy"
    | "invokeOnCopyEnd"
    | "invokeOnCopyError"
    | "syncInputElement"
  guard: "isCopiedValueStale"
}

export type ClipboardService = Service<ClipboardSchema>

export type ClipboardMachine = Machine<ClipboardSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface IndicatorProps {
  copied: boolean
}

export interface RootState {
  /**
   * Whether the value has been copied to the clipboard
   */
  copied: boolean
}

export interface IndicatorState {
  /**
   * The copied state this indicator represents
   */
  copied: boolean
  /**
   * Whether the indicator matches the current copied state
   */
  visible: boolean
}

export interface ClipboardApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the value has been copied to the clipboard
   */
  copied: boolean
  /**
   * The value to be copied to the clipboard
   */
  value: string
  /**
   * Set the value to be copied to the clipboard
   */
  setValue: (value: string) => void
  /**
   * Copy the value to the clipboard
   */
  copy: VoidFunction

  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getLabelProps: () => T["label"]
  getControlProps: () => T["element"]
  getTriggerProps: () => T["button"]
  getInputProps: () => T["input"]
  /**
   * Returns the state of the indicator
   */
  getIndicatorState: (props: IndicatorProps) => IndicatorState
  getIndicatorProps: (props: IndicatorProps) => T["element"]
}
