import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { InteractOutsideDetails } from "@zag-js/dom-query/interact-outside"
import type { LiveRegion } from "@zag-js/dom-query/live-region"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the tags:
 * - `enter-key`: Enter added the typed tag
 * - `delimiter`: typing the delimiter added the typed tag
 * - `paste`: pasted text was added as tags
 * - `input-blur`: leaving the input added the typed tag
 * - `remove-trigger`: a tag's remove trigger was pressed
 * - `backspace-key` / `delete-key`: the highlighted tag was removed with Backspace or Delete
 * - `edit-commit`: an edited tag was submitted with Enter
 * - `clear-trigger`: the clear trigger was pressed
 * - `form-reset`: the parent form was reset
 * - `script`: `setValue`, `addValue`, `clearValue` or `setValueAtIndex` was called
 */
export type ValueChangeReason =
  | "enter-key"
  | "delimiter"
  | "paste"
  | "input-blur"
  | "remove-trigger"
  | "backspace-key"
  | "delete-key"
  | "edit-commit"
  | "clear-trigger"
  | "form-reset"
  | "script"

export interface ValueChangeDetails {
  value: string[]
  reason?: ValueChangeReason | undefined
}

/**
 * What changed the input text:
 * - `input-change`: the user typed
 * - `paste`: text was pasted
 * - `enter-key` / `delimiter` / `input-blur`: the text was cleared after it became a tag
 * - `clear-trigger`: the clear trigger was pressed
 * - `script`: `setInputValue` or `clearInputValue` was called
 */
export type InputValueChangeReason =
  | "input-change"
  | "paste"
  | "enter-key"
  | "delimiter"
  | "input-blur"
  | "clear-trigger"
  | "script"

export interface InputValueChangeDetails {
  inputValue: string
  reason?: InputValueChangeReason | undefined
}

/**
 * The reason for the highlight change
 * - `pointer`: a tag was pressed
 * - `keyboard`: an arrow key, Backspace or Delete moved the highlight
 */
export type HighlightChangeReason = "pointer" | "keyboard"

export interface HighlightChangeDetails {
  highlightedValue: string | null
  /** Undefined when the highlight is cleared by focus or editing */
  reason?: HighlightChangeReason | undefined
}

/**
 * Why a tag was rejected
 * - `range-overflow`: the tags went past `max`
 * - `invalid-tag`: `validate` returned `false`
 * - `duplicate`: the tag already exists and `allowDuplicates` is off
 */
export type ValidityState = "range-overflow" | "invalid-tag" | "duplicate"

export interface ValidityChangeDetails {
  reason: ValidityState
  /**
   * The rejected tags, for the `invalid-tag` and `duplicate` reasons
   */
  values?: string[] | undefined
}

export interface ValidateArgs {
  inputValue: string
  value: string[]
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface IntlTranslations {
  clearTriggerLabel?: string | undefined
  removeTagTriggerLabel?: ((value: string) => string) | undefined
  tagSelected?: ((value: string) => string) | undefined
  tagAdded?: ((value: string) => string) | undefined
  tagsPasted?: ((value: string[]) => string) | undefined
  tagEdited?: ((value: string) => string) | undefined
  tagUpdated?: ((value: string) => string) | undefined
  tagRemoved?: ((value: string) => string) | undefined
  noTagsSelected?: string | undefined
  inputLabel?: ((count: number) => string) | undefined
}

type Log =
  | { type: "add" | "update" | "remove" | "select"; value: string }
  | { type: "clear" }
  | { type: "paste"; values: string[] }
  | { type: "set"; values: string[] }

export interface ElementIds {
  root?: string | undefined
  input?: string | undefined
  hiddenInput?: string | undefined
  clearBtn?: string | undefined
  label?: string | undefined
  control?: string | undefined
  item?: ((opts: ItemProps) => string) | undefined
  itemRemoveTrigger?: ((opts: ItemProps) => string) | undefined
  itemInput?: ((opts: ItemProps) => string) | undefined
}

export interface TagsInputProps extends DirectionProperty, CommonProperties, FieldProperty {
  /**
   * Called when a press or focus happens outside, before the input blurs. Call `preventDefault()` to keep it focused.
   */
  onInteractOutside?: ((details: InteractOutsideDetails) => void) | undefined
  /**
   * The ids of the elements in the tags input. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * Specifies the localized strings that identifies the accessibility elements and their states
   */
  translations?: IntlTranslations | undefined
  /**
   * The max length of the input.
   */
  maxLength?: number | undefined
  /**
   * The character that serves has:
   * - event key to trigger the addition of a new tag
   * - character used to split tags when pasting into the input
   *
   * @default ","
   */
  delimiter?: string | RegExp | undefined
  /**
   * Whether the input should be auto-focused
   */
  autoFocus?: boolean | undefined
  /**
   * Whether the tags input should be disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether the tags input should be read-only
   */
  readOnly?: boolean | undefined
  /**
   * Whether the tags input is invalid
   */
  invalid?: boolean | undefined
  /**
   * Whether the tags input is required
   */
  required?: boolean | undefined
  /**
   * Whether a tag can be edited after creation, by pressing `Enter` or double clicking.
   * @default false
   */
  editable?: boolean | undefined
  /**
   * The controlled tag input's value
   */
  inputValue?: string | undefined
  /**
   * The initial tag input value when rendered.
   * Use when you don't need to control the tag input value.
   */
  defaultInputValue?: string | undefined
  /**
   * The controlled tag value
   */
  value?: string[] | undefined
  /**
   * The initial tag value when rendered.
   * Use when you don't need to control the tag value.
   */
  defaultValue?: string[] | undefined
  /**
   * Callback fired when the tag values is updated
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Callback fired when the input value is updated
   */
  onInputValueChange?: ((details: InputValueChangeDetails) => void) | undefined
  /**
   * Callback fired when a tag is highlighted by pointer or keyboard navigation
   */
  onHighlightChange?: ((details: HighlightChangeDetails) => void) | undefined
  /**
   * Callback fired when the max tag count is reached or the `validateTag` function returns `false`
   */
  onValueInvalid?: ((details: ValidityChangeDetails) => void) | undefined
  /**
   * Returns a boolean that determines whether a tag can be added.
   * Useful for preventing duplicates or invalid tag values.
   */
  validate?: ((details: ValidateArgs) => boolean) | undefined
  /**
   * Whether to allow duplicate tags.
   * @default false
   */
  allowDuplicates?: boolean | undefined
  /**
   * The behavior of the tags input when the input is blurred
   * - `"add"`: add the input value as a new tag
   * - `"clear"`: clear the input value
   */
  blurBehavior?: "clear" | "add" | undefined
  /**
   * Whether to add a tag when you paste values into the tag input
   * @default false
   */
  addOnPaste?: boolean | undefined
  /**
   * The max number of tags
   * @default Infinity
   */
  max?: number | undefined
  /**
   * Whether to allow tags to exceed max. In this case,
   * we'll attach `data-invalid` to the root
   */
  allowOverflow?: boolean | undefined
  /**
   * Function to sanitize the tag value before adding.
   * Useful for trimming whitespace, normalizing case, or stripping special characters.
   * @default (value) => value.trim()
   * @example (value) => value.toLowerCase().trim()
   */
  sanitizeValue?: ((value: string) => string) | undefined
  /**
   * The `name` each tag submits under. Render one `getHiddenInputProps({ value })` per tag.
   */
  name?: string | undefined
  /**
   * The associate form of the underlying input element.
   */
  form?: string | undefined
  /**
   * The placeholder text for the input
   */
  placeholder?: string | undefined
}

type PropsWithDefault =
  | "dir"
  | "addOnPaste"
  | "allowDuplicates"
  | "editable"
  | "validate"
  | "delimiter"
  | "defaultValue"
  | "max"
  | "sanitizeValue"

type ComputedContext = Readonly<{
  valueAsString: string
  sanitizedInputValue: string
  isInteractive: boolean
  isAtMax: boolean
  count: number
  isOverflowing: boolean
  highlightedValue: string | null
  isDisabled: boolean
}>

export interface TagsInputSchema {
  state: "idle" | "focused.input" | "focused.navigating" | "editing"
  tag: "focused" | "editing"
  props: TagsInputProps
  defaultPropKey: PropsWithDefault
  context: {
    value: string[]
    inputValue: string
    highlightedTagId: string | null
    editedTagValue: string
    editedTagId: string | null
    editedTagIndex: number | null
    fieldsetDisabled: boolean
  }
  refs: {
    /** Why a change made inside an animation frame happened, for the change callbacks */
    pasteReason: "paste" | undefined
    highlightReason: HighlightChangeReason | undefined
    log: { current: Log | null; prev: Log | null }
    liveRegion: LiveRegion | null
    highlightFrame: AnimationFrame
    focusInputFrame: AnimationFrame
    pasteFrame: AnimationFrame
    warnFrame: AnimationFrame
    editInputFrame: AnimationFrame
  }
  computed: ComputedContext
  event: EventObject
  action: string
  effect: string
  guard: string
}

export type TagsInputService = Service<TagsInputSchema>

export type TagsInputMachine = Machine<TagsInputSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface HiddenInputProps {
  /**
   * The tag to submit. Leave it out for the input that validates `required`.
   */
  value?: string | undefined
}

export interface ItemProps {
  index: string | number
  value: string
  disabled?: boolean | undefined
}

export interface RootState {
  /**
   * Whether the tags input is invalid
   */
  invalid: boolean
  /**
   * Whether the tags input is read-only
   */
  readOnly: boolean
  /**
   * Whether the tags input is disabled
   */
  disabled: boolean
  /**
   * Whether the tags input is focused
   */
  focused: boolean
  /**
   * Whether the tags input has no tags
   */
  empty: boolean
}

export interface ItemState {
  /**
   * The underlying id of the item
   */
  id: string
  /**
   * Whether the item is being edited
   */
  editing: boolean
  /**
   * Whether the item is highlighted
   */
  highlighted: boolean
  /**
   * Whether the item is disabled
   */
  disabled: boolean
}

export interface TagsInputApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the tags are empty
   */
  empty: boolean
  /**
   * The value of the tags entry input.
   */
  inputValue: string
  /**
   * The value of the tags as an array of strings.
   */
  value: string[]
  /**
   * The value of the tags as a string.
   */
  valueAsString: string
  /**
   * The number of the tags.
   */
  count: number
  /**
   * Whether the tags have reached the max limit.
   */
  atMax: boolean
  /**
   * The value of the highlighted tag.
   */
  highlightedValue: string | null
  /**
   * Function to set the value of the tags.
   */
  setValue: (value: string[]) => void
  /**
   * Function to clear the value of the tags.
   */
  clearValue: (id?: string) => void
  /**
   * Function to add a tag to the tags.
   */
  addValue: (value: string) => void
  /**
   * Function to set the value of a tag at the given index.
   */
  setValueAtIndex: (index: number, value: string) => void
  /**
   * Function to set the value of the tags entry input.
   */
  setInputValue: (value: string) => void
  /**
   * Function to clear the value of the tags entry input.
   */
  clearInputValue: VoidFunction
  /**
   * Function to focus the tags entry input.
   */
  focus: VoidFunction
  /**
   * Returns the state of a tag
   */
  getItemState: (props: ItemProps) => ItemState

  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getLabelProps: () => T["label"]
  getControlProps: () => T["element"]
  getInputProps: () => T["input"]
  getHiddenInputProps: (props?: HiddenInputProps) => T["input"]
  getClearTriggerProps: () => T["button"]
  getItemProps: (props: ItemProps) => T["element"]
  getItemPreviewProps: (props: ItemProps) => T["element"]
  getItemTextProps: (props: ItemProps) => T["element"]
  getItemInputProps: (props: ItemProps) => T["input"]
  getItemRemoveTriggerProps: (props: ItemProps) => T["button"]
}
