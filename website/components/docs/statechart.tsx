"use client"

import { useEffect, useId, useState } from "react"
import styles from "./statechart.module.css"
import { charts, type ChartName } from "./statecharts"

const STEP_MS = 1800

/** An animated statechart that steps through `chart.steps` on a loop */
export function Statechart(props: { chart: ChartName }) {
  const chart = charts[props.chart]
  const marker = `arrow-${useId().replace(/:/g, "")}`
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setInterval(() => {
      setIndex((index) => (index + 1) % chart.steps.length)
    }, STEP_MS)
    return () => clearInterval(timer)
  }, [chart])

  const step = chart.steps[index]
  const { initial } = chart

  return (
    <figure className={styles.root}>
      <svg viewBox={chart.viewBox} role="img" aria-label={chart.description}>
        <defs>
          <marker
            id={marker}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8 z" fill="context-stroke" />
          </marker>
        </defs>

        <circle
          cx={initial.x}
          cy={initial.y}
          r="5"
          className={styles.initial}
        />
        <line
          x1={initial.x + 6}
          y1={initial.y}
          x2={initial.to}
          y2={initial.y}
          className={styles.initialEdge}
          markerEnd={`url(#${marker})`}
        />

        {chart.nodes.map((node) => (
          <g
            key={node.id}
            className={styles.node}
            data-active={step.active === node.id || undefined}
          >
            <rect
              x={node.x}
              y={node.y}
              width={node.w}
              height={node.h}
              rx="12"
            />
            <text x={node.x + node.w / 2} y={node.y + node.h / 2}>
              {node.id}
            </text>
          </g>
        ))}

        {chart.edges.map((edge) => (
          <g
            key={edge.id}
            className={styles.edge}
            data-firing={step.edge === edge.id || undefined}
          >
            <path d={edge.d} markerEnd={`url(#${marker})`} />
            <text x={edge.labelX} y={edge.labelY}>
              {edge.label}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  )
}
