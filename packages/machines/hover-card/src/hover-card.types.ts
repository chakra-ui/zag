import type { EventObject, Machine, Service } from "@zag-js/core"
import type { DismissableOptions, LayerSnapshot } from "@zag-js/dom-query/dismissable"
import type {
  InlineRectCoords,
  Placement,
  PlacementAlign,
  PlacementSide,
  PositioningOptions,
  RectLike,
} from "@zag-js/popper"
import type { CommonProperties, DirectionProperty, PopupActivationDirection, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * The reason for the hover card open/close state change
 */
export type OpenChangeReason =
  | "trigger-hover" // Pointer entered, or left, the trigger and content
  | "trigger-focus" // Trigger received focus
  | "trigger-blur" // Focus left the trigger
  | "interact-outside" // User pressed outside
  | "escape-key" // User pressed escape
  | "script" // Programmatically changed
  | "agent" // An agent changed it on the user's behalf

export type InstantType = "focus" | "dismiss" | null

export interface OpenChangeDetails {
  open: boolean
  reason?: OpenChangeReason | undefined
}

export interface TriggerValueChangeDetails {
  /**
   * The value of the trigger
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
  content?: string | undefined
  positioner?: string | undefined
  arrow?: string | undefined
}

export interface HoverCardProps extends DirectionProperty, CommonProperties, DismissableOptions {
  /**
   * The ids of the elements in the popover. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * Function called when the hover card opens or closes.
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * The duration from when the mouse enters the trigger until the hover card opens.
   * @default 600
   */
  openDelay?: number | undefined
  /**
   * The duration from when the mouse leaves the trigger or content until the hover card closes.
   * @default 300
   */
  closeDelay?: number | undefined
  /**
   * Whether the hover card is disabled
   */
  disabled?: boolean | undefined
  /**
   * The controlled open state of the hover card
   */
  open?: boolean | undefined
  /**
   * The initial open state of the hover card when rendered.
   * Use when you don't need to control the open state of the hover card.
   */
  defaultOpen?: boolean | undefined
  /**
   * The user provided options used to position the popover content
   */
  positioning?: PositioningOptions | undefined
  /**
   * The controlled trigger value
   */
  triggerValue?: string | null | undefined
  /**
   * The initial trigger value when rendered.
   * Use when you don't need to control the trigger value.
   */
  defaultTriggerValue?: string | null | undefined
  /**
   * Function called when the trigger value changes.
   */
  onTriggerValueChange?: ((details: TriggerValueChangeDetails) => void) | undefined
}

type PropsWithDefault = "openDelay" | "closeDelay" | "positioning"

interface PrivateContext {
  /**
   * The computed layer stack state used for declarative styles and attributes.
   */
  layer: LayerSnapshot | null
  /**
   * The computed placement of the tooltip.
   */
  currentPlacement: Placement | undefined
  /**
   * Whether the hover card is open by pointer
   */
  isPointer: boolean
  /**
   * Why the card should skip its animation: opened by focus, or dismissed with Escape
   */
  instant: InstantType
  /**
   * Whether the hover card is open
   */
  open: boolean
  /**
   * The trigger value
   */
  triggerValue: string | null
  /**
   * Where the current trigger sits relative to the previous one, after switching triggers while open
   */
  activationDirection: PopupActivationDirection | null
  /**
   * The trigger value before the last switch, kept until the switch ends
   */
  previousTriggerValue: string | null
  /**
   * Whether the hover card is moving between triggers
   */
  transitioning: boolean
  /**
   * Whether a viewport is rendered, with one content per trigger
   */
  viewportRendered: boolean
  /**
   * The size of the current content, when the viewport is rendered
   */
  viewportSize: ViewportSize | null
}

// zag-ignore-export
export interface PrivateRefs {
  /**
   * The line of a wrapping trigger the pointer was on when the card was warmed up.
   */
  inlineCoords: InlineRectCoords | undefined
  /**
   * The trigger's line rects, cached for the duration of a hover.
   */
  inlineLines: { element: Element; lines: RectLike[] } | undefined
  /**
   * Whether the user pressed a popup trigger inside the card, so hovering away no longer closes it
   */
  isInteractionInside: boolean
  cancelTriggerSwitch: VoidFunction | null
  awaitingViewportSize: boolean
}

export interface HoverCardSchema {
  props: HoverCardProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  refs: PrivateRefs
  state: "closed" | "opening" | "open" | "open.idle" | "open.closing"
  tag: "open" | "closed"
  action: string
  event: EventObject
  guard: string
  effect: string
}

export type HoverCardService = Service<HoverCardSchema>

export type HoverCardMachine = Machine<HoverCardSchema>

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
   * Whether this trigger is the one that opened the hover card
   */
  current: boolean
  /**
   * Whether the hover card is open
   */
  open: boolean
}

export interface PositionerState {
  /**
   * Whether the hover card is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the hover card has nested layered elements within it
   */
  hasNested: boolean
  /**
   * Whether the hover card is moving between triggers
   */
  transitioning: boolean
  /**
   * Why the next animation should be skipped
   */
  instant: InstantType
}

// zag-ignore-export
export interface ViewportSize {
  width: number
  height: number
}

export interface ContentProps {
  /**
   * The trigger value this content belongs to. Use one content per trigger inside the viewport.
   */
  value?: string | undefined
}

export interface ContentState {
  /**
   * Whether the content is shown. For a content with a `value`, whether its trigger is the current one.
   */
  open: boolean
  /**
   * Whether the hover card is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the hover card has nested layered elements within it
   */
  hasNested: boolean
  /**
   * The current placement of the content relative to the trigger
   */
  placement: Placement | undefined
  /**
   * The side of the trigger the content is placed on
   */
  side: PlacementSide | undefined
  /**
   * How the content aligns with its anchor
   */
  align: PlacementAlign | undefined
  /**
   * Why the content should skip its animation, if it should
   */
  instant: InstantType
  /**
   * Where the current trigger sits relative to the previous one, e.g. `"right"` or `"left down"`.
   * `null` until the hover card switches triggers while open.
   */
  activationDirection: PopupActivationDirection | null
}

export interface ViewportState {
  /**
   * Whether the hover card is open
   */
  open: boolean
  /**
   * Why the viewport should skip its animation, if it should
   */
  instant: InstantType
  /**
   * The side of the trigger the viewport is placed on
   */
  side: PlacementSide | undefined
  /**
   * How the content aligns with its anchor
   */
  align: PlacementAlign | undefined
  /**
   * Where the current trigger sits relative to the previous one, e.g. `"right"` or `"left down"`.
   * `null` until the hover card switches triggers while open.
   */
  activationDirection: PopupActivationDirection | null
  /**
   * Whether the hover card is moving between triggers
   */
  transitioning: boolean
}

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface HoverCardApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the hover card is open
   */
  open: boolean
  /**
   * Function to open the hover card
   */
  setOpen: (open: boolean, reason?: OpenChangeReason) => void
  /**
   * The trigger value
   */
  triggerValue: string | null
  /**
   * Function to set the trigger value
   */
  setTriggerValue: (value: string | null) => void
  /**
   * Where the current trigger sits relative to the previous one, after switching triggers while open
   */
  activationDirection: PopupActivationDirection | null
  /**
   * Returns the trigger values whose content to render: the current one, plus the previous one while
   * it animates out after a switch. Oldest first.
   */
  getContentValues: () => string[]
  /**
   * Function to reposition the popover
   */
  reposition: (options?: Partial<PositioningOptions>) => void

  getArrowProps: () => T["element"]
  getArrowTipProps: () => T["element"]
  /**
   * Returns the state of a specific trigger, including whether it's the currently active one
   */
  getTriggerState: (props?: TriggerProps) => TriggerState
  getTriggerProps: (props?: TriggerProps) => T["element"]
  /**
   * Returns the state of the positioner
   */
  getPositionerState: () => PositionerState
  getPositionerProps: () => T["element"]
  /**
   * Returns the state of the content
   */
  getContentState: (props?: ContentProps) => ContentState
  getContentProps: (props?: ContentProps) => T["element"]
  /**
   * Returns the state of the viewport
   */
  getViewportState: () => ViewportState
  getViewportProps: () => T["element"]
}

/* -----------------------------------------------------------------------------
 * Re-exported types
 * -----------------------------------------------------------------------------*/

export type { Placement, PositioningOptions }
