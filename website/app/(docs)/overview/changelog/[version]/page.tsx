import DocsLayout from "app/(docs)/docs-layout"
import { Release, releaseToc } from "components/docs/changelog"
import { FrameworkProvider } from "components/docs/framework"
import { mdxComponents } from "components/docs/mdx-components"
import { getChangelog, getRelease } from "lib/changelog"
import { createPageMetadata } from "lib/seo"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

type PageProps = {
  params: Promise<{ version: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { version } = await params
  const release = getRelease(version)
  if (!release) return {}

  return createPageMetadata({
    title: `Changelog ${version}`,
    description: `New features, fixes and changes in Zag ${version}.`,
    path: `/overview/changelog/${version}`,
    image: "/og/overview/changelog.png",
  })
}

export async function generateStaticParams() {
  return getChangelog().map((release) => ({ version: release.version }))
}

export default async function ReleasePage({ params }: PageProps) {
  const { version } = await params
  if (!getRelease(version)) notFound()

  return (
    <FrameworkProvider value={undefined}>
      <DocsLayout
        doc={{ title: version, frontmatter: { toc: releaseToc(version) } }}
      >
        <Release version={version} components={mdxComponents} />
      </DocsLayout>
    </FrameworkProvider>
  )
}
