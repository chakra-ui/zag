"use client"

import * as tabs from "@zag-js/tabs"
import { normalizeProps, useMachine } from "@zag-js/react"
import { examples } from "demos/examples/registry"
import { openInStackblitz } from "lib/open-in-stackblitz"
import { useId, useSyncExternalStore } from "react"
import { SiStackblitz } from "react-icons/si"
import { cx } from "styled-system/css"
import { example } from "styled-system/recipes"
import * as bar from "./code-bar.css"
import { DemoBoundary } from "./demo-boundary"

// Demos read today's date and the time zone, which differ from the build
const emptySubscribe = () => () => {}
function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )
}

interface ExampleProps {
  id?: keyof typeof examples
  children?: React.ReactNode
}

export function Example(props: ExampleProps) {
  const Demo = props.id ? examples[props.id] : undefined
  const service = useMachine(tabs.machine, {
    id: useId(),
    defaultValue: Demo ? "preview" : "code",
  })
  const api = tabs.connect(service, normalizeProps)
  const styles = example()
  const isClient = useIsClient()

  if (!Demo) return <>{props.children}</>

  return (
    <div {...api.getRootProps()} className={styles.root}>
      <div className={styles.bar}>
        <div {...api.getListProps()} className={styles.list}>
          <button
            {...api.getTriggerProps({ value: "preview" })}
            className={styles.tab}
          >
            Preview
          </button>
          <button
            {...api.getTriggerProps({ value: "code" })}
            className={styles.tab}
          >
            Code
          </button>
        </div>
        <button
          type="button"
          className={cx(bar.action, bar.end)}
          aria-label="Open in StackBlitz"
          onClick={() => openInStackblitz(props.id!)}
        >
          <SiStackblitz data-brand aria-hidden />
          StackBlitz
        </button>
      </div>
      <div
        {...api.getContentProps({ value: "preview" })}
        className={styles.stage}
        data-demo-stage
      >
        {isClient && (
          <DemoBoundary id={props.id!}>
            <Demo />
          </DemoBoundary>
        )}
      </div>
      <div {...api.getContentProps({ value: "code" })} className={styles.code}>
        {props.children}
      </div>
    </div>
  )
}
