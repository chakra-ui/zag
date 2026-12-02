import { trapFocus, type TrapFocusOptions } from "@zag-js/dom-query/focus-trap"
import { type Accessor, createTrackedEffect } from "solid-js"

type FocusTrapOptions = TrapFocusOptions & { enabled?: boolean }

export function useFocusTrap(
  el: Accessor<HTMLElement | undefined | null>,
  options: Accessor<FocusTrapOptions> = () => ({}),
) {
  createTrackedEffect(() => {
    const { enabled = true, ...trapOptions } = options()
    if (!enabled) return
    const node = el()
    if (!node) return

    const cleanup = trapFocus(node, trapOptions)

    return cleanup
  })
}
