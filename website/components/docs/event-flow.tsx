"use client"

import { useEffect, useState } from "react"
import styles from "./event-flow.module.css"

interface Step {
  state: string
  event: string
  /** The state after the event, or undefined when it's ignored */
  next?: string
}

const steps: Step[] = [
  { state: "running", event: "START" },
  { state: "running", event: "PAUSE", next: "paused" },
  { state: "paused", event: "RESUME", next: "running" },
]

const handlesOf: Record<string, string> = { running: "PAUSE", paused: "RESUME" }

type Phase = "send" | "travel" | "done"

/** The stopwatch receiving events: handled ones move it, others are ignored */
export function EventFlow() {
  const [index, setIndex] = useState(1)
  const [phase, setPhase] = useState<Phase>("done")

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let i = 1
    const timers: number[] = []
    const run = () => {
      i = (i + 1) % steps.length
      setIndex(i)
      setPhase("send")
      timers.push(window.setTimeout(() => setPhase("travel"), 500))
      timers.push(window.setTimeout(() => setPhase("done"), 1200))
    }
    const loop = window.setInterval(run, 2800)
    return () => {
      clearInterval(loop)
      timers.forEach(clearTimeout)
    }
  }, [])

  const step = steps[index]
  const accepted = step.next !== undefined
  const done = phase === "done"
  const state = done && step.next ? step.next : step.state
  const handles = handlesOf[state]

  return (
    <figure className={styles.root}>
      <svg
        viewBox="0 0 680 180"
        role="img"
        aria-label="Events sent to the stopwatch. While running, it ignores START and moves to paused on PAUSE. While paused, RESUME moves it back to running."
      >
        <text x="24" y="90" className={styles.code}>
          {`send({ type: "${step.event}" })`}
        </text>

        <g
          className={styles.chip}
          data-phase={phase}
          data-accepted={accepted || undefined}
        >
          <rect x="250" y="74" width="110" height="32" rx="16" />
          <text x="305" y="90">
            {step.event}
          </text>
        </g>

        <g className={styles.state}>
          <rect x="460" y="30" width="196" height="120" rx="14" />
          <text x="558" y="62" className={styles.stateName}>
            {state}
          </text>
          <line x1="476" y1="82" x2="640" y2="82" />
          <text x="476" y="108" className={styles.on}>
            on:
          </text>
          <text
            x="510"
            y="108"
            className={styles.handled}
            data-hit={(phase === "travel" && accepted) || undefined}
          >
            {handles}
          </text>
        </g>

        <text
          x="305"
          y="146"
          className={styles.outcome}
          data-visible={done || undefined}
        >
          {accepted
            ? `${step.state} → ${step.next}`
            : `${step.state} ignores ${step.event}`}
        </text>
      </svg>
    </figure>
  )
}
