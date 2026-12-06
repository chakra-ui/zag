import type { EventObject, Machine, Service } from "@zag-js/core"
import type { CommonProperties, DirectionProperty, Orientation, Point, PropTypes, Size } from "@zag-js/types"
import type { Timeout } from "@zag-js/dom-query"

export type ScrollToEdge = "top" | "right" | "bottom" | "left"

export type ScrollRecord<T> = Record<ScrollToEdge, T>

export interface ElementIds {
  root?: string | undefined
  viewport?: string | undefined
  content?: string | undefined
  scrollbar?: string | undefined
  thumb?: string | undefined
}

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both"

export interface ScrollAreaProps extends DirectionProperty, CommonProperties {
  /**
   * The ids of the scroll area elements
   */
  ids?: ElementIds
  /**
   * The axes the area scrolls on. With `"vertical"`, content keeps the viewport's
   * width, so long text can wrap or truncate.
   * @default "both"
   */
  orientation?: ScrollAreaOrientation | undefined
  /**
   * How far, in pixels, the viewport must scroll from an edge before it stops
   * counting as at that edge. Pass an object to set each edge separately.
   * @default 1
   */
  edgeThreshold?: number | Partial<ScrollRecord<number>> | undefined
}

export interface ScrollbarProps {
  orientation?: Orientation
}

export interface ThumbProps {
  orientation?: Orientation
}

export interface ScrollbarHiddenState {
  scrollbarYHidden: boolean
  scrollbarXHidden: boolean
  cornerHidden: boolean
}

// zag-ignore-export
export interface ScrollAreaContext {
  cornerSize: Size
  thumbSize: Size
  scrollingX: boolean
  scrollingY: boolean
  hiddenState: ScrollbarHiddenState
  hovering: boolean
  atSides: ScrollRecord<boolean>
}

// zag-ignore-export
export interface ScrollAreaRefs {
  orientation: Orientation | null
  scrollPosition: { x: number; y: number }

  scrollYTimeout: Timeout
  scrollXTimeout: Timeout
  scrollEndTimeout: Timeout

  startX: number
  startY: number

  startScrollTop: number
  startScrollLeft: number

  programmaticScroll: boolean
  touchModality: boolean
  scrollSnapType: string
}

export interface ScrollAreaSchema {
  state: "idle" | "dragging"
  props: ScrollAreaProps
  defaultPropKey: "orientation"
  context: ScrollAreaContext
  event: EventObject
  action: string
  guard: string
  effect: string
  refs: ScrollAreaRefs
}

export type ScrollAreaService = Service<ScrollAreaSchema>

export type ScrollAreaMachine = Machine<ScrollAreaSchema>

export interface RootState {
  /**
   * Whether the pointer is hovering the scroll area
   */
  hovering: boolean
  /**
   * Whether the content overflows horizontally. `false` until the first measurement.
   */
  overflowX: boolean
  /**
   * Whether the content overflows vertically. `false` until the first measurement.
   */
  overflowY: boolean
}

export interface ViewportState extends RootState {
  /**
   * Whether the viewport is scrolled to the top
   */
  atTop: boolean
  /**
   * Whether the viewport is scrolled to the bottom
   */
  atBottom: boolean
  /**
   * Whether the viewport is scrolled to the left
   */
  atLeft: boolean
  /**
   * Whether the viewport is scrolled to the right
   */
  atRight: boolean
}

export interface ScrollbarState extends RootState {
  /**
   * Whether the thumb of this scrollbar is being dragged
   */
  dragging: boolean
  /**
   * Whether the viewport is scrolling along this scrollbar's axis
   */
  scrolling: boolean
  /**
   * Whether this scrollbar is hidden because there is no overflow on its axis
   */
  hidden: boolean
}

export interface CornerState extends RootState {
  /**
   * Whether the corner is hidden
   */
  hidden: boolean
}

export type ScrollEasingFunction = (t: number) => number

export interface ScrollbarEasing {
  easing?: ScrollEasingFunction | undefined
  duration?: number | undefined
}

export interface ScrollToDetails extends ScrollbarEasing {
  top?: number | undefined
  left?: number | undefined
  behavior?: ScrollBehavior | undefined
}

export interface ScrollToEdgeDetails extends ScrollbarEasing {
  edge: ScrollToEdge
  behavior?: ScrollBehavior | undefined
}

export interface ScrollAreaApi<T extends PropTypes> {
  /**
   * Whether the scroll area is at the top
   */
  isAtTop: boolean
  /**
   * Whether the scroll area is at the bottom
   */
  isAtBottom: boolean
  /**
   * Whether the scroll area is at the left
   */
  isAtLeft: boolean
  /**
   * Whether the scroll area is at the right
   */
  isAtRight: boolean
  /**
   * Whether the scroll area has horizontal overflow
   */
  hasOverflowX: boolean
  /**
   * Whether the scroll area has vertical overflow
   */
  hasOverflowY: boolean
  /**
   * Get the scroll progress as values between 0 and 1
   */
  getScrollProgress: () => Point
  /**
   * Scroll to the edge of the scroll area
   */
  scrollToEdge: (details: ScrollToEdgeDetails) => void
  /**
   * Scroll to specific coordinates
   */
  scrollTo: (details: ScrollToDetails) => void
  /**
   * Returns the state of the scrollbar
   */
  getScrollbarState: (props: ScrollbarProps) => ScrollbarState

  /**
   * Returns the state of the root. The content shares it.
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  /**
   * Returns the state of the viewport
   */
  getViewportState: () => ViewportState
  getViewportProps: () => T["element"]
  getContentProps: () => T["element"]
  getScrollbarProps: (props?: ScrollbarProps) => T["element"]
  getThumbProps: (props?: ThumbProps) => T["element"]
  /**
   * Returns the state of the corner
   */
  getCornerState: () => CornerState
  getCornerProps: () => T["element"]
}
