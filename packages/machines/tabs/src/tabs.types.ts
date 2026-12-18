import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { ActivationDirection, CommonProperties, DirectionProperty, PropTypes, Rect } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the selected tab:
 * - `trigger-click`: a tab trigger was pressed
 * - `keyboard`: an arrow, `Home` or `End` key moved focus and selected the tab (automatic activation)
 * - `script`: `setValue`, `clearValue`, `selectNext` or `selectPrevious` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type ValueChangeReason = "trigger-click" | "keyboard" | "script" | "agent"

export interface ValueChangeDetails {
  /** `null` when a `deselectable` tab is deselected */
  value: string | null
  /** Where the selected tab sits relative to the previous one */
  activationDirection: ActivationDirection
  /** What changed the selected tab */
  reason?: ValueChangeReason | undefined
}

export interface FocusChangeDetails {
  /** `null` when focus leaves the tab list */
  focusedValue: string | null
}

export interface NavigateDetails {
  value: string
  node: HTMLAnchorElement
  href: string
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface IntlTranslations {
  listLabel?: string | undefined
}

export interface ElementIds {
  root?: string | undefined
  trigger?: ((value: string) => string) | undefined
  list?: string | undefined
  content?: ((value: string) => string) | undefined
  indicator?: string | undefined
}

export interface TabsProps extends DirectionProperty, CommonProperties {
  /**
   * The ids of the elements in the tabs. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * Specifies the localized strings that identifies the accessibility elements and their states
   */
  translations?: IntlTranslations | undefined
  /**
   * Whether the keyboard navigation will loop from last tab to first, and vice versa.
   * @default true
   */
  loopFocus?: boolean | undefined
  /**
   * Whether the indicator moves to the hovered tab as a preview. It goes back to the selected tab
   * when the pointer leaves the list. Hovering doesn't change the value.
   */
  previewOnHover?: boolean | undefined
  /**
   * The controlled selected tab value
   */
  value?: string | null | undefined
  /**
   * The initial selected tab value when rendered.
   * Use when you don't need to control the selected tab value.
   */
  defaultValue?: string | null | undefined
  /**
   * The orientation of the tabs. Can be `horizontal` or `vertical`
   * - `horizontal`: only left and right arrow key navigation will work.
   * - `vertical`: only up and down arrow key navigation will work.
   *
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical" | undefined
  /**
   * The activation mode of the tabs. Can be `manual` or `automatic`
   * - `manual`: Tabs are activated when clicked or press `enter` key.
   * - `automatic`: Tabs are activated when receiving focus
   *
   * @default "automatic"
   */
  activationMode?: "manual" | "automatic" | undefined
  /**
   * Callback to be called when the selected/active tab changes
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Callback to be called when the focused tab changes
   */
  onFocusChange?: ((details: FocusChangeDetails) => void) | undefined
  /**
   * Whether the tabs use virtual focus instead of roving tabindex.
   *
   * When `true`, triggers receive no DOM focus: arrow keys update `focusedValue`
   * and all triggers remain `tabIndex: -1`. Useful when tabs live inside another
   * widget that manages focus (e.g. a combobox).
   *
   * @default false
   */
  virtualFocus?: boolean | undefined
  /**
   * Whether the active tab can be deselected when clicking on it.
   */
  deselectable?: boolean | undefined
  /**
   * Function to navigate to the selected tab when clicking on it.
   * Useful if tab triggers are anchor elements.
   */
  navigate?: ((details: NavigateDetails) => void) | null | undefined
}

type PropsWithDefault = "orientation" | "activationMode" | "loopFocus"

export type TabsSchema = {
  state: "idle" | "focused"
  props: TabsProps
  defaultPropKey: PropsWithDefault
  context: {
    ssr: boolean
    value: string | null
    focusedValue: string | null
    previewValue: string | null
    indicatorRect: Rect | null
    indicatorInstant: boolean
    tabStopValue: string | null
    hasFocusableContent: boolean
    activationDirection: ActivationDirection
  }
  refs: {
    indicatorCleanup: VoidFunction | null | undefined
    indicatorFrame: AnimationFrame
    focusFrame: AnimationFrame
    selectFrame: AnimationFrame
    tabIndexFrame: AnimationFrame
    directionFrame: AnimationFrame
    revealFrame: AnimationFrame
    /** The selected tab wasn't rendered yet when it was due to be revealed */
    revealPending: boolean
    previousValue: string | null
  }
  computed: {
    activationDirection: ActivationDirection
    indicatorValue: string | null
  }
  action: string
  guard: string
  effect: string
  event: EventObject & {
    src?: ValueChangeReason | undefined
  }
}

export type TabsService = Service<TabsSchema>

export type TabsMachine = Machine<TabsSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface TriggerProps {
  /**
   * The value of the tab
   */
  value: string
  /**
   * Whether the tab is disabled
   */
  disabled?: boolean | undefined
}

export interface TriggerState {
  /**
   * Whether the tab is selected
   */
  selected: boolean
  /**
   * Whether the tab is focused
   */
  focused: boolean
  /**
   * Whether the tab is disabled
   */
  disabled: boolean
}

export interface ContentProps {
  /**
   * The value of the tab
   */
  value: string
}

export interface RootState {
  /**
   * Whether a tab trigger has focus
   */
  focused: boolean
  /**
   * The orientation of the tabs
   */
  orientation: "horizontal" | "vertical"
  /**
   * Where the selected tab sits relative to the previously selected one
   */
  activationDirection: ActivationDirection
}

export interface ContentState extends RootState {
  /**
   * Whether the tab content is selected
   */
  selected: boolean
}

export interface IndicatorState extends RootState {
  /**
   * Whether the indicator has a measured rect to point to
   */
  visible: boolean
  /**
   * Whether the indicator should snap into place instead of animating
   */
  instant: boolean
  /**
   * Whether the indicator previews a hovered tab instead of sitting on the selected one
   */
  previewing: boolean
}

export interface TabsApi<T extends PropTypes = PropTypes> {
  /**
   * The current value of the tabs.
   */
  value: string | null
  /**
   * The value of the tab that is currently focused.
   */
  focusedValue: string | null
  /**
   * Where the selected tab sits relative to the previously selected one
   */
  activationDirection: ActivationDirection
  /**
   * Sets the value of the tabs.
   */
  setValue: (value: string, reason?: ValueChangeReason) => void
  /**
   * Clears the value of the tabs.
   */
  clearValue: VoidFunction
  /**
   * Sets the indicator rect to the tab with the given value
   */
  setIndicatorRect: (value: string) => void
  /**
   * Synchronizes the tab index of the content element.
   * Useful when rendering tabs within a select or combobox
   */
  syncTabIndex: VoidFunction
  /**
   * Set focus on the selected tab trigger
   */
  focus: VoidFunction
  /**
   * Selects the next enabled tab, without moving focus
   */
  selectNext: (fromValue?: string) => void
  /**
   * Selects the previous enabled tab, without moving focus
   */
  selectPrevious: (fromValue?: string) => void
  /**
   * Returns the state of the trigger with the given props
   */
  getTriggerState: (props: TriggerProps) => TriggerState
  getTriggerProps: (props: TriggerProps) => T["button"]

  /**
   * Returns the state of the root. The list shares it.
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getListProps: () => T["element"]
  /**
   * Returns the state of the content with the given props
   */
  getContentState: (props: ContentProps) => ContentState
  getContentProps: (props: ContentProps) => T["element"]
  /**
   * Returns the state of the indicator
   */
  getIndicatorState: () => IndicatorState
  getIndicatorProps: () => T["element"]
}
