import { Timeout } from "@zag-js/dom-query"

/** A one-shot timer that keeps the time already spent across a pause */
export class Countdown {
  static create() {
    return new Countdown()
  }

  private timeout = Timeout.create()
  private startedAt = 0
  private elapsed = 0

  /** Runs `fn` once `delay` is used up, counting the time spent before the last pause */
  resume(delay: number, fn: VoidFunction) {
    this.startedAt = Date.now()
    this.timeout.start(Math.max(0, delay - this.elapsed), fn)
  }

  pause() {
    if (!this.timeout.isActive()) return
    this.timeout.cancel()
    this.elapsed += Date.now() - this.startedAt
  }

  /** Forgets the time spent, so the next `resume` waits the full delay */
  reset() {
    this.elapsed = 0
  }

  clear() {
    this.timeout.cancel()
    this.elapsed = 0
  }
}
