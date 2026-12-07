import { createMachine, memo } from "@zag-js/core"
import { AnimationFrameInterval, raf } from "@zag-js/dom-query"
import { clampValue } from "@zag-js/utils/number"
import type { TimerSchema } from "./timer.types"
import { formatTime, getNextMs, getTargetMs, hasReached, msToTime, toPercent, validateProps } from "./timer.utils"

export const machine = createMachine<TimerSchema>({
  props({ props }) {
    validateProps(props)
    return {
      interval: 1000,
      startMs: 0,
      ...props,
    }
  },

  initialState({ prop }) {
    return prop("autoStart") ? "running" : "idle"
  },

  context({ prop, bindable }) {
    return {
      currentMs: bindable(() => ({
        defaultValue: prop("startMs"),
      })),
    }
  },

  watch({ track, send, prop }) {
    track([() => prop("startMs")], () => {
      send({ type: "RESTART" })
    })
  },

  on: {
    RESTART: {
      target: "running:temp",
      actions: ["resetTime"],
    },
  },

  computed: {
    time: ({ context }) => msToTime(context.get("currentMs")),
    formattedTime: ({ computed }) => formatTime(computed("time")),
    progress: memo(
      ({ context, prop }) => [context.get("currentMs"), prop("startMs"), getTargetMs(prop)],
      ([currentMs, startMs, targetMs]) => {
        if (targetMs == null) return 0
        return clampValue(toPercent(currentMs, startMs, targetMs), 0, 1)
      },
    ),
  },

  states: {
    idle: {
      on: {
        START: [
          {
            // A finished timer starts over
            guard: "hasReachedTarget",
            target: "running",
            actions: ["resetTime"],
          },
          {
            target: "running",
          },
        ],
        RESET: {
          actions: ["resetTime"],
        },
      },
    },

    "running:temp": {
      effects: ["waitForNextTick"],
      on: {
        CONTINUE: {
          target: "running",
        },
      },
    },

    running: {
      effects: ["keepTicking"],
      on: {
        PAUSE: {
          target: "paused",
        },
        TICK: [
          {
            guard: "willReachTarget",
            target: "idle",
            actions: ["updateTime", "invokeOnTick", "invokeOnComplete"],
          },
          {
            actions: ["updateTime", "invokeOnTick"],
          },
        ],
        RESET: {
          target: "idle",
          actions: ["resetTime"],
        },
      },
    },
    paused: {
      on: {
        RESUME: {
          target: "running",
        },
        RESET: {
          target: "idle",
          actions: ["resetTime"],
        },
      },
    },
  },

  implementations: {
    effects: {
      keepTicking({ prop, send }) {
        const interval = AnimationFrameInterval.create()
        interval.start(prop("interval"), (deltaMs) => send({ type: "TICK", deltaMs }))
        return interval.cancel
      },
      waitForNextTick({ send }) {
        return raf(() => send({ type: "CONTINUE" }))
      },
    },

    actions: {
      updateTime({ context, prop, event }) {
        context.set("currentMs", getNextMs(context.get("currentMs"), event.deltaMs, prop))
      },
      resetTime({ context, prop }) {
        context.set("currentMs", prop("startMs") ?? 0)
      },
      invokeOnTick({ context, prop, computed }) {
        prop("onTick")?.({
          value: context.get("currentMs"),
          time: computed("time"),
          formattedTime: computed("formattedTime"),
        })
      },
      invokeOnComplete({ prop }) {
        prop("onComplete")?.()
      },
    },

    guards: {
      hasReachedTarget: ({ context, prop }) => hasReached(context.get("currentMs"), prop),
      willReachTarget: ({ context, prop, event }) =>
        hasReached(getNextMs(context.get("currentMs"), event.deltaMs, prop), prop),
    },
  },
})
