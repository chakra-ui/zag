export interface TimerBaseContext {
  startMs: number
  deltaMs: number
}

interface TimerContext extends TimerBaseContext {
  now: number
}

export type TimerContextFn = (ctx: TimerContext) => boolean | void

/** Where to ask for frames. A popup needs its own window, since the frames of a hidden page are paused */
export type TimerWindow = Pick<Window, "requestAnimationFrame" | "cancelAnimationFrame" | "performance">

export class Timer {
  private frameId: number | null = null
  private pausedAtMs: number | null = null
  private context: TimerContext

  constructor(
    private readonly onTick: TimerContextFn,
    private readonly win: TimerWindow = globalThis,
  ) {
    this.context = { now: 0, startMs: this.currentTime(), deltaMs: 0 }
  }

  // Frame timestamps use the clock of their window
  private currentTime() {
    return this.win.performance.now()
  }

  private cancelFrame = () => {
    if (this.frameId === null) return
    this.win.cancelAnimationFrame(this.frameId)
    this.frameId = null
  }

  setStartMs = (startMs: number) => {
    this.context.startMs = startMs
  }

  get elapsedMs(): number {
    if (this.pausedAtMs !== null) {
      return this.pausedAtMs - this.context.startMs
    }
    return this.currentTime() - this.context.startMs
  }

  start = () => {
    if (this.frameId !== null) return

    const now = this.currentTime()
    if (this.pausedAtMs !== null) {
      this.context.startMs += now - this.pausedAtMs
      this.pausedAtMs = null
    } else {
      this.context.startMs = now
    }

    this.frameId = this.win.requestAnimationFrame(this.#tick)
  }

  pause = () => {
    if (this.frameId === null) return
    this.cancelFrame()
    this.pausedAtMs = this.currentTime()
  }

  stop = () => {
    if (this.frameId === null) return
    this.cancelFrame()
    this.pausedAtMs = null
  }

  #tick = (now: number) => {
    this.context.now = now
    this.context.deltaMs = now - this.context.startMs

    const frameId = this.frameId
    const shouldContinue = this.onTick(this.context)

    // `onTick` stopped, paused or restarted the timer
    if (this.frameId !== frameId) return

    if (shouldContinue === false) {
      this.stop()
      return
    }

    this.frameId = this.win.requestAnimationFrame(this.#tick)
  }
}

export function setRafInterval(fn: (ctx: TimerBaseContext) => void, intervalMs: number, win?: TimerWindow) {
  const timer = new Timer(({ now, deltaMs }) => {
    if (deltaMs >= intervalMs) {
      const startMs = intervalMs > 0 ? now - (deltaMs % intervalMs) : now
      timer.setStartMs(startMs)
      fn({ startMs, deltaMs })
    }
  }, win)

  timer.start()
  return () => timer.stop()
}

export function setRafTimeout(fn: () => void, delayMs: number, win?: TimerWindow) {
  const timer = new Timer(({ deltaMs }) => {
    if (deltaMs >= delayMs) {
      fn()
      return false
    }
  }, win)

  timer.start()
  return () => timer.stop()
}
