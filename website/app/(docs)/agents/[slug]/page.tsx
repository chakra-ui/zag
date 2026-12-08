import { getAgentDoc, getAgentPaths } from "lib/source"
import { createPageMetadata } from "lib/seo"
import type { Metadata } from "next"
import { DocPage } from "components/docs/doc-page"

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params
  const doc = getAgentDoc(slug)

  if (!doc) return {}

  return createPageMetadata({
    title: doc.title,
    description: doc.description,
    path: `/agents/${slug}`,
    image: `/og/agents/${slug}.png`,
  })
}

export async function generateStaticParams() {
  return getAgentPaths()
}

export default async function AgentPage({ params }: PageProps) {
  const { slug } = await params
  const doc = getAgentDoc(slug)

  return <DocPage category="agents" doc={doc} />
}
