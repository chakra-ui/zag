const EMPTY = 0

/** Where to run timers. A popup needs its own window, since the timers of a hidden page are slowed */
export type TimeoutWindow = Pick<Window, "setTimeout" | "clearTimeout">

export class Timeout {
  static create() {
    return new Timeout()
  }

  private id = EMPTY
  private win: TimeoutWindow = globalThis

  /** Runs `fn` after `delay`, clearing any pending call */
  start(delay: number, fn: VoidFunction, win: TimeoutWindow = globalThis) {
    this.clear()
    this.win = win
    this.id = win.setTimeout(() => {
      this.id = EMPTY
      fn()
    }, delay)
  }

  isStarted() {
    return this.id !== EMPTY
  }

  clear = () => {
    if (this.id === EMPTY) return
    this.win.clearTimeout(this.id)
    this.id = EMPTY
  }
}

interface StartTimeoutOptions {
  delay: number
  fn: VoidFunction
  win?: TimeoutWindow | undefined
}

/** Runs `fn` after `delay`. Returns a function that cancels it in the window it started in */
export function startTimeout({ delay, fn, win }: StartTimeoutOptions) {
  const timeout = Timeout.create()
  timeout.start(delay, fn, win)
  return timeout.clear
}
