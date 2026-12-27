import type { Dismissable, LayerDismissDetails, LayerSnapshot, LayerType } from "../dismissable"

/**
 * - `true`: traps focus, blocks outside pointers, makes the page inert and locks scroll
 * - `"trap-focus"`: only traps focus
 * - `"pointer"`: blocks outside pointers and locks scroll, leaving focus and the accessibility tree alone
 */
export type PopupModal = boolean | "trap-focus" | "pointer"

export type InteractionType = "mouse" | "touch" | "pen" | "keyboard"

export interface TrackPopupOptions {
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
  /** Whether the user can dismiss it; a function is asked on each attempt. @default true */
  dismissable?: Dismissable | undefined
  /** Whether Android's Back closes it. @default false */
  closeWatcher?: boolean | undefined
  /** Set or return `false` to focus no control; a fully modal popup focuses its content. `null` uses the default */
  initialFocusEl?: false | (() => HTMLElement | null | false) | null | undefined
  /** The interaction that opened the popup. A touch open focuses the content instead of its first control, so no on-screen keyboard opens */
  getOpenInteraction?: (() => InteractionType | null | undefined) | undefined
  /** Where focus returns on close. `false` skips restoration; a missing target uses the trigger or previous focus */
  finalFocusEl?: false | (() => HTMLElement | null | undefined) | undefined
  /** Where focus goes when the focused element inside disappears, in order: the first one still shown wins, else the content */
  getFocusFallbackEls?: (() => Array<HTMLElement | null | undefined>) | undefined
  /** `false` when the caller moves focus itself: no trap, initial or return focus. @default true */
  manageFocus?: boolean | undefined
  onLayerChange: (snapshot: LayerSnapshot) => void
  /** Called when a dismissal goes through. Close the popup here */
  onDismiss: (details: LayerDismissDetails) => void
}
