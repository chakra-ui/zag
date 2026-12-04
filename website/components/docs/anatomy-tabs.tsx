"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"
import Image from "next/image"
import { useId } from "react"
import { css } from "styled-system/css"
import { example } from "styled-system/recipes"

interface AnatomyTabsProps {
  /** Path to the anatomy diagram, like `/anatomy/accordion.svg` */
  src: string
  alt: string
  width: number
  height: number
  /** The part tree, shown in the first tab */
  children: React.ReactNode
}

const diagram = css({
  "& img": { display: "block", w: "full", h: "auto" },
})

/** The part tree and the anatomy diagram, as two tabs */
export function AnatomyTabs(props: AnatomyTabsProps) {
  const service = useMachine(tabs.machine, {
    id: useId(),
    defaultValue: "tree",
  })
  const api = tabs.connect(service, normalizeProps)
  const styles = example()

  return (
    <div {...api.getRootProps()} className={styles.root}>
      <div className={styles.bar}>
        <div
          {...api.getListProps()}
          aria-label="Anatomy view"
          className={styles.list}
        >
          <button
            {...api.getTriggerProps({ value: "tree" })}
            className={styles.tab}
          >
            Tree
          </button>
          <button
            {...api.getTriggerProps({ value: "diagram" })}
            className={styles.tab}
          >
            Diagram
          </button>
        </div>
      </div>
      <div {...api.getContentProps({ value: "tree" })} className={styles.code}>
        {props.children}
      </div>
      <div {...api.getContentProps({ value: "diagram" })} className={diagram}>
        <Image
          src={props.src}
          alt={props.alt}
          width={props.width}
          height={props.height}
        />
      </div>
    </div>
  )
}
