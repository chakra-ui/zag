// Server only: every `<Example>` in the component and utility docs, with its heading and code snippet
import { docsByCategory, type Doc } from "./source"

export interface ExampleEntry {
  /** the demo's id in `demos/examples` */
  id: string
  title: string
  /** the `<CodeSnippet>` inside the `<Example>`, one per framework */
  snippet?: string
  /** the docs section that shows it */
  href: string
}

export interface ExampleGroup {
  slug: string
  title: string
  description: string
  /** from the page's frontmatter */
  group?: string | undefined
  href: string
  examples: ExampleEntry[]
}

const headingPattern = /^#{2,4}\s+(.+)$/
const examplePattern = /<Example id="([^"]+)"/
const snippetPattern = /<CodeSnippet id="([^"]+)"/

function readExamples(doc: Doc, category: string): ExampleEntry[] {
  const slugByHeading = new Map(
    doc.frontmatter.toc.map((item) => [item.content, item.slug]),
  )
  const entries: ExampleEntry[] = []
  let title = doc.title
  let anchor = ""
  let open: ExampleEntry | undefined

  for (const line of doc.body.raw.split("\n")) {
    const heading = line.match(headingPattern)
    if (heading) {
      title = heading[1].trim()
      anchor = slugByHeading.get(title) ?? ""
      continue
    }
    const example = line.match(examplePattern)
    if (example) {
      open = {
        id: example[1],
        title,
        href: `/${category}/${doc.slug}${anchor ? `#${anchor}` : ""}`,
      }
      entries.push(open)
      continue
    }
    const snippet = line.match(snippetPattern)
    if (snippet && open && !open.snippet) open.snippet = snippet[1]
    if (line.includes("</Example>")) open = undefined
  }

  return entries
}

function toGroups(category: "components" | "utilities") {
  return docsByCategory[category]
    .map((doc) => ({
      slug: doc.slug,
      title: doc.label ?? doc.title,
      description: doc.description,
      group: doc.group,
      href: `/${category}/${doc.slug}`,
      examples: readExamples(doc, category),
    }))
    .filter((group) => group.examples.length > 0)
}

export function getExampleGroup(slug: string) {
  return getExampleGroups().find((group) => group.slug === slug)
}

// every docs page with a `<Resources>` asks, so the docs are read once
let groups: ExampleGroup[] | undefined

export function getExampleGroups(): ExampleGroup[] {
  groups ??= [...toGroups("components"), ...toGroups("utilities")].sort(
    (a, b) => a.title.localeCompare(b.title),
  )
  return groups
}
