import { raf, type FrameWindow } from "../raf"
import { walkTreeOutside, type WalkTreeOutsideCleanup } from "./walk-tree-outside"

type MaybeElement = HTMLElement | null
type Targets = Array<MaybeElement>
type TargetsOrFn = Targets | (() => Targets)

export interface InertOutsideOptions {
  /**
   * Whether to wait a frame before the walk, so portalled targets are in the DOM
   * @default true
   */
  defer?: boolean | undefined
  win?: FrameWindow | undefined
}

const supportsInert = () => typeof HTMLElement !== "undefined" && "inert" in HTMLElement.prototype

export interface InertOutsideCleanup {
  (): void
  /** Re-reads the targets and re-applies */
  refresh: VoidFunction
}

/** Makes everything outside `targets` inert (`aria-hidden` without support). Returns the cleanup */
export function inertOutside(targetsOrFn: TargetsOrFn, options: InertOutsideOptions = {}): InertOutsideCleanup {
  const { defer = true, win } = options
  const readElements = () => {
    const targets = typeof targetsOrFn === "function" ? targetsOrFn() : targetsOrFn
    return targets.filter(Boolean) as HTMLElement[]
  }

  let walk: WalkTreeOutsideCleanup | undefined
  const start = () => {
    const elements = readElements()
    if (elements.length === 0) return
    walk = walkTreeOutside(readElements, {
      parentNode: elements[0].ownerDocument.body,
      attribute: supportsInert() ? "inert" : "aria-hidden",
    })
  }

  const cancel = defer ? raf(start, win) : (start(), undefined)
  return Object.assign(
    () => {
      cancel?.()
      walk?.()
    },
    { refresh: () => walk?.refresh() },
  )
}
