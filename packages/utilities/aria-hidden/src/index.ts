import { hideOthers } from "./aria-hidden"

const raf = (fn: VoidFunction, win: Window = window) => {
  const frameId = win.requestAnimationFrame(() => fn())
  return () => win.cancelAnimationFrame(frameId)
}

type MaybeElement = HTMLElement | null
type Targets = Array<MaybeElement>
type TargetsOrFn = Targets | (() => Targets)

type Options = {
  defer?: boolean | undefined
  /** The window the targets are in */
  win?: Window | undefined
}

export function ariaHidden(targetsOrFn: TargetsOrFn, options: Options = {}) {
  const { defer = true, win } = options
  const func = defer ? (fn: VoidFunction) => raf(fn, win) : (v: any) => v()
  const cleanups: (VoidFunction | undefined)[] = []
  cleanups.push(
    func(() => {
      const targets = typeof targetsOrFn === "function" ? targetsOrFn() : targetsOrFn
      const elements = targets.filter(Boolean) as HTMLElement[]
      if (elements.length === 0) return
      cleanups.push(hideOthers(elements))
    }),
  )
  return () => {
    cleanups.forEach((fn) => fn?.())
  }
}
