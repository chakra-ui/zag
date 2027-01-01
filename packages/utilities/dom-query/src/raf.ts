/** A popup needs its own window's frames, since a hidden page's are paused */
export type FrameWindow = Pick<Window, "requestAnimationFrame" | "cancelAnimationFrame">

export class AnimationFrame {
  static create() {
    return new AnimationFrame()
  }

  private id: number | null = null
  private win: FrameWindow = globalThis
  private cleanupFn: VoidFunction | undefined | void

  request(fn?: VoidFunction | (() => VoidFunction), win: FrameWindow = globalThis) {
    this.cancel()
    this.win = win
    this.id = win.requestAnimationFrame(() => {
      this.id = null
      this.cleanupFn = fn?.()
    })
  }

  cancel = () => {
    if (this.id !== null) {
      this.win.cancelAnimationFrame(this.id)
      this.id = null
    }
    this.cleanupFn?.()
    this.cleanupFn = undefined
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

/** Calls `fn` two frames from now, after the next paint */
export function nextTick(fn: VoidFunction, win: FrameWindow = globalThis) {
  const cancels = new Set<VoidFunction>()
  const request = (callback: VoidFunction) => {
    const id = win.requestAnimationFrame(callback)
    cancels.add(() => win.cancelAnimationFrame(id))
  }
  request(() => request(fn))
  return function cleanup() {
    cancels.forEach((cancel) => cancel())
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
