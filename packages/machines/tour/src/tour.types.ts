import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { InteractOutsideHandlers } from "@zag-js/dom-query/dismissable"
import type { Placement, PlacementSide } from "@zag-js/popper"
import type { CommonProperties, DirectionProperty, PropTypes } from "@zag-js/types"
import type { Point, Rect, Size } from "./utils/rect"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export type StepEffectCleanup = VoidFunction | void

export interface StepEffectArgs {
  next: VoidFunction
  goto: (id: string) => void
  dismiss: VoidFunction
  show: VoidFunction
  update: (data: Partial<StepBaseDetails>) => void
  target?: (() => HTMLElement | null) | undefined
}

export type StepType = "tooltip" | "dialog" | "wait" | "floating"

export type StepActionType = "next" | "previous" | "dismiss" | "skip"

export type StepActionFn = (actionMap: StepActionMap) => void

export type StepPlacement = Placement | "center"

export interface StepAction {
  /**
   * The label of the action
   */
  label: string
  /**
   * The action to perform
   */
  action?: StepActionType | StepActionFn | undefined
  /**
   * The attributes to apply to the action trigger
   */
  attrs?: Record<string, any> | undefined
}

export interface StepBaseDetails {
  /**
   * The type of the step. If no target is provided,
   * the step will be treated as a modal step.
   */
  type?: StepType | undefined
  /**
   * Function to return the target element to highlight
   */
  target?: (() => HTMLElement | null) | undefined
  /**
   * The title of the step
   */
  title: any
  /**
   * The description of the step
   */
  description: any
  /**
   * The placement of the step
   */
  placement?: StepPlacement | undefined
  /**
   * The offset between the content and the target
   */
  offset?: { mainAxis?: number | undefined; crossAxis?: number | undefined } | undefined
  /**
   * Additional metadata of the step
   */
  meta?: Record<string, any> | undefined
  /**
   * Whether to show a backdrop behind the step
   */
  backdrop?: boolean | undefined
  /**
   * Whether to show an arrow tip on the step
   */
  arrow?: boolean | undefined
  /**
   * The actions to perform when the step is completed
   */
  actions?: StepAction[] | undefined
}

export interface ScrollToTargetDetails {
  target: HTMLElement
  step: StepDetails
}

export interface StepDetails extends StepBaseDetails {
  /**
   * The unique identifier of the step
   */
  id: string
  /**
   * The effect to run before the step is shown
   */
  effect?: ((args: StepEffectArgs) => StepEffectCleanup) | undefined
}

export interface StepChangeDetails {
  stepId: string | null
  stepIndex: number
  totalSteps: number
  complete: boolean
  progress: number
}

export interface StepsChangeDetails {
  steps: StepDetails[]
}

export type StepStatus = "idle" | "started" | "skipped" | "completed" | "dismissed" | "not-found"

export interface StepActionMap {
  next: VoidFunction
  previous: VoidFunction
  dismiss: VoidFunction
  skip: VoidFunction
  goto: (id: string) => void
}

export interface StatusChangeDetails {
  status: StepStatus
  stepId: string | null
  stepIndex: number
}

export interface ProgressTextDetails {
  current: number
  total: number
}

export interface IntlTranslations {
  progressText?: ((details: ProgressTextDetails) => string) | undefined
  nextStep?: string | undefined
  previousStep?: string | undefined
  close?: string | undefined
  skip?: string | undefined
}

export interface ElementIds {
  content?: string | undefined
  title?: string | undefined
  description?: string | undefined
  positioner?: string | undefined
  backdrop?: string | undefined
  arrow?: string | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface TourProps extends DirectionProperty, CommonProperties, InteractOutsideHandlers {
  /**
   * The ids of the elements in the tour. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The steps of the tour
   */
  steps?: StepDetails[] | undefined
  /**
   * The id of the currently highlighted step
   */
  stepId?: string | null | undefined
  /**
   * Callback when the highlighted step changes
   */
  onStepChange?: ((details: StepChangeDetails) => void) | undefined
  /**
   * Callback when the steps change
   */
  onStepsChange?: ((details: StepsChangeDetails) => void) | undefined
  /**
   * Callback when the tour is opened or closed
   */
  onStatusChange?: ((details: StatusChangeDetails) => void) | undefined
  /**
   * Whether to close the tour when the user clicks outside the tour
   * @default true
   */
  closeOnInteractOutside?: boolean | undefined
  /**
   * Whether to close the tour when the user presses the escape key
   * @default true
   */
  closeOnEscape?: boolean | undefined
  /**
   * Whether to allow keyboard navigation (right/left arrow keys to navigate between steps)
   * @default true
   */
  keyboardNavigation?: boolean | undefined
  /**
   * Prevents interaction with the rest of the page while the tour is open
   * @default false
   */
  preventInteraction?: boolean | undefined
  /**
   * The offsets to apply to the spotlight
   * @default "{ x: 10, y: 10 }"
   */
  spotlightOffset?: Point | undefined
  /**
   * The radius of the spotlight clip path
   * @default 4
   */
  spotlightRadius?: number | undefined
  /**
   * Function to scroll the step target into view.
   * Defaults to `scrollIntoView` with the nearest alignment.
   */
  scrollToTargetFn?: ((details: ScrollToTargetDetails) => void) | undefined
  /**
   * How long to wait, in milliseconds, for a step's target to appear before the tour
   * ends with the `not-found` status. Pass `Infinity` to wait indefinitely.
   * @default 3000
   */
  targetTimeout?: number | undefined
  /**
   * The translations for the tour
   */
  translations?: IntlTranslations | undefined
}

type PropsWithDefault =
  | "spotlightOffset"
  | "spotlightRadius"
  | "closeOnInteractOutside"
  | "closeOnEscape"
  | "keyboardNavigation"
  | "preventInteraction"
  | "targetTimeout"

interface PrivateContext {
  /**
   * The rect of the current step's target element
   */
  targetRect: Rect
  /**
   * The current placement of the menu
   */
  currentPlacement?: StepPlacement | undefined
  /**
   * The size of the boundary element (default to the window size)
   */
  boundarySize: Size
  /**
   * Whether to pin the spotlight to its new rect instead of transitioning to it.
   * Set for repositions that are not step changes, like a resize or scroll.
   */
  suppressSpotlightTransition: boolean
  /**
   * The resolved target element
   */
  resolvedTarget: HTMLElement | null
  /**
   * The computed floating position for tooltip steps.
   * Kept after close so Presence exit animations stay anchored.
   */
  floatingOffset: Point | null
  /**
   * The id of the current step
   */
  stepId: string | null
  /**
   * The steps of the tour
   */
  steps: StepDetails[]
}

interface Refs {
  /**
   * The function to cleanup the target attributes
   */
  targetCleanup?: VoidFunction | undefined
  /**
   * The function to cleanup the step effects
   */
  effectCleanup?: StepEffectCleanup | undefined
  /**
   * Flag to skip the watch when stepId is changed internally
   */
  internalChange?: boolean | undefined
  /**
   * The previous target element to detect changes
   */
  prevTarget?: HTMLElement | null | undefined
  /**
   * The step the spotlight was last positioned for, to tell a step change from a reposition
   */
  prevSpotlightStepId?: string | null | undefined
  /**
   * The last positioned rect, including updates not yet rendered by the framework
   */
  prevSpotlightRect?: Rect | undefined
  /**
   * The element that had focus when the tour started, to restore focus when it ends
   */
  restoreFocusEl?: HTMLElement | null | undefined
  /**
   * The pending frame that restores focus
   */
  focusFrame: AnimationFrame
}

type ComputedContext = Readonly<{
  /**
   * The current step details
   */
  step: StepDetails | null
  /**
   * The index of the current step
   */
  stepIndex: number
  /**
   * Whether there is a next step
   */
  hasNextStep: boolean
  /**
   * Whether there is a previous step
   */
  hasPreviousStep: boolean
  /**
   * Whether the current step is the first step
   */
  isFirstStep: boolean
  /**
   * Whether the current step is the last step
   */
  isLastStep: boolean
  /**
   * The progress of the tour
   */
  progress: number
}>

export interface TourSchema {
  tag: "open" | "closed"
  state: "tourInactive" | "running.resolving" | "running.scrolling" | "running.waiting" | "running.active"
  props: TourProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  refs: Refs
  computed: ComputedContext
  event: EventObject
  action: string
  guard: string
  effect: string
}

export type TourService = Service<TourSchema>

export type TourMachine = Machine<TourSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface StepActionTriggerProps {
  action: StepAction
}

export interface BackdropState {
  /**
   * Whether the tour is open
   */
  open: boolean
  /**
   * The type of the current step
   */
  type: StepType | undefined
}

export interface SpotlightState {
  /**
   * Whether the tour is open
   */
  open: boolean
  /**
   * Whether the current step has a target element
   */
  hasTarget: boolean
}

export interface PositionerState {
  /**
   * The type of the current step
   */
  type: StepType | undefined
  /**
   * The placement of the current step
   */
  placement: StepPlacement | undefined
  /**
   * The side of the target the content is placed on
   */
  side: PlacementSide | undefined
}

export interface ContentState {
  /**
   * Whether the tour is open
   */
  open: boolean
  /**
   * The type of the current step
   */
  type: StepType | undefined
  /**
   * The placement of the current step
   */
  placement: StepPlacement | undefined
  /**
   * The side of the target the content is placed on
   */
  side: PlacementSide | undefined
  /**
   * The id of the current step
   */
  stepId: string | null
}

export interface TourApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the tour is open
   */
  open: boolean
  /**
   * The total number of steps
   */
  totalSteps: number
  /**
   * The index of the current step
   */
  stepIndex: number
  /**
   * The current step details
   */
  step: StepDetails | null
  /**
   * Whether there is a next step
   */
  hasNextStep: boolean
  /**
   * Whether there is a previous step
   */
  hasPreviousStep: boolean
  /**
   * Whether the current step is the first step
   */
  firstStep: boolean
  /**
   * Whether the current step is the last step
   */
  lastStep: boolean
  /**
   * Add a new step to the tour
   */
  addStep: (step: StepDetails) => void
  /**
   * Remove a step from the tour
   */
  removeStep: (id: string) => void
  /**
   * Update a step in the tour with partial details
   */
  updateStep: (id: string, stepOverrides: Partial<StepDetails>) => void
  /**
   * Set the steps of the tour
   */
  setSteps: (steps: StepDetails[]) => void
  /**
   * Set the current step of the tour
   */
  setStep: (id: string) => void
  /**
   * Start the tour at a specific step (or the first step if not provided)
   */
  start: (id?: string) => void
  /**
   * Check if a step is valid
   */
  isValidStep: (id: string) => boolean
  /**
   * Check if a step is visible
   */
  isCurrentStep: (id: string) => boolean
  /**
   * Move to the next step
   */
  next: VoidFunction
  /**
   * Move to the previous step
   */
  previous: VoidFunction
  /**
   * Returns the progress text
   */
  getProgressText: () => string
  /**
   * Returns the progress percent
   */
  getProgressPercent: () => number

  /**
   * Returns the state of the backdrop
   */
  getBackdropState: () => BackdropState
  getBackdropProps: () => T["element"]
  /**
   * Returns the state of the spotlight
   */
  getSpotlightState: () => SpotlightState
  getSpotlightProps: () => T["element"]
  getProgressTextProps: () => T["element"]

  /**
   * Returns the state of the positioner
   */
  getPositionerState: () => PositionerState
  getPositionerProps: () => T["element"]
  getArrowProps: () => T["element"]
  getArrowTipProps: () => T["element"]
  /**
   * Returns the state of the content
   */
  getContentState: () => ContentState
  getContentProps: () => T["element"]

  getTitleProps: () => T["element"]
  getDescriptionProps: () => T["element"]
  getCloseTriggerProps: () => T["button"]
  getActionTriggerProps: (props: StepActionTriggerProps) => T["button"]
}

/* -----------------------------------------------------------------------------
 * Re-exported types
 * -----------------------------------------------------------------------------*/

export type { Point } from "./utils/rect"
