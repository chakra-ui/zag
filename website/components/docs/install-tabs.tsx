"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"
import {
  convertCommand,
  packageManagers,
  type PackageManager,
} from "lib/package-manager"
import { usePackageManager } from "lib/use-package-manager"
import { useId } from "react"
import { example } from "styled-system/recipes"
import { CopyButton } from "./copy-button"
import * as styles from "./install-tabs.css"

interface InstallTabsProps {
  /** npm commands, one per line */
  command: string
}

export function InstallTabs(props: InstallTabsProps) {
  const [pm, setPm] = usePackageManager()
  const service = useMachine(tabs.machine, {
    id: useId(),
    value: pm,
    onValueChange: (details) => setPm(details.value as PackageManager),
  })
  const api = tabs.connect(service, normalizeProps)
  const tab = example()

  const commands = props.command.split("\n")
  const current = commands.map((command) => convertCommand(command, pm))

  return (
    <div {...api.getRootProps()} className={styles.root}>
      <div className={styles.bar}>
        <div
          {...api.getListProps()}
          aria-label="Package manager"
          className={tab.list}
        >
          {packageManagers.map((value) => (
            <button
              key={value}
              {...api.getTriggerProps({ value })}
              className={tab.tab}
            >
              {value}
            </button>
          ))}
        </div>
        <CopyButton content={current.join("\n")} />
      </div>
      {packageManagers.map((value) => (
        <div key={value} {...api.getContentProps({ value })}>
          <pre className={`language-bash ${styles.pre}`}>
            <code className="language-bash">
              {commands.map((command) => {
                const [bin, ...rest] = convertCommand(command, value).split(" ")
                return (
                  <span key={command} className="code-line">
                    <span className="token function">{bin}</span>{" "}
                    {rest.join(" ")}
                  </span>
                )
              })}
            </code>
          </pre>
        </div>
      ))}
    </div>
  )
}
