import { dataAttr, visuallyHiddenStyle } from "@zag-js/dom-query"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import type { DigitSegment } from "./utils/segments"
import { parts } from "./number-flow.anatomy"
import * as dom from "./number-flow.dom"
import { getDigitCellStyle, getDigitStyle, getDigitTrackStyle, getRootStyle, getSymbolStyle } from "./number-flow.style"
import type {
  DigitCellProps,
  DigitProps,
  DigitTrackProps,
  NumberFlowApi,
  NumberFlowService,
  RootState,
  SymbolProps,
} from "./number-flow.types"
import { getCycles, getDigitCells, getPlaceOrder, normalizeCounter } from "./utils/segments"

export function connect<T extends PropTypes>(
  service: NumberFlowService,
  normalize: NormalizeProps<T>,
): NumberFlowApi<T> {
  const { context, computed, refs, state, prop, scope } = service

  const result = computed("result")
  const value = prop("value")
  const previousValue = refs.get("previousValue")
  const counters = refs.get("counters")
  const spinning = state.matches("spinning")
  const reducedMotion = refs.get("reducedMotion")
  const ariaLive = prop("aria-live")
  const announces = ariaLive !== "off"

  const places = getPlaceOrder(result.places)
  const placeIndex = new Map(places.map((place, index) => [place, index]))
  const cycles = getCycles(prop("spinMode"))

  // A new digit has no counter yet; show its own glyph
  const restingCounter = (segment: DigitSegment) =>
    counters.get(segment.place) ?? normalizeCounter(segment.digit, cycles)

  // Keeps `data-trend` set for the whole spin
  const trend = value > previousValue ? "up" : value < previousValue ? "down" : refs.get("trend")

  // -----------------------------------------------------------------------------
  // State getters
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return { spinning, trend, reducedMotion }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    value,
    valueText: result.valueText,
    announcedValueText: context.get("announcedValueText"),
    segments: context.get("segments"),
    digitCells: getDigitCells(prop("locale"), cycles),
    spinning,

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        id: dom.getRootId(scope),
        dir: prop("dir"),
        role: announces ? undefined : "img",
        "aria-label": announces ? undefined : result.valueText,
        "data-state": rootState.spinning ? "spinning" : "idle",
        "data-trend": rootState.trend,
        "data-reduced-motion": dataAttr(rootState.reducedMotion),
        style: getRootStyle({ prop }),
      })
    },

    getValueTextProps() {
      return normalize.element({
        ...parts.valueText.attrs(scope.id),
        id: dom.getValueTextId(scope),
        "aria-live": announces ? ariaLive : undefined,
        "aria-atomic": announces ? true : undefined,
        "aria-hidden": announces ? undefined : true,
        style: visuallyHiddenStyle,
      })
    },

    getSymbolProps(props: SymbolProps) {
      const { segment } = props
      return normalize.element({
        ...parts.symbol.attrs(scope.id),
        "aria-hidden": true,
        "data-type": segment.type,
        "data-key": segment.key,
        "data-entering": dataAttr(segment.presence === "entering"),
        "data-exiting": dataAttr(segment.presence === "exiting"),
        dir: prop("dir"),
        style: getSymbolStyle(segment.presence),
      })
    },

    getDigitProps(props: DigitProps) {
      const { segment } = props
      return normalize.element({
        ...parts.digit.attrs(scope.id),
        "aria-hidden": true,
        "data-place": segment.place,
        "data-key": segment.key,
        "data-entering": dataAttr(segment.presence === "entering"),
        "data-exiting": dataAttr(segment.presence === "exiting"),
        dir: prop("dir"),
        style: getDigitStyle(segment.presence),
      })
    },

    getDigitTrackProps(props: DigitTrackProps) {
      const { segment } = props
      const index = placeIndex.get(segment.place) ?? 0

      return normalize.element({
        ...parts.digitTrack.attrs(scope.id),
        "aria-hidden": true,
        "data-place": segment.place,
        dir: prop("dir"),
        style: getDigitTrackStyle(index, restingCounter(segment)),
      })
    },

    getDigitCellProps(props: DigitCellProps) {
      const { segment, cell } = props
      return normalize.element({
        ...parts.digitCell.attrs(scope.id),
        "aria-hidden": true,
        "data-place": segment.place,
        "data-digit": cell.digit,
        dir: prop("dir"),
        style: getDigitCellStyle(),
      })
    },
  }
}
