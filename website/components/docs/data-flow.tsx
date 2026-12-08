"use client"

import { useEffect, useState } from "react"
import styles from "./data-flow.module.css"

function format(ms: number) {
  return `00:${String(Math.floor(ms / 1000)).padStart(2, "0")}`
}

const boxes = [
  { title: "props", x: 20 },
  { title: "context", x: 255 },
  { title: "UI", x: 490 },
]

/** The stopwatch's data: props in, context inside, shown in the UI */
export function DataFlow() {
  const [elapsed, setElapsed] = useState(3000)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setInterval(() => {
      setElapsed((elapsed) => (elapsed >= 9000 ? 0 : elapsed + 1000))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <figure className={styles.root}>
      <svg
        viewBox="0 0 680 120"
        role="img"
        aria-label="The stopwatch's data. The interval prop comes in from the parent, context holds the elapsed time, and the UI shows it."
      >
        <defs>
          <marker
            id="data-flow-arrow"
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

        {boxes.map((box) => (
          <g key={box.title} className={styles.box}>
            <rect x={box.x} y="20" width="170" height="80" rx="12" />
            <text x={box.x + 16} y="40" className={styles.title}>
              {box.title}
            </text>
          </g>
        ))}

        <text x="105" y="70" className={styles.value}>
          interval: 1000
        </text>
        <text
          x="340"
          y="70"
          className={styles.value}
          key={elapsed}
          data-flash=""
        >
          elapsed: {elapsed}
        </text>
        <text x="575" y="70" className={styles.display}>
          {format(elapsed)}
        </text>

        <line
          x1="190"
          y1="60"
          x2="253"
          y2="60"
          className={styles.arrow}
          markerEnd="url(#data-flow-arrow)"
        />
        <line
          x1="425"
          y1="60"
          x2="488"
          y2="60"
          className={styles.arrow}
          markerEnd="url(#data-flow-arrow)"
        />
      </svg>
    </figure>
  )
}
