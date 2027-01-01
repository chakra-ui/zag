export type FocusableElement = HTMLElement | SVGElement

export type FocusTargetValue = FocusableElement | string

export type FocusTargetValueOrFalse = FocusTargetValue | false

/** A DOM node, a selector string, or a function that returns a DOM node. */
export type FocusTarget = FocusTargetValue | (() => FocusTargetValue)

/** A DOM node, a selector string, `false` to opt out, or a function that returns one of those. */
export type FocusTargetOrFalse = FocusTargetValueOrFalse | (() => FocusTargetValueOrFalse)

type MouseEventToBoolean = (event: MouseEvent | TouchEvent) => boolean
type KeyboardEventToBoolean = (event: KeyboardEvent) => boolean

export interface FocusTrapOptions {
  /** Called **before** focus moves into the trap on activation. */
  onActivate?: VoidFunction | undefined

  /** Called **after** focus moves into the trap on activation. */
  onPostActivate?: VoidFunction | undefined

  /** Called right after the trap's state is set to paused. */
  onPause?: VoidFunction | undefined

  /** Called once the trap is fully paused and no longer trapping focus. */
  onPostPause?: VoidFunction | undefined

  /** Called right after the trap's state is set to active again, before tabbable nodes are refreshed. */
  onUnpause?: VoidFunction | undefined

  /** Called once the trap is fully unpaused and trapping focus again. */
  onPostUnpause?: VoidFunction | undefined

  /**
   * Returns a promise that resolves once all `containers` can receive focus.
   * Use it to delay activation until a fading-in dialog is focusable.
   */
  checkCanFocusTrap?: ((containers: Array<HTMLElement | SVGElement>) => Promise<void>) | undefined

  /** Called **before** focus returns to the trigger on deactivation. */
  onDeactivate?: VoidFunction | undefined

  /** Called after deactivation completes, and after focus returns to the trigger if `returnFocus` is set. */
  onPostDeactivate?: VoidFunction | undefined
  /**
   * Returns a promise that resolves once the trigger can receive focus again.
   * Not called when `returnFocusOnDeactivate` (or the `returnFocus` deactivate option) is falsy.
   */
  checkCanReturnFocus?: ((trigger: HTMLElement | SVGElement) => Promise<void>) | undefined

  /**
   * Element that receives focus on activation, or `false` for none; defaults to the first tabbable element.
   * `false` also skips `fallbackFocus` on activation.
   */
  initialFocus?: FocusTargetOrFalse | undefined | VoidFunction
  /**
   * Element focused when the trap has no tabbable elements; it needs a negative `tabindex`.
   * Without it, an empty trap throws.
   */
  fallbackFocus?: FocusTarget | undefined
  /**
   * Whether focus returns to the previously focused element on deactivation.
   * @default true
   */
  returnFocusOnDeactivate?: boolean | undefined
  /** Element that receives focus on deactivation, instead of the one focused before activation. */
  setReturnFocus?:
    | FocusTargetValueOrFalse
    | ((nodeFocusedBeforeActivation: HTMLElement | SVGElement) => FocusTargetValueOrFalse)
    | undefined
  /**
   * Whether `Escape` deactivates the trap; a function is only called when `Escape` is pressed.
   * @default true
   */
  escapeDeactivates?: boolean | KeyboardEventToBoolean | undefined
  /**
   * Whether a click outside deactivates the trap and passes through; takes precedence over `allowOutsideClick`.
   * @default false
   */
  clickOutsideDeactivates?: boolean | MouseEventToBoolean | undefined
  /**
   * Whether a click outside is let through without deactivating; ignored when `clickOutsideDeactivates` is `true`.
   * @default false
   */
  allowOutsideClick?: boolean | MouseEventToBoolean | undefined
  /**
   * Whether to skip scrolling the focused element into view, which can jump a modal back to the top.
   * @default false
   */
  preventScroll?: boolean | undefined
  /**
   * Whether to delay initial focus so the activating event isn't captured by an element inside the trap.
   * @default true
   */
  delayInitialFocus?: boolean | undefined
  /**
   * Document the trap runs in, for use inside an iframe.
   * @default window.document
   */
  document?: Document | undefined
  /** Whether a key event moves focus forward; defaults to `Tab`. */
  isKeyForward?: KeyboardEventToBoolean | undefined

  /** Whether a key event moves focus backward; defaults to `Shift+Tab`. */
  isKeyBackward?: KeyboardEventToBoolean | undefined
  /** The stack of active traps this one joins, so only the newest traps focus. Defaults to a stack every trap shares. */
  trapStack?: any[] | undefined

  /**
   * Whether to include expanded `aria-controls` targets with container roles (menu, listbox, dialog, etc.),
   * so portalled nested content stays in the trap.
   * @default true
   */
  followControlledElements?: boolean | undefined

  /**
   * Enables finding tabbable elements inside shadow roots: `true` for open roots, or a function
   * that returns `true`, the `ShadowRoot`, or a falsy value for each element.
   *
   * @example
   * ```ts
   * // Enable for all open shadow roots
   * getShadowRoot: true
   *
   * // Custom function for closed shadow roots
   * getShadowRoot: (node) => {
   *   if (node === myCustomElement) return myCustomElement.shadowRoot
   *   return node.shadowRoot
   * }
   * ```
   */
  getShadowRoot?: boolean | ((node: FocusableElement) => ShadowRoot | boolean | undefined) | undefined

  /** Elements treated as part of the trap without joining its tab order */
  persistentElements?: Array<() => Element | null> | (() => Array<Element | null>) | undefined
}

interface ContainerGroup {
  container: HTMLElement
  tabbableNodes: FocusableElement[]
  focusableNodes: FocusableElement[]
  posTabIndexesFound: boolean
  firstTabbableNode: FocusableElement | undefined
  lastTabbableNode: FocusableElement | undefined
  nextTabbableNode: (node: HTMLElement, forward?: boolean) => FocusableElement | undefined
}

export interface FindNextNodeOptions {
  target?: HTMLElement | null | undefined
  event?: FocusEvent | KeyboardEvent | undefined
  isBackward?: boolean | undefined
}

export interface FocusTrapState {
  containers: HTMLElement[]
  nodeFocusedBeforeActivation: HTMLElement | null
  mostRecentlyFocusedNode: HTMLElement | null
  active: boolean
  paused: boolean
  containerGroups: ContainerGroup[]
  tabbableGroups: ContainerGroup[]
  recentNavEvent: KeyboardEvent | undefined
}

export interface DeactivateOptions extends Pick<
  FocusTrapOptions,
  "onDeactivate" | "onPostDeactivate" | "checkCanReturnFocus"
> {
  /** Pass `false` when you move focus yourself. The trap under this one then doesn't move it either */
  returnFocus?: boolean | undefined
}

export type ActivateOptions = Pick<FocusTrapOptions, "onActivate" | "onPostActivate" | "checkCanFocusTrap">
export type PauseOptions = Pick<FocusTrapOptions, "onPause" | "onPostPause">

export interface UnpauseOptions extends Pick<FocusTrapOptions, "onUnpause" | "onPostUnpause"> {
  /**
   * Whether the trap moves focus to its initial element when focus is outside it
   * @default true
   */
  moveFocus?: boolean | undefined
}
