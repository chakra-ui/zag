import type { InteractionType } from "@zag-js/dom-query/popup"
import type { Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type {
  Dismissable,
  DismissableOptions,
  LayerSnapshot,
  PersistentElementOptions,
} from "@zag-js/dom-query/dismissable"
import type { CommonProperties, DirectionProperty, ModalMode, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What opened or closed the dialog:
 * - `trigger-click`: the trigger was pressed
 * - `close-trigger`: the close trigger was pressed
 * - `escape-key`: Escape was pressed
 * - `interact-outside`: the pointer was pressed outside
 * - `focus-outside`: focus moved outside
 * - `script`: `setOpen` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type OpenChangeReason =
  | "trigger-click"
  | "close-trigger"
  | "escape-key"
  | "interact-outside"
  | "focus-outside"
  | "parent-close"
  | "script"
  | "agent"

export interface OpenChangeDetails {
  open: boolean
  /**
   * What opened or closed the dialog
   */
  reason?: OpenChangeReason | undefined
}

export interface TriggerValueChangeDetails {
  /**
   * The value of the trigger that activated the dialog
   */
  value: string | null
  /**
   * The trigger element
   */
  triggerElement: HTMLElement | null
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface ElementIds {
  trigger?: (string | ((value?: string) => string)) | undefined
  positioner?: string | undefined
  backdrop?: string | undefined
  content?: string | undefined
  title?: string | undefined
  description?: string | undefined
}

export interface DialogProps extends DirectionProperty, CommonProperties, DismissableOptions, PersistentElementOptions {
  /**
   * The ids of the elements in the dialog. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * How the dialog blocks the rest of the page while open:
   * - `true`: traps focus, locks scroll, blocks outside pointers and hides the page from screen readers
   * - `"trap-focus"`: traps focus, but the page stays usable
   * - `false`: none of these
   * @default true
   */
  modal?: ModalMode | undefined
  /**
   * The id of the popup this one belongs to, or `null` to keep it top-level. Omitted, it's inferred from the trigger
   * that opened it. Set it when a portal hides the owner, like a framework passing the enclosing popup's id.
   */
  parentId?: string | null | undefined
  /**
   * The element to focus when the dialog opens. Set or return `false` to leave focus where it is, or return `null` to
   * focus the first tabbable element in the content. A modal dialog focuses its content instead.
   */
  initialFocusEl?: false | (() => HTMLElement | null | false) | null | undefined
  /**
   * The element to focus when the dialog closes. Set `false` to leave focus where it is, or return `null` to focus
   * the trigger.
   */
  finalFocusEl?: false | (() => HTMLElement | null) | undefined
  /**
   * Whether the user can dismiss the dialog with Escape or an outside press. A function is asked on each attempt with
   * its `reason`; return `false` to keep it open.
   * @default `true`, or Escape only when `modal` is `false` or the role is `alertdialog`
   */
  dismissable?: Dismissable | undefined
  /**
   * Human readable label for the dialog, in event the dialog title is not rendered
   */
  "aria-label"?: string | undefined
  /**
   * The dialog's role
   * @default "dialog"
   */
  role?: "dialog" | "alertdialog" | undefined
  /**
   * The controlled open state of the dialog
   */
  open?: boolean | undefined
  /**
   * The initial open state of the dialog when rendered.
   * Use when you don't need to control the open state of the dialog.
   * @default false
   */
  defaultOpen?: boolean | undefined
  /**
   * Function to call when the dialog's open state changes
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * The controlled active trigger value
   */
  triggerValue?: string | null | undefined
  /**
   * The initial active trigger value when rendered.
   * Use when you don't need to control the active trigger value.
   */
  defaultTriggerValue?: string | null | undefined
  /**
   * Function to call when the active trigger changes
   */
  onTriggerValueChange?: ((details: TriggerValueChangeDetails) => void) | undefined
}

type PropsWithDefault = "dismissable" | "role" | "modal"

export interface DialogSchema {
  props: DialogProps
  defaultPropKey: PropsWithDefault
  state: "open" | "closed"
  context: {
    /**
     * The computed layer stack state used for declarative styles and attributes.
     */
    layer: LayerSnapshot | null
    rendered: { title: boolean; description: boolean }
    triggerValue: string | null
  }
  refs: {
    renderedFrame: AnimationFrame
    triggerPointerType: string | null
    openInteraction: InteractionType | null
  }
  guard: "isOpenControlled"
  effect: "trackPopup"
  action:
    | "checkRenderedElements"
    | "clearOpenInteraction"
    | "invokeOnClose"
    | "invokeOnOpen"
    | "toggleVisibility"
    | "setTriggerValue"
    | "cancelFrames"
  event: {
    type: "CONTROLLED.OPEN" | "CONTROLLED.CLOSE" | "OPEN" | "CLOSE" | "TOGGLE" | "TRIGGER_VALUE.SET"
    value?: string | null | undefined
    src?: OpenChangeReason | undefined
    previousEvent?: any
  }
}

export type DialogService = Service<DialogSchema>

export type DialogMachine = Machine<DialogSchema>

/* -----------------------------------------------------------------------------
 * Component props
 * -----------------------------------------------------------------------------*/

export interface TriggerProps {
  /**
   * The value that identifies this specific trigger
   */
  value?: string
}

export interface TriggerState {
  /**
   * The value that identifies this specific trigger
   */
  value: string | undefined
  /**
   * Whether this trigger is the one that opened the dialog
   */
  current: boolean
  /**
   * Whether the dialog is open
   */
  open: boolean
}

export interface BackdropState {
  /**
   * Whether the dialog is open
   */
  open: boolean
  /**
   * Whether the dialog is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the dialog has nested layered elements within it
   */
  hasNested: boolean
}

export interface PositionerState {
  /**
   * Whether the dialog is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the dialog has nested layered elements within it
   */
  hasNested: boolean
}

export interface ContentState {
  /**
   * Whether the dialog is open
   */
  open: boolean
  /**
   * Whether the dialog is modal
   */
  modal: ModalMode
  /**
   * Whether the dialog is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the dialog has nested layered elements within it
   */
  hasNested: boolean
}

export interface DialogApi<T extends PropTypes = PropTypes> {
  /**
   * The id of this popup's machine, or `undefined` when none was given. Pass it as `parentId` to a popup rendered
   * inside this one, so closing this popup closes it too
   */
  id: string | undefined
  /**
   * Whether the dialog is open
   */
  open: boolean
  /**
   * Whether the dialog is modal
   */
  modal: ModalMode
  /**
   * Function to open or close the dialog
   */
  setOpen: (open: boolean, reason?: OpenChangeReason) => void
  /**
   * The active trigger value
   */
  triggerValue: string | null
  /**
   * Function to set the active trigger value
   */
  setTriggerValue: (value: string | null) => void

  /**
   * Returns the state of a specific trigger, including whether it's the currently active one
   */
  getTriggerState: (props?: TriggerProps) => TriggerState
  getTriggerProps: (props?: TriggerProps) => T["button"]
  /**
   * Returns the state of the backdrop
   */
  getBackdropState: () => BackdropState
  getBackdropProps: () => T["element"]
  /**
   * Returns the state of the positioner
   */
  getPositionerState: () => PositionerState
  getPositionerProps: () => T["element"]
  /**
   * Returns the state of the content
   */
  getContentState: () => ContentState
  getContentProps: () => T["element"]
  getTitleProps: () => T["element"]
  getDescriptionProps: () => T["element"]
  getCloseTriggerProps: () => T["button"]
}
