import type { Metadata } from "next"
import { PostCover } from "app/(site)/blog/_components/post-cover"
import { PostFilters, PostList } from "app/(site)/blog/_components/post-list"
import { pageContainer } from "components/page/page-header"
import { createPageMetadata } from "lib/seo"
import { posts } from "lib/source"
import Link from "next/link"
import { Suspense } from "react"
import { LuArrowUpRight } from "react-icons/lu"
import * as styles from "./blog.css"

export const metadata: Metadata = {
  ...createPageMetadata({
    title: "Zag Blog",
    description: "Releases and guides from the Zag team.",
    path: "/blog",
  }),
  // the root template would add a second "Zag"
  title: { absolute: "Zag Blog" },
}

const longDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })

export default function BlogPage() {
  const featured = posts.find((post) => post.featured) ?? posts[0]
  const summaries = posts.map(({ toc: _toc, ...post }) => post)

  return (
    <div className={pageContainer}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <h1 className={styles.title}>Blog</h1>
          <p className={styles.lead}>Releases and guides from the Zag team.</p>
        </div>
      </header>

      {featured && (
        <Link
          href={`/blog/${featured.slug}`}
          className={styles.featured}
          data-cover={featured.cover ? "" : undefined}
        >
          {featured.cover && (
            <span className={styles.featuredCover}>
              <PostCover cover={featured.cover} size="sm" />
            </span>
          )}
          <LuArrowUpRight
            className={styles.featuredArrow}
            data-part="arrow"
            aria-hidden
          />
          <span className={styles.featuredBody}>
            <span className={styles.meta}>
              <span className={styles.featuredTag}>Featured</span>
              <time dateTime={featured.date.toISOString()}>
                {longDate(featured.date)}
              </time>
            </span>
            <span className={styles.featuredTitle}>{featured.title}</span>
            <span className={styles.featuredLead}>{featured.description}</span>
            <span className={styles.featuredAuthors}>
              {featured.authors.map((author) => (
                <span key={author.github} className={styles.featuredAuthor}>
                  <img
                    src={`https://github.com/${author.github}.png?size=48`}
                    alt=""
                    width={20}
                    height={20}
                    className={styles.avatar}
                  />
                  {author.name}
                </span>
              ))}
            </span>
          </span>
        </Link>
      )}

      <Suspense>
        <PostFilters />
        <PostList posts={summaries} featured={featured?.slug} />
      </Suspense>
    </div>
  )
}
