import { moveRange, resizeRange } from "./edit"
import type { RangeEdge, RangeResult, RangeRules, RangeValue } from "./types"

export interface RangeStep {
  /** Move the whole range, or resize one edge */
  type: "move" | "resize"
  /** The edge a resize moves. Default: `end` */
  edge?: RangeEdge | undefined
  /** Back or forward along the track */
  direction: 1 | -1
}

/**
 * Moves a range, or one of its edges, by one `step` of the rules, like an arrow key or a stepper button would.
 */
export function stepRange(range: RangeValue, step: RangeStep, rules: RangeRules = {}): RangeResult {
  const delta = step.direction * (rules.step ?? 1)
  if (step.type === "move") return moveRange(range, range.start + delta, rules)

  const edge = step.edge ?? "end"
  return resizeRange(range, edge, range[edge] + delta, rules)
}
