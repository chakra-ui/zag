import type { CollectionItem, ListCollection } from "@zag-js/collection"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { LayerSnapshot } from "@zag-js/dom-query/dismissable"
import type { Placement, PositioningOptions } from "@zag-js/popper"
import type { Token } from "@zag-js/utils/query"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Tokens
 * -----------------------------------------------------------------------------*/

/**
 * Splits the text into tokens. Gaps between tokens are filled with `space` or `text` tokens.
 */
export type Tokenizer = (value: string) => Token[]

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export interface SuggestionContext {
  /**
   * The current text
   */
  value: string
  /**
   * Where the caret is
   */
  caret: number
  /**
   * All tokens, gaps included
   */
  tokens: Token[]
  /**
   * The token the caret is in or right after, if it isn't whitespace
   */
  activeToken: Token | null
  /**
   * The non-space token before the active one, or before the caret
   */
  previousToken: Token | null
  /**
   * Aborted when the next request fires or the input loses focus
   */
  signal: AbortSignal
}

/**
 * What changed the value:
 * - `input-change`: typing, pasting or deleting
 * - `item-select`: a suggestion was picked
 * - `clear-trigger`: the clear trigger was pressed
 * - `script`: `api.setValue` or `api.clear`
 */
export type ValueChangeReason = "input-change" | "item-select" | "clear-trigger" | "script"

export interface ValueChangeDetails {
  value: string
  tokens: Token[]
  /**
   * `undefined` when the value changed through the `value` prop
   */
  reason?: ValueChangeReason | undefined
}

export interface SubmitDetails {
  value: string
  tokens: Token[]
}

export interface SuggestionSelectDetails<T extends CollectionItem = CollectionItem> {
  item: T
  /**
   * The text after the suggestion was inserted
   */
  value: string
}

export interface ApplySuggestionDetails<T extends CollectionItem = CollectionItem> {
  item: T
  /**
   * The text the suggestion should be inserted into
   */
  value: string
  caret: number
  tokens: Token[]
  activeToken: Token | null
  /**
   * The text of the item, from the collection's `itemToString`
   */
  text: string
}

export interface ApplySuggestionResult {
  value: string
  caret: number
}

/**
 * What moved the highlight:
 * - `pointer`: hovering an item
 * - `keyboard`: the arrow keys
 * - `script`: `api.setHighlightedValue`, or the next suggestion after picking a partial one
 */
export type HighlightChangeReason = "pointer" | "keyboard" | "script"

export interface HighlightChangeDetails<T extends CollectionItem = CollectionItem> {
  highlightedValue: string | null
  highlightedItem: T | null
  /**
   * `undefined` when the highlight is cleared by typing, moving the caret or closing
   */
  reason?: HighlightChangeReason | undefined
}

export interface OpenChangeDetails {
  open: boolean
}

export interface IntlTranslations {
  /**
   * The accessible name of the suggestion list
   */
  listLabel?: string | undefined
  /**
   * The accessible name of the clear trigger
   */
  clearTriggerLabel?: string | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export type ElementIds = Partial<{
  root: string
  label: string
  control: string
  input: string
  highlight: string
  clearTrigger: string
  positioner: string
  content: string
  list: string
  itemGroup: (id: string | number) => string
  itemGroupLabel: (id: string | number) => string
  item: (value: string) => string
}>

export interface QueryInputProps<T extends CollectionItem = CollectionItem>
  extends DirectionProperty, CommonProperties, FieldProperty {
  /**
   * The ids of the elements. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The controlled text of the query
   */
  value?: string | undefined
  /**
   * The text of the query when rendered. Use when you don't need to control it.
   * @default ""
   */
  defaultValue?: string | undefined
  /**
   * Called when the text changes
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Splits the text into tokens for highlighting and context.
   * @default splits on whitespace
   */
  tokenize?: Tokenizer | undefined
  /**
   * The suggestions to show for the caret's position
   */
  collection?: ListCollection<T> | undefined
  /**
   * Called on focus, and when the text or caret moves while focused.
   * Update `collection` with the suggestions for this context.
   */
  onSuggestionRequest?: ((context: SuggestionContext) => void) | undefined
  /**
   * Whether suggestions are loading. Keeps the popup open while the list is empty.
   */
  loading?: boolean | undefined
  /**
   * Whether to keep the popup open with no suggestions, to show the `empty` part.
   * Set it when a search came back empty, such as values fetched for `author:`.
   */
  showEmpty?: boolean | undefined
  /**
   * Returns the text and caret after a suggestion is picked.
   * @default replaces the active token, or inserts at the caret
   */
  applySuggestion?: ((details: ApplySuggestionDetails<T>) => ApplySuggestionResult) | undefined
  /**
   * Called after a suggestion is picked
   */
  onSuggestionSelect?: ((details: SuggestionSelectDetails<T>) => void) | undefined
  /**
   * Called when Enter is pressed with no suggestion highlighted
   */
  onSubmit?: ((details: SubmitDetails) => void) | undefined
  /**
   * The controlled highlighted suggestion
   */
  highlightedValue?: string | null | undefined
  /**
   * The highlighted suggestion when rendered
   */
  defaultHighlightedValue?: string | null | undefined
  /**
   * Called when the highlighted suggestion changes
   */
  onHighlightChange?: ((details: HighlightChangeDetails<T>) => void) | undefined
  /**
   * The controlled open state of the suggestions
   */
  open?: boolean | undefined
  /**
   * Whether the suggestions are open on first render
   */
  defaultOpen?: boolean | undefined
  /**
   * Whether the suggestions render in place: always open, not positioned or dismissable
   */
  inline?: boolean | undefined
  /**
   * Called when the suggestion popup opens or closes
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * The placeholder of the input
   */
  placeholder?: string | undefined
  /**
   * The name of the input, submitted with its form
   */
  name?: string | undefined
  /**
   * The id of the form the input belongs to
   */
  form?: string | undefined
  /**
   * Whether the input is disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether the input is read-only
   */
  readOnly?: boolean | undefined
  /**
   * Whether the query is invalid. Tokens marked `invalid` also make it invalid,
   * except the one being typed.
   */
  invalid?: boolean | undefined
  /**
   * Whether the input is required
   */
  required?: boolean | undefined
  /**
   * Whether the arrow keys wrap from the last suggestion to the first
   * @default true
   */
  loopFocus?: boolean | undefined
  /**
   * Whether to focus the input when rendered
   */
  autoFocus?: boolean | undefined
  /**
   * How the suggestion popup is placed
   */
  positioning?: PositioningOptions | undefined
  /**
   * The text announced for parts without visible text
   */
  translations?: IntlTranslations | undefined
}

type PropsWithDefault = "collection" | "defaultValue" | "loopFocus" | "positioning" | "tokenize"

export interface QueryInputSchema<T extends CollectionItem = CollectionItem> {
  props: QueryInputProps<T>
  defaultPropKey: PropsWithDefault
  state: "closed.idle" | "closed.focused" | "closed.dismissed" | "open.idle" | "open.focused"
  tag: "focused" | "open"
  context: {
    value: string
    caret: number
    highlightedValue: string | null
    currentPlacement: Placement | undefined
    layer: LayerSnapshot | null
    fieldsetDisabled: boolean
  }
  refs: {
    controller: AbortController | null
    /**
     * The text of the last suggestion request
     */
    requestedValue: string | null
    /**
     * The item just picked with Enter, when its token isn't finished
     */
    highlightNext: string | null
    highlightReason: HighlightChangeReason | undefined
    valueReason: ValueChangeReason | undefined
    editReason: ValueChangeReason | undefined
    caretFrame: AnimationFrame
    editFrame: AnimationFrame
    syncFrame: AnimationFrame
    resetFrame: AnimationFrame
  }
  computed: {
    tokens: Token[]
    activeToken: Token | null
    previousToken: Token | null
    interactive: boolean
  }
  event: EventObject
  action: string
  effect: string
  guard: string
}

export type QueryInputService<T extends CollectionItem = CollectionItem> = Service<QueryInputSchema<T>>

export type QueryInputMachine<T extends CollectionItem = CollectionItem> = Machine<QueryInputSchema<T>>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface TokenProps {
  token: Token
}

export interface TokenState {
  /**
   * Whether the caret is in the token
   */
  active: boolean
  invalid: boolean
}

export interface ItemProps<T extends CollectionItem = CollectionItem> {
  item: T
}

export interface ItemState {
  value: string
  /**
   * The item's `type` (`key`, `value`, `operator`, `logical`, or your own), when it has one
   */
  type: string | undefined
  disabled: boolean
  highlighted: boolean
}

export interface ItemGroupProps {
  id: string
}

export interface ItemGroupLabelProps {
  htmlFor: string
}

export interface QueryInputApi<T extends PropTypes = PropTypes, V extends CollectionItem = CollectionItem> {
  /**
   * The text of the query
   */
  value: string
  /**
   * The tokens of the query, gaps included. Render one span per token in the highlight layer.
   */
  tokens: Token[]
  /**
   * The token the caret is in
   */
  activeToken: Token | null
  /**
   * Whether the text is empty
   */
  empty: boolean
  /**
   * Whether the input has focus
   */
  focused: boolean
  /**
   * Whether the suggestion popup is open
   */
  open: boolean
  /**
   * Whether the query is invalid
   */
  invalid: boolean
  /**
   * Whether suggestions are loading
   */
  loading: boolean
  /**
   * The highlighted suggestion
   */
  highlightedValue: string | null
  /**
   * The suggestions
   */
  collection: ListCollection<V>
  /**
   * Sets the text and puts the caret at its end
   */
  setValue(value: string): void
  /**
   * Clears the text
   */
  clear(): void
  /**
   * Focuses the input
   */
  focus(): void
  /**
   * Calls `onSubmit` with the current text
   */
  submit(): void
  /**
   * Opens or closes the suggestion popup
   */
  setOpen(open: boolean): void
  /**
   * Highlights a suggestion
   */
  setHighlightedValue(value: string | null): void
  /**
   * Calls `onSuggestionRequest` again for the current text. Does nothing while the input doesn't have focus.
   */
  requestSuggestions(): void

  getTokenState(props: TokenProps): TokenState
  getItemState(props: ItemProps<V>): ItemState

  getRootProps(): T["element"]
  getLabelProps(): T["label"]
  getControlProps(): T["element"]
  getInputProps(): T["input"]
  getHighlightProps(): T["element"]
  getTokenProps(props: TokenProps): T["element"]
  getClearTriggerProps(): T["button"]
  getPositionerProps(): T["element"]
  getContentProps(): T["element"]
  getListProps(): T["element"]
  getEmptyProps(): T["element"]
  getItemGroupProps(props: ItemGroupProps): T["element"]
  getItemGroupLabelProps(props: ItemGroupLabelProps): T["element"]
  getItemProps(props: ItemProps<V>): T["element"]
  getItemTextProps(props: ItemProps<V>): T["element"]
  getItemDescriptionProps(props: ItemProps<V>): T["element"]
}

export type { CollectionItem, ListCollection, Placement, PositioningOptions, Token }
