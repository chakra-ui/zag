import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame, Timeout } from "@zag-js/dom-query"
import type { CommonProperties, DirectionProperty, OrientationProperty, PropTypes } from "@zag-js/types"
import type { Countdown } from "./utils/countdown"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the page:
 * - `trigger-click`: the previous or next trigger was pressed
 * - `indicator-click`: an indicator was pressed
 * - `keyboard`: an arrow, Home or End key was pressed, or Tab reached a slide out of view
 * - `drag`: a pointer drag settled on a page
 * - `scroll`: a wheel, touch or scrollbar scroll settled on a page
 * - `autoplay`: autoplay advanced the page
 * - `script`: `scrollTo`, `scrollToIndex`, `scrollNext` or `scrollPrev` was called
 */
export type PageChangeReason =
  | "trigger-click"
  | "indicator-click"
  | "keyboard"
  | "drag"
  | "scroll"
  | "autoplay"
  | "script"

export interface PageChangeDetails {
  page: number
  pageSnapPoint: number
  /** Undefined when the page is clamped after the slides or layout change */
  reason?: PageChangeReason | undefined
}

export interface DragStatusDetails {
  type: "dragging.start" | "dragging" | "dragging.end"
  page: number
  isDragging: boolean
}

export type PlayingChangeReason =
  /** The autoplay trigger */
  | "toggle"
  /** `api.play()` or `api.pause()` */
  | "script"
  /** Paging, indicators, keys or dragging */
  | "interaction"
  /** Keyboard focus moved into the slides */
  | "focus"
  /** Reached the last page without `loop` */
  | "end"
  /** The user prefers reduced motion, so `defaultPlaying` didn't start it */
  | "reduced-motion"

export interface PlayingChangeDetails {
  playing: boolean
  reason?: PlayingChangeReason | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface ProgressTextDetails {
  page: number
  totalPages: number
}

export interface IntlTranslations {
  nextTrigger?: string | undefined
  previousTrigger?: string | undefined
  indicator?: ((index: number) => string) | undefined
  item?: ((index: number, count: number) => string) | undefined
  autoplayStart?: string | undefined
  autoplayStop?: string | undefined
  progressText?: ((details: ProgressTextDetails) => string) | undefined
}

export interface ElementIds {
  root?: string | undefined
  item?: ((index: number) => string) | undefined
  viewport?: string | undefined
  nextTrigger?: string | undefined
  previousTrigger?: string | undefined
  indicatorGroup?: string | undefined
  indicator?: ((index: number) => string) | undefined
}

export interface CarouselProps extends DirectionProperty, CommonProperties, OrientationProperty {
  /**
   * The ids of the elements in the carousel. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The localized messages to use.
   */
  translations?: IntlTranslations | undefined
  /**
   * The number of slides to show at a time.
   * @default 1
   */
  slidesPerPage?: number | undefined
  /**
   * Whether to enable variable width slides.
   * @default false
   */
  autoSize?: boolean | undefined
  /**
   * The number of slides to scroll at a time.
   *
   * When set to `auto`, the number of slides to scroll is determined by the
   * `slidesPerPage` property.
   *
   * @default "auto"
   */
  slidesPerMove?: number | "auto" | undefined
  /**
   * Autoplay settings. `true` uses the defaults: a 4000ms delay, paused while the pointer is over the carousel.
   * Setting it also makes autoplay start, unless `defaultPlaying` or `playing` says otherwise.
   * @default false
   */
  autoPlay?: boolean | { delay?: number | undefined; pauseOnHover?: boolean | undefined } | undefined
  /**
   * Whether autoplay is rotating, when controlled.
   */
  playing?: boolean | undefined
  /**
   * Whether autoplay starts rotating, when uncontrolled.
   * It doesn't start when the user prefers reduced motion; the autoplay trigger still starts it.
   * @default !!autoPlay
   */
  defaultPlaying?: boolean | undefined
  /**
   * Whether to allow scrolling via dragging with mouse
   * @default false
   */
  allowMouseDrag?: boolean | undefined
  /**
   * Whether the carousel should loop around.
   * @default false
   */
  loop?: boolean | undefined
  /**
   * The controlled page of the carousel.
   */
  page?: number | undefined
  /**
   * The initial page to scroll to when rendered.
   * Use when you don't need to control the page of the carousel.
   * @default 0
   */
  defaultPage?: number | undefined
  /**
   * The amount of space between items.
   * @default "0px"
   */
  spacing?: string | undefined
  /**
   * Function called when the page changes.
   */
  onPageChange?: ((details: PageChangeDetails) => void) | undefined
  /**
   * The threshold for determining if an item is in view.
   * @default 0.6
   */
  inViewThreshold?: number | number[] | undefined
  /**
   * The snap type of the item.
   * @default "mandatory"
   */
  snapType?: "proximity" | "mandatory" | undefined
  /**
   * The total number of slides.
   * Useful for SSR to render the initial snap points.
   */
  count: number
  /**
   * Function called when the drag status changes.
   */
  onDragStatusChange?: ((details: DragStatusDetails) => void) | undefined
  /**
   * Function called when autoplay starts or stops.
   * Each page autoplay turns is reported by `onPageChange` with `reason: "autoplay"`.
   */
  onPlayingChange?: ((details: PlayingChangeDetails) => void) | undefined
}

type PropsWithDefault =
  | "dir"
  | "defaultPage"
  | "orientation"
  | "snapType"
  | "loop"
  | "slidesPerPage"
  | "slidesPerMove"
  | "spacing"
  | "autoPlay"
  | "defaultPlaying"
  | "allowMouseDrag"
  | "inViewThreshold"
  | "count"
  | "autoSize"

interface PrivateContext {
  pageSnapPoints: number[]
  slidesInView: number[]
  page: number
  /** Loop copies render only once mounted, so the server HTML starts on the real slides */
  mounted: boolean
  /** Whether the slides have a control the Tab key can reach */
  hasTabbables: boolean
}

interface ComputedContext {
  isRtl: boolean
  isHorizontal: boolean
  canScrollNext: boolean
  canScrollPrevious: boolean
  autoplayInterval: number
  pauseOnHover: boolean
}

export type CarouselService = Service<CarouselSchema>

export type CarouselMachine = Machine<CarouselSchema>

export interface CarouselSchema {
  props: CarouselProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  computed: ComputedContext
  refs: {
    scrollEndTimeout: Timeout
    autoplayCountdown: Countdown
    scrollFrame: AnimationFrame
    focusFrame: AnimationFrame
    /** With clones: one lap (a slide to its copy) and every snap point, clones included */
    loop: { length: number; snapPoints: number[] }
    /** Which way the last page change moved: 1 next, -1 previous, 0 none. Looping, the scroll keeps it */
    pageDirection: number
  }
  state:
    | "idle"
    | "dragging"
    | "settling"
    | "autoplay"
    | "autoplay.running"
    | "autoplay.hovered"
    | "autoplay.hidden"
    | "userScroll"
    | "focus"
  effect: string
  action: string
  guard: string
  event: EventObject
}

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps {
  /**
   * The index of the item.
   */
  index: number
  /**
   * The snap alignment of the item.
   * @default "start"
   */
  snapAlign?: "start" | "end" | "center" | undefined
}

export interface ClonesProps {
  /**
   * Which end of the slides the copies go at
   */
  type: "before" | "after"
}

export interface IndicatorProps {
  /**
   * The index of the indicator.
   */
  index: number
  /**
   * Whether the indicator is read only.
   * @default false
   */
  readOnly?: boolean | undefined
}

export interface ItemState {
  /**
   * The index of the item
   */
  index: number
  /**
   * Whether the item is in view
   */
  inView: boolean
}

export interface IndicatorState {
  /**
   * The index of the indicator
   */
  index: number
  /**
   * Whether the indicator represents the current page
   */
  current: boolean
  /**
   * Whether the indicator is read only
   */
  readOnly: boolean
}

export interface CarouselApi<T extends PropTypes = PropTypes> {
  /**
   * The current index of the carousel
   */
  page: number
  /**
   * The current snap points of the carousel
   */
  pageSnapPoints: number[]
  /**
   * Whether the carousel is auto playing
   */
  isPlaying: boolean
  /**
   * Whether the carousel is being dragged. This only works when `allowMouseDrag` is true.
   */
  isDragging: boolean
  /**
   * Whether the carousel can scroll to the next page
   */
  canScrollNext: boolean
  /**
   * Whether the carousel can scroll to the previous page
   */
  canScrollPrevious: boolean
  /**
   * Function to scroll to a specific item index
   */
  scrollToIndex: (index: number, instant?: boolean) => void
  /**
   * Function to scroll to a specific page
   */
  scrollTo: (page: number, instant?: boolean) => void
  /**
   * Function to scroll to the next page
   */
  scrollNext: (instant?: boolean) => void
  /**
   * Function to scroll to the previous page
   */
  scrollPrevious: (instant?: boolean) => void
  /**
   * Returns the current scroll progress as a percentage
   */
  getProgress: () => number
  /**
   * Returns the progress text
   */
  getProgressText: () => string
  /**
   * Function to start/resume autoplay
   */
  play: VoidFunction
  /**
   * Function to pause autoplay
   */
  pause: VoidFunction
  /**
   * Whether the item is in view
   */
  isInView: (index: number) => boolean
  /**
   * Function to re-compute the snap points
   * and clamp the page
   */
  refresh: VoidFunction

  getRootProps: () => T["element"]
  getControlProps: () => T["element"]
  getViewportProps: () => T["element"]
  /**
   * Returns the state of a carousel item
   */
  getItemState: (props: ItemProps) => ItemState
  getItemProps: (props: ItemProps) => T["element"]
  getItemCloneProps: (props: ItemProps) => T["element"]
  /**
   * The slide indexes to copy at one end, rendered with `getItemCloneProps`. Empty unless `loop` is on.
   * Copies let dragging and swiping wrap around seamlessly.
   */
  getClones: (props: ClonesProps) => number[]
  getPreviousTriggerProps: () => T["button"]
  getNextTriggerProps: () => T["button"]
  getAutoplayTriggerProps: () => T["button"]
  getIndicatorGroupProps: () => T["element"]
  /**
   * Returns the state of a carousel indicator
   */
  getIndicatorState: (props: IndicatorProps) => IndicatorState
  getIndicatorProps: (props: IndicatorProps) => T["button"]
  getProgressTextProps: () => T["element"]
}

/* -----------------------------------------------------------------------------
 * Re-exported types
 * -----------------------------------------------------------------------------*/

export type { Orientation } from "@zag-js/types"
