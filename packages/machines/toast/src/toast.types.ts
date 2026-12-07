import type {
  CommonProperties,
  Direction,
  DirectionProperty,
  Point,
  PropTypes,
  Required,
  RequiredBy,
} from "@zag-js/types"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"

/* -----------------------------------------------------------------------------
 * Base types
 * -----------------------------------------------------------------------------*/

export type Type = "success" | "error" | "loading" | "info" | "warning" | (string & {})

export type ToastQueuePriority = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export type Placement = "top-start" | "top" | "top-end" | "bottom-start" | "bottom" | "bottom-end"

export type Status = "visible" | "dismissing" | "unmounted"

export type SwipeDirection = "up" | "down" | "left" | "right"

export type DismissReason = "timeout" | "close-trigger" | "escape-key" | "swipe" | "action" | "script"

export interface StatusChangeDetails {
  /**
   * The status of the toast
   */
  status: Status
  /**
   * Why the toast is closing, set with the `dismissing` status
   */
  reason?: DismissReason | undefined
}

// zag-ignore-export
export interface ToastLayout {
  offset: number
  height: number
}

export interface ToastHeight {
  /**
   * The id of the toast
   */
  id: string
  /**
   * The height of the toast
   */
  height: number
}

export interface RootState {
  /**
   * Whether the toast is visible
   */
  visible: boolean
  /**
   * Whether the toast is paused
   */
  paused: boolean
  /**
   * Whether the toast has mounted into the DOM
   */
  mounted: boolean
  /**
   * Whether the toast is the frontmost (topmost) toast in the group
   */
  frontmost: boolean
  /**
   * Whether the toasts in the group are stacked instead of overlapping
   */
  stacked: boolean
  /**
   * The type of the toast
   */
  type: Type
  /**
   * The placement of the toast
   */
  placement: Placement
  /**
   * The side of the toast placement
   */
  side: string
  /**
   * The horizontal alignment of the toast placement
   */
  align: string
  /**
   * Whether the toast is being swiped
   */
  swiping: boolean
  /**
   * The direction the toast is being swiped or was swiped away in
   */
  swipeDirection: SwipeDirection | null
}

export interface ActionOptions {
  /**
   * The label of the action
   */
  label: string
  /**
   * Called when the action is clicked. The toast then dismisses, unless this calls `event.preventDefault()`,
   * like to keep it open while async work runs.
   */
  onClick: (event: MouseEvent) => void
}

/* -----------------------------------------------------------------------------
 * Toast Translations
 * -----------------------------------------------------------------------------*/

export interface IntlTranslations {
  closeTriggerLabel?: string | undefined
}

/* -----------------------------------------------------------------------------
 * Toast Options
 * -----------------------------------------------------------------------------*/

export interface Options<T = any> {
  /**
   * The title of the toast.
   */
  title?: T | undefined
  /**
   * The description of the toast.
   */
  description?: T | undefined
  /**
   * The duration the toast will be visible
   */
  duration?: number | undefined
  /**
   * The duration for the toast to kept alive before it is removed.
   * Useful for exit transitions.
   */
  removeDelay?: number | undefined
  /**
   * The unique id of the toast
   */
  id?: string | undefined
  /**
   * The type of the toast
   */
  type?: Type | undefined
  /**
   * The priority of the toast (1 = highest, 8 = lowest)
   */
  priority?: ToastQueuePriority | undefined
  /**
   * Function called when the toast is visible
   */
  onStatusChange?: ((details: StatusChangeDetails) => void) | undefined
  /**
   * The action of the toast
   */
  action?: ActionOptions | undefined
  /**
   * How urgently screen readers announce the toast. `assertive` interrupts what they're reading.
   * @default "assertive" for errors, "polite" for other types
   */
  announce?: "polite" | "assertive" | undefined
  /**
   * Whether the user can close the toast, with the close trigger, `Escape` or a swipe.
   * When `false`, only its duration or `dismiss()` closes it.
   * @default true
   */
  closable?: boolean | undefined
  /**
   * The directions the toast can be swiped to dismiss. Pass `[]` to disable swiping.
   * Defaults to the edges nearest the toast's placement, e.g. `["down", "right"]` for `bottom-end`.
   */
  swipeDirections?: SwipeDirection[] | undefined
  /**
   * The metadata of the toast
   */
  meta?: Record<string, any> | undefined
  /**
   * @internal
   * The promise of the toast
   */
  promise?: Promise<any> | (() => Promise<any>) | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface ToastProps<T = any> extends Omit<CommonProperties, "id">, Options<T> {
  /**
   * Specifies the localized strings that identifies the accessibility elements and their states
   */
  translations?: IntlTranslations | undefined
  /**
   * The direction of the toast
   */
  dir?: Direction | undefined
  /**
   * The index of the toast in the group
   */
  index?: number | undefined
  /**
   * @internal
   * The event to be dispatched
   */
  message?: any | undefined
  /**
   * @internal
   * Whether the auto-dismiss timer is paused
   */
  paused?: boolean | undefined
  /**
   * The gap of the toast
   */
  gap?: number | undefined
  /**
   * The parent toast group service. Required when using toast as a child of a group.
   */
  parent: Service<ToastGroupSchema>
  /**
   * @internal
   * Whether to dismiss the toast
   */
  dismiss?: boolean | undefined
}

type ToastPropsWithDefault = "type" | "parent" | "duration" | "id" | "removeDelay"

export type ToastSchema<O = any> = {
  props: ToastProps<O>
  defaultPropKey: Extract<ToastPropsWithDefault, keyof ToastProps<O>>
  context: {
    mounted: boolean
    initialHeight: number
    remainingTime: number
    rendered: { title: boolean; description: boolean }
    swipeOffset: Point
    swipeDirection: SwipeDirection | null
    layoutAtDismiss: ToastLayout | null
  }
  computed: {
    height: number
    offset: number
    heightIndex: number
    heightBefore: number
    frontmost: boolean
    zIndex: number
    shouldPersist: boolean
    swipeDirections: SwipeDirection[]
  }
  refs: {
    closeTimerStartTime: number
    lastCloseStartTimerStartTime: number
    swipeStart: { point: Point; pointerId: number } | null
    mountFrame: AnimationFrame
  }
  state:
    | "visible"
    | "visible.updating"
    | "visible.running"
    | "visible.paused"
    | "visible.swiping"
    | "dismissing"
    | "unmounted"
  tag: "visible" | "paused" | "updating"
  guard: string
  action: string
  effect: string
  event: EventObject
}

export type ToastService = Service<ToastSchema>

export type ToastMachine = Machine<ToastSchema>

/* -----------------------------------------------------------------------------
 * Toast Group API
 * -----------------------------------------------------------------------------*/

export interface ToastStoreProps {
  /**
   * The placement of the toast
   * @default "bottom"
   */
  placement?: Placement | undefined
  /**
   * The maximum number of toasts. When the number of toasts exceeds this limit, the new toasts are queued.
   * @default 24
   */
  max?: number | undefined
  /**
   * Whether to overlap the toasts
   */
  overlap?: boolean | undefined
  /**
   * The duration of the toast.
   * By default, it is determined by the type of the toast.
   */
  duration?: number | undefined
  /**
   * The gap between the toasts
   * @default 16
   */
  gap?: number | undefined
  /**
   * The offset from the safe environment edge of the viewport
   * @default "1rem"
   */
  offsets?: string | Record<"left" | "right" | "bottom" | "top", string> | undefined
  /**
   * The hotkey that will move focus to the toast group
   * @default '["altKey", "KeyT"]'
   */
  hotkey?: string[] | undefined
  /**
   * The duration for the toast to kept alive before it is removed.
   * Useful for exit transitions.
   *
   * @default 200
   */
  removeDelay?: number | undefined
  /**
   * Whether to pause the toasts while the page is hidden or its window loses focus, like when the user
   * switches tabs or apps
   * @default true
   */
  pauseOnPageIdle?: boolean | undefined
  /**
   * The directions toasts can be swiped to dismiss. Pass `[]` to disable swiping.
   * Defaults to the edges nearest the placement, e.g. `["down", "right"]` for `bottom-end`.
   */
  swipeDirections?: SwipeDirection[] | undefined
}

export interface ToastGroupProps extends DirectionProperty, CommonProperties {
  /**
   * The store of the toast
   */
  store: ToastStore
}

export type ToastGroupSchema = {
  state: "stack" | "overlap"
  props: ToastGroupProps
  defaultPropKey: never
  context: {
    toasts: RequiredBy<ToastProps, Extract<ToastPropsWithDefault, keyof ToastProps>>[]
    heights: ToastHeight[]
  }
  computed: {
    count: number
    overlap: boolean
    placement: Placement
  }
  refs: {
    dismissableCleanup?: VoidFunction | undefined
    lastFocusedEl: HTMLElement | null
    isFocusWithin: boolean
    isPointerWithin: boolean
    isWindowBlurred: boolean
    pointerPosition: Point | null
    layoutSettleCleanup: VoidFunction | null
  }
  guard: string
  effect: string
  action: string
  event: EventObject
}

export type ToastGroupService = Service<ToastGroupSchema>

export type ToastGroupMachine = Machine<ToastGroupSchema>

/* -----------------------------------------------------------------------------
 * Toaster API
 * -----------------------------------------------------------------------------*/

export interface ToastStore<V = any> {
  /**
   * The attributes of the toast store
   */
  attrs: Required<ToastStoreProps>
  /**
   * Subscribe to the toast store
   */
  subscribe: (subscriber: (...args: any[]) => void) => VoidFunction
  /**
   * Create a toast or update an existing toast with the same ID.
   * Calls targeting closing toasts are ignored.
   */
  create: (data: Options<V>) => string
  /**
   * Update a toast with new properties or a function of its current properties.
   * Updates to closing toasts are ignored.
   * Functional updates are also ignored when the toast does not exist.
   */
  update: (id: string, data: MaybeFunction<Partial<ToastProps<V>>, Partial<ToastProps<V>>>) => string
  /**
   * Remove a toast by its ID
   */
  remove: (id?: string) => void
  /**
   * Dismiss a toast by its ID. If no ID is provided, dismisses all toasts
   */
  dismiss: (id?: string) => void
  /**
   * Create an error toast with the given options, and return its id
   */
  error: (data: Options<V>) => string
  /**
   * Create a success toast with the given options, and return its id
   */
  success: (data: Options<V>) => string
  /**
   * Create an info toast with the given options, and return its id
   */
  info: (data: Options<V>) => string
  /**
   * Create a warning toast with the given options, and return its id
   */
  warning: (data: Options<V>) => string
  /**
   * Create a loading toast with the given options, and return its id
   */
  loading: (data: Options<V>) => string
  /**
   * Get all currently visible toasts
   */
  getVisibleToasts: () => Partial<ToastProps<V>>[]
  /**
   * Get the total number of toasts
   */
  getCount: () => number
  /**
   * Create a toast that tracks a promise's state
   */
  promise: <T>(
    promise: Promise<T> | (() => Promise<T>),
    options: PromiseOptions<T, V>,
    shared?: Omit<Options<V>, "type">,
  ) => { id: string | undefined; unwrap: () => Promise<T> } | undefined
  /**
   * Pause a toast's auto-dismiss timer. If no ID is provided, pauses all toasts
   */
  pause: (id?: string) => void
  /**
   * Resume a toast's auto-dismiss timer. If no ID is provided, resumes all toasts
   */
  resume: (id?: string) => void
  /**
   * Check if a toast with the given ID is currently visible
   */
  isVisible: (id: string) => boolean
  /**
   * Check if a toast with the given ID has been dismissed
   */
  isDismissed: (id: string) => boolean
  /**
   * Expand all toasts to show their full content (overlap mode)
   */
  expand: VoidFunction
  /**
   * Collapse all toasts to their compact state (overlap mode)
   */
  collapse: VoidFunction
  /**
   * @internal
   * Subscribe to expand and collapse requests
   */
  subscribeLayout: (subscriber: (stacked: boolean) => void) => VoidFunction
}

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

type MaybeFunction<Value, Args> = Value | ((arg: Args) => Value)

export interface PromiseOptions<V, O = any> {
  loading: Omit<Options<O>, "type">
  success?: MaybeFunction<Omit<Options<O>, "type"> & { type?: "success" | "warning" }, V> | undefined
  error?: MaybeFunction<Omit<Options<O>, "type">, unknown> | undefined
  finally?: (() => void | Promise<void>) | undefined
}

// zag-ignore-export
export interface GroupProps {
  /**
   * The human-readable label for the toast region
   */
  label?: string | undefined
}

export interface GroupState {
  /**
   * The placement of the toast group
   */
  placement: Placement
  /**
   * The side of the toast group placement
   */
  side: string
  /**
   * The horizontal alignment of the toast group placement
   */
  align: string
}

export interface ToastGroupApi<T extends PropTypes = PropTypes, O = any> {
  /**
   * The total number of toasts
   */
  getCount: () => number
  /**
   * The toasts
   */
  getToasts: () => ToastProps[]
  /**
   * Subscribe to the toast group
   */
  subscribe: (callback: (toasts: Options<O>[]) => void) => VoidFunction

  /**
   * Returns the state of the group
   */
  getGroupState: () => GroupState
  getGroupProps: (options?: GroupProps) => T["element"]
}

export interface ToastApi<T extends PropTypes = PropTypes, O = any> {
  /**
   * The title of the toast.
   */
  title?: O | undefined
  /**
   * The description of the toast.
   */
  description?: O | undefined
  /**
   * The type of the toast.
   */
  type: Type
  /**
   * The current placement of the toast.
   */
  placement: Placement
  /**
   * Whether the toast is visible.
   */
  visible: boolean
  /**
   * Whether the toast should render a close button
   */
  closable: boolean
  /**
   * Whether the toast is paused.
   */
  paused: boolean
  /**
   * Function to pause the toast (keeping it visible).
   */
  pause: VoidFunction
  /**
   * Function to resume the toast dismissing.
   */
  resume: VoidFunction
  /**
   * Function to instantly dismiss the toast.
   */
  dismiss: VoidFunction

  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getContentProps: () => T["element"]
  getTitleProps: () => T["element"]
  getGhostBeforeProps: () => T["element"]
  getGhostAfterProps: () => T["element"]
  getDescriptionProps: () => T["element"]
  getCloseTriggerProps: () => T["button"]
  getActionTriggerProps: () => T["button"]
}
