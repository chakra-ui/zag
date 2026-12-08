import { getDocsBySection, type DocsItem } from "lib/docs-tree"
import { frameworks } from "lib/framework-utils"
import { formatUrl } from "lib/pagination-utils"
import siteConfig from "site.config"

export const dynamic = "force-static"

function formatDocItem(item: DocsItem, framework?: string) {
  if (item.href) return `- [${item.label}](${item.href})`
  const href = formatUrl(item.section, item.id, framework)
  return `- [${item.label}](${siteConfig.url}${href}.md)`
}

type Section = ReturnType<typeof getDocsBySection>[number]

function formatSection(section: Section) {
  const header = `# ${section.label}\n`

  if (section.id === "components") {
    const itemsPerFramework = Object.entries(frameworks).map(
      ([framework, { label }]) => {
        const items = section.items.map((item) =>
          formatDocItem(item, framework),
        )
        return `\n## ${label}\n\n${items.join("\n")}`
      },
    )
    return `${header}${itemsPerFramework.join("\n\n")}`
  }

  const items = section.items.map((item) => formatDocItem(item))
  return `${header}\n${items.join("\n")}`
}

// every docs page, hidden ones included, grouped by folder
export function GET() {
  const text = getDocsBySection()
    .filter((section) => section.items.length > 0)
    .map(formatSection)
    .join("\n\n")

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  })
}
