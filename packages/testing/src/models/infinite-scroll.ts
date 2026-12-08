import { Model, partSelector } from "../model"

const sentinel = partSelector("infinite-scroll", "sentinel")
const indicator = partSelector("infinite-scroll", "indicator")

export type InfiniteScrollStatus = "idle" | "loading" | "complete"
export type InfiniteScrollIndicatorType = "loading" | "complete"

/**
 * Drives an infinite scroll. It's rooted at the sentinel; the list and its scroll container belong to the app, so
 * scrolling stays in the test
 */
export class InfiniteScrollModel extends Model {
  static readonly anchor = sentinel
  readonly component = "InfiniteScroll"

  get sentinel() {
    return this.find({ from: this.root(), name: "sentinel", css: sentinel, self: true })
  }

  /** The nearest element around the sentinel that holds the indicators */
  get container() {
    return this.closest({ from: this.sentinel, name: "container", css: `:has(${indicator})` })
  }

  get indicators() {
    return this.find({ from: this.container, name: "indicators", css: indicator })
  }

  indicator(type: InfiniteScrollIndicatorType) {
    return this.find({ from: this.container, name: `indicator(${type})`, css: `${indicator}[data-type="${type}"]` })
  }

  protected parts() {
    return { sentinel: this.sentinel, indicators: this.indicators }
  }

  // Grabbers

  /** The status the indicators carry in `data-state`, or `null` without indicators */
  async grabStatus(): Promise<InfiniteScrollStatus | null> {
    const el = await this.first(this.indicators)
    return (el?.attrs["data-state"] as InfiniteScrollStatus | undefined) ?? null
  }

  // Assertions

  seeStatus(status: InfiniteScrollStatus) {
    return this.see({
      name: "seeStatus",
      args: [status],
      check: async () => {
        const actual = await this.grabStatus()
        return { pass: actual === status, actual: `status is ${actual}` }
      },
    })
  }

  dontSeeStatus(status: InfiniteScrollStatus) {
    return this.see({
      name: "dontSeeStatus",
      args: [status],
      check: async () => {
        const actual = await this.grabStatus()
        return { pass: actual != null && actual !== status, actual: `status is ${actual}` }
      },
    })
  }

  seeIndicator(type: InfiniteScrollIndicatorType) {
    return this.see({
      name: "seeIndicator",
      args: [type],
      check: async () => ({ pass: !!(await this.first(this.indicator(type)))?.visible, actual: "indicator is hidden" }),
    })
  }

  dontSeeIndicator(type: InfiniteScrollIndicatorType) {
    return this.see({
      name: "dontSeeIndicator",
      args: [type],
      check: async () => ({ pass: !(await this.first(this.indicator(type)))?.visible, actual: "indicator is visible" }),
    })
  }
}
