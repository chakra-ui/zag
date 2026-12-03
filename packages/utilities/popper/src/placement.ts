import type { Placement } from "@floating-ui/dom"
import type { PlacementAlign, PlacementSide } from "./types"

export function isValidPlacement(v: string): v is Placement {
  return /^(?:top|bottom|left|right)(?:-(?:start|end))?$/.test(v)
}

interface PlacementDetails {
  side: PlacementSide | undefined
  align: PlacementAlign | undefined
  hasAlign: boolean
}

/** The side and alignment of a placement. Without `-start` or `-end`, it's centered */
export function getPlacementDetails(placement: Placement | undefined): PlacementDetails {
  if (!placement) return { side: undefined, align: undefined, hasAlign: false }
  const [side, align] = placement.split("-") as [PlacementSide, PlacementAlign | undefined]
  return { side, align: align ?? "center", hasAlign: align != null }
}

export function getPlacementSide(placement: Placement): PlacementSide {
  return placement.split("-")[0] as PlacementSide
}
