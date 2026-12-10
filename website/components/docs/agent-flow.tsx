"use client"

import { useEffect, useState } from "react"
import styles from "./agent-flow.module.css"

const steps = ["Billing → Yearly", "Priya Shah → Make admin"]

// 0: the user asks, 1: the model reads, 2–3: its steps, 4: the page changes
const lastPhase = 4
const tickMs = 900

/** What the model reads from a settings page, and the steps it sends back */
export function AgentFlow() {
  const [phase, setPhase] = useState(lastPhase)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let count = 0
    setPhase(0)
    // Hold on the finished picture for a while before it starts over
    const interval = setInterval(() => {
      count = count >= lastPhase + 4 ? 0 : count + 1
      setPhase(Math.min(count, lastPhase))
    }, tickMs)
    return () => clearInterval(interval)
  }, [])

  const applied = phase >= lastPhase

  return (
    <figure
      className={styles.root}
      aria-label="A settings page with a Billing radio group set to Monthly and a member, Priya Shah, with an actions menu. The user asks the chat to switch to yearly billing and make Priya an admin. The model reads each component as a label, a value and its actions, then sends one ui_run_steps call: Billing to Yearly, and Make admin on Priya Shah. The page then shows Yearly selected and Priya as Admin."
    >
      <section className={styles.panel} aria-hidden>
        <span className={styles.heading}>The page</span>
        <div className={styles.page}>
          <div className={styles.field}>
            <span className={styles.label}>Billing</span>
            <div className={styles.radios}>
              <span
                className={styles.radio}
                data-checked={!applied || undefined}
              >
                Monthly
              </span>
              <span
                className={styles.radio}
                data-checked={applied || undefined}
              >
                Yearly
              </span>
            </div>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Members</span>
            <div className={styles.member}>
              <span>Priya Shah</span>
              <span className={styles.role} data-changed={applied || undefined}>
                {applied ? "Admin" : "Member"}
              </span>
              <span className={styles.menu}>⋯</span>
            </div>
          </div>
          <div className={styles.chat}>
            Switch to yearly billing and make Priya an admin
          </div>
        </div>
      </section>

      <section
        className={styles.panel}
        data-visible={phase >= 1 || undefined}
        aria-hidden
      >
        <span className={styles.heading}>What the model reads</span>
        <div className={styles.entry}>
          <span className={styles.name}>Billing</span> radio-group
          <br />
          value: {applied ? "yearly" : "monthly"}
          <br />
          setValue: monthly, yearly
        </div>
        <div className={styles.entry}>
          <span className={styles.name}>Actions for Priya Shah</span> menu
          <br />
          press: Make admin, Remove
        </div>
      </section>

      <section
        className={styles.panel}
        data-visible={phase >= 2 || undefined}
        aria-hidden
      >
        <span className={styles.heading}>What it sends back</span>
        <div className={styles.call}>
          <span className={styles.name}>ui_run_steps</span>
          <ol role="list" className={styles.steps}>
            {steps.map((step, index) => (
              <li
                role="listitem"
                key={step}
                data-visible={phase >= index + 2 || undefined}
              >
                {step}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </figure>
  )
}
