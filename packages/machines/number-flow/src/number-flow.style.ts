import type { Params } from "@zag-js/core"
import type { Style } from "@zag-js/types"
import type { NumberFlowSchema } from "./number-flow.types"
import type { SegmentPresence } from "./utils/segments"
import { getSpinTiming, getTransformTiming } from "./utils/timing"

type Ctx = Params<NumberFlowSchema>

export function getRootStyle({ prop }: Pick<Ctx, "prop">): Style {
  const spinTiming = getSpinTiming(prop("spinTiming"))
  const transformTiming = getTransformTiming(prop("transformTiming"))

  return {
    display: "inline-flex",
    alignItems: "baseline",
    contain: "layout style paint",
    "--spin-duration": spinTiming.duration,
    "--spin-easing": spinTiming.easing,
    "--transform-duration": transformTiming.duration,
    "--transform-easing": transformTiming.easing,
    "--stagger": spinTiming.stagger,
  }
}

// Animates width without measuring
const SEGMENT_TRANSITION =
  "grid-template-columns var(--transform-duration) var(--transform-easing), opacity calc(var(--transform-duration) / 2) ease-out"

function getSegmentStyle(presence: SegmentPresence | undefined): Style {
  const hidden = presence === "entering" || presence === "exiting"
  return {
    display: "inline-grid",
    gridTemplateColumns: hidden ? "minmax(0, 0fr)" : "minmax(0, 1fr)",
    opacity: hidden ? 0 : 1,
    transition: SEGMENT_TRANSITION,
  }
}

export function getDigitStyle(presence: SegmentPresence | undefined): Style {
  return {
    ...getSegmentStyle(presence),
    position: "relative",
    overflow: "hidden",
    height: "1lh",
    fontVariantNumeric: "tabular-nums",
  }
}

export function getSymbolStyle(presence: SegmentPresence | undefined): Style {
  return {
    ...getSegmentStyle(presence),
    overflowX: "clip",
    whiteSpace: "pre",
  }
}

// A longhand after a `var()` shorthand breaks it in Chromium
export const DIGIT_TRACK_TRANSITION =
  "transform var(--spin-duration) var(--spin-easing) calc(var(--place-index) * var(--stagger, 0ms))"

export const getTrackTransform = (counter: number) => `translateY(${-counter}lh)`

export function getDigitTrackStyle(placeIndex: number, counter: number): Style {
  return {
    display: "flex",
    flexDirection: "column",
    transform: getTrackTransform(counter),
    "--place-index": placeIndex,
    transition: DIGIT_TRACK_TRANSITION,
  }
}

export function getDigitCellStyle(): Style {
  return {
    height: "1lh",
  }
}
