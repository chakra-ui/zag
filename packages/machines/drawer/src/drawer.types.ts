import type { InteractionType } from "@zag-js/dom-query/popup"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type {
  Dismissable,
  DismissableOptions,
  LayerSnapshot,
  PersistentElementOptions,
} from "@zag-js/dom-query/dismissable"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { CommonProperties, DirectionProperty, ModalMode, Point, PropTypes } from "@zag-js/types"
import type { SwipeDirection as PhysicalSwipeDirection } from "@zag-js/dom-query/swipe"

export type SwipeDirection = "up" | "down" | "start" | "end"
export type SnapPoint = number | string

/**
 * What opened or closed the drawer:
 * - `trigger-click`: the trigger was pressed
 * - `close-trigger`: the close trigger was pressed
 * - `escape-key`: Escape was pressed
 * - `close-watcher`: Back was pressed on Android
 * - `interact-outside`: the pointer was pressed outside
 * - `focus-outside`: focus moved outside
 * - `parent-close`: the popup it belongs to closed
 * - `swipe`: the drawer was swiped open or closed
 * - `script`: `setOpen` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type OpenChangeReason =
  | "trigger-click"
  | "close-trigger"
  | "escape-key"
  | "close-watcher"
  | "interact-outside"
  | "focus-outside"
  | "parent-close"
  | "swipe"
  | "script"
  | "agent"

export interface OpenChangeDetails {
  open: boolean
  /**
   * What opened or closed the drawer
   */
  reason?: OpenChangeReason | undefined
}

export interface TriggerValueChangeDetails {
  value: string | null
  triggerElement: HTMLElement | null
}

export interface TriggerProps {
  /**
   * The value that identifies this specific trigger
   */
  value?: string
}

export interface ResolvedSnapPoint {
  value: SnapPoint
  height: number
  offset: number
}

/**
 * What changed the snap point:
 * - `swipe`: a swipe settled on a snap point
 * - `grabber-click`: the grabber was pressed to step to the next snap point
 * - `keyboard`: an arrow, Home or End key on the grabber
 * - `script`: `setSnapPoint` was called
 */
export type SnapPointChangeReason = "swipe" | "grabber-click" | "keyboard" | "script"

export interface SnapPointChangeDetails {
  snapPoint: SnapPoint | null
  /** Undefined when the snap point resets on close or follows a change to `snapPoints` */
  reason?: SnapPointChangeReason | undefined
}

// zag-ignore-export
export interface NestedDrawerMetrics {
  /**
   * Number of drawers stacked in front of this one.
   */
  count: number
  /**
   * The measured height of this drawer's content.
   */
  height: number
  /**
   * The measured height of the frontmost drawer's content.
   */
  frontmostHeight: number
  /**
   * Whether a nested drawer is currently open in front of this one.
   */
  open: boolean
  /**
   * - `idle`: nothing is in front, so the drawer has its own height
   * - `covering`: another drawer just opened in front, and this one takes a fixed height so it can transition
   * - `covered`: another drawer is in front
   * - `settling`: nothing is in front anymore, but the drawer is still resizing back to its own height
   */
  status: "idle" | "covering" | "covered" | "settling"
  /**
   * Whether a drawer in front of this one is currently being swiped.
   */
  swiping: boolean
  /**
   * Swipe progress (0-1) of the frontmost swiping drawer in front of this one.
   */
  swipeProgress: number
}

export interface DrawerStackSnapshot {
  active: boolean
  openCount: number
  swipeProgress: number
  frontmostHeight: number
}

export interface DrawerStack {
  getSnapshot(): DrawerStackSnapshot
  subscribe(listener: () => void): () => void
  register(id: string): void
  unregister(id: string): void
  setOpen(id: string, open: boolean): void
  setHeight(id: string, height: number): void
  setSwipe(id: string, swiping: boolean, progress: number): void
}

export interface DrawerStackApi<T extends PropTypes = PropTypes> {
  getIndentProps(): T["element"]
  getIndentBackgroundProps(): T["element"]
}

export interface ElementIds {
  backdrop?: string | undefined
  positioner?: string | undefined
  content?: string | undefined
  title?: string | undefined
  description?: string | undefined
  header?: string | undefined
  trigger?: (string | ((value?: string) => string)) | undefined
  grabber?: string | undefined
  grabberIndicator?: string | undefined
  swipeArea?: string | undefined
}

export interface IntlTranslations {
  /**
   * The grabber's label, when it steps through snap points
   */
  grabber?: string | undefined
}

export interface DrawerProps extends DirectionProperty, CommonProperties, DismissableOptions, PersistentElementOptions {
  /**
   * Localized text
   */
  translations?: IntlTranslations | undefined
  /**
   * The ids of the elements in the drawer. Useful for composition.
   */
  ids?: ElementIds
  /**
   * How the drawer blocks the rest of the page while open:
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
   * The element to focus when the drawer opens. Set or return `false` to leave focus where it is, or return `null` to
   * focus the first tabbable element in the content. A modal drawer focuses its content instead.
   */
  initialFocusEl?: false | (() => HTMLElement | null | false) | null | undefined
  /**
   * The element to focus when the drawer closes. Set `false` to leave focus where it is, or return `null` to focus
   * the trigger.
   */
  finalFocusEl?: false | (() => HTMLElement | null) | undefined
  /**
   * The sheet's role
   * @default "dialog"
   */
  role?: "dialog" | "alertdialog" | undefined
  /**
   * The value of the trigger that currently controls the drawer.
   */
  triggerValue?: string | null | undefined
  /**
   * The default trigger value (uncontrolled).
   */
  defaultTriggerValue?: string | null | undefined
  /**
   * Callback when the active trigger value changes.
   */
  onTriggerValueChange?: ((details: TriggerValueChangeDetails) => void) | undefined
  /**
   * Whether the drawer is open.
   */
  open?: boolean | undefined
  /**
   * The initial open state of the drawer.
   */
  defaultOpen?: boolean | undefined
  /**
   * Function called when the open state changes.
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * Whether the user can dismiss the drawer with Escape, an outside press or a swipe. A function is asked on each
   * attempt with its `reason`; return `false` to keep it open.
   * @default `true`, or Escape and swipe only when `modal` is `false` or the role is `alertdialog`
   */
  dismissable?: Dismissable | undefined
  /**
   * Where the drawer can rest: a viewport fraction up to 1, pixels above, or a `px`/`rem` string.
   * Capped at the content's size.
   * @default [1]
   */
  snapPoints?: SnapPoint[] | undefined
  /**
   * The direction in which the drawer can be swiped.
   * @default "down"
   */
  swipeDirection?: SwipeDirection | undefined
  /**
   * Whether the drawer should snap to sequential points when swiping.
   * @default false
   */
  snapToSequentialPoints?: boolean | undefined
  /**
   * The threshold velocity (in pixels/s) for closing the drawer.
   * @default 500
   */
  swipeVelocityThreshold?: number
  /**
   * The threshold distance for dismissing the drawer.
   * @default 0.5
   */
  closeThreshold?: number
  /**
   * Whether to prevent dragging on scrollable elements.
   * When enabled, the sheet will not start dragging if the user is interacting with a scrollable element.
   * @default true
   */
  preventDragOnScroll?: boolean
  /**
   * The currently active snap point.
   */
  snapPoint?: SnapPoint | null | undefined
  /**
   * The default snap point of the drawer.
   * @default 1
   */
  defaultSnapPoint?: SnapPoint | null | undefined
  /**
   * Callback fired when the snap point changes.
   */
  onSnapPointChange?: ((details: SnapPointChangeDetails) => void) | undefined
  /**
   * Optional external store for coordinating app-level drawer stack visuals
   * (e.g. indent and background layers).
   */
  stack?: DrawerStack | undefined
}

type PropsWithDefault =
  | "dismissable"
  | "modal"
  | "snapPoints"
  | "swipeDirection"
  | "snapToSequentialPoints"
  | "swipeVelocityThreshold"
  | "closeThreshold"
  | "preventDragOnScroll"
  | "defaultSnapPoint"

export interface DrawerSchema {
  props: DrawerProps
  defaultPropKey: PropsWithDefault
  state:
    | "open"
    | "open.idle"
    | "open.pressed"
    | "closed"
    | "closing"
    | "swipeOpen"
    | "swipeOpen.pending"
    | "swipeOpen.dragging"
  tag: "open" | "closed"
  context: {
    /**
     * The computed layer stack state used for declarative styles and attributes.
     */
    layer: LayerSnapshot | null
    triggerValue: string | null
    dragOffset: number | null
    snapPoint: SnapPoint | null
    resolvedActiveSnapPoint: ResolvedSnapPoint | null
    contentSize: number | null
    viewportSize: number
    rootFontSize: number
    swipeStrength: number
    rendered: { title: boolean; description: boolean }
    nestedMetrics: NestedDrawerMetrics
  }
  refs: {
    triggerPointerType: string | null
    openInteraction: InteractionType | null
    swipeStart: {
      point: Point
      target: EventTarget | null
      pointerId: number | undefined
      pointerType: string
      defer: boolean
    } | null
    snapBackFrame: AnimationFrame
    renderedFrame: AnimationFrame
    dragOffsetFrame: AnimationFrame
  }
  computed: {
    drawerId: string
    physicalSwipeDirection: PhysicalSwipeDirection
    resolvedSnapPoints: ResolvedSnapPoint[]
  }
  event: EventObject
  action: string
  guard: string
  effect: string
}

export type DrawerService = Service<DrawerSchema>

export type DrawerMachine = Machine<DrawerSchema>

export interface ContentProps {
  /**
   * Whether the drawer content is draggable.
   * If false, the drawer can only be dragged by the grabber.
   * @default true
   */
  draggable?: boolean | undefined
}

export interface SwipeAreaProps {
  /**
   * Whether the swipe area is disabled.
   * @default false
   */
  disabled?: boolean | undefined
  /**
   * The swipe direction that opens the drawer.
   * Defaults to the opposite of the drawer's `swipeDirection`.
   */
  swipeDirection?: SwipeDirection | undefined
}

export interface TriggerState {
  /**
   * The value that identifies this specific trigger
   */
  value: string | undefined
  /**
   * Whether this trigger is the one that opened the drawer
   */
  current: boolean
  /**
   * Whether the drawer is open
   */
  open: boolean
}

export interface BackdropState {
  /**
   * Whether the drawer is open
   */
  open: boolean
  /**
   * Whether the drawer is currently being swiped
   */
  swiping: boolean
  /**
   * Whether the backdrop is hidden
   */
  hidden: boolean
  /**
   * Whether the drawer is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the drawer has nested layered elements within it
   */
  hasNested: boolean
}

export interface PositionerState {
  /**
   * Whether the drawer is open
   */
  open: boolean
  /**
   * Whether the drawer is fully closed
   */
  closed: boolean
  /**
   * The physical swipe direction, resolved for text direction
   */
  swipeDirection: PhysicalSwipeDirection
  /**
   * Whether the drawer is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the drawer has nested layered elements within it
   */
  hasNested: boolean
}

export interface ContentState {
  /**
   * Whether the drawer is open
   */
  open: boolean
  /**
   * Whether the drawer is modal
   */
  modal: ModalMode
  /**
   * Whether the drawer is expanded to its full snap point (offset 0)
   */
  expanded: boolean
  /**
   * Whether the drawer is being dragged or swiping open
   */
  swiping: boolean
  /**
   * Whether the drawer is currently being dragged
   */
  dragging: boolean
  /**
   * The physical swipe direction, resolved for text direction
   */
  swipeDirection: PhysicalSwipeDirection
  /**
   * Whether a nested drawer is in front of this one, or this one is still resizing back to its own height
   */
  nestedDrawerPresent: boolean
  /**
   * Whether a nested drawer is currently open in front of this one
   */
  nestedDrawerOpen: boolean
  /**
   * Whether a nested drawer in front of this one is currently being swiped
   */
  nestedDrawerSwiping: boolean
  /**
   * Whether the drawer is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the drawer has nested layered elements within it
   */
  hasNested: boolean
}

export interface SwipeAreaState {
  /**
   * The swipe direction that opens the drawer
   */
  direction: PhysicalSwipeDirection
  /**
   * Whether the swipe area is disabled
   */
  disabled: boolean
  /**
   * Whether the drawer is open
   */
  open: boolean
  /**
   * Whether the drawer is currently being swiped open
   */
  swiping: boolean
}

export interface DrawerApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the drawer is open.
   */
  open: boolean
  /**
   * Whether the drawer is modal.
   */
  modal: ModalMode
  /**
   * Whether the drawer is currently being dragged.
   */
  dragging: boolean
  /**
   * The value of the active trigger.
   */
  triggerValue: string | null
  /**
   * Set the active trigger value.
   */
  setTriggerValue: (value: string | null) => void
  /**
   * Function to open or close the menu.
   */
  setOpen: (open: boolean, reason?: OpenChangeReason) => void
  /**
   * The snap points of the drawer.
   */
  snapPoints: SnapPoint[]
  /**
   * The swipe direction of the drawer.
   */
  swipeDirection: SwipeDirection
  /**
   * The currently active snap point.
   */
  snapPoint: SnapPoint | null
  /**
   * Function to set the active snap point.
   */
  setSnapPoint: (snapPoint: SnapPoint | null) => void
  /**
   * Get the current open percentage of the drawer.
   * @returns A value between 0-1 where:
   * - 0 = fully closed
   * - 1 = fully open at current snap point
   */
  getOpenPercentage: () => number
  /**
   * Get the index of the currently active snap point.
   * @returns The index in the snapPoints array, or -1 if not found
   */
  getSnapPointIndex: () => number
  /**
   * Get the current main-axis size of the drawer content.
   * @returns Size in pixels, or null if not measured yet
   */
  getContentSize: () => number | null

  /**
   * Returns the state of the positioner
   */
  getPositionerState: () => PositionerState
  getPositionerProps: () => T["element"]
  /**
   * Returns the state of the content
   */
  getContentState: () => ContentState
  getContentProps: (props?: ContentProps) => T["element"]
  getTitleProps: () => T["element"]
  getDescriptionProps: () => T["element"]
  /**
   * Returns the state of a specific trigger, including whether it's the currently active one
   */
  getTriggerState: (props?: TriggerProps) => TriggerState
  getTriggerProps: (props?: TriggerProps) => T["element"]
  /**
   * Returns the state of the backdrop
   */
  getBackdropState: () => BackdropState
  getBackdropProps: () => T["element"]
  getGrabberProps: () => T["element"]
  getGrabberIndicatorProps: () => T["element"]
  getCloseTriggerProps: () => T["element"]
  /**
   * Returns the state of the swipe area
   */
  getSwipeAreaState: (props?: SwipeAreaProps) => SwipeAreaState
  getSwipeAreaProps: (props?: SwipeAreaProps) => T["element"]
}
