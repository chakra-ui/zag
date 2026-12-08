"use client"

import { getMigrationPrompt } from "lib/agent-prompt"
import { useEffect, useState } from "react"
import { SiClaude, SiCursor, SiGithubcopilot } from "react-icons/si"
import styles from "./quickstart-actions.module.css"

/** Copies a prompt that hands the upgrade to a coding agent */
export function MigrationPrompt() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    await navigator.clipboard.writeText(getMigrationPrompt())
    setCopied(true)
  }

  return (
    <div className={styles.root}>
      <button type="button" className={styles.secondary} onClick={copy}>
        <span className={styles.icons} aria-hidden="true">
          <SiClaude />
          <SiCursor />
          <SiGithubcopilot />
        </span>
        <span className={styles.label}>
          {/* the longer label keeps the button's width while "Copied" shows */}
          <span data-hidden={copied || undefined}>
            Copy migration prompt for your agent
          </span>
          <span aria-live="polite" data-hidden={!copied || undefined}>
            {copied ? "Copied" : ""}
          </span>
        </span>
      </button>
    </div>
  )
}
