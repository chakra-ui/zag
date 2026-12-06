import { createMachine, type Params } from "@zag-js/core"
import {
  addDomEvent,
  addGlobalEvent,
  AnimationFrame,
  getEventTarget,
  raf,
  Timeout,
  trackPrefersReducedMotion,
} from "@zag-js/dom-query"
import * as dom from "./number-flow.dom"
import type { NumberFlowSchema } from "./number-flow.types"
import { getPresenceCounters, mergeSegments, settleSegments } from "./utils/presence"
import {
  computeCounters,
  getCycles,
  getPlaceOrder,
  getRenderResult,
  isDigitSegment,
  normalizeCounter,
  stableOptionsKey,
  type Segment,
} from "./utils/segments"
import { getExitTimeoutMs, getSpinTimeoutMs } from "./utils/timing"

type Ctx = Params<NumberFlowSchema>

export const machine = createMachine<NumberFlowSchema>({
  props({ props }) {
    return {
      locale: "en-US",
      value: 0,
      spinMode: "auto",
      spinTiming: {},
      transformTiming: {},
      "aria-live": "off",
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  refs() {
    return {
      counters: new Map<number, number>(),
      trackEls: new Map<number, HTMLElement>(),
      previousValue: 0,
      spinningPlaces: [],
      pendingPlaces: new Set<number>(),
      reducedMotion: false,
      trend: "none",
      presenceFrame: AnimationFrame.create(),
      presenceTimer: Timeout.create(),
      writeFrame: AnimationFrame.create(),
      enterFrame: AnimationFrame.create(),
    }
  },

  context({ prop, bindable }) {
    return {
      structuralKey: bindable<string>(() => ({ defaultValue: "" })),
      announcedValueText: bindable<string>(() => ({ defaultValue: "" })),
      // Seeded so the server render has segments
      segments: bindable<Segment[]>(() => ({
        defaultValue: render(prop, prop("value")).segments,
      })),
    }
  },

  computed: {
    result: ({ prop }) => render(prop, prop("value")),
  },

  entry: ["initialize"],

  exit: ["cancelScheduledWrites", "cancelPresenceTimers"],

  effects: ["trackReducedMotionPreference", "trackExitTransitions"],

  watch({ context, prop, track, action, send }) {
    track(
      [
        () => prop("value"),
        () => stableOptionsKey(prop("locale"), prop("formatOptions")),
        () => prop("prefix"),
        () => prop("suffix"),
      ],
      () => {
        send({ type: "VALUE.CHANGE" })
      },
    )
    track([() => context.get("structuralKey")], () => {
      action(["cacheTrackEls"])
    })
  },

  on: {
    "SEGMENTS.ENTER": {
      actions: ["enterSegments"],
    },
    "SEGMENTS.EXITED": {
      actions: ["removeExitedSegments"],
    },
  },

  states: {
    idle: {
      on: {
        "VALUE.CHANGE": [
          {
            guard: "shouldReduceMotion",
            actions: ["snapToValue"],
          },
          {
            target: "spinning",
            actions: ["startSpin"],
          },
        ],
      },
    },
    spinning: {
      effects: ["trackSpinEnd"],
      on: {
        "VALUE.CHANGE": [
          {
            guard: "shouldReduceMotion",
            target: "idle",
            actions: ["snapToValue"],
          },
          // Re-enter to restart the fallback timeout
          {
            reenter: true,
            actions: ["startSpin"],
          },
        ],
        "SPIN.END": {
          target: "idle",
          actions: ["endSpin"],
        },
      },
    },
  },

  implementations: {
    guards: {
      shouldReduceMotion: ({ refs }) => refs.get("reducedMotion"),
    },

    actions: {
      initialize({ context, computed, refs, prop }) {
        const result = computed("result")
        context.set("structuralKey", result.signature)
        context.set("announcedValueText", result.valueText)

        // Middle cycle leaves headroom both ways
        const cycles = getCycles(prop("spinMode"))
        const counters = new Map<number, number>()

        for (const segment of result.segments) {
          if (isDigitSegment(segment)) {
            counters.set(segment.place, normalizeCounter(segment.digit, cycles))
          }
        }

        refs.set("counters", counters)
        refs.set("previousValue", prop("value"))
      },

      cacheTrackEls({ scope, refs }) {
        const trackEls = new Map<number, HTMLElement>()
        for (const el of dom.getDigitTrackEls(scope)) {
          const place = Number(el.dataset.place)
          if (!Number.isNaN(place)) trackEls.set(place, el)
        }
        refs.set("trackEls", trackEls)
      },

      startSpin(params) {
        writeCounters(params, false)
      },

      snapToValue(params) {
        writeCounters(params, true)
      },

      endSpin(params) {
        const { context, computed, refs, prop } = params
        context.set("announcedValueText", computed("result").valueText)

        const cycles = getCycles(prop("spinMode"))
        const normalized = new Map<number, number>()
        for (const [place, counter] of refs.get("counters")) {
          const target = normalizeCounter(counter, cycles)
          normalized.set(place, target)
          const el = getTrackEl(params, place)
          if (!el) continue
          el.style.removeProperty("will-change")
          dom.snapTrack(el, target)
        }
        refs.set("counters", normalized)
        // Forced ends never fire transitionend
        refs.get("pendingPlaces").clear()

        const spinning = refs.get("spinningPlaces")
        refs.set("spinningPlaces", [])
        if (spinning.length > 0) prop("onSpinEnd")?.({ places: spinning })
      },

      cancelScheduledWrites({ refs }) {
        refs.get("writeFrame").cancel()
        refs.get("enterFrame").cancel()
      },

      cancelPresenceTimers({ refs }) {
        refs.get("presenceFrame").cancel()
        refs.get("presenceTimer").cancel()
      },

      enterSegments(params) {
        const { context, refs, prop, scope } = params
        const segments = context.get("segments")
        if (!segments.some((s) => s.presence === "entering")) return

        const counters = refs.get("counters")
        const cycles = getCycles(prop("spinMode"))
        const rolls: number[] = []
        for (const segment of segments) {
          if (segment.presence !== "entering" || !isDigitSegment(segment)) continue
          const target = normalizeCounter(segment.digit, cycles)
          if (counters.get(segment.place) === target) continue
          counters.set(segment.place, target)
          rolls.push(segment.place)
        }

        // Own frame, so it can't replace a pending value write
        refs.get("enterFrame").request(() => {
          for (const place of rolls) {
            const el = getTrackEl(params, place)
            if (el) dom.setTrackTransform(el, counters.get(place)!)
          }
        })

        const committed = segments.map((s) => (s.presence === "entering" ? { ...s, presence: undefined } : s))
        context.set("segments", committed)
      },

      // One segment by key, or all on timeout
      removeExitedSegments({ context, refs, event }) {
        const segments = context.get("segments")
        const isGone = (s: Segment) => s.presence === "exiting" && (event.key == null || s.key === event.key)
        const gone = segments.filter(isGone)
        if (gone.length === 0) return

        for (const segment of gone) {
          if (isDigitSegment(segment)) refs.get("counters").delete(segment.place)
        }
        context.set(
          "segments",
          segments.filter((s) => !isGone(s)),
        )
      },
    },

    effects: {
      trackExitTransitions({ scope, send }) {
        const onTransitionEnd = (event: TransitionEvent) => {
          if (event.propertyName !== "grid-template-columns") return
          const target = getEventTarget<HTMLElement>(event)
          const key = target?.hasAttribute("data-exiting") ? target.dataset.key : undefined
          if (key) send({ type: "SEGMENTS.EXITED", key })
        }
        return addDomEvent(dom.getRootEl(scope), "transitionend", onTransitionEnd)
      },

      trackReducedMotionPreference({ refs, scope }) {
        return trackPrefersReducedMotion(scope.getWin(), (matches) => {
          refs.set("reducedMotion", matches)
        })
      },

      trackSpinEnd({ refs, scope, send, prop }) {
        const doc = scope.getDoc()
        const pending = refs.get("pendingPlaces")

        if (pending.size === 0) {
          return raf(() => send({ type: "SPIN.END" }))
        }

        const onTransitionEnd = (event: TransitionEvent) => {
          if (event.propertyName !== "transform") return
          const target = getEventTarget<Element>(event)
          if (!dom.isDigitTrackEl(scope, target)) return
          const place = Number(target.dataset.place)
          if (Number.isNaN(place)) return
          pending.delete(place)
          if (pending.size === 0) send({ type: "SPIN.END" })
        }
        const onVisibilityChange = () => {
          if (doc.visibilityState === "hidden") send({ type: "SPIN.END" })
        }

        // In case transitionend never fires
        const timeout = Timeout.create()
        const timeoutMs = getSpinTimeoutMs(prop("spinTiming"), refs.get("counters").size)
        timeout.start(timeoutMs, () => send({ type: "SPIN.END" }))

        const cleanups = [
          addDomEvent(dom.getRootEl(scope), "transitionend", onTransitionEnd),
          addGlobalEvent(doc, "visibilitychange", onVisibilityChange),
          timeout.cancel,
        ]

        return () => cleanups.forEach((fn) => fn())
      },
    },
  },
})

/* -----------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------*/

const render = (prop: Ctx["prop"], value: number) =>
  getRenderResult({
    value,
    locale: prop("locale"),
    formatOptions: prop("formatOptions"),
    prefix: prop("prefix"),
    suffix: prop("suffix"),
  })

// Some renderers skip the initial `cacheTrackEls`, so fall back to a query
function getTrackEl({ refs, scope }: Pick<Ctx, "refs" | "scope">, place: number): HTMLElement | undefined {
  const cache = refs.get("trackEls")
  const cached = cache.get(place)
  if (cached?.isConnected) return cached
  const el = dom.getDigitTrackEl(scope, place)
  if (el) cache.set(place, el)
  return el ?? undefined
}

/** Spins, or snaps when `instant`, every digit to the current value */
function writeCounters(
  params: Pick<Ctx, "context" | "computed" | "refs" | "prop" | "scope" | "send">,
  instant: boolean,
) {
  const { context, computed, refs, prop, scope } = params
  const result = computed("result")
  const nextValue = prop("value")
  const previousValue = refs.get("previousValue")
  const previousCounters = refs.get("counters")
  const cycles = getCycles(prop("spinMode"))

  if (result.signature !== context.get("structuralKey")) context.set("structuralKey", result.signature)
  if (instant) context.set("announcedValueText", result.valueText)

  const rolledCounters = instant
    ? new Map(result.segments.filter(isDigitSegment).map((s) => [s.place, normalizeCounter(s.digit, cycles)]))
    : computeCounters({
        previousCounters,
        segments: result.segments,
        previousValue,
        nextValue,
        spinMode: prop("spinMode"),
      })

  const segments = instant ? settleSegments(result.segments) : mergeSegments(context.get("segments"), result.segments)
  const nextCounters = getPresenceCounters(
    segments,
    previousCounters,
    rolledCounters,
    nextValue >= previousValue ? 1 : -1,
  )
  context.set("segments", segments)
  if (!instant) schedulePresence(params, segments)

  const changed = [...nextCounters.keys()].filter(
    (place) => previousCounters.has(place) && previousCounters.get(place) !== nextCounters.get(place),
  )

  refs.set("counters", nextCounters)
  refs.set("previousValue", nextValue)
  if (nextValue !== previousValue) refs.set("trend", nextValue > previousValue ? "up" : "down")

  if (!instant && changed.length > 0) {
    for (const place of changed) getTrackEl(params, place)?.style.setProperty("will-change", "transform")

    // Changes mid-spin continue the same spin
    const spinning = refs.get("spinningPlaces")
    if (spinning.length === 0) prop("onSpinStart")?.({ places: changed })
    refs.set("spinningPlaces", getPlaceOrder([...spinning, ...changed]))

    const pending = new Set(changed)
    for (const place of refs.get("pendingPlaces")) if (nextCounters.has(place)) pending.add(place)
    refs.set("pendingPlaces", pending)
  }

  refs.get("writeFrame").request(() => {
    for (const place of changed) {
      const el = getTrackEl(params, place)
      if (!el) continue
      const counter = nextCounters.get(place)!
      if (instant) dom.snapTrack(el, counter)
      else dom.setTrackTransform(el, counter)
    }
  })
}

// Entering segments need one painted frame at zero width first
function schedulePresence({ refs, prop, send }: Pick<Ctx, "refs" | "prop" | "send">, segments: Segment[]) {
  if (segments.some((s) => s.presence === "entering")) {
    const frame = refs.get("presenceFrame")
    frame.request(() => frame.request(() => send({ type: "SEGMENTS.ENTER" })))
  }

  if (segments.some((s) => s.presence === "exiting")) {
    const timeoutMs = getExitTimeoutMs(prop("transformTiming"))
    refs.get("presenceTimer").start(timeoutMs, () => send({ type: "SEGMENTS.EXITED" }))
  }
}
