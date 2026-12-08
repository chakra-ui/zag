import { getDocsBySection, type DocsItem } from "./docs-tree"
import { frameworks } from "./framework-utils"
import { expandComponentContent } from "./mdx-expansion"
import { components as allComponents, docsByCategory } from "./source"

export function transformComponentDoc(itemId: string, framework?: string) {
  const comp = allComponents.find((c) => c.slug === itemId)
  if (!comp) return ""
  const content = comp.body.raw
  if (!content) return ""
  return expandComponentContent(content, comp, framework)
}

const componentItems = () =>
  getDocsBySection().find((section) => section.id === "components")?.items ?? []

export function getComponentsPerFramework(framework: string) {
  return componentItems()
    .map((item) => transformComponentDoc(item.id, framework))
    .filter(Boolean)
    .join("\n\n")
}

function formatDocItemForFull(item: DocsItem, framework?: string) {
  if (item.section === "components") {
    return transformComponentDoc(item.id, framework)
  }
  return docsByCategory[item.section].find((doc) => doc.slug === item.id)?.body
    .raw
}

export function getFullComponentsText() {
  return getDocsBySection()
    .map((section) => {
      if (section.id === "components") {
        return Object.entries(frameworks)
          .map(([framework, { label }]) => {
            const items = section.items
              .map((item) => formatDocItemForFull(item, framework))
              .filter(Boolean)
            return `\n## ${label}\n\n${items.join("\n")}`
          })
          .join("\n\n")
      }
      return section.items
        .map((item) => formatDocItemForFull(item))
        .filter(Boolean)
        .join("\n")
    })
    .filter(Boolean)
    .join("\n\n")
}
