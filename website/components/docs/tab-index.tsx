import { docsTree, type DocsItem } from "lib/docs-tree"
import { components, utilities } from "lib/source"
import { TabIndexCard } from "./tab-index-card"
import * as styles from "./tab-index.css"

/** A tab's pages as cards in one alphabetical list, without the guides listed beside them */
export function TabIndex(props: { tab: string }) {
  const tab = docsTree.find((tab) => tab.id === props.tab)
  if (!tab) return null

  const items = tab.groups
    .flatMap((group) => group.items)
    .filter((item) => item.section !== "guides")
    .sort((a, b) => a.label.localeCompare(b.label))

  return (
    <ul className={styles.grid}>
      {items.map((item) => (
        <li key={`${item.section}/${item.id}`}>
          <TabIndexCard item={item} description={getDescription(item)} />
        </li>
      ))}
    </ul>
  )
}

function getDescription(item: DocsItem) {
  const docs = item.section === "utilities" ? utilities : components
  return docs.find((doc) => doc.slug === item.id)?.description
}
