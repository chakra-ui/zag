"use client"

import { getAgentPrompt } from "lib/agent-prompt"
import { useEffect, useState } from "react"
import { SiClaude, SiCursor, SiGithubcopilot } from "react-icons/si"
import { QuickstartDialog } from "../quickstart-dialog"
import { useFramework } from "./framework"
import styles from "./quickstart-actions.module.css"

/** Quickstart dialog, and a button that copies the agent setup prompt */
export function QuickstartActions() {
  const { framework } = useFramework()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    await navigator.clipboard.writeText(getAgentPrompt(framework))
    setCopied(true)
  }

  return (
    <div className={styles.root}>
      <QuickstartDialog id="intro-quickstart" className={styles.primary}>
        Quickstart
      </QuickstartDialog>
      <button type="button" className={styles.secondary} onClick={copy}>
        <span className={styles.icons} aria-hidden="true">
          <SiClaude />
          <SiCursor />
          <SiGithubcopilot />
        </span>
        <span className={styles.label}>
          {/* the longer label keeps the button's width while "Copied" shows */}
          <span data-hidden={copied || undefined}>
            Copy setup prompt for your agent
          </span>
          <span aria-live="polite" data-hidden={!copied || undefined}>
            {copied ? "Copied" : ""}
          </span>
        </span>
      </button>
    </div>
  )
}
