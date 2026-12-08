import type { Machine, Service } from "@zag-js/core"
import type { CommonProperties, DirectionProperty, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What opened or closed the collapsible:
 * - `trigger-click`: the trigger was pressed
 * - `find-in-page`: the browser's find-in-page revealed a match in the content
 * - `script`: `setOpen` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type OpenChangeReason = "trigger-click" | "find-in-page" | "script" | "agent"

export interface OpenChangeDetails {
  open: boolean
  /**
   * What opened or closed the collapsible
   */
  reason?: OpenChangeReason | undefined
}

export interface ElementIds {
  root?: string | undefined
  content?: string | undefined
  trigger?: string | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface CollapsibleProps extends CommonProperties, DirectionProperty {
  /**
   * The ids of the elements in the collapsible. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The controlled open state of the collapsible.
   */
  open?: boolean | undefined
  /**
   * The initial open state of the collapsible when rendered.
   * Use when you don't need to control the open state of the collapsible.
   */
  defaultOpen?: boolean | undefined
  /**
   * The callback invoked when the open state changes.
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * The callback invoked when the exit animation completes.
   */
  onExitComplete?: VoidFunction | undefined
  /**
   * Whether the collapsible is disabled.
   */
  disabled?: boolean | undefined
  /**
   * The height of the content when collapsed.
   */
  collapsedHeight?: number | string | undefined
  /**
   * The width of the content when collapsed.
   */
  collapsedWidth?: number | string | undefined
  /**
   * Whether the closed content stays searchable with the browser's find-in-page.
   * Uses `hidden="until-found"`, and opens the collapsible when a match is found inside it.
   */
  hiddenUntilFound?: boolean | undefined
}

export interface CollapsibleSchema {
  state: "open" | "closed" | "closing"
  props: CollapsibleProps
  defaultPropKey: never
  context: {
    size: { width: number; height: number }
    initial: boolean
  }
  refs: {
    stylesRef: any
    cleanup: VoidFunction | undefined
    revealedByFind: boolean
  }

  guard: "isOpenControlled"

  event:
    | { type: "controlled.open" }
    | { type: "controlled.close" }
    | { type: "open"; src?: OpenChangeReason }
    | { type: "close"; src?: OpenChangeReason }
    | { type: "size.measure" }
    | { type: "animation.end" }

  action:
    | "setInitial"
    | "clearInitial"
    | "cleanupNode"
    | "measureSize"
    | "computeSize"
    | "invokeOnOpen"
    | "invokeOnClose"
    | "invokeOnExitComplete"
    | "toggleVisibility"
    | "measureSizeOnMount"

  effect: "trackEnterAnimation" | "trackExitAnimation" | "trackTabbableElements" | "trackBeforeMatch"
}

export type CollapsibleService = Service<CollapsibleSchema>

export type CollapsibleMachine = Machine<CollapsibleSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface RootState {
  /**
   * Whether the collapsible is open
   */
  open: boolean
  /**
   * Whether the collapsible is visible (open or closing)
   */
  visible: boolean
  /**
   * Whether the collapsible is disabled
   */
  disabled: boolean
}

export interface ContentState extends RootState {
  /**
   * Whether the content is open without animating, such as when it starts open. `data-state` is omitted.
   */
  instant: boolean
  /**
   * Whether the content has a collapsed height or width
   */
  hasCollapsedSize: boolean
}

export interface CollapsibleApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the collapsible is open.
   */
  open: boolean
  /**
   * Whether the collapsible is visible (open or closing)
   */
  visible: boolean
  /**
   * Whether the collapsible is disabled
   */
  disabled: boolean
  /**
   * Function to open or close the collapsible.
   */
  setOpen: (open: boolean, reason?: OpenChangeReason) => void
  /**
   * Function to measure the size of the content.
   */
  measureSize: VoidFunction

  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getTriggerProps: () => T["button"]
  /**
   * Returns the state of the content
   */
  getContentState: () => ContentState
  getContentProps: () => T["element"]
  getIndicatorProps: () => T["element"]
}
