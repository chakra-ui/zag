import type { NestedDrawerMetrics } from "../drawer.types"

type NestedDrawerStatus = NestedDrawerMetrics["status"]

export interface NestedDrawerSnapshot {
  count: number
  height: number
  frontmostHeight: number
  swiping: boolean
  swipeProgress: number
}

export interface NestedDrawerEvent {
  /**
   * - `SYNC`: something in the stack changed
   * - `WAIT_END`: what the current status waits for is done
   */
  type: "SYNC" | "WAIT_END"
  snapshot: NestedDrawerSnapshot
}

export const initialNestedMetrics: NestedDrawerMetrics = {
  status: "idle",
  open: false,
  count: 0,
  height: 0,
  frontmostHeight: 0,
  swiping: false,
  swipeProgress: 0,
}

function getNextStatus(status: NestedDrawerStatus, event: NestedDrawerEvent): NestedDrawerStatus {
  const covered = event.snapshot.count > 0
  const waited = event.type === "WAIT_END"

  switch (status) {
    case "idle":
      return covered ? "covering" : "idle"
    case "covering":
      if (!covered) return "settling"
      return waited ? "covered" : "covering"
    case "covered":
      return covered ? "covered" : "settling"
    case "settling":
      if (covered) return "covered"
      return waited ? "idle" : "settling"
  }
}

/** The drawer's own height. Unless idle, it can be sized to match another drawer, so it's the last one it had. */
export function getOwnHeight(status: NestedDrawerStatus, prevHeight: number, measuredHeight: number) {
  return status === "idle" ? measuredHeight : prevHeight || measuredHeight
}

export function nestedMetricsReducer(prev: NestedDrawerMetrics, event: NestedDrawerEvent): NestedDrawerMetrics {
  const { snapshot } = event
  const status = getNextStatus(prev.status, event)
  const height = getOwnHeight(status, prev.height, snapshot.height)

  // A drawer that just opened has no height until it's shown
  const frontmostHeight = snapshot.count > 0 ? snapshot.frontmostHeight || prev.frontmostHeight : height

  return { ...snapshot, status, height, frontmostHeight, open: status === "covered" && frontmostHeight > 0 }
}
