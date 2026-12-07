import { normalizeProps, useMachine } from "@zag-js/react"
import * as timer from "@zag-js/timer"
import { useId, useState } from "react"
import { LuPause, LuPlay, LuRotateCcw } from "react-icons/lu"
import styles from "../../styles/machines/timer.module.css"
import { NumberView, useNumberFlow } from "./number-flow"
import { Log, Stack } from "./shared"

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

export function useTimer(props: Partial<timer.Props> = {}) {
  const service = useMachine(timer.machine, { id: useId(), ...props })
  return timer.connect(service, normalizeProps)
}

interface DisplayProps {
  api: timer.Api
  parts?: timer.TimePart[]
  labels?: boolean
}

export function Display(props: DisplayProps) {
  const { api, parts = ["hours", "minutes", "seconds"], labels } = props
  return (
    <div className={styles.Area} {...api.getAreaProps()}>
      {parts.map((type, index) => (
        <span key={type} className={styles.Group}>
          {index > 0 && (
            <span className={styles.Separator} {...api.getSeparatorProps()}>
              :
            </span>
          )}
          <span className={styles.Item} {...api.getItemProps({ type })}>
            <span
              className={styles.ItemValue}
              {...api.getItemValueProps({ type })}
            >
              {api.formattedTime[type]}
            </span>
            {labels && (
              <span
                className={styles.ItemLabel}
                {...api.getItemLabelProps({ type })}
              >
                {type}
              </span>
            )}
          </span>
        </span>
      ))}
    </div>
  )
}

const actions: timer.TimerAction[] = [
  "start",
  "pause",
  "resume",
  "reset",
  "restart",
]

const actionLabels: Record<timer.TimerAction, string> = {
  start: "Start",
  pause: "Pause",
  resume: "Resume",
  reset: "Reset",
  restart: "Restart",
}

export function Controls(props: {
  api: timer.Api
  actions?: timer.TimerAction[]
}) {
  const { api } = props
  return (
    <div className={styles.Control} {...api.getControlProps()}>
      {(props.actions ?? actions).map((action) => (
        <button
          key={action}
          className={styles.Button}
          {...api.getActionTriggerProps({ action })}
        >
          {actionLabels[action]}
        </button>
      ))}
    </div>
  )
}

function Timer(props: DisplayProps & { children?: React.ReactNode }) {
  const { api, children, ...displayProps } = props
  return (
    <Stack align="center">
      <div className={styles.Root} {...api.getRootProps()}>
        <Display api={api} {...displayProps} />
        <Controls api={api} />
      </div>
      {children}
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Demos
 * -----------------------------------------------------------------------------*/

export function TimerCountdown() {
  const api = useTimer({
    countdown: true,
    startMs: timer.parse({ minutes: 1, seconds: 30 }),
  })
  return <Timer api={api} parts={["minutes", "seconds"]} />
}

export function TimerStopwatch() {
  const api = useTimer()
  return <Timer api={api} parts={["minutes", "seconds"]} />
}

export function TimerTarget() {
  const api = useTimer({ targetMs: timer.parse({ seconds: 10 }) })
  return (
    <Timer api={api} parts={["minutes", "seconds"]}>
      <Log
        label="state"
        value={api.running ? "running" : api.paused ? "paused" : "idle"}
      />
    </Timer>
  )
}

export function TimerAutoStart() {
  const api = useTimer({ autoStart: true })
  return <Timer api={api} />
}

export function TimerMilliseconds() {
  const api = useTimer({ interval: 10 })
  const centiseconds = api.formattedTime.milliseconds.slice(0, 2)
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Area} {...api.getAreaProps()}>
        <span className={styles.ItemValue}>{api.formattedTime.minutes}</span>
        <span className={styles.Separator}>:</span>
        <span className={styles.ItemValue}>{api.formattedTime.seconds}</span>
        <span className={styles.Separator}>.</span>
        <span className={styles.ItemValue}>{centiseconds}</span>
      </div>
      <Controls api={api} actions={["start", "pause", "resume", "reset"]} />
    </div>
  )
}

export function TimerTick() {
  const [ticks, setTicks] = useState(0)
  const [last, setLast] = useState("—")
  const api = useTimer({
    onTick(details) {
      setTicks((n) => n + 1)
      setLast(
        `${details.formattedTime.minutes}:${details.formattedTime.seconds}`,
      )
    },
  })
  return (
    <Timer api={api} parts={["minutes", "seconds"]}>
      <Log label="onTick" value={`${ticks} ticks, last ${last}`} />
    </Timer>
  )
}

export function TimerComplete() {
  const [sent, setSent] = useState(1)
  const [canResend, setCanResend] = useState(false)
  const api = useTimer({
    countdown: true,
    autoStart: true,
    startMs: timer.parse({ seconds: 10 }),
    onComplete: () => setCanResend(true),
  })

  function resend() {
    setSent((n) => n + 1)
    setCanResend(false)
    api.restart()
  }

  return (
    <Stack align="center">
      <div className={styles.Resend} {...api.getRootProps()}>
        <p>We sent a code to your email.</p>
        <button
          className={styles.Button}
          disabled={!canResend}
          onClick={resend}
        >
          {canResend ? "Resend code" : `Resend code in ${api.time.seconds}s`}
        </button>
      </div>
      <Log label="codes sent" value={sent} />
    </Stack>
  )
}

export function TimerProgress() {
  const api = useTimer({
    countdown: true,
    startMs: timer.parse({ seconds: 30 }),
  })
  return (
    <div className={styles.Card} {...api.getRootProps()}>
      <div className={styles.CardHeader}>
        <span>Rest</span>
        <Display api={api} parts={["minutes", "seconds"]} />
      </div>
      <div className={styles.Track}>
        <div
          className={styles.Range}
          style={{ width: `${(1 - api.progress) * 100}%` }}
        />
      </div>
      <Controls api={api} actions={["start", "pause", "resume", "restart"]} />
    </div>
  )
}

export function TimerLabels() {
  const api = useTimer({
    countdown: true,
    autoStart: true,
    startMs: timer.parse({ days: 2, hours: 4, minutes: 30 }),
  })
  return (
    <div className={styles.Banner} {...api.getRootProps()}>
      <span>Sale ends in</span>
      <Display
        api={api}
        parts={["days", "hours", "minutes", "seconds"]}
        labels
      />
    </div>
  )
}

export function TimerPlayPause() {
  const api = useTimer({
    countdown: true,
    startMs: timer.parse({ minutes: 25 }),
  })

  function toggle() {
    if (api.running) api.pause()
    else if (api.paused) api.resume()
    else api.start()
  }

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Display api={api} parts={["minutes", "seconds"]} />
      <div className={styles.Control}>
        <button
          className={`${styles.Button} ${styles.IconButton}`}
          aria-label={api.running ? "Pause" : "Start"}
          onClick={toggle}
        >
          {api.running ? <LuPause /> : <LuPlay />}
        </button>
        <button
          className={`${styles.Button} ${styles.IconButton}`}
          aria-label="Reset"
          onClick={api.reset}
        >
          <LuRotateCcw />
        </button>
      </div>
    </div>
  )
}

const twoDigits = { minimumIntegerDigits: 2 }

function RollingPart(props: { value: number }) {
  const api = useNumberFlow({ value: props.value, formatOptions: twoDigits })
  return <NumberView api={api} />
}

export function TimerNumberFlow() {
  const api = useTimer({
    countdown: true,
    autoStart: true,
    startMs: timer.parse({ hours: 1, seconds: 10 }),
  })
  const parts: timer.TimePart[] = ["hours", "minutes", "seconds"]
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Area} {...api.getAreaProps()}>
        {parts.map((type, index) => (
          <span key={type} className={styles.Group}>
            {index > 0 && (
              <span className={styles.Separator} {...api.getSeparatorProps()}>
                :
              </span>
            )}
            <span className={styles.Item} {...api.getItemProps({ type })}>
              <RollingPart value={api.time[type]} />
            </span>
          </span>
        ))}
      </div>
      <Controls api={api} actions={["pause", "resume", "restart"]} />
    </div>
  )
}
