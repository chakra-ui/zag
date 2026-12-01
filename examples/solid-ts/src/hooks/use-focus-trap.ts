import { trapFocus, type TrapFocusOptions } from "@zag-js/dom-query/focus-trap"
import { type Accessor, createTrackedEffect } from "solid-js"

export function useFocusTrap(
  el: Accessor<HTMLElement | undefined | null>,
  options: TrapFocusOptions & { enabled?: boolean } = {},
) {
  const { enabled = true, ...trapOptions } = options

  createTrackedEffect(() => {
    if (!enabled) return
    const node = el()
    if (!node) return

    const cleanup = trapFocus(node, trapOptions)

    return cleanup
  })
}
