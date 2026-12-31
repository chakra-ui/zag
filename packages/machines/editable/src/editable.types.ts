import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { InteractOutsideDetails } from "@zag-js/dom-query/interact-outside"
import type { CommonProperties, DirectionProperty, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What started or ended an edit:
 * - `preview-click` / `preview-dblclick`: the preview was activated, per `activationMode`
 * - `preview-keydown`: Enter, Space or F2 was pressed on the preview
 * - `enter-key`: Enter committed the edit
 * - `escape-key`: Escape cancelled the edit
 * - `tab-key`: Tab moved focus out of the input
 * - `interact-outside`: the pointer or focus left the input
 * - `script`: `edit`, `commit` or `cancel` was called
 */
export type EditReason =
  | "preview-click"
  | "preview-dblclick"
  | "preview-keydown"
  | "enter-key"
  | "escape-key"
  | "tab-key"
  | "interact-outside"
  | "script"

export interface EditingValueChangeDetails {
  /** The item being edited, or `null` when the edit ended */
  editingValue: string | null
  reason?: EditReason | undefined
}

export interface CommitDetails {
  /** The item that was edited */
  value: string
  /** The new text */
  text: string
  reason?: EditReason | undefined
}

export interface CancelDetails {
  /** The item that was edited */
  value: string
  reason?: EditReason | undefined
}

export interface ValidateDetails {
  /** The item being edited */
  value: string
  /** The text about to be committed */
  text: string
  reason?: EditReason | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export type ActivationMode = "click" | "dblclick" | "manual"

export interface ElementIds {
  preview?: string | undefined
  input?: string | undefined
}

export interface EditableProps extends DirectionProperty, CommonProperties {
  /**
   * The ids of the elements in the editable. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * Returns an item's text: what its preview shows and what fills the input when editing starts.
   * Parts without a `value` belong to the item `""`, so a single field can ignore the argument.
   */
  getValueText: (value: string) => string
  /**
   * Called when an edit commits text that changed.
   */
  onCommit?: ((details: CommitDetails) => void) | undefined
  /**
   * Called when an edit is cancelled.
   */
  onCancel?: ((details: CancelDetails) => void) | undefined
  /**
   * Whether the text can be committed. Return `false` to keep editing, with the text as typed.
   */
  validate?: ((details: ValidateDetails) => boolean) | undefined
  /**
   * The item being edited, or `null`. A single field uses `""`.
   */
  editingValue?: string | null | undefined
  /**
   * The item being edited when rendered. A single field uses `""`.
   */
  defaultEditingValue?: string | null | undefined
  /**
   * Called when an edit starts or ends.
   */
  onEditingValueChange?: ((details: EditingValueChangeDetails) => void) | undefined
  /**
   * Whether an item can be edited. An item that can't shows plain text.
   */
  canEdit?: ((value: string) => boolean) | undefined
  /**
   * How the preview starts editing. With `"click"` or `"dblclick"`, the preview is a button, so `Enter`, `Space`
   * and `F2` also start it.
   *
   * - `"click"`: a click
   * - `"dblclick"`: a double-click
   * - `"manual"`: the preview is plain text; only `api.edit()` or `editingValue` start editing
   *
   * @default "click"
   */
  activationMode?: ActivationMode | undefined
  /**
   * Called when a press or focus happens outside the input, before it ends editing. Call `preventDefault()` to keep
   * editing, for example when the target is your own Save or Cancel button.
   */
  onInteractOutside?: ((details: InteractOutsideDetails) => void) | undefined
  /**
   * Whether the editable is disabled.
   */
  disabled?: boolean | undefined
  /**
   * The element to receive focus when an edit ends. By default, focus returns to the element that started the
   * edit, or the item's preview.
   */
  finalFocusEl?: (() => HTMLElement | null) | undefined
}

type PropsWithDefault = "activationMode" | "getValueText"

export interface EditableSchema {
  props: EditableProps
  defaultPropKey: PropsWithDefault
  state: "edit" | "preview"
  context: {
    editingValue: string | null
    inputValue: string
  }
  refs: {
    /** The event that asked a controlled edit to end */
    exitRequest: EventObject | undefined
    focusFrame: AnimationFrame
    syncFrame: AnimationFrame
    /** The edit's item; `editingValue` can be cleared or switched before its callbacks run */
    lastEditingValue: string
    /** The element focused when the edit started */
    originEl: HTMLElement | null
    /** Whether the last key in the input was Tab */
    isTabKey: boolean
  }
  action: string
  effect: string
  event: EventObject
  guard: string
}

export type EditableService = Service<EditableSchema>

export type EditableMachine = Machine<EditableSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps {
  /** The item this part belongs to. Leave it out for a single field. */
  value?: string | undefined
}

export interface EditOptions {
  /** The item to edit. Leave it out for a single field. */
  value?: string | undefined
  /** Start with this text instead of the item's */
  text?: string | undefined
}

export interface EditableApi<T extends PropTypes = PropTypes> {
  /**
   * Whether an item is being edited
   */
  editing: boolean
  /**
   * The item being edited, or `null`. A single field uses `""`.
   */
  editingValue: string | null
  /**
   * The text in the input
   */
  inputValue: string
  /**
   * Sets the text in the input while editing
   */
  setInputValue: (text: string) => void
  /**
   * Starts editing. Pass `value` to edit an item, and `text` to start with other text.
   * Returns whether editing started.
   */
  edit: (options?: EditOptions) => boolean
  /**
   * Ends the edit and discards the text
   */
  cancel: VoidFunction
  /**
   * Ends the edit and commits the text
   */
  commit: VoidFunction
  /**
   * Whether an item is being edited. A single field uses `""`.
   */
  isEditing: (value: string) => boolean
  /**
   * Whether an item can be edited now: the editable isn't disabled and `canEdit` allows it. A single field uses `""`.
   */
  isEditable: (value: string) => boolean
  getInputProps: () => T["input"]
  getPreviewProps: (props?: ItemProps) => T["element"]
}
