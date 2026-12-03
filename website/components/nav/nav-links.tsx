"use client"

import { getActiveTab, tabHref } from "lib/pagination-utils"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { tabs } from "sidebar.config"
import { css } from "styled-system/css"

export function NavLinks() {
  const pathname = usePathname()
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

const docsSections = ["overview", "guides", "components", "utilities"]

function docsLink(tabId: string, label: string): NavLink {
  const tab = tabs.find((tab) => tab.id === tabId)!
  return {
    href: tabHref(tab),
    label,
    isActive: (pathname) =>
      docsSections.includes(pathname.split("/")[1]) &&
      getActiveTab(pathname).id === tabId,
  }
}

export const navLinks: NavLink[] = [
  docsLink("overview", "Docs"),
  docsLink("components", "Components"),
  docsLink("utilities", "Utilities"),
  docsLink("guides", "Guides"),
  {
    href: "/blog",
    label: "Blog",
    isActive: (pathname) => pathname.startsWith("/blog"),
  },
]
