import type { BindableContext, BindableRefs, PropFn, Scope } from "@zag-js/core"
import { Timeout, type TimeoutWindow } from "@zag-js/dom-query"
import type { NavigationMenuSchema } from "./navigation-menu.types"

interface SetCloseTimeoutOptions {
  refs: BindableRefs<NavigationMenuSchema>
  context: BindableContext<NavigationMenuSchema>
  prop: PropFn<NavigationMenuSchema>
  scope: Scope
}

export function setCloseTimeout({ refs, context, prop, scope }: SetCloseTimeoutOptions) {
  refs.get("closeTimeout").start(prop("closeDelay"), () => context.set("value", ""), scope.getWin())
}

interface SetOpenTimeoutOptions {
  refs: BindableRefs<NavigationMenuSchema>
  value: string
  delay: number
  fn: VoidFunction
  win: TimeoutWindow
}

export function setOpenTimeout({ refs, value, delay, fn, win }: SetOpenTimeoutOptions) {
  clearOpenTimeout(refs, value)
  const timeout = Timeout.create()
  refs.get("openTimeouts").set(value, timeout)
  // `fn` runs one task after the delay
  timeout.start(delay, () => timeout.start(0, fn, win), win)
}

export function clearOpenTimeout(refs: BindableRefs<NavigationMenuSchema>, value: string) {
  const openTimeouts = refs.get("openTimeouts")
  openTimeouts.get(value)?.clear()
  openTimeouts.delete(value)
}

export function clearAllOpenTimeouts(refs: BindableRefs<NavigationMenuSchema>) {
  const openTimeouts = refs.get("openTimeouts")
  openTimeouts.forEach((timeout) => timeout.clear())
  openTimeouts.clear()
}
