import { mdxComponents } from "components/docs/mdx-components"
import { getExampleGroup, getExampleGroups } from "lib/examples-index"
import { createPageMetadata } from "lib/seo"
import Link from "next/link"
import { notFound } from "next/navigation"
import { LuArrowLeft, LuArrowRight, LuArrowUpRight } from "react-icons/lu"
import { ExampleGallery } from "../_components/example-gallery"
import { getSidebarGroups } from "lib/example-categories"
import * as styles from "../examples.css"

// the docs' per-framework snippet, rendered on the server
const Snippet = mdxComponents.CodeSnippet as React.ComponentType<{ id: string }>

interface PageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getExampleGroups().map((group) => ({ slug: group.slug }))
}

export async function generateMetadata(props: PageProps) {
  const { slug } = await props.params
  const group = getExampleGroup(slug)
  if (!group) return {}
  return createPageMetadata({
    title: `${group.title} examples`,
    description: `Every ${group.title} demo from the Zag.js docs`,
    path: `/examples/${slug}`,
  })
}

export default async function ExampleGroupPage(props: PageProps) {
  const { slug } = await props.params
  const group = getExampleGroup(slug)
  if (!group) notFound()

  const groups = getSidebarGroups()
  const index = groups.findIndex((item) => item.slug === slug)
  const prev = groups[index - 1]
  const next = groups[index + 1]

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>{group.title}</h1>
        <span className={styles.count}>{group.examples.length}</span>
        <div className={styles.headerNav}>
          <Link href={group.href} className={styles.tileAction}>
            Docs
            <LuArrowUpRight aria-hidden />
          </Link>
        </div>
      </header>

      <ExampleGallery
        items={group.examples.map((example) => ({
          id: example.id,
          title: example.title,
          href: example.href,
          code: example.snippet && <Snippet id={example.snippet} />,
        }))}
      />
      {(prev || next) && (
        <nav className={styles.pager} aria-label="More components">
          {prev && (
            <Link href={`/examples/${prev.slug}`} className={styles.pagerLink}>
              <span className={styles.pagerLabel}>
                <LuArrowLeft aria-hidden />
                Previous
              </span>
              {prev.title}
            </Link>
          )}
          {next && (
            <Link
              href={`/examples/${next.slug}`}
              className={styles.pagerLink}
              data-next=""
            >
              <span className={styles.pagerLabel}>
                Next
                <LuArrowRight aria-hidden />
              </span>
              {next.title}
            </Link>
          )}
        </nav>
      )}
    </>
  )
}
