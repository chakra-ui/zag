import type { CommonProperties, DirectionProperty, PropTypes } from "@zag-js/types"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What expanded or collapsed the items:
 * - `trigger-click`: an item trigger was pressed
 * - `find-in-page`: the browser's find-in-page revealed a match in a closed item
 * - `script`: `setValue` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type ValueChangeReason = "trigger-click" | "find-in-page" | "script" | "agent"

export interface ValueChangeDetails {
  value: string[]
  /**
   * What expanded or collapsed the items
   */
  reason?: ValueChangeReason | undefined
}

export interface FocusChangeDetails {
  value: string | null
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface ElementIds {
  root?: string | undefined
  item?: ((value: string) => string) | undefined
  itemContent?: ((value: string) => string) | undefined
  itemTrigger?: ((value: string) => string) | undefined
}

export interface AccordionProps extends DirectionProperty, CommonProperties {
  /**
   * The ids of the elements in the accordion. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * Whether multiple accordion items can be expanded at the same time.
   * @default false
   */
  multiple?: boolean | undefined
  /**
   * Whether an accordion item can be closed after it has been expanded.
   * @default true
   */
  collapsible?: boolean | undefined
  /**
   * The controlled value of the expanded accordion items.
   */
  value?: string[] | undefined
  /**
   * The initial value of the expanded accordion items.
   * Use when you don't need to control the value of the accordion.
   */
  defaultValue?: string[] | undefined
  /**
   * Whether the accordion items are disabled
   */
  disabled?: boolean | undefined
  /**
   * The callback fired when the state of expanded/collapsed accordion items changes.
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * The callback fired when the focused accordion item changes.
   */
  onFocusChange?: ((details: FocusChangeDetails) => void) | undefined
  /**
   *  The orientation of the accordion items.
   *  @default "vertical"
   */
  orientation?: "horizontal" | "vertical" | undefined
  /**
   * Whether closed items stay searchable with the browser's find-in-page.
   * Uses `hidden="until-found"`, and expands an item when a match is found inside it.
   */
  hiddenUntilFound?: boolean | undefined
}

type PropsWithDefault = "multiple" | "collapsible" | "orientation"

export type AccordionSchema = {
  state: "idle" | "focused"
  props: AccordionProps
  defaultPropKey: PropsWithDefault
  context: {
    value: string[]
    focusedValue: string | null
  }
  refs: {
    syncFrame: AnimationFrame
  }
  action: string
  guard: string
  effect: string
  event: EventObject
}

export type AccordionService = Service<AccordionSchema>

export type AccordionMachine = Machine<AccordionSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ItemProps {
  /**
   * The value of the accordion item.
   */
  value: string
  /**
   * Whether the accordion item is disabled.
   */
  disabled?: boolean | undefined
}

export interface ItemState {
  /**
   * Whether the accordion item is expanded.
   */
  expanded: boolean
  /**
   * Whether the accordion item is focused.
   */
  focused: boolean
  /**
   * Whether the accordion item is disabled.
   */
  disabled: boolean
}

export interface AccordionApi<T extends PropTypes = PropTypes> {
  /**
   * The value of the focused accordion item.
   */
  focusedValue: string | null
  /**
   * The value of the accordion
   */
  value: string[]
  /**
   * Sets the value of the accordion
   */
  setValue: (value: string[], reason?: ValueChangeReason) => void
  /**
   * Returns the state of an accordion item.
   */
  getItemState: (props: ItemProps) => ItemState

  getRootProps: () => T["element"]
  getItemProps: (props: ItemProps) => T["element"]
  /**
   * Returns props for the item heading wrapper around the trigger.
   * Render this as a heading element (e.g. `h3`) per the WAI-ARIA accordion pattern.
   */
  getItemHeaderProps: (props: ItemProps) => T["element"]
  getItemContentProps: (props: ItemProps) => T["element"]
  getItemTriggerProps: (props: ItemProps) => T["button"]
  getItemIndicatorProps: (props: ItemProps) => T["element"]
}
