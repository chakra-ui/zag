"use client"

import { docHref } from "lib/pagination-utils"
import Link from "next/link"
import type { SidebarDoc } from "sidebar.config"
import { useFramework } from "./framework"
import * as styles from "./tab-index.css"

interface TabIndexCardProps {
  item: SidebarDoc
  description?: string
}

/** Links follow the picked framework, so this part renders on the client */
export function TabIndexCard(props: TabIndexCardProps) {
  const { item, description } = props
  const { framework } = useFramework()

  return (
    <Link href={docHref(item, framework)} className={styles.card}>
      <div className={styles.body}>
        <span className={styles.title}>
          {item.label}
          {item.new && <span className={styles.badge}>New</span>}
        </span>
        {description && (
          <span className={styles.description}>{description}</span>
        )}
      </div>
    </Link>
  )
}
