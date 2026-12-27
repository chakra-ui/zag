"use client"

import { CopyPageWidget } from "components/docs/copy-page-widget"
import { MdxFooter } from "components/docs/mdx-footer"
import { Sidebar } from "components/docs/sidebar"
import { SkipNavContent, SkipNavLink } from "components/docs/skip-nav"
import { TableOfContents } from "components/docs/toc"
import { FooterCredits } from "components/footer"
import { TopNav } from "components/nav/top-nav"
import { usePathname } from "next/navigation"
import * as styles from "./docs-layout.css"

type DocsLayoutProps = {
  children: React.ReactNode
  doc: any
  /** buttons beside "Copy page" */
  actions?: React.ReactNode
  toc?: {
    title?: string
    data?: any[]
    getSlug?: (slug: string) => string
  }
}

export default function DocsLayout(props: DocsLayoutProps) {
  const { children, doc, toc } = props
  const tableOfContent = toc?.data ?? doc.frontmatter?.toc ?? []
  const hideToc = tableOfContent.length < 2
  const pathname = usePathname()

  return (
    <>
      <SkipNavLink>Skip to main content</SkipNavLink>
      <TopNav bordered />
      <SkipNavContent />
      <div className={styles.shell}>
        <aside className={styles.sidebar}>
          <div data-sidebar-scroll="" className={styles.scroll}>
            <Sidebar />
          </div>
        </aside>

        <main className={`mdx-content ${styles.main}`}>
          {doc?.title && (
            <div className={styles.header}>
              <div className={styles.titleRow}>
                <h1 className={styles.title}>{doc.title}</h1>
                {props.actions}
                {doc?.body?.raw && (
                  <CopyPageWidget slug={pathname} title={doc.title} />
                )}
              </div>
            </div>
          )}
          {children}
          <MdxFooter editUrl={doc?.editUrl} />
        </main>

        <div className={styles.toc}>
          <div className={styles.scroll}>
            {!hideToc && (
              <TableOfContents
                title={toc?.title}
                data={tableOfContent}
                getSlug={toc?.getSlug}
              />
            )}
          </div>
        </div>

        <footer className={styles.footer}>
          <FooterCredits />
        </footer>
      </div>
    </>
  )
}
