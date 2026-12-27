import type { NestedDrawerSnapshot } from "./utils/nested-metrics"

class DrawerRegistry {
  private readonly drawers = new Map<string, () => number>()
  private readonly swipingIds = new Set<string>()
  private readonly swipeProgress = new Map<string, number>()
  private readonly listeners = new Set<() => void>()

  notify() {
    this.listeners.forEach((fn) => fn())
  }

  register(id: string, getHeight: () => number) {
    this.drawers.set(id, getHeight)
    this.notify()
  }

  unregister(id: string) {
    this.swipingIds.delete(id)
    this.swipeProgress.delete(id)
    if (!this.drawers.delete(id)) return
    this.notify()
  }

  setSwiping(id: string, swiping: boolean) {
    const changed = swiping ? !this.swipingIds.has(id) : this.swipingIds.has(id)
    if (!changed && swiping) return

    if (swiping) {
      this.swipingIds.add(id)
    } else {
      this.swipingIds.delete(id)
      this.swipeProgress.delete(id)
    }

    this.notify()
  }

  setSwipeProgress(id: string, progress: number) {
    this.swipeProgress.set(id, progress)
    this.notify()
  }

  /** Describes the drawers in front of this one */
  getSnapshot(id: string): Omit<NestedDrawerSnapshot, "height"> | undefined {
    const ids = [...this.drawers.keys()]
    const index = ids.indexOf(id)
    if (index === -1) return

    const inFront = ids.slice(index + 1).reverse()
    const swipingId = inFront.find((key) => this.swipingIds.has(key))

    return {
      count: inFront.length,
      frontmostHeight: this.drawers.get(inFront[0])?.() ?? 0,
      swiping: swipingId != null,
      swipeProgress: swipingId != null ? (this.swipeProgress.get(swipingId) ?? 0) : 0,
    }
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }
}

export const drawerRegistry = new DrawerRegistry()
