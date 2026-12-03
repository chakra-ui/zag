"use client"

import type { ReactNode } from "react"
import { frameworks } from "../../lib/framework-utils"
import * as styles from "./code-snippet.css"
import { CopyButton } from "./copy-button"
import { useFramework } from "./framework"

export interface SnippetPanel {
  node: ReactNode
  /** raw source, for the copy button */
  code: string
  /** the node brings its own frame, like install tabs */
  bare?: boolean
}

interface CodeSnippetProps {
  /** snippet per framework, `null` when a framework has none */
  panels: Record<string, SnippetPanel | null>
}

/** Shows the snippet for the framework picked in the sidebar */
export function CodeSnippet(props: CodeSnippetProps) {
  const { framework } = useFramework()
  const current = props.panels[framework]

  if (current?.bare) return <>{current.node}</>

  return (
    <div className={styles.root}>
      {current ? (
        <>
          <div className={styles.copy}>
            <CopyButton content={current.code} />
          </div>
          <div className={styles.panel}>{current.node}</div>
        </>
      ) : (
        <p className={styles.empty}>
          No snippet for {frameworks[framework].label} yet.
        </p>
      )}
    </div>
  )
}
