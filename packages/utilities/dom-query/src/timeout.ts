import type { FrameWindow } from "./raf"

export type TimeoutWindow = Pick<Window, "setTimeout" | "clearTimeout">

/** Each window has its own clock */
type FrameTimerWindow = FrameWindow & Pick<Window, "performance">

/** A `setTimeout` with one pending call. Starting again replaces the pending call. */
export class Timeout {
  static create() {
    return new Timeout()
  }

  private id: number | null = null
  private win: TimeoutWindow = globalThis

  start(delay: number, fn: VoidFunction, win: TimeoutWindow = globalThis) {
    this.cancel()
    this.win = win
    this.id = win.setTimeout(() => {
      this.id = null
      fn()
    }, delay)
  }

  isActive() {
    return this.id !== null
  }

  cancel = () => {
    if (this.id === null) return
    this.win.clearTimeout(this.id)
    this.id = null
  }
}

interface StartTimeoutOptions {
  delay: number
  fn: VoidFunction
  win?: TimeoutWindow | undefined
}

/** Runs `fn` after `delay`. Returns a function that cancels it */
export function startTimeout({ delay, fn, win }: StartTimeoutOptions) {
  const timeout = Timeout.create()
  timeout.start(delay, fn, win)
  return timeout.cancel
}

/**
 * A timeout measured on animation frames, so it never fires while the tab is hidden.
 * Use it for timing the user should see, like a toast's duration.
 */
export class AnimationFrameTimeout {
  static create() {
    return new AnimationFrameTimeout()
  }

  private id: number | null = null
  private win: FrameTimerWindow = globalThis

  start(delay: number, fn: VoidFunction, win: FrameTimerWindow = globalThis) {
    this.cancel()
    this.win = win
    const startMs = win.performance.now()
    const tick = (now: number) => {
      if (now - startMs < delay) {
        this.id = win.requestAnimationFrame(tick)
        return
      }
      this.id = null
      fn()
    }
    this.id = win.requestAnimationFrame(tick)
  }

  isActive() {
    return this.id !== null
  }

  cancel = () => {
    if (this.id === null) return
    this.win.cancelAnimationFrame(this.id)
    this.id = null
  }
}

/** An interval measured on animation frames, so it never fires while the tab is hidden */
export class AnimationFrameInterval {
  static create() {
    return new AnimationFrameInterval()
  }

  private id: number | null = null
  private win: FrameTimerWindow = globalThis

  /** Calls `fn` with the time since the previous call */
  start(interval: number, fn: (deltaMs: number) => void, win: FrameTimerWindow = globalThis) {
    this.cancel()
    this.win = win
    let startMs = win.performance.now()
    const tick = (now: number) => {
      // Schedule first, so `fn` can cancel
      this.id = win.requestAnimationFrame(tick)
      const deltaMs = now - startMs
      if (deltaMs < interval) return
      // Keep the remainder so the ticks don't drift
      startMs = interval > 0 ? now - (deltaMs % interval) : now
      fn(deltaMs)
    }
    this.id = win.requestAnimationFrame(tick)
  }

  isActive() {
    return this.id !== null
  }

  cancel = () => {
    if (this.id === null) return
    this.win.cancelAnimationFrame(this.id)
    this.id = null
  }
}

/**
 * A microtask with one pending call. Requests made before it runs share it, so a burst of observer callbacks does the
 * work once, still before the browser paints. The latest request's function runs.
 */
export class Microtask {
  static create() {
    return new Microtask()
  }

  private pending: VoidFunction | null = null

  request(fn: VoidFunction) {
    const queued = this.pending !== null
    this.pending = fn
    if (queued) return

    queueMicrotask(() => {
      const pending = this.pending
      this.pending = null
      pending?.()
    })
  }

  isActive() {
    return this.pending !== null
  }

  cancel = () => {
    this.pending = null
  }
}
