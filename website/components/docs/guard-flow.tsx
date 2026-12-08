"use client"

import { useEffect, useState } from "react"
import styles from "./guard-flow.module.css"

const cases = [
  { disabled: false, passes: true },
  { disabled: true, passes: false },
]

type Phase = "send" | "check" | "done"

/** START on idle: the guard decides, the action runs only when it passes */
export function GuardFlow() {
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>("done")

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timers: ReturnType<typeof setTimeout>[] = []
    const run = () => {
      setPhase("send")
      timers.push(setTimeout(() => setPhase("check"), 700))
      timers.push(setTimeout(() => setPhase("done"), 1500))
    }
    run()
    const interval = setInterval(() => {
      setIndex((index) => (index + 1) % cases.length)
      run()
    }, 3200)
    return () => {
      clearInterval(interval)
      timers.forEach(clearTimeout)
    }
  }, [])

  const current = cases[index]
  const checked = phase !== "send"
  const moved = phase === "done" && current.passes

  return (
    <figure className={styles.root}>
      <svg
        viewBox="0 0 680 150"
        role="img"
        aria-label="START is sent while the stopwatch is idle. The isEnabled guard checks the disabled prop. When it passes, the invokeOnStart action runs and the stopwatch moves to running. When it fails, nothing runs and it stays idle."
      >
        <defs>
          <marker
            id="guard-flow-arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M0 0 L8 4 L0 8 z" fill="context-stroke" />
          </marker>
        </defs>

        <text x="20" y="18" className={styles.prop}>
          disabled: {String(current.disabled)}
        </text>

        <g className={styles.node} data-active={moved ? undefined : ""}>
          <rect x="20" y="40" width="130" height="56" rx="12" />
          <text x="85" y="68">
            idle
          </text>
        </g>

        <line
          x1="150"
          y1="68"
          x2="248"
          y2="68"
          className={styles.edge}
          markerEnd="url(#guard-flow-arrow)"
        />
        <text x="199" y="54" className={styles.event}>
          START
        </text>

        <g
          className={styles.guard}
          data-result={checked ? (current.passes ? "pass" : "fail") : undefined}
        >
          <rect x="250" y="44" width="160" height="48" rx="24" />
          <text x="330" y="68">
            isEnabled {checked ? (current.passes ? "✓" : "✗") : "?"}
          </text>
        </g>

        <line
          x1="410"
          y1="68"
          x2="518"
          y2="68"
          className={styles.edge}
          data-blocked={checked && !current.passes ? "" : undefined}
          markerEnd="url(#guard-flow-arrow)"
        />

        <g className={styles.node} data-active={moved ? "" : undefined}>
          <rect x="520" y="40" width="140" height="56" rx="12" />
          <text x="590" y="68">
            running
          </text>
        </g>

        <text
          x="464"
          y="118"
          className={styles.action}
          data-ran={checked && current.passes ? "" : undefined}
        >
          invokeOnStart()
        </text>
      </svg>
    </figure>
  )
}
