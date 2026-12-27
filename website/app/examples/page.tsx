import { getSidebarGroups } from "lib/example-categories"
import { getExampleGroup } from "lib/examples-index"
import { createPageMetadata } from "lib/seo"
import { ExampleGallery, type GalleryItem } from "./_components/example-gallery"
import { LuInfo } from "react-icons/lu"
import * as styles from "./examples.css"

// the strongest demo per group, plus Query Input
const featured = [
  { slug: "combobox", id: "ComboboxChips" },
  { slug: "query-input", id: "QueryInput" },
  { slug: "drawer", id: "DrawerStack" },
  { slug: "color-picker", id: "ColorPickerInline" },
  { slug: "tree-view", id: "TreeViewMultiple" },
  { slug: "carousel", id: "CarouselSeamlessLoop" },
]

export const metadata = createPageMetadata({
  title: "Examples",
  description: "Every live demo from the Zag.js docs, by component",
  path: "/examples",
})

export default function ExamplesPage() {
  const groups = getSidebarGroups()
  const demoCount = groups.reduce((total, group) => total + group.count, 0)

  const featuredItems = featured.flatMap((pick): GalleryItem[] => {
    const group = getExampleGroup(pick.slug)
    if (!group) return []
    // a pick can be the docs page's main demo, which isn't among its examples
    const example = group.examples.find((example) => example.id === pick.id)
    return [
      {
        id: pick.id,
        title: group.title,
        href: example?.href ?? group.href,
        more: {
          href: `/examples/${group.slug}`,
          label: "View demos",
        },
      },
    ]
  })

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>Examples</h1>
        <span className={styles.count}>
          {groups.length} components · {demoCount} demos
        </span>
        <p className={styles.prompt}>
          <LuInfo className={styles.promptIcon} aria-hidden />
          Pick a component for more demos
        </p>
      </header>

      <ExampleGallery items={featuredItems} featured />
    </>
  )
}
