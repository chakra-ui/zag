import type { JSX } from "./jsx"

export type RequiredBy<T, K extends keyof T> = Partial<Omit<T, K>> & Required<Pick<T, K>>

export type Nullable<T> = T | null

export type NonNullable<T> = T extends null | undefined ? never : T

export type Required<T> = {
  [P in keyof T]-?: Exclude<T[P], undefined>
}

export type Direction = "ltr" | "rtl"

export type Orientation = "horizontal" | "vertical"

export type ActivationDirection = "left" | "right" | "up" | "down" | "none"

type HorizontalDirection = "left" | "right"
type VerticalDirection = "up" | "down"

/** Where a popup's new trigger sits relative to the previous one, on both axes */
export type PopupActivationDirection =
  | HorizontalDirection
  | VerticalDirection
  | `${HorizontalDirection} ${VerticalDirection}`

/** `true` traps focus and blocks the page, `"trap-focus"` only traps focus, `false` blocks nothing */
export type ModalMode = boolean | "trap-focus"

export type MaybeFn<T> = T | (() => T)

export type MaybeElement<T extends HTMLElement = HTMLElement> = Nullable<T>

export interface OrientationProperty {
  /**
   * The orientation of the element.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical" | undefined
}

export interface DirectionProperty {
  /**
   * The document's text/writing direction.
   * @default "ltr"
   */
  dir?: "ltr" | "rtl" | undefined
}

export interface LocaleProperties extends DirectionProperty {
  /**
   * The current locale. Based on the BCP 47 definition.
   * @default "en-US"
   */
  locale?: string | undefined
}

export interface CommonProperties {
  /**
   * The unique identifier of the machine.
   */
  id: string
  /**
   * A root node to correctly resolve document in custom environments. E.x.: Iframes, Electron.
   */
  getRootNode?: (() => ShadowRoot | Document | Node) | undefined
}

/** What a surrounding field shares with the control inside it */
export interface FieldContext {
  /** The id of the field's label, for `aria-labelledby`; `undefined` when the field has no label */
  labelId: string | undefined
  /** The ids of the field's helper and error texts, for `aria-describedby` */
  ariaDescribedby: string | undefined
  disabled: boolean
  invalid: boolean
  required: boolean
  readOnly: boolean
}

export interface FieldProperty {
  /**
   * The surrounding field's label, descriptions and state. Pass the field's api.
   */
  field?: FieldContext | undefined
}

export interface ToolbarContext {
  /** Whether the toolbar is disabled */
  disabled: boolean
  /** The orientation of the toolbar */
  orientation: Orientation
}

export interface ToolbarProperty {
  /**
   * The toolbar this component sits in. Pass the toolbar's api.
   */
  toolbar?: ToolbarContext | undefined
}

export type Style = JSX.CSSProperties

export type EventKey =
  | "ArrowDown"
  | "ArrowUp"
  | "ArrowLeft"
  | "ArrowRight"
  | "Space"
  | "Enter"
  | "Comma"
  | "Escape"
  | "Backspace"
  | "Delete"
  | "Home"
  | "End"
  | "Tab"
  | "PageUp"
  | "PageDown"
  | (string & {})

export type EventKeyMap<T extends HTMLElement = HTMLElement> = {
  [key in EventKey]?: (event: JSX.KeyboardEvent<T>) => void
}

export interface Point {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface Rect extends Size {
  y: number
  x: number
}

export * from "./prop-types"

export * from "./create-props"

export type { JSX }

export type { Teardown, TeardownReason } from "./lifecycle"
