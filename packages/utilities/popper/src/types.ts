import type {
  AutoUpdateOptions,
  Boundary,
  ComputePositionReturn,
  Middleware,
  Placement,
  VirtualElement,
} from "@floating-ui/dom"

export type MaybeRectElement = HTMLElement | VirtualElement | null

export type MaybeElement = HTMLElement | null

export type MaybeFn<T> = T | (() => T)

export type PlacementSide = "top" | "right" | "bottom" | "left"
export type PlacementAlign = "start" | "center" | "end"

export interface AnchorRect {
  x?: number | undefined
  y?: number | undefined
  width?: number | undefined
  height?: number | undefined
}

export interface PositioningOptions {
  /**
   * Whether to restore the styles it wrote on cleanup
   * @default false
   */
  restoreStyles?: boolean | undefined
  /**
   * Whether to apply computed position styles (`--x`, `--y`) to the floating element.
   * Set to `false` when the consumer applies these from context (e.g. for exit animations).
   * @default true
   */
  applyStyles?: boolean | undefined
  /**
   * Whether to hide the floating element while the anchor is clipped out of view
   * @default false
   */
  hideWhenDetached?: boolean | undefined
  /**
   * The CSS position the floating element uses
   * @default "absolute"
   */
  strategy?: "absolute" | "fixed" | undefined
  /**
   * Where the floating element goes: a side, with an optional `-start` or `-end`
   * @default "bottom"
   */
  placement?: Placement | undefined
  /**
   * The gap from the anchor (`mainAxis`) and the offset along its side (`crossAxis`).
   * They win over `gutter` and `shift`.
   */
  offset?: { mainAxis?: number | undefined; crossAxis?: number | undefined } | undefined
  /**
   * The gap between the anchor and the floating element
   * @default 8
   */
  gutter?: number | undefined
  /**
   * The offset along the anchor's side
   */
  shift?: number | undefined
  /**
   * The margin kept from the boundary's edges
   * @default 8
   */
  overflowPadding?: number | undefined
  /**
   * The minimum padding between the arrow and the floating element's corner.
   * @default 4
   */
  arrowPadding?: number | undefined
  /**
   * Whether to flip to the other side when out of room, or the placements to try in order
   * @default true
   */
  flip?: boolean | Placement[] | undefined
  /**
   * Whether to slide along the side to stay in view
   * @default true
   */
  slide?: boolean | undefined
  /**
   * Whether the floating element can overlap the reference element
   * @default false
   */
  overlap?: boolean | undefined
  /**
   * Whether to match the anchor's width
   * @default false
   */
  sameWidth?: boolean | undefined
  /**
   * Whether to keep the floating element within the space left
   * @default false
   */
  fitViewport?: boolean | undefined
  /**
   * Whether to write `--reference-width`, `--reference-height`, `--available-width` and `--available-height` on each update.
   * Turn it off to save layout work while scrolling heavy content. Ignored when `sameWidth` or `fitViewport` is on, since both need it.
   * @default true
   */
  sizeMiddleware?: boolean | undefined
  /**
   * The overflow boundary: an element, elements, a rect, a function returning one, or `"clipping-ancestors"`
   */
  boundary?: (() => Boundary) | Boundary | "clipping-ancestors" | undefined
  /**
   * Extra middleware, run before the built-in ones.
   */
  middleware?: Middleware[] | undefined
  /**
   * What triggers an update: `true`, `false`, or `{ ancestorScroll, ancestorResize, elementResize, layoutShift, animationFrame }`
   * @default true
   */
  listeners?: boolean | AutoUpdateOptions | undefined
  /**
   * Called with the result after each computation
   */
  onComplete?: ((data: ComputePositionReturn) => void) | undefined
  /**
   * Called with `{ placed: true }` after each `updatePosition` finishes, and `{ placed: false }` on cleanup
   */
  onPositioned?: ((data: { placed: boolean }) => void) | undefined
  /**
   * Returns an element or virtual element to anchor to instead of the reference
   */
  getAnchorElement?: (() => HTMLElement | VirtualElement | null) | undefined
  /**
   * Returns the arrow element
   */
  getArrowElement?: (() => HTMLElement | null) | undefined
  /**
   * Returns the anchor rect
   * @deprecated Use `getAnchorElement` instead
   */
  getAnchorRect?: ((element: HTMLElement | VirtualElement | null) => AnchorRect | null) | undefined
  /**
   * Runs instead of each update, with the `updatePosition` function and the floating element
   */
  updatePosition?:
    | ((data: { updatePosition: () => Promise<void>; floatingElement: HTMLElement | null }) => void | Promise<void>)
    | undefined
}

/**
 * Stops positioning. Call `update` to compute the position again, in order with the automatic updates.
 */
export interface PlacementSession {
  (): void
  update: () => Promise<void>
}

export type { AutoUpdateOptions, Boundary, ComputePositionReturn, Placement }
