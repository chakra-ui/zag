"use client"

import { FrameworkSelect } from "components/docs/framework-select"
import { LogoWithLink } from "components/logo"
import { navControl } from "components/nav/control"
import { ThemeToggle } from "components/theme-toggle"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LuBookOpen, LuX } from "react-icons/lu"
import * as scrollArea from "@zag-js/scroll-area"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useEffect, useRef, useState } from "react"
import * as styles from "../examples.css"
import type { BarGroup } from "./examples-bar"

interface ExamplesSidebarProps {
  groups: BarGroup[]
  categories: string[]
}

export function ExamplesSidebar(props: ExamplesSidebarProps) {
  const pathname = usePathname()
  const [query, setQuery] = useState("")
  const search = query.trim().toLowerCase()
  const visible = props.groups.filter((group) =>
    group.title.toLowerCase().includes(search),
  )
  const searchRef = useRef<HTMLInputElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const scrollService = useMachine(scrollArea.machine, {
    id: "examples-sidebar",
  })
  const scroll = scrollArea.connect(scrollService, normalizeProps)

  // keep the current component in view when the page opens on it
  useEffect(() => {
    navRef.current
      ?.querySelector("[aria-current=page]")
      ?.scrollIntoView({ block: "nearest" })
  }, [pathname])

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarTop}>
        <LogoWithLink />
        {/* page-wide settings: the code shown follows the framework */}
        <div className={styles.sidebarSettings}>
          <FrameworkSelect id="examples-sidebar-framework" />
          <ThemeToggle className={navControl} />
        </div>
      </div>
      <div className={styles.searchField}>
        <input
          ref={searchRef}
          type="search"
          className={styles.search}
          placeholder="Filter components"
          aria-label="Filter components"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
        {query && (
          <button
            type="button"
            className={styles.searchClear}
            aria-label="Clear filter"
            onClick={() => {
              setQuery("")
              searchRef.current?.focus()
            }}
          >
            <LuX aria-hidden />
          </button>
        )}
      </div>
      <div className={styles.navScroll} {...scroll.getRootProps()}>
        <div className={styles.navViewport} {...scroll.getViewportProps()}>
          <nav
            ref={navRef}
            aria-label="Components"
            className={styles.sidebarNav}
            {...scroll.getContentProps()}
          >
            {props.categories.map((category) => {
              const groups = visible.filter(
                (group) => group.category === category,
              )
              if (!groups.length) return null
              return (
                <div key={category} className={styles.navGroup}>
                  <h2 className={styles.navHeading}>{category}</h2>
                  <ul className={styles.navList}>
                    {groups.map((group) => (
                      <li key={group.slug}>
                        <Link
                          href={`/examples/${group.slug}`}
                          className={styles.navLink}
                          aria-current={
                            pathname === `/examples/${group.slug}`
                              ? "page"
                              : undefined
                          }
                        >
                          {group.title}
                          <span className={styles.navCount}>{group.count}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
            {!visible.length && (
              <p className={styles.navEmpty}>No components match “{query}”.</p>
            )}
          </nav>
        </div>
        <div className={styles.navScrollbar} {...scroll.getScrollbarProps()}>
          <div className={styles.navThumb} {...scroll.getThumbProps()} />
        </div>
      </div>
      {/* the gallery has no site header, so this is the way back */}
      <Link href="/overview/introduction" className={styles.sidebarDocs}>
        <LuBookOpen aria-hidden />
        Docs
      </Link>
    </aside>
  )
}
