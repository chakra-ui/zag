import type { DocsItem, DocsTab } from "./docs-tree"
import { isFramework } from "./framework-utils"

export function formatUrl(group: string, item: string, framework?: string) {
  const _framework = group === "components" ? framework : undefined
  return "/" + [group, _framework, item].filter(Boolean).join("/")
}

export function docHref(item: DocsItem, framework?: string) {
  return item.href ?? formatUrl(item.section, item.id, framework)
}

/** `/components/vue/dialog#api` -> `components/dialog` */
function pageKey(pathname: string) {
  const parts = pathname
    .replace(/[#?].*/, "")
    .split("/")
    .filter(Boolean)
  if (parts[0] === "components" && isFramework(parts[1])) parts.splice(1, 1)
  return parts.join("/")
}

export const itemKey = (item: { section: string; id: string }) =>
  `${item.section}/${item.id}`

export const tabItems = (tab: DocsTab) =>
  tab.groups.flatMap((group) => group.items)

/** A tab's pages in prev/next order: listed pages, each followed by its hidden sub-pages */
export function tabPages(tab: DocsTab): DocsItem[] {
  const pages: DocsItem[] = []
  for (const item of tabItems(tab)) {
    pages.push(item)
    pages.push(...tab.hidden.filter((h) => h.after === itemKey(item)))
  }
  pages.push(...tab.hidden.filter((h) => !h.after))
  return pages
}

/** A tab opens on its index page, or its first docs page */
export function tabHref(tab: DocsTab, framework?: string) {
  const first = tab.index ?? tabItems(tab).find((item) => !item.href)
  return first ? docHref(first, framework) : "/"
}

export function isCurrentDoc(item: DocsItem, pathname: string) {
  return !item.href && itemKey(item) === pageKey(pathname)
}

/** The tab that lists the current page, then the tab that hides it, falling back to the URL section */
export function getActiveTab(tabs: DocsTab[], pathname: string) {
  const owner =
    tabs.find((tab) =>
      tabItems(tab).some((item) => isCurrentDoc(item, pathname)),
    ) ??
    tabs.find((tab) => tab.hidden.some((item) => isCurrentDoc(item, pathname)))
  const section = pageKey(pathname).split("/")[0]
  return owner ?? tabs.find((tab) => tab.id === section) ?? tabs[0]
}

type PaginationData = { tabs: DocsTab[]; framework: string; current: string }

/** Prev/next links stay inside the current tab, hidden pages included */
export function paginate({ tabs, framework, current }: PaginationData) {
  const data = tabPages(getActiveTab(tabs, current))
    .filter((item) => !item.href)
    .map((item) => ({
      label: item.label,
      url: docHref(item, framework),
      current: isCurrentDoc(item, current),
    }))
  const index = data.findIndex((item) => item.current)
  if (index === -1) return { prev: undefined, next: undefined }
  const prev = index > 0 ? data[index - 1] : undefined
  const next = index < data.length - 1 ? data[index + 1] : undefined
  return { prev, next }
}
