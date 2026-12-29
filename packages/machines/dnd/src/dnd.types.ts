import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame, Timeout } from "@zag-js/dom-query"
import type { LiveRegion } from "@zag-js/dom-query/live-region"
import type { Point, Rect } from "@zag-js/utils/geometry"
import type { CommonProperties, DirectionProperty, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Drop placement
 * -----------------------------------------------------------------------------*/

export type DropPlacement = "before" | "after" | "on"

/* -----------------------------------------------------------------------------
 * Collision detection
 * -----------------------------------------------------------------------------*/

export interface DropEntry {
  value: string
  rect: Rect
}

export interface CollisionOptions {
  edgeThreshold: number
  allowDropOn: boolean
  orientation: "vertical" | "horizontal"
}

export interface CollisionResult {
  value: string
  placement: DropPlacement
}

export type CollisionStrategy = (
  pointer: Point,
  entries: DropEntry[],
  options: CollisionOptions,
) => CollisionResult | null

export interface DropIndicatorDetails {
  /**
   * The value of the row the line is drawn next to
   */
  value: string
  placement: "before" | "after"
  /**
   * How deep in the tree the item would land, from 1
   */
  depth: number
}

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export interface DragStartDetails {
  source: string
  values: string[]
}

export interface DragOverDetails {
  source: string
  values: string[]
  target: string
  placement: DropPlacement
}

export interface DropDetails {
  source: string
  values: string[]
  target: string
  placement: DropPlacement
}

export interface CanDropDetails {
  source: string
  /** The source, or every selected value when it's one of them */
  values: string[]
  target: string
  placement: DropPlacement
}

export interface DragEndDetails {
  source: string
  values: string[]
  target: string | null
  placement: DropPlacement | null
  dropped: boolean
}

export interface MoveDetails {
  /**
   * The value of the item to move
   */
  value: string
  /**
   * Where to move it: one step back or forward, or to the start or end
   */
  to: "prev" | "next" | "first" | "last"
}

/* -----------------------------------------------------------------------------
 * Translations
 * -----------------------------------------------------------------------------*/

export interface TreeDropContext {
  /**
   * The label of the item it would land in. `null` at the top level
   */
  parent: string | null
  /**
   * How deep in the tree it would land, from 1
   */
  depth: number
}

export interface DropMessageDetails {
  /**
   * The label of the dragged item
   */
  source: string
  /**
   * The label of the drop target
   */
  target: string
  placement: DropPlacement
  /**
   * Only set when `getValuePath` is
   */
  tree?: TreeDropContext | undefined
}

export interface IntlTranslations {
  pickup: (source: string) => string
  dragOver: (details: DropMessageDetails) => string
  /**
   * The keyboard moved an item of a tree back to where it was picked up
   */
  dragOrigin: (source: string) => string
  drop: (details: DropMessageDetails) => string
  cancel: (source: string) => string
  instructions: string
  /**
   * The `aria-roledescription` of draggables. Set to `null` to keep the element's own role, like a tab.
   * @default "draggable"
   */
  roleDescription: string | null
}

/* -----------------------------------------------------------------------------
 * Element IDs
 * -----------------------------------------------------------------------------*/

export type ElementIds = Partial<{
  root: string
  draggable: (value: string) => string
  dropTarget: (value: string) => string
  dropIndicator: (value: string, placement: DropPlacement) => string
}>

/* -----------------------------------------------------------------------------
 * Component props for connect
 * -----------------------------------------------------------------------------*/

export interface DraggableProps {
  value: string
  disabled?: boolean | undefined
}

export interface DropTargetProps {
  value: string
  disabled?: boolean | undefined
}

export interface DropIndicatorProps {
  value: string
  placement: DropPlacement
}

export interface DragHandleProps {
  value: string
  disabled?: boolean | undefined
}

export interface RootState {
  /**
   * Whether a drag is in progress
   */
  dragging: boolean
}

export interface DraggableState {
  /**
   * Whether this item is the one being dragged
   */
  dragging: boolean
  /**
   * Whether this item is dragged along with the source, as part of the selection
   */
  selectedDragging: boolean
  /**
   * Whether this item can't be dragged
   */
  disabled: boolean
}

export interface DropTargetState {
  /**
   * Whether the dragged item is over this target
   */
  over: boolean
  /**
   * Where the item would drop relative to this target, while it's over it
   */
  placement: DropPlacement | null
  /**
   * Whether this target is disabled
   */
  disabled: boolean
}

export interface DropIndicatorState {
  /**
   * Whether the item would drop at this indicator
   */
  active: boolean
  /**
   * How deep in the tree the item would land, from 1. Only set in a tree, while active
   */
  depth: number | null
}

export interface DragPreviewState {
  /**
   * Whether a drag is in progress
   */
  dragging: boolean
  /**
   * Whether the drag preview should be rendered
   */
  visible: boolean
}

/* -----------------------------------------------------------------------------
 * Machine props
 * -----------------------------------------------------------------------------*/

export interface DndProps extends DirectionProperty, CommonProperties {
  /**
   * The supported drop placements.
   * @default ["before", "after"]
   */
  dropPlacements?: DropPlacement[] | undefined
  /**
   * The collision detection strategy.
   * @default closestEdge
   */
  collisionStrategy?: CollisionStrategy | undefined
  /**
   * The orientation of the list.
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal" | undefined
  /**
   * Pixel threshold from edges for before/after detection when "drop on" is valid.
   * @default 5
   */
  edgeThreshold?: number | undefined
  /**
   * Milliseconds to keep a drop target active after the pointer leaves
   * (prevents flicker on gaps between items).
   * @default 150
   */
  stickyDelay?: number | undefined
  /**
   * Debounce delay in milliseconds for live region announcements and onDragOver callbacks
   * during pointer drag. Prevents overwhelming screen readers and excessive callback invocations.
   * @default 500
   */
  dragOverDelay?: number | undefined
  /**
   * Pixel margin from the scrollable container edges that triggers auto-scrolling.
   * Set to 0 to disable auto-scroll.
   * @default 20
   */
  scrollThreshold?: number | undefined
  /**
   * Auto-scroll speed at the container's edge, in pixels per 60Hz frame. Dragging past the edge scrolls up to
   * 3 times faster.
   * @default 6
   */
  scrollMaxSpeed?: number | undefined
  /**
   * Number of columns in a grid layout. When set, enables grid-mode collision
   * detection and 4-directional keyboard navigation.
   */
  columnCount?: number | undefined
  /**
   * The values from the top level down to an item, itself included. Set it for a tree, to choose the level of a drop
   * by dragging sideways. Dropping an item into itself is then refused.
   */
  getValuePath?: ((value: string) => string[]) | undefined
  /**
   * How far to drag sideways to move a level in or out of a tree, in pixels.
   * @default 24
   */
  indent?: number | undefined
  /**
   * The values of items currently selected. When the user drags one of the
   * selected items, all selected items are included in the drag operation.
   */
  selectedValues?: string[] | undefined
  /**
   * Activation constraint for pointer drag. Prevents accidental drags.
   */
  activationConstraint?: { distance?: number | undefined; delay?: number | undefined } | undefined
  /**
   * Whether the key press starts a keyboard drag on a draggable or drag handle.
   * Return `false` for items that use Enter or Space for their own action, and reorder with `api.move`.
   * Update `translations.instructions` to match.
   * @default (event) => event.key === "Enter" || event.key === " "
   */
  isActivationKey?: ((event: KeyboardEvent) => boolean) | undefined
  /**
   * Whether the given item value can be dragged.
   */
  canDrag?: ((value: string) => boolean) | undefined
  /**
   * Whether a drop is allowed at the given target and placement.
   * Use this to prevent dropping on self, descendants, etc.
   */
  canDrop?: ((details: CanDropDetails) => boolean) | undefined
  /**
   * Resolve a human-readable label for a value. Used for live region announcements.
   * If not provided, falls back to the element's textContent.
   */
  getValueText?: ((value: string) => string) | undefined
  /**
   * Called when a drag starts.
   */
  onDragStart?: ((details: DragStartDetails) => void) | undefined
  /**
   * Called when a pointer drag stays over a new target for `dragOverDelay`.
   * Use it to open a closed folder.
   */
  onDragOver?: ((details: DragOverDetails) => void) | undefined
  /**
   * Called when the item is dropped on a valid target.
   */
  onDrop?: ((details: DropDetails) => void) | undefined
  /**
   * Called when the drag ends (either by dropping or cancelling).
   */
  onDragEnd?: ((details: DragEndDetails) => void) | undefined
  /**
   * The ids of the elements in the dnd. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * Translations for live region announcements.
   */
  translations?: Partial<IntlTranslations> | undefined
}

type PropsWithDefault =
  | "orientation"
  | "isActivationKey"
  | "dropPlacements"
  | "edgeThreshold"
  | "indent"
  | "stickyDelay"
  | "dragOverDelay"
  | "scrollThreshold"
  | "scrollMaxSpeed"

/* -----------------------------------------------------------------------------
 * Schema
 * -----------------------------------------------------------------------------*/

interface Context {
  dragSource: string | null
  dropTarget: string | null
  dropPlacement: DropPlacement | null
  dropIndicator: DropIndicatorDetails | null
  pointerPosition: Point | null
}

interface Refs {
  /** Where the pointer entered the current gap of a tree, to measure sideways movement from */
  gapAnchor: { above: string | undefined; x: number } | null
  /** Where the keyboard is in a tree */
  treeSpot: CollisionResult | null
  /** The depth the keyboard aims for, kept while it moves past gaps where it doesn't fit */
  treeDepth: number
  liveRegion: LiveRegion | null
  ariaHideCleanup: VoidFunction | null
  pointerOrigin: Point | null
  pointerId: number | null
  announceTimer: Timeout
  stickyTimer: Timeout
  dragOverTimer: Timeout
  /** The target `dragOverTimer` was started for */
  dragOverTarget: CollisionResult | null
  pendingValue: string | undefined
  dragOffset: Point | null
  dragRect: Rect | null
  didDrop: boolean
  autoScrollMove: ((x: number, y: number) => void) | null
  dropTargetSequence: string[]
  dropTargetIndex: number
  focusFrame: AnimationFrame
}

export interface DndSchema {
  state: "idle" | "pointer:pending" | "pointer:dragging" | "keyboard:session"
  props: DndProps
  defaultPropKey: PropsWithDefault
  context: Context
  refs: Refs
  action: string
  effect: string
  event: EventObject
  guard: string
}

export type DndService = Service<DndSchema>

export type DndMachine = Machine<DndSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface DndApi<T extends PropTypes = PropTypes> {
  /**
   * Whether a drag is in progress.
   */
  isDragging: boolean
  /**
   * Whether a keyboard drag session is active.
   */
  isKeyboardDragging: boolean
  /**
   * The value of the item being dragged (the one the user grabbed).
   */
  dragSource: string | null
  /**
   * All values being dragged. Includes selected items when multi-item drag is active.
   */
  dragValues: string[]
  /**
   * The value of the current drop target.
   */
  dropTarget: string | null
  /**
   * The current drop placement relative to the target.
   */
  dropPlacement: DropPlacement | null
  /**
   * Programmatically cancel the current drag.
   */
  cancelDrag(): void
  /**
   * Moves an item one step, or to the start or end, without dragging.
   * Calls `onDrop`, announces the move and keeps focus on the item.
   */
  move(details: MoveDetails): void

  /**
   * The current pointer position during drag. Null when not dragging.
   */
  pointerPosition: Point | null
  /**
   * Keyboard instructions text for screen readers.
   * Automatically set as `aria-description` on draggable and drag handle elements.
   */
  instructions: string

  /**
   * Returns the state of the root
   */
  getRootState(): RootState
  getRootProps(): T["element"]
  /**
   * Returns the state of a draggable item. Its drag handle shares it.
   */
  getDraggableState(props: DraggableProps): DraggableState
  getDraggableProps(props: DraggableProps): T["element"]
  getDragHandleProps(props: DragHandleProps): T["element"]
  /**
   * Returns the state of a drop target
   */
  getDropTargetState(props: DropTargetProps): DropTargetState
  getDropTargetProps(props: DropTargetProps): T["element"]
  /**
   * Returns the state of a drop indicator
   */
  getDropIndicatorState(props: DropIndicatorProps): DropIndicatorState
  getDropIndicatorProps(props: DropIndicatorProps): T["element"]
  /**
   * Returns the state of the drag preview
   */
  getDragPreviewState(): DragPreviewState
  getDragPreviewProps(): T["element"]
}
