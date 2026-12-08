"use client"

import type { Post } from "lib/source"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { LuPin } from "react-icons/lu"
import * as styles from "../blog.css"

export type PostSummary = Omit<Post, "toc">

const filters = [
  { label: "All", value: "all" },
  { label: "Releases", value: "releases", type: "release" },
  { label: "Articles", value: "articles", type: "article" },
]

const shortDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  })

export function PostFilters() {
  const type = useSearchParams().get("type") ?? "all"
  return (
    <nav aria-label="Filter posts" className={styles.filters}>
      {filters.map((item) => (
        <Link
          key={item.value}
          href={item.value === "all" ? "/blog" : `/blog?type=${item.value}`}
          scroll={false}
          aria-current={type === item.value ? "page" : undefined}
          className={styles.filter}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

export function PostList(props: { posts: PostSummary[]; featured?: string }) {
  const { posts, featured } = props
  const type = useSearchParams().get("type") ?? "all"
  const postType = filters.find((item) => item.value === type)?.type
  const visible = postType
    ? posts.filter((post) => post.type === postType)
    : posts
  if (visible.length === 0)
    return <p className={styles.empty}>No posts here yet.</p>

  return (
    <div className={styles.list}>
      {visible.map((post) => (
        <Link
          key={post.slug}
          href={`/blog/${post.slug}`}
          className={styles.row}
        >
          <time dateTime={post.date.toISOString()} className={styles.date}>
            {shortDate(post.date)}
          </time>
          <span className={styles.rowText}>
            <span className={styles.rowTitle} data-part="title">
              {post.title}
              {post.slug === featured && (
                <LuPin
                  className={styles.featuredMark}
                  aria-label="Featured"
                  role="img"
                />
              )}
            </span>
            <span className={styles.rowLead}>{post.description}</span>
          </span>
          <span className={styles.rowAside}>
            <span className={styles.avatars}>
              {post.authors.map((author) => (
                <img
                  key={author.github}
                  src={`https://github.com/${author.github}.png?size=48`}
                  alt={author.name}
                  width={20}
                  height={20}
                  className={styles.avatar}
                />
              ))}
            </span>
            <span className={styles.typeLabel({ type: post.type })}>
              {post.type}
            </span>
          </span>
        </Link>
      ))}
    </div>
  )
}
