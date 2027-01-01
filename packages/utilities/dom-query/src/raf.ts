/** Where to ask for frames. A popup needs its own window, since the frames of a hidden page are paused */
export type FrameWindow = Pick<Window, "requestAnimationFrame" | "cancelAnimationFrame">

export class AnimationFrame {
  static create() {
    return new AnimationFrame()
  }

  private id: number | null = null
  private win: FrameWindow = globalThis
  private fn_cleanup: VoidFunction | undefined | void

  request(fn?: VoidFunction | (() => VoidFunction), win: FrameWindow = globalThis) {
    this.cancel()
    this.win = win
    this.id = win.requestAnimationFrame(() => {
      this.id = null
      this.fn_cleanup = fn?.()
    })
  }

  cancel() {
    if (this.id !== null) {
      this.win.cancelAnimationFrame(this.id)
      this.id = null
    }
    this.fn_cleanup?.()
    this.fn_cleanup = undefined
  }

  isActive() {
    return this.id !== null
  }

  cleanup = () => {
    this.cancel()
  }
}

export function raf(fn: VoidFunction | (() => VoidFunction), win?: FrameWindow) {
  const frame = AnimationFrame.create()
  frame.request(fn, win)
  return frame.cleanup
}

export function nextTick(fn: VoidFunction, win: FrameWindow = globalThis) {
  const set = new Set<VoidFunction>()
  function raf(fn: VoidFunction) {
    const id = win.requestAnimationFrame(fn)
    set.add(() => win.cancelAnimationFrame(id))
  }
  raf(() => raf(fn))
  return function cleanup() {
    set.forEach((fn) => fn())
  }
}

export function queueBeforeEvent(el: EventTarget, type: string, cb: () => void) {
  const cancelTimer = raf(() => {
    el.removeEventListener(type, exec, true)
    cb()
  })
  const exec = () => {
    cancelTimer()
    cb()
  }
  el.addEventListener(type, exec, { once: true, capture: true })
  return cancelTimer
}
