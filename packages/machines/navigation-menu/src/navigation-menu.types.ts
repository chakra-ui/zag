import type { EventObject, Machine, Service } from "@zag-js/core"
import type { LayerSnapshot } from "@zag-js/dom-query/dismissable"
import type { AnimationFrame, Timeout } from "@zag-js/dom-query"
import type { Placement, PlacementSession, PositioningOptions } from "@zag-js/popper"
import type { Point } from "@zag-js/utils/geometry"
import type { ViewportPath } from "./navigation-menu.utils"
import type {
  ActivationDirection,
  CommonProperties,
  DirectionProperty,
  Orientation,
  OrientationProperty,
  PropTypes,
  Rect,
  Size,
} from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What opened, switched or closed the menu:
 * - `trigger-click`: a trigger was pressed
 * - `trigger-hover`: the pointer rested on a trigger, or left the triggers and content
 * - `item-select`: a link was selected
 * - `escape-key`: Escape was pressed
 * - `interact-outside`: the pointer was pressed outside
 * - `focus-outside`: focus moved outside
 * - `script`: `setValue` or `clearValue` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type ValueChangeReason =
  | "trigger-click"
  | "trigger-hover"
  | "arrow-key"
  | "item-select"
  | "escape-key"
  | "interact-outside"
  | "focus-outside"
  | "script"
  | "agent"

export interface ValueChangeDetails {
  value: string
  /**
   * What caused the change
   */
  reason?: ValueChangeReason | undefined
}

export interface ElementIds {
  root?: string | undefined
  list?: string | undefined
  item?: string | undefined
  trigger?: ((value: string) => string) | undefined
  content?: ((value: string) => string) | undefined
  viewport?: string | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface IntlTranslations {
  rootLabel?: string | undefined
}

export interface NavigationMenuProps extends DirectionProperty, CommonProperties, OrientationProperty {
  /**
   * Specifies the localized strings that identifies the accessibility elements and their states
   */
  translations?: IntlTranslations | undefined
  /**
   * The ids of the elements in the machine.
   */
  ids?: ElementIds | undefined
  /**
   * The controlled value of the navigation menu
   */
  value?: string | undefined
  /**
   * The default value of the navigation menu.
   * Use when you don't want to control the value of the menu.
   */
  defaultValue?: string | undefined
  /**
   * Function called when the value of the menu changes
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * How long the pointer rests on a trigger before the menu opens
   * @default 50
   */
  openDelay?: number | undefined
  /**
   * The delay before the menu closes
   * @default 50
   */
  closeDelay?: number | undefined
  /**
   * Whether to disable the click trigger
   */
  disableClickTrigger?: boolean | undefined
  /**
   * Whether to disable the hover trigger
   */
  disableHoverTrigger?: boolean | undefined
  /**
   * Whether to disable the pointer leave close
   */
  disablePointerLeaveClose?: boolean | undefined
  /**
   * How the shared viewport is placed against the open item's trigger.
   * Defaults to below the trigger in a horizontal menu, and beside it in a vertical menu.
   */
  positioning?: PositioningOptions | undefined
}

type PropsWithDefault = "openDelay" | "closeDelay" | "dir" | "id" | "orientation"

export interface NavigationMenuSchema {
  props: NavigationMenuProps
  defaultPropKey: PropsWithDefault
  state: "idle"
  refs: {
    tabOrderCleanup: VoidFunction | undefined
    dismissCleanup: VoidFunction | undefined
    triggerRectCleanup: VoidFunction | undefined
    exitCompleteCleanup: VoidFunction | undefined

    closeTimeout: Timeout
    openTimeout: Timeout
    /** Set while the pointer may be crossing other triggers on its way to the viewport */
    viewportPath: ViewportPath | null
    /** The pointer's last two positions over the triggers */
    pointer: { from: Point | null; at: Point | null }
    /** Stops watching the pointer cross between the open trigger and the viewport */
    bridgeCleanup: VoidFunction | undefined
    openedAt: number
    /** The trigger a press just closed, which hover doesn't reopen until the pointer leaves it */
    pressedClosed: string | null
    /** When the menu last closed, so moving straight back reopens it at once */
    closedAt: number
    valueChangeReason: ValueChangeReason | undefined
    /** A menu opened by hover closes when the pointer leaves; one opened by a press or by script stays until dismissed */
    openedBy: "hover" | "press" | "script" | undefined
    focusFrame: AnimationFrame
    exitFrame: AnimationFrame
    placementSession: PlacementSession | undefined
    /** Focus requested before the viewport's first placement */
    pendingFocus: VoidFunction | undefined
  }
  context: {
    /**
     * The computed layer stack state used for declarative styles and attributes.
     */
    layer: LayerSnapshot | null
    value: string
    previousValue: string
    /**
     * Where the open item's trigger sits relative to the previous one
     */
    activationDirection: ActivationDirection

    viewportSize: Size | null
    /**
     * Where the viewport was last placed
     */
    currentPlacement: Placement | undefined
    /**
     * Whether the viewport is placed for the current open
     */
    isViewportPlaced: boolean
    hasViewport: boolean

    triggerRect: Rect | null
  }
  action: string
  effect: string
  guard: string
  event: EventObject
}

export type { Placement, PositioningOptions }

export type NavigationMenuMachine = Machine<NavigationMenuSchema>

export type NavigationMenuService = Service<NavigationMenuSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps {
  /**
   * The value of the item
   */
  value: string
  /**
   * Whether the item is disabled
   */
  disabled?: boolean | undefined
}

export type IndicatorProps =
  | {
      /**
       * `list` is the marker that slides to the open trigger. `trigger` is a trigger's own icon, like a chevron.
       * @default "list"
       */
      type?: "list" | undefined
    }
  | ({ type: "trigger" } & ItemProps)

export interface RootState {
  /**
   * Whether any item's content is open
   */
  open: boolean
  /**
   * The orientation of the menu
   */
  orientation: Orientation
}

export interface ViewportState extends RootState {
  /**
   * Where the open item's trigger sits relative to the previous one. `null` when opened from closed.
   */
  activationDirection: Exclude<ActivationDirection, "none"> | null
}

export interface ItemState {
  /**
   * Whether the item is currently selected
   */
  selected: boolean
  /**
   * Whether the item was previously selected (for animation)
   */
  wasSelected: boolean
  /**
   * Whether the item's content is open
   */
  open: boolean
  /**
   * Whether the item is disabled
   */
  disabled: boolean
}

export interface ArrowProps {
  /**
   * The value of the item
   */
  value: string
}

export interface ContentProps {
  /**
   * The value of the item this content belongs to
   */
  value: string
}

export interface LinkProps {
  /**
   * The value of the item this link belongs to
   */
  value: string
  /**
   * Whether the link is the current link
   */
  current?: boolean | undefined
  /**
   * Function called when the link is selected
   */
  onSelect?: ((event: CustomEvent) => void) | undefined
  /**
   * Whether to close the navigation menu when the link is clicked.
   * @default true
   */
  closeOnClick?: boolean | undefined
}

export interface ViewportProps {
  /**
   * How the viewport aligns with the trigger. `positioning.placement` takes precedence.
   * @defaultValue 'center'
   */
  align?: "start" | "center" | "end" | undefined
}

export interface TriggerState {
  /**
   * Whether the trigger is disabled
   */
  disabled: boolean
  /**
   * Whether the trigger's content is open
   */
  open: boolean
}

export interface ContentState {
  /**
   * Whether the content is open
   */
  open: boolean
  /**
   * Whether the content is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the content has nested layered elements within it
   */
  hasNested: boolean
  /**
   * Where the open item's trigger sits relative to the previous one. `null` when opened from closed.
   */
  activationDirection: Exclude<ActivationDirection, "none"> | null
}

export interface NavigationMenuApi<T extends PropTypes = PropTypes> {
  /**
   * The current value of the menu
   */
  value: string | null
  /**
   * Opens the item with the given value. An empty value closes the menu, like `clearValue`.
   */
  setValue: (value: string, reason?: ValueChangeReason) => void
  /**
   * Closes the menu. Focus inside the open panel returns to its trigger.
   */
  clearValue: (reason?: ValueChangeReason) => void
  /**
   * Focuses an item's trigger: the given one, else the open one, else the first enabled one.
   */
  focus: (value?: string) => void
  /**
   * Whether the menu is open
   */
  open: boolean
  /**
   * Whether the viewport is rendered
   */
  hasViewport: boolean
  /**
   * Where the open item's trigger sits relative to the previous one: `left`, `right`, `up` or `down`.
   * `null` when opened from closed.
   */
  activationDirection: Exclude<ActivationDirection, "none"> | null
  /**
   * Gets the viewport node element
   */
  getViewportNode: () => HTMLElement | null
  /**
   * The orientation of the menu
   */
  orientation: Orientation
  /**
   * Function to reposition the viewport
   */
  reposition: VoidFunction

  /**
   * Returns the state of the root. The list, indicator, arrow and viewport positioner share it.
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getListProps: () => T["element"]
  getItemProps: (props: ItemProps) => T["element"]
  getIndicatorProps: (props?: IndicatorProps) => T["element"]
  getItemIndicatorProps: (props: ItemProps) => T["element"]
  getArrowProps: (props?: ArrowProps) => T["element"]

  /**
   * Returns the state of a specific trigger
   */
  getTriggerState: (props: ItemProps) => TriggerState
  getTriggerProps: (props: ItemProps) => T["button"]
  getTriggerProxyProps: (props: ItemProps) => T["element"]
  getViewportProxyProps: (props: ItemProps) => T["element"]

  getLinkProps: (props: LinkProps) => T["element"]
  /**
   * Returns the state of a specific content
   */
  getContentState: (props: ContentProps) => ContentState
  getContentProps: (props: ContentProps) => T["element"]
  getViewportPositionerProps: (props?: ViewportProps) => T["element"]
  /**
   * Returns the state of the viewport
   */
  getViewportState: () => ViewportState
  getViewportProps: (props?: ViewportProps) => T["element"]
  /**
   * Returns the state of a specific item
   */
  getItemState: (props: ItemProps) => ItemState
}
