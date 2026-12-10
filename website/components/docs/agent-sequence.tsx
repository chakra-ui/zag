"use client"

import { useEffect, useState } from "react"
import styles from "./agent-sequence.module.css"

type Lane = "agent" | "page" | "user"

interface Message {
  from: Lane
  to: Lane
  text: string
  /** A step that failed or didn't run */
  failed?: boolean
}

interface Figure {
  lanes: Lane[]
  label: string
  messages: Message[]
}

const laneNames: Record<Lane, string> = {
  agent: "Agent",
  page: "Page",
  user: "User",
}

const figures = {
  run: {
    lanes: ["agent", "page"],
    label:
      "The agent sends one ui_run_steps call with three steps. The page opens the closed Notifications tab to find Deploy failures and turns it on. It refuses the plan change, so the save after it doesn't run.",
    messages: [
      {
        from: "agent",
        to: "page",
        text: "ui_run_steps: Deploy failures on, Plan → Enterprise, Save",
      },
      {
        from: "page",
        to: "page",
        text: "opens the Notifications tab to find Deploy failures",
      },
      { from: "page", to: "page", text: "Deploy failures: off → on" },
      {
        from: "page",
        to: "page",
        text: "Plan: the app kept Pro",
        failed: true,
      },
      { from: "page", to: "page", text: "Save didn't run", failed: true },
      {
        from: "page",
        to: "agent",
        text: "ok: false, with what changed and every value",
      },
    ],
  },
  permission: {
    lanes: ["agent", "page", "user"],
    label:
      "The agent asks to press Delete project. The button is marked data-agent-confirm, so the page asks the user first. The user declines, and the step fails without pressing it.",
    messages: [
      { from: "agent", to: "page", text: "ui_run_steps: press Delete project" },
      {
        from: "page",
        to: "user",
        text: "allow? “Deletes the project and all its files”",
      },
      { from: "user", to: "page", text: "Decline" },
      {
        from: "page",
        to: "agent",
        text: "Declined: “Deletes the project…”",
        failed: true,
      },
    ],
  },
  stale: {
    lanes: ["agent", "page", "user"],
    label:
      "The agent reads Plan as Free. The user then picks Pro. The agent's step to set Plan fails once, saying Plan is now Pro. The agent has now read it, so running the step again works.",
    messages: [
      { from: "page", to: "agent", text: "ui_list_components: Plan is Free" },
      { from: "user", to: "page", text: "picks Pro" },
      { from: "agent", to: "page", text: "ui_run_steps: Plan → Team" },
      {
        from: "page",
        to: "agent",
        text: "Plan changed to “pro” since you last read it",
        failed: true,
      },
      { from: "agent", to: "page", text: "ui_run_steps: Plan → Team, again" },
      { from: "page", to: "agent", text: "ok: Plan is Team" },
    ],
  },
} satisfies Record<string, Figure>

/** A short exchange between the agent, the page and the user, one message at a time */
export function AgentSequence({ figure }: { figure: keyof typeof figures }) {
  const { lanes, label, messages } = figures[figure] as Figure
  const [shown, setShown] = useState(messages.length)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let count = 0
    setShown(0)
    // One message at a time, then a pause on the whole exchange before it starts over
    const interval = setInterval(() => {
      count = count >= messages.length + 2 ? 0 : count + 1
      setShown(Math.min(count, messages.length))
    }, 1100)
    return () => clearInterval(interval)
  }, [messages.length])

  const columnOf = (lane: Lane) => lanes.indexOf(lane) + 1

  return (
    <figure
      className={styles.root}
      aria-label={label}
      style={{ "--lanes": lanes.length } as React.CSSProperties}
    >
      <div className={styles.lifelines} aria-hidden>
        {lanes.map((lane) => (
          <span key={lane} />
        ))}
      </div>
      <div className={styles.lanes} aria-hidden>
        {lanes.map((lane) => (
          <span key={lane} className={styles.lane}>
            {laneNames[lane]}
          </span>
        ))}
      </div>
      <ol role="list" className={styles.messages}>
        {messages.map((message, index) => {
          const from = columnOf(message.from)
          const to = columnOf(message.to)
          const own = from === to
          return (
            <li
              role="listitem"
              key={index}
              className={styles.message}
              data-visible={index < shown || undefined}
              data-failed={message.failed || undefined}
              data-own={own || undefined}
              data-dir={to < from ? "left" : "right"}
              style={
                {
                  gridColumn: own
                    ? `${from}`
                    : `${Math.min(from, to)} / ${Math.max(from, to) + 1}`,
                  "--span": Math.abs(to - from) + 1,
                } as React.CSSProperties
              }
            >
              <span className={styles.text}>{message.text}</span>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}
