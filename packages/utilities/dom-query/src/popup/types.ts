import type { DismissReason, DismissableElementHandlers, LayerSnapshot, LayerType } from "../dismissable"
import type { FocusOutsideEvent, PointerDownOutsideEvent } from "../interact-outside"

/**
 * - `true`: traps focus, blocks outside pointers, makes the page inert and locks scroll
 * - `"trap-focus"`: only traps focus
 * - `"pointer"`: blocks outside pointers and locks scroll, leaving focus and the accessibility tree alone
 */
export type PopupModal = boolean | "trap-focus" | "pointer"

export interface PopupDismissDetails {
  reason: DismissReason
  event?: KeyboardEvent | PointerDownOutsideEvent | FocusOutsideEvent | undefined
}

export interface TrackPopupOptions extends DismissableElementHandlers {
  type: LayerType
  /** @default true */
  modal?: PopupModal | undefined
  getRootNode?: (() => Document | ShadowRoot | Node) | undefined
  /** The element registered as the layer, like a positioner. Defaults to the content */
  getLayerEl?: (() => HTMLElement | null) | undefined
  /** Not outside when pressed, but inert under a modal */
  getTriggerEls?: (() => Array<HTMLElement | null>) | undefined
  /** Part of the popup: not outside, and usable under a modal */
  persistentElements?: Array<() => Element | null> | undefined
  /** Layers in the same group open as siblings instead of nesting */
  group?: string | undefined
  /** Lets a nested popup name this one as its parent */
  id?: string | undefined
  /** The owner popup's id, or `null` for top level. Omitted, it's inferred from the opener */
  parentId?: string | null | undefined
  /** The element that opened the popup; it alone decides the inferred owner */
  getOpeningElement?: (() => Element | null | undefined) | undefined
  /** @default true */
  closeOnEscape?: boolean | undefined
  /** @default true */
  closeOnInteractOutside?: boolean | undefined
  /** Return `false` to focus no control; `null` uses the default */
  initialFocusEl?: (() => HTMLElement | null | false) | null | undefined
  /** `false` focuses no control on open; a modal focuses its content. @default true */
  autoFocus?: boolean | undefined
  /** Where focus goes on close. Falls back to the element focused before opening */
  getReturnFocusEl?: (() => HTMLElement | null | undefined) | undefined
  /** @default true */
  restoreFocus?: boolean | undefined
  /** `false` when the caller moves focus itself: no trap, initial or return focus. @default true */
  manageFocus?: boolean | undefined
  onLayerChange: (snapshot: LayerSnapshot) => void
  onDismiss: (details: PopupDismissDetails) => void
}
