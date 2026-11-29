import { raf } from "../raf"
import { walkTreeOutside } from "./walk-tree-outside"

type MaybeElement = HTMLElement | null
type Targets = Array<MaybeElement>
type TargetsOrFn = Targets | (() => Targets)

export interface InertOutsideOptions {
  /** Wait a frame so portalled targets are in the DOM. Defaults to `true` */
  defer?: boolean | undefined
}

const supportsInert = () => typeof HTMLElement !== "undefined" && "inert" in HTMLElement.prototype

/** Makes everything outside `targets` inert (`aria-hidden` without support). Returns the cleanup */
export function inertOutside(targetsOrFn: TargetsOrFn, options: InertOutsideOptions = {}) {
  const { defer = true } = options
  const func = defer ? raf : (fn: VoidFunction): VoidFunction | undefined => void fn()
  const cleanups: (VoidFunction | undefined)[] = []
  cleanups.push(
    func(() => {
      const targets = typeof targetsOrFn === "function" ? targetsOrFn() : targetsOrFn
      const elements = targets.filter(Boolean) as HTMLElement[]
      if (elements.length === 0) return
      cleanups.push(
        walkTreeOutside(elements, {
          parentNode: elements[0].ownerDocument.body,
          markerName: "data-inert-outside",
          attribute: supportsInert() ? "inert" : "aria-hidden",
        }),
      )
    }),
  )
  return () => {
    cleanups.forEach((fn) => fn?.())
  }
}
