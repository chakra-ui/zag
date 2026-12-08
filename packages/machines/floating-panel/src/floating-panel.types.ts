import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { LiveRegion } from "@zag-js/dom-query/live-region"
import type { Point, Size } from "@zag-js/utils/geometry"
import type { BoxEdit, HandlePlacement } from "@zag-js/utils/interaction"
import type { CommonProperties, DirectionProperty, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What moved or resized the panel. `undefined` when it opens or closes.
 * - `drag`: a pointer dragged the header or a resize trigger
 * - `keyboard`: an arrow key, or Home or End on the resize grip
 * - `stage`: it was minimized, maximized or restored
 * - `escape-key`: Escape canceled a drag or resize
 * - `boundary`: its boundary moved or resized, so it followed or was pulled back inside
 * - `script`: `setPosition` or `setSize` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type RectChangeReason = "drag" | "keyboard" | "stage" | "escape-key" | "boundary" | "script"

export interface PositionChangeDetails {
  position: Point
  /**
   * What moved the panel
   */
  reason?: RectChangeReason | undefined
}

export interface SizeChangeDetails {
  size: Size
  /**
   * What resized the panel
   */
  reason?: RectChangeReason | undefined
}

/**
 * What opened or closed the panel:
 * - `trigger-click`: the trigger was pressed
 * - `close-trigger`: the close trigger was pressed
 * - `escape-key`: Escape was pressed
 * - `script`: `setOpen` was called
 */
export type OpenChangeReason = "trigger-click" | "close-trigger" | "escape-key" | "script" | "agent"

export interface OpenChangeDetails {
  open: boolean
  /**
   * What opened or closed the panel
   */
  reason?: OpenChangeReason | undefined
}

export type Stage = "minimized" | "maximized" | "default"

export interface StageChangeDetails {
  stage: Stage
}

export interface OpenPositionDetails {
  /**
   * The trigger's rect, or `null` when the panel opens without one
   */
  triggerRect: DOMRect | null
  /**
   * The rect the panel stays inside
   */
  boundaryRect: DOMRect
  /**
   * The panel's size
   */
  size: Size
}

export interface ElementIds {
  trigger?: string | undefined
  positioner?: string | undefined
  content?: string | undefined
  title?: string | undefined
  header?: string | undefined
}

export interface IntlTranslations {
  minimize?: string | undefined
  maximize?: string | undefined
  restore?: string | undefined
  /**
   * The label of the corner resize trigger, which resizes the panel with the arrow keys
   */
  resizeTrigger?: string | undefined
  /**
   * The message announced after the panel moves
   */
  moved?: ((details: PositionChangeDetails) => string) | undefined
  /**
   * The message announced after the panel resizes
   */
  resized?: ((details: SizeChangeDetails) => string) | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface FloatingPanelProps extends DirectionProperty, CommonProperties {
  /**
   * The ids of the elements in the floating panel. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The translations for the floating panel.
   */
  translations?: IntlTranslations | undefined
  /**
   * The strategy to use for positioning
   * @default "fixed"
   */
  strategy?: "absolute" | "fixed" | undefined
  /**
   * Whether the panel should be strictly contained within the boundary when dragging
   * @default true
   */
  allowOverflow?: boolean | undefined
  /**
   * The controlled open state of the panel
   */
  open?: boolean | undefined
  /**
   * The initial open state of the panel when rendered.
   * Use when you don't need to control the open state of the panel.
   * @default false
   */
  defaultOpen?: boolean | undefined
  /**
   * Whether the panel is draggable
   * @default true
   */
  draggable?: boolean | undefined
  /**
   * Whether the panel is resizable
   * @default true
   */
  resizable?: boolean | undefined
  /**
   * The size of the panel
   */
  size?: Size | undefined
  /**
   * The default size of the panel
   */
  defaultSize?: Size | undefined
  /**
   * The minimum size of the panel
   */
  minSize?: Size | undefined
  /**
   * The maximum size of the panel
   */
  maxSize?: Size | undefined
  /**
   * The controlled position of the panel
   */
  position?: Point | undefined
  /**
   * Where the panel opens, when you don't control `position`. Pass a function to
   * work it out on each open, from the trigger and boundary; return `undefined` to
   * center the panel. Without it, the panel opens centered in its boundary.
   */
  defaultPosition?: Point | ((details: OpenPositionDetails) => Point | undefined) | undefined
  /**
   * Whether the panel is locked to its aspect ratio
   */
  lockAspectRatio?: boolean | undefined
  /**
   * Whether the panel should close when the escape key is pressed
   */
  closeOnEscape?: boolean | undefined
  /**
   * The boundary of the panel. Useful for recalculating the boundary rect when
   * the it is resized.
   */
  getBoundaryEl?: (() => HTMLElement | null) | undefined
  /**
   * The element to focus when the panel opens. Set or return `false` to leave focus where it is, or return `null` to
   * focus the content.
   */
  initialFocusEl?: false | (() => HTMLElement | null | false) | null | undefined
  /**
   * The element to focus when the panel closes. Set `false` to leave focus where it is, or return `null` to focus the
   * trigger.
   */
  finalFocusEl?: false | (() => HTMLElement | null) | undefined
  /**
   *  Whether the panel is disabled
   */
  disabled?: boolean | undefined
  /**
   * Function called when the position of the panel changes via dragging
   */
  onPositionChange?: ((details: PositionChangeDetails) => void) | undefined
  /**
   * Function called when the position of the panel changes via dragging ends
   */
  onPositionChangeEnd?: ((details: PositionChangeDetails) => void) | undefined
  /**
   * Function called when the panel is opened or closed
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * Function called when the size of the panel changes via resizing
   */
  onSizeChange?: ((details: SizeChangeDetails) => void) | undefined
  /**
   * Function called when the size of the panel changes via resizing ends
   */
  onSizeChangeEnd?: ((details: SizeChangeDetails) => void) | undefined
  /**
   * Whether the panel size and position should be preserved when it is closed
   */
  persistRect?: boolean | undefined
  /**
   * The snap grid for the panel
   * @default 1
   */
  gridSize?: number | undefined
  /**
   * Function called when the stage of the panel changes
   */
  onStageChange?: ((details: StageChangeDetails) => void) | undefined
}

type PropsWithDefault = "strategy" | "gridSize" | "allowOverflow" | "draggable" | "resizable" | "id"

interface PrivateContext {
  /**
   * The origin to subtract when rendering, for `absolute` panels whose top/left
   * resolve against an offset parent rather than the viewport. Always `0,0` for `fixed`.
   */
  offsetOrigin: Point
  /**
   * The previous position of the panel before dragging
   */
  prevPosition: Point | null
  /**
   * The previous size of the panel before resizing
   */
  prevSize: Size | null
  /**
   * The stage of the panel
   */
  stage: Stage
  /**
   * Whether the panel is topmost in the panel stack
   */
  isTopmost?: boolean | undefined
  /**
   * The index of the panel in the panel stack, or `-1` when not stacked
   */
  stackIndex: number
  /**
   * The size of the panel
   */
  size: Size
  /**
   * The position of the panel
   */
  position: Point
}

type ComputedContext = Readonly<{
  isMaximized: boolean
  isMinimized: boolean
  isStaged: boolean
  hasSpecifiedPosition: boolean
  canResize: boolean
  canDrag: boolean
}>

export interface FloatingPanelSchema {
  props: FloatingPanelProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  computed: ComputedContext
  refs: {
    offsetOriginFrame: AnimationFrame
    focusFrame: AnimationFrame
    liveRegion: LiveRegion | null
    edit: BoxEdit | null
    rectReason: RectChangeReason | undefined
  }
  tag: "open" | "closed"
  state: "open" | "open.idle" | "open.dragging" | "open.resizing" | "closed"
  event: EventObject
  action: string
  effect: string
  guard: string
}

export type FloatingPanelService = Service<FloatingPanelSchema>

export type FloatingPanelMachine = Machine<FloatingPanelSchema>

/* -----------------------------------------------------------------------------
 * Component props
 * -----------------------------------------------------------------------------*/

export interface ResizeTriggerProps {
  /**
   * The placement of the resize handle
   */
  placement: HandlePlacement
}

export interface StageTriggerProps {
  /**
   * The stage of the panel
   */
  stage: Stage
}

export interface TriggerState {
  /**
   * Whether the panel is open
   */
  open: boolean
  /**
   * Whether the panel is being dragged
   */
  dragging: boolean
  /**
   * Whether the trigger is disabled
   */
  disabled: boolean
}

export interface ContentState {
  /**
   * Whether the panel is open
   */
  open: boolean
  /**
   * Whether the panel is being dragged
   */
  dragging: boolean
  /**
   * Whether the panel is topmost in the panel stack
   */
  topmost: boolean
  /**
   * Whether the panel is minimized
   */
  minimized: boolean
  /**
   * Whether the panel is maximized
   */
  maximized: boolean
  /**
   * Whether the panel is minimized or maximized
   */
  staged: boolean
}

export interface ControlState {
  /**
   * Whether the control is disabled
   */
  disabled: boolean
  /**
   * The stage of the panel
   */
  stage: Stage
  /**
   * Whether the panel is minimized
   */
  minimized: boolean
  /**
   * Whether the panel is maximized
   */
  maximized: boolean
  /**
   * Whether the panel is minimized or maximized
   */
  staged: boolean
}

export interface ResizeTriggerState {
  /**
   * The placement of the resize handle
   */
  placement: HandlePlacement
  /**
   * Whether the resize trigger is disabled
   */
  disabled: boolean
}

export interface StageTriggerState {
  /**
   * The stage that this trigger switches the panel to
   */
  stage: Stage
  /**
   * Whether the trigger is hidden because the panel is already in this stage
   */
  hidden: boolean
}

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface FloatingPanelApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the panel is open
   */
  open: boolean
  /**
   * Function to open or close the panel
   */
  setOpen: (open: boolean, reason?: OpenChangeReason) => void
  /**
   * Whether the panel is being dragged
   */
  dragging: boolean
  /**
   * Whether the panel is being resized
   */
  resizing: boolean
  /**
   * The position of the panel
   */
  position: Point
  /**
   * Function to set the position of the panel
   */
  setPosition: (position: Point) => void
  /**
   * The size of the panel
   */
  size: Size
  /**
   * Function to set the size of the panel
   */
  setSize: (size: Size) => void
  /**
   * Function to minimize the panel
   */
  minimize: VoidFunction
  /**
   * Function to maximize the panel
   */
  maximize: VoidFunction
  /**
   * Function to restore the panel before it was minimized or maximized
   */
  restore: VoidFunction
  /**
   * Whether the panel is resizable
   */
  resizable: boolean
  /**
   * Whether the panel is draggable
   */
  draggable: boolean

  getDragTriggerProps: () => T["element"]
  /**
   * Returns the state of a specific resize trigger
   */
  getResizeTriggerState: (props: ResizeTriggerProps) => ResizeTriggerState
  getResizeTriggerProps: (props: ResizeTriggerProps) => T["element"]
  /**
   * Returns the state of the trigger
   */
  getTriggerState: () => TriggerState
  getTriggerProps: () => T["button"]
  getPositionerProps: () => T["element"]
  /**
   * Returns the state of the content
   */
  getContentState: () => ContentState
  getContentProps: () => T["element"]
  getTitleProps: () => T["element"]
  getHeaderProps: () => T["element"]
  getBodyProps: () => T["element"]
  getCloseTriggerProps: () => T["button"]
  /**
   * Returns the state of the control
   */
  getControlState: () => ControlState
  getControlProps: () => T["element"]
  /**
   * Returns the state of a specific stage trigger
   */
  getStageTriggerState: (props: StageTriggerProps) => StageTriggerState
  getStageTriggerProps: (props: StageTriggerProps) => T["button"]
}
