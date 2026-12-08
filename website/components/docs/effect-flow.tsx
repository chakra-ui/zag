"use client"

import { useEffect, useState } from "react"
import styles from "./effect-flow.module.css"

const states = [
  { id: "idle", x: 20 },
  { id: "running", x: 240 },
  { id: "paused", x: 460 },
]

const captions: Record<string, string> = {
  idle: "no effect",
  running: "tick starts",
  paused: "tick cleans up",
}

const STATE_MS = 2400
const TICK_MS = 400

/** The tick effect runs only while the stopwatch is running */
export function EffectFlow() {
  const [index, setIndex] = useState(1)
  const [ticks, setTicks] = useState(3)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setInterval(() => {
      setIndex((index) => (index + 1) % states.length)
    }, STATE_MS)
    return () => clearInterval(timer)
  }, [])

  const current = states[index].id
  const running = current === "running"

  useEffect(() => {
    if (current === "idle") setTicks(0)
    if (!running) return
    const timer = setInterval(() => setTicks((ticks) => ticks + 1), TICK_MS)
    return () => clearInterval(timer)
  }, [current, running])

  return (
    <figure className={styles.root}>
      <svg
        viewBox="0 0 680 150"
        role="img"
        aria-label="The stopwatch moves from idle to running to paused. The tick effect starts when running is entered, counts while it stays there, and cleans up when the stopwatch pauses."
      >
        {states.map((state) => (
          <g
            key={state.id}
            className={styles.node}
            data-active={state.id === current ? "" : undefined}
          >
            <rect x={state.x} y="10" width="200" height="48" rx="12" />
            <text x={state.x + 100} y="34">
              {state.id}
            </text>
          </g>
        ))}

        <g className={styles.effect} data-active={running ? "" : undefined}>
          <rect x="240" y="74" width="200" height="34" rx="8" />
          <text x="340" y="91">
            tick · {String(ticks).padStart(2, "0")}
          </text>
        </g>

        <text x="340" y="134" className={styles.caption} key={current}>
          {captions[current]}
        </text>
      </svg>
    </figure>
  )
}
