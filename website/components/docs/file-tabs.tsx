"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"
import { createContext, useCallback, useContext, useId, useState } from "react"
import { example } from "styled-system/recipes"
import { CopyButton } from "./copy-button"
import { FileIcon } from "./file-icon"
import * as styles from "./file-tabs.css"

interface FileEntry {
  title: string
  code: string
}

interface FileTabsContextValue {
  api: tabs.Api
  register: (file: FileEntry) => VoidFunction
}

const FileTabsContext = createContext<FileTabsContextValue | null>(null)

export const useFileTabs = () => useContext(FileTabsContext)

/**
 * Groups titled code blocks into one frame with a tab per file.
 * Each block inside, inline or from a snippet, adds its own tab by its title.
 */
export function FileTabs(props: { children: React.ReactNode }) {
  const [files, setFiles] = useState<FileEntry[]>([])
  const [value, setValue] = useState<string | null>(null)

  const service = useMachine(tabs.machine, {
    id: useId(),
    value: value ?? files[0]?.title ?? null,
    onValueChange: (details) => setValue(details.value),
  })
  const api = tabs.connect(service, normalizeProps)
  const tab = example()

  // Blocks register in document order as they mount
  const register = useCallback((file: FileEntry) => {
    setFiles((prev) => [...prev.filter((f) => f.title !== file.title), file])
    return () => setFiles((prev) => prev.filter((f) => f.title !== file.title))
  }, [])

  const current = files.find((file) => file.title === api.value) ?? files[0]

  return (
    <FileTabsContext.Provider value={{ api, register }}>
      <div {...api.getRootProps()} className={styles.root}>
        <div className={styles.bar}>
          <div
            {...api.getListProps()}
            aria-label="Files"
            className={`${tab.list} ${styles.list}`}
          >
            {files.map((file) => (
              <button
                key={file.title}
                {...api.getTriggerProps({ value: file.title })}
                className={`${tab.tab} ${styles.trigger}`}
              >
                <FileIcon name={file.title} />
                {file.title}
              </button>
            ))}
          </div>
          {current && <CopyButton content={current.code} />}
        </div>
        {props.children}
      </div>
    </FileTabsContext.Provider>
  )
}
