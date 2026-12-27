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

export function nestedMetricsReducer(prev: NestedDrawerMetrics, event: NestedDrawerEvent): NestedDrawerMetrics {
  const { snapshot } = event
  const status = getNextStatus(prev.status, event)

  // Unless idle, the content can be sized to match the drawer in front, so its own height is the last one it had
  const height = status === "idle" ? snapshot.height : prev.height || snapshot.height

  // A drawer that just opened has no height until it's shown
  const frontmostHeight = snapshot.frontmostHeight || prev.frontmostHeight

  return { ...snapshot, status, height, frontmostHeight, open: status === "covered" && frontmostHeight > 0 }
}
