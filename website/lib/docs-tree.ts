// Server only: reads the content collections. Client components get the tree from `useDocsTree()`.
import { guidesTab, tabs as tabConfigs, type Folder } from "sidebar.config"
import { itemKey as key, tabPages } from "./pagination-utils"
import { docsByCategory, type Doc } from "./source"

export type { Folder }

export interface DocsItem {
  section: Folder
  id: string
  label: string
  new?: boolean
  /** overview group, from the page's frontmatter */
  group?: string
  /** a tab index page served outside its folder, like `/components` */
  href?: string
}

export interface DocsGroup {
  label?: string
  items: DocsItem[]
}

/** In a tab's folder but listed by no tab: reachable by URL, prev/next, search and llms.txt */
export interface HiddenDocsItem extends DocsItem {
  /** `section/id` of the listed page it follows in prev/next; none means the end of the tab */
  after?: string
}

export interface DocsTab {
  id: string
  label: string
  index?: DocsItem
  groups: DocsGroup[]
  hidden: HiddenDocsItem[]
}

const sectionLabels: Record<Folder, string> = {
  overview: "Overview",
  guides: "Guides",
  components: "Components",
  utilities: "Utilities",
  agents: "Agents",
}

const toItem = (section: Folder, doc: Doc): DocsItem => ({
  section,
  id: doc.slug,
  label: doc.label ?? doc.title,
  ...(doc.new && { new: true }),
  ...(doc.group && { group: doc.group }),
})

function findDoc(section: Folder, id: string) {
  return docsByCategory[section].find((doc) => doc.slug === id)
}

function parseSlug(folder: Folder, entry: string) {
  const [section, id] = entry.includes("/")
    ? (entry.split("/") as [Folder, string])
    : [folder, entry]
  if (!(section in docsByCategory)) {
    throw new Error(`sidebar.config: unknown folder "${section}" in "${entry}"`)
  }
  return { section, id }
}

/**
 * A hidden page follows the listed page of its folder whose slug is the longest
 * prefix of its own (`custom-machine-typescript` follows `custom-machine`).
 * Without one, it goes at the end of the tab.
 */
function findParent(item: DocsItem, listed: DocsItem[]) {
  return listed
    .filter((p) => p.section === item.section && item.id.startsWith(`${p.id}-`))
    .sort((a, b) => b.id.length - a.id.length)[0]
}

function buildTree(): DocsTab[] {
  const listed = new Set<string>()
  for (const tab of tabConfigs) {
    for (const entries of Object.values(tab.groups)) {
      if (entries === "*") continue
      for (const entry of entries) listed.add(key(parseSlug(tab.folder, entry)))
    }
  }

  // `/components` and `/utilities` are overview pages served as tab indexes
  const indexIds = new Set(
    tabConfigs.flatMap((tab) => (tab.index ? [tab.index.slice(1)] : [])),
  )
  const isIndex = (section: Folder, id: string) =>
    section === "overview" && indexIds.has(id)

  const unlisted = (section: Folder) =>
    docsByCategory[section]
      .filter(
        (doc) =>
          !listed.has(`${section}/${doc.slug}`) && !isIndex(section, doc.slug),
      )
      .map((doc) => toItem(section, doc))
      .sort((a, b) => a.label.localeCompare(b.label))

  return tabConfigs.map((tab) => {
    const groups = Object.entries(tab.groups).map(([label, entries]) => ({
      ...(label && { label }),
      items:
        entries === "*"
          ? unlisted(tab.folder)
          : entries.map((entry) => {
              const { section, id } = parseSlug(tab.folder, entry)
              const doc = findDoc(section, id)
              if (!doc) {
                throw new Error(
                  `sidebar.config: "${entry}" in the ${tab.id} tab has no page at data/${section}/${id}.mdx`,
                )
              }
              return toItem(section, doc)
            }),
    }))

    const items = groups.flatMap((group) => group.items)
    const takesAll = Object.values(tab.groups).includes("*")
    const hidden = [
      ...(takesAll ? [] : unlisted(tab.folder)),
      ...(tab.id === guidesTab ? unlisted("guides") : []),
    ].map((item) => {
      const parent = findParent(item, items)
      return parent ? { ...item, after: key(parent) } : item
    })

    const indexDoc = tab.index && findDoc("overview", tab.index.slice(1))
    const index = indexDoc
      ? { ...toItem("overview", indexDoc), label: tab.label, href: tab.index }
      : undefined

    return {
      id: tab.id,
      label: tab.label,
      ...(index && { index }),
      groups,
      hidden,
    }
  })
}

/** Tabs, groups and pages, serializable for the client */
export const docsTree: DocsTab[] = buildTree()

/** Every page, hidden ones included, grouped by folder in tab order. Used by llms.txt. */
export function getDocsBySection() {
  const pages = docsTree.flatMap(tabPages)
  return (Object.keys(sectionLabels) as Folder[]).map((section) => ({
    id: section,
    label: sectionLabels[section],
    items: pages.filter((item) => item.section === section),
  }))
}
