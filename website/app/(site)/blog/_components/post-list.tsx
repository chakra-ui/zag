"use client"

import type { Post } from "lib/source"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import type { ReactNode } from "react"
import { LuPin } from "react-icons/lu"
import * as styles from "../blog.css"

export type PostSummary = Omit<Post, "toc">

const filters = [
  { label: "All", value: undefined },
  { label: "Articles", value: "article" },
  { label: "Releases", value: "release" },
] as const

const longDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })

const toParam = (type: string) => `${type}s`

export function PostList(props: {
  posts: PostSummary[]
  featured?: ReactNode
  featuredType?: string
}) {
  const param = useSearchParams().get("type")
  const type = filters.find(
    (item) => item.value && toParam(item.value) === param,
  )?.value
  const visible = type
    ? props.posts.filter((post) => post.type === type)
    : props.posts

  return (
    <>
      <nav aria-label="Filter posts" className={styles.filters}>
        {filters.map((item) => (
          <Link
            key={item.label}
            href={item.value ? `/blog?type=${toParam(item.value)}` : "/blog"}
            scroll={false}
            aria-current={item.value === type ? "page" : undefined}
            className={styles.filter}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {(!type || type === props.featuredType) && props.featured}

      <ul className={styles.list}>
        {visible.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className={styles.row}>
              <span className={styles.rowTitle} data-part="title">
                {post.title}
              </span>
              <span className={styles.rowLead}>{post.description}</span>
              <span className={styles.rowMeta}>
                {post.featured && (
                  <span className={styles.pinned}>
                    <LuPin aria-hidden />
                    Featured
                  </span>
                )}
                <time dateTime={new Date(post.date).toISOString()}>
                  {longDate(new Date(post.date))}
                </time>
                <span aria-hidden>·</span>
                {post.authors.map((author) => author.name).join(", ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
