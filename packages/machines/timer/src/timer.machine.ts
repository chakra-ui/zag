import { createMachine, memo } from "@zag-js/core"
import { clampValue, setRafInterval, setRafTimeout } from "@zag-js/utils"
import type { TimerSchema } from "./timer.types"
import { formatTime, getNextMs, hasReached, msToTime, toPercent, validateProps } from "./timer.utils"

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
    progressPercent: memo(
      ({ context, prop }) => [context.get("currentMs"), prop("targetMs"), prop("startMs"), prop("countdown")],
      ([currentMs, targetMs = 0, startMs, countdown]) => {
        const percent = countdown ? toPercent(currentMs, targetMs, startMs) : toPercent(currentMs, startMs, targetMs)
        return clampValue(percent, 0, 1)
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
            guard: "isFinalTick",
            target: "idle",
            actions: ["tick", "invokeOnComplete"],
          },
          {
            actions: ["tick"],
          },
        ],
        RESET: {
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
        return setRafInterval(({ deltaMs }) => {
          send({ type: "TICK", deltaMs })
        }, prop("interval"))
      },
      waitForNextTick({ send }) {
        return setRafTimeout(() => {
          send({ type: "CONTINUE" })
        }, 0)
      },
    },

    actions: {
      tick({ context, prop, event }) {
        const value = getNextMs(context.get("currentMs"), event.deltaMs, prop)
        context.set("currentMs", value)
        // Use `value` here, `context` can still hold the previous time
        const time = msToTime(value)
        prop("onTick")?.({ value, time, formattedTime: formatTime(time) })
      },
      resetTime({ context, prop }) {
        context.set("currentMs", prop("startMs") ?? 0)
      },
      invokeOnComplete({ prop }) {
        prop("onComplete")?.()
      },
    },

    guards: {
      hasReachedTarget: ({ context, prop }) => hasReached(context.get("currentMs"), prop),
      isFinalTick: ({ context, prop, event }) =>
        hasReached(getNextMs(context.get("currentMs"), event.deltaMs, prop), prop),
    },
  },
})
