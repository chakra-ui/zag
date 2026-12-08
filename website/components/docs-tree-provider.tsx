"use client"

import type { DocsTab } from "lib/docs-tree"
import { createContext, useContext } from "react"

const DocsTreeContext = createContext<DocsTab[] | null>(null)

/** Hands the server-built docs tree to the sidebar, nav and search */
export function DocsTreeProvider(props: {
  value: DocsTab[]
  children: React.ReactNode
}) {
  return (
    <DocsTreeContext.Provider value={props.value}>
      {props.children}
    </DocsTreeContext.Provider>
  )
}

export function useDocsTree() {
  const tree = useContext(DocsTreeContext)
  if (!tree) throw new Error("useDocsTree must be used inside DocsTreeProvider")
  return tree
}
