import {
  componentGroups,
  otherGroup,
  utilityGroups,
} from "lib/component-groups"
import { docsTree, type DocsItem } from "lib/docs-tree"
import { TabIndexCard } from "./tab-index-card"
import * as styles from "./tab-index.css"

/** A tab's pages as cards in groups, without the guides listed beside them */
export function TabIndex(props: { tab: string }) {
  const tab = docsTree.find((tab) => tab.id === props.tab)
  if (!tab) return null

  const items = tab.groups
    .flatMap((group) => group.items)
    .filter((item) => item.section !== "guides")
    .sort((a, b) => a.label.localeCompare(b.label))

  const labels = props.tab === "utilities" ? utilityGroups : componentGroups
  const sections = [...labels, otherGroup]
    .map((label) => ({
      label,
      items: items.filter((item) => (item.group ?? otherGroup) === label),
    }))
    .filter((section) => section.items.length > 0)

  return (
    <div className={styles.sections}>
      {sections.map((section) => {
        // "Overlays & menus" → "index-overlays-menus"
        const headingId = `index-${section.label.toLowerCase().replace(/[^a-z]+/g, "-")}`
        return (
          <section key={section.label} aria-labelledby={headingId}>
            <h2 id={headingId} className={styles.heading}>
              {section.label}
            </h2>
            <ul className={styles.grid}>
              {section.items.map((item) => (
                <li key={`${item.section}/${item.id}`}>
                  <TabIndexCard item={item} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
