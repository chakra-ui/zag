import { createMarkdownRenderer } from "fumadocs-core/content/md"
import {
  changesFor,
  getChangelog,
  groupBySeries,
  RECENT_RELEASES,
  releaseHref,
  type ChangelogEntry,
  type ChangelogRelease,
} from "lib/changelog"
import { rehypeSvelte } from "lib/svelte-highlight"
import { components, utilities } from "lib/source"
import type { MDXComponents } from "mdx/types"
import Link from "next/link"
import { Fragment } from "react"
import { LuChevronRight } from "react-icons/lu"
import siteConfig from "site.config"
import * as styles from "./changelog.css"

const COMPONENT_RELEASES = 5

const { MarkdownServer } = createMarkdownRenderer({
  rehypePlugins: [[rehypeSvelte, { ignoreMissing: true }]],
})

const pageHrefs = new Map([
  ...components.map((doc) => [doc.slug, `/components/${doc.slug}`] as const),
  ...utilities.map((doc) => [doc.slug, `/utilities/${doc.slug}`] as const),
])

type Components = { components: MDXComponents }

type AnchorProps = React.ComponentProps<"a">

const anchorOf = (components: MDXComponents) =>
  components.a as React.FC<AnchorProps>

function Markdown(props: Components & { children: string }) {
  return (
    <MarkdownServer components={props.components as any}>
      {props.children}
    </MarkdownServer>
  )
}

const isInline = (item: string) => !/\n\s*(\n|- |```)/.test(item)

function EntryText({
  entry,
  components,
}: Components & { entry: ChangelogEntry }) {
  if (entry.items.length === 1 && isInline(entry.items[0])) {
    return (
      <div className={styles.text}>
        <Markdown components={components}>{entry.items[0]}</Markdown>
      </div>
    )
  }
  if (entry.items.length === 1) {
    return (
      <div className={styles.body}>
        <Markdown components={components}>{entry.items[0]}</Markdown>
      </div>
    )
  }
  return (
    <ul className={styles.items}>
      {entry.items.map((item, index) => (
        <li key={index} className={styles.body}>
          <Markdown components={components}>{item}</Markdown>
        </li>
      ))}
    </ul>
  )
}

function Labels({ entry }: { entry: ChangelogEntry }) {
  if (!entry.label && !entry.breaking) return null
  // keep the written label when it doesn't split cleanly into pages
  const names = entry.label?.split(",").map((name) => name.trim()) ?? []
  const linkable = names.length === entry.slugs.length
  return (
    <span className={styles.labels}>
      {names.map((name, index) => {
        const href = linkable ? pageHrefs.get(entry.slugs[index]) : undefined
        const separator = index < names.length - 1 ? ", " : null
        return href ? (
          <Fragment key={name}>
            <Link href={href} className={styles.label}>
              {name}
            </Link>
            {separator}
          </Fragment>
        ) : (
          <Fragment key={name}>
            <span className={styles.label}>{name}</span>
            {separator}
          </Fragment>
        )
      })}
      {entry.breaking && names.length > 0 && " · "}
      {entry.breaking && <span className={styles.breaking}>Breaking</span>}
    </span>
  )
}

const sectionId = (title: string) => title.toLowerCase()

function ReleaseBody({
  release,
  components,
  level = "h3",
}: Components & { release: ChangelogRelease; level?: "h2" | "h3" }) {
  const Heading = level
  return release.sections.map((section, index) => (
    <div key={section.title ?? index}>
      {section.title && (
        <Heading
          id={level === "h2" ? sectionId(section.title) : undefined}
          className={
            level === "h2" ? styles.pageSectionTitle : styles.sectionTitle
          }
        >
          {section.title}
        </Heading>
      )}
      <ul className={styles.entries}>
        {section.entries.map((entry, index) => (
          <li key={index} className={styles.entry}>
            <Labels entry={entry} />
            <EntryText entry={entry} components={components} />
          </li>
        ))}
      </ul>
    </div>
  ))
}

function formatDate(date: string) {
  const value = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(value.getTime())) return date
  return value.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}

function ReleaseDate({ date }: { date: string }) {
  return (
    <time dateTime={date} className={styles.date}>
      {formatDate(date)}
    </time>
  )
}

function changeCounts(release: ChangelogRelease) {
  return release.sections
    .filter((section) => section.title)
    .map((section) => {
      const count = section.entries.reduce((n, e) => n + e.items.length, 0)
      return `${count} ${section.title!.toLowerCase()}`
    })
    .join(" · ")
}

/** The latest releases in full, then every older release by series */
export function Changelog({ components }: Components) {
  const releases = getChangelog()
  const recent = releases.slice(0, RECENT_RELEASES)
  const series = groupBySeries(releases.slice(RECENT_RELEASES))
  const A = anchorOf(components)

  return (
    <>
      {recent.map((release) => (
        <section key={release.id} className={styles.release}>
          <div className={styles.releaseHeader}>
            <h2 id={release.id} className={styles.releaseTitle}>
              <Link href={releaseHref(release)}>{release.version}</Link>
            </h2>
            <ReleaseDate date={release.date} />
          </div>
          <ReleaseBody release={release} components={components} />
        </section>
      ))}

      {series.length > 0 && (
        <section className={styles.release}>
          <h2 id="older-releases" className={styles.olderTitle}>
            Older releases
            <a
              className="anchor"
              aria-hidden
              tabIndex={-1}
              href="#older-releases"
            />
          </h2>
          {series.map((group, index) => (
            <details
              key={group.label}
              className={styles.older}
              open={index === 0}
            >
              <summary>
                <LuChevronRight aria-hidden className={styles.chevron} />
                {group.label}
                <span className={styles.date}>
                  {group.releases.length} releases
                </span>
              </summary>
              <ul className={styles.releaseIndex}>
                {group.releases.map((release) => (
                  <li key={release.id}>
                    <Link
                      href={releaseHref(release)}
                      className={styles.versionLink}
                    >
                      {release.version}
                    </Link>
                    <ReleaseDate date={release.date} />
                    <span className={styles.counts}>
                      {changeCounts(release)}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </section>
      )}

      <p className={styles.source}>
        <A href={`${siteConfig.repo.blobUrl}/CHANGELOG.md`}>
          View CHANGELOG.md on GitHub
        </A>
      </p>
    </>
  )
}

/** One release on its own page */
export function Release({
  version,
  components,
}: Components & { version: string }) {
  const releases = getChangelog()
  const index = releases.findIndex((release) => release.version === version)
  const release = releases[index]
  if (!release) return null
  const newer = releases[index - 1]
  const A = anchorOf(components)
  const older = releases[index + 1]

  return (
    <>
      <p className={styles.intro}>
        Released <ReleaseDate date={release.date} />.{" "}
        <A href="/overview/changelog">All releases</A>
      </p>
      <ReleaseBody release={release} components={components} level="h2" />
      <nav aria-label="Releases" className={styles.releaseNav}>
        {older ? (
          <Link href={releaseHref(older)} rel="prev" className={styles.navLink}>
            <span className={styles.date}>Older</span>
            {older.version}
          </Link>
        ) : (
          <span />
        )}
        {newer && (
          <Link href={releaseHref(newer)} rel="next" className={styles.navLink}>
            <span className={styles.date}>Newer</span>
            {newer.version}
          </Link>
        )}
      </nav>
    </>
  )
}

export function releaseToc(version: string) {
  const release = getChangelog().find((r) => r.version === version)
  return (release?.sections ?? [])
    .filter((section) => section.title)
    .map((section) => ({
      content: section.title!,
      slug: sectionId(section.title!),
      lvl: 2,
    }))
}

/** The latest changelog entries that name a component or utility page */
export function ComponentChangelog({
  slug,
  title,
  components,
}: Components & { slug: string; title: string }) {
  const changes = changesFor(getChangelog(), slug)
  if (!changes.length) return null
  const H2 = components.h2 as React.FC<React.ComponentProps<"h2">>
  const A = anchorOf(components)

  const releases = Map.groupBy(changes, (change) => change.release)
  const recent = [...releases].slice(0, COMPONENT_RELEASES)

  return (
    <section>
      <H2 id="changelog">
        Changelog
        <a className="anchor" aria-hidden tabIndex={-1} href="#changelog" />
      </H2>
      <p className={styles.intro}>
        Changes to {title} in its latest releases.{" "}
        <A href="/overview/changelog">See the full changelog</A>.
      </p>
      <ul className={styles.entries}>
        {recent.map(([release, changes]) => (
          <li key={release.id} className={styles.componentRelease}>
            <div className={styles.meta}>
              <Link href={releaseHref(release)} className={styles.versionLink}>
                {release.version}
              </Link>
              <ReleaseDate date={release.date} />
            </div>
            <ul className={styles.entries}>
              {changes.map(({ section, entry }, index) => (
                <li key={index} className={styles.entry}>
                  {(section || entry.breaking) && (
                    <span className={styles.labels}>
                      {section && (
                        <span className={styles.kind}>{section}</span>
                      )}
                      {section && entry.breaking && " · "}
                      {entry.breaking && (
                        <span className={styles.breaking}>Breaking</span>
                      )}
                    </span>
                  )}
                  <EntryText entry={entry} components={components} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  )
}
