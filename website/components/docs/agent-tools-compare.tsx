"use client"

import { useEffect, useState } from "react"
import styles from "./agent-tools-compare.module.css"

// The calls one benchmark run made with browser tools, shortened
const browserCalls = [
  "snapshot",
  "type e14 Atlas",
  "click e18 Visibility",
  "click e31 Internal",
  "click e9 Members",
  "click e112 ⋯ Priya Shah",
  "click e140 Make admin",
  "click e118 ⋯ Tom Becker",
  "click e152 Remove",
  "click e160 Remove",
  "click e10 Notifications",
  "click e201 Email",
  "click e205 Deploy failures",
  "click e207 Weekly digest",
  "snapshot",
  "click e22 Save settings",
  "snapshot",
  "done",
]

const actSteps = [
  "Project name → Atlas",
  "Visibility → Internal",
  "Priya Shah → Admin",
  "Tom Becker → Remove, confirm",
  "Email › Deploy failures → on",
  "Email › Weekly digest → off",
  "Save",
]

const tickMs = 260

/** The same task through browser tools and through agent tools, call by call */
export function AgentToolsCompare() {
  const [tick, setTick] = useState(browserCalls.length)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let count = 0
    setTick(0)
    // Hold on the finished picture for a while before it starts over
    const interval = setInterval(() => {
      count = count >= browserCalls.length + 10 ? 0 : count + 1
      setTick(Math.min(count, browserCalls.length))
    }, tickMs)
    return () => clearInterval(interval)
  }, [])

  const stepsDone = Math.min(tick, actSteps.length)
  const agentCalls = tick === 0 ? 0 : tick > actSteps.length ? 2 : 1

  return (
    <figure
      className={styles.root}
      aria-label="The benchmark task with browser tools takes 18 tool calls: a snapshot, then a click or type for each control, and more snapshots to check. With agent tools it takes 2: one ui_run_steps call with all seven steps, then done."
    >
      <section className={styles.column} aria-hidden>
        <header>
          <span className={styles.title}>Browser tools</span>
          <span className={styles.count}>
            {tick} / {browserCalls.length} calls
          </span>
        </header>
        <ol role="list" className={styles.calls}>
          {browserCalls.map((call, index) => (
            <li
              role="listitem"
              key={index}
              data-visible={index < tick || undefined}
            >
              {call}
            </li>
          ))}
        </ol>
        <footer>268k tokens · 33 s</footer>
      </section>

      <section className={styles.column} aria-hidden>
        <header>
          <span className={styles.title}>Agent tools</span>
          <span className={styles.count}>{agentCalls} / 2 calls</span>
        </header>
        <div className={styles.act} data-visible={tick > 0 || undefined}>
          <span className={styles.callName}>ui_run_steps</span>
          <ol role="list" className={styles.steps}>
            {actSteps.map((step, index) => (
              <li
                role="listitem"
                key={step}
                data-done={index < stepsDone || undefined}
              >
                {step}
              </li>
            ))}
          </ol>
        </div>
        <div
          className={styles.done}
          data-visible={tick > actSteps.length || undefined}
        >
          done
        </div>
        <footer>16k tokens · 12 s</footer>
      </section>
    </figure>
  )
}
