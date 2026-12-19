import { getOverviewDoc } from "lib/source"
import { createPageMetadata } from "lib/seo"
import type { Metadata } from "next"
import { DocPage } from "components/docs/doc-page"
import { ExamplesLink } from "components/docs/mdx/resource-link"

const doc = getOverviewDoc("components")

export const metadata: Metadata = doc
  ? createPageMetadata({
      title: doc.title,
      description: doc.description,
      path: "/components",
      image: "/og/overview/components.png",
    })
  : {}

export default function ComponentsPage() {
  return (
    <DocPage
      category="overview"
      doc={doc}
      actions={<ExamplesLink href="/examples" label="Browse examples" />}
    />
  )
}
