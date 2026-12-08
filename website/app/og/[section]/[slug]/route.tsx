import { type DataAttrDocKey, getDataAttrDoc } from "@zag-js/docs"
import { renderOgImage } from "lib/og-image"
import {
  agents,
  components,
  guides,
  overviews,
  posts,
  utilities,
} from "lib/source"

const sections = {
  overview: { label: "Overview", docs: overviews },
  guides: { label: "Guides", docs: guides },
  components: { label: "Components", docs: components },
  utilities: { label: "Utilities", docs: utilities },
  agents: { label: "Agents", docs: agents },
  blog: { label: "Blog", docs: posts },
}

function findDataAttrs(slug: string) {
  try {
    return getDataAttrDoc(slug as DataAttrDocKey)
  } catch {
    return undefined
  }
}

function getSelectors(slug: string) {
  const doc = findDataAttrs(slug)
  if (!doc) return undefined

  const attrs = Object.entries(
    doc.Trigger ?? doc.Root ?? Object.values(doc)[0] ?? {},
  )
  const part = attrs.find(([name]) => name.startsWith(`data-${slug}-`))
  const state =
    attrs.find(([name]) => name === "data-state") ??
    attrs.find(([, desc]) => desc.startsWith("Present when"))
  const value = state?.[1].match(/"([^"]+)"/)?.[1]

  const selectors = [
    part && `[${part[0]}]`,
    state && `[${state[0]}${value ? `="${value}"` : ""}]`,
  ].filter((selector) => selector !== undefined)

  return selectors.length ? selectors : undefined
}

export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return Object.entries(sections).flatMap(([section, { docs }]) =>
    docs.map((doc) => ({ section, slug: `${doc.slug}.png` })),
  )
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ section: string; slug: string }> },
) {
  const { section, slug } = await context.params
  const entry = sections[section as keyof typeof sections]
  const doc = entry?.docs.find((doc) => `${doc.slug}.png` === slug)
  if (!entry || !doc) return new Response("Not found", { status: 404 })
  return renderOgImage({
    section: entry.label,
    title: doc.title,
    description: doc.description,
    code: section === "components" ? getSelectors(doc.slug) : undefined,
    footer: `zagjs.com/${section}/${doc.slug}`,
  })
}
