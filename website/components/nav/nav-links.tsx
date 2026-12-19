"use client"

import { useDocsTree } from "components/docs-tree-provider"
import type { DocsTab } from "lib/docs-tree"
import { getActiveTab, tabHref } from "lib/pagination-utils"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { css } from "styled-system/css"

export function NavLinks() {
  const pathname = usePathname()
  const navLinks = useNavLinks()
  return (
    <>
      {navLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={link.isActive(pathname) ? "page" : undefined}
          className={css({
            position: "relative",
            display: "flex",
            alignItems: "center",
            h: "full",
            fontSize: "14px",
            fontWeight: "medium",
            color: "ink.muted",
            transition: "color 120ms",
            _hover: { color: "ink" },
            outline: "none",
            "&:focus-visible > span": {
              outline: "2px solid",
              outlineColor: "border.primary.bold",
              outlineOffset: "4px",
              rounded: "xs",
            },
            _currentPage: { color: "ink" },
          })}
        >
          <span>{link.label}</span>
        </Link>
      ))}
    </>
  )
}

export interface NavLink {
  href: string
  label: string
  isActive: (pathname: string) => boolean
}

const docsSections = ["overview", "guides", "components", "utilities", "agents"]

function docsLink(tabs: DocsTab[], tabId: string, label: string): NavLink {
  const tab = tabs.find((tab) => tab.id === tabId)!
  return {
    href: tabHref(tab),
    label,
    isActive: (pathname) =>
      docsSections.includes(pathname.split("/")[1]) &&
      getActiveTab(tabs, pathname).id === tabId,
  }
}

export function getNavLinks(tabs: DocsTab[]): NavLink[] {
  return [
    docsLink(tabs, "overview", "Docs"),
    docsLink(tabs, "components", "Components"),
    docsLink(tabs, "utilities", "Utilities"),
    {
      href: "/examples",
      label: "Examples",
      isActive: (pathname) => pathname.startsWith("/examples"),
    },
    {
      href: "/blog",
      label: "Blog",
      isActive: (pathname) => pathname.startsWith("/blog"),
    },
  ]
}

export function useNavLinks() {
  return getNavLinks(useDocsTree())
}
