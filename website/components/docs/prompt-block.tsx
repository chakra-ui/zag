"use client"

import * as clipboard from "@zag-js/clipboard"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { SiClaude, SiCursor, SiGithubcopilot } from "react-icons/si"
import styles from "./quickstart-actions.module.css"

/** A prompt's code block, with a button that copies it for a coding agent */
export function Prompt(props: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState("")

  // The prompt is the code block's text, known once it renders
  useEffect(() => {
    setValue(ref.current?.querySelector("pre")?.textContent?.trim() ?? "")
  }, [])

  const service = useMachine(clipboard.machine, {
    id: useId(),
    value,
    timeout: 2000,
    translations: {
      triggerLabel: (copied) => (copied ? "Copied" : "Copy prompt"),
    },
  })
  const api = clipboard.connect(service, normalizeProps)

  return (
    <div ref={ref}>
      <div {...api.getRootProps()} className={styles.root}>
        <button {...api.getTriggerProps()} className={styles.secondary}>
          <span className={styles.icons} aria-hidden="true">
            <SiClaude />
            <SiCursor />
            <SiGithubcopilot />
          </span>
          <span className={styles.label}>
            {/* the longer label keeps the button's width while "Copied" shows */}
            <span data-hidden={api.copied || undefined}>Copy prompt</span>
            <span aria-live="polite" data-hidden={!api.copied || undefined}>
              {api.copied ? "Copied" : ""}
            </span>
          </span>
        </button>
      </div>
      {props.children}
    </div>
  )
}
