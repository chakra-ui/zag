"use client"

import { GithubIcon, HeartIcon } from "components/icons"
import { Search } from "components/search-dialog"
import { ThemeToggle } from "components/theme-toggle"
import siteConfig from "site.config"
import { css, cx } from "styled-system/css"
import { wideContainer } from "theme/layout"
import { Box, Flex, HStack } from "styled-system/jsx"
import { LogoWithLink } from "../logo"
import { navCluster, navControl } from "./control"
import { MobileNav } from "./mobile-nav"
import { NavLinks } from "./nav-links"
import { VersionSelect } from "./version-select"

const hideOnMobile = css({ hideBelow: "md" })
// A pink heart so the ask is easy to spot
const sponsor = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
  h: "8",
  px: "2.5",
  rounded: "control",
  fontSize: "13px",
  fontWeight: "medium",
  color: "ink",
  transition: "background 120ms",
  _hover: { bg: "color-mix(in srgb, #db2777 10%, transparent)" },
  _focusVisible: {
    outline: "2px solid {colors.primary}",
    outlineOffset: "2px",
  },
  "& svg": { boxSize: "3.5", color: { base: "#db2777", _dark: "#f472b6" } },
})

interface TopNavProps {
  /** a bottom rule, for pages whose content scrolls under the header */
  bordered?: boolean
}

export function TopNav(props: TopNavProps) {
  return (
    <Box
      as="header"
      bg="canvas/72"
      backdropFilter="blur(12px) saturate(1.4)"
      position="sticky"
      top="0"
      width="full"
      // Below the demo popups, which start at 50
      zIndex="40"
      data-bordered={props.bordered || undefined}
      // a shadow, not a border, so the header is the same height everywhere
      css={{
        "&[data-bordered]": { boxShadow: "inset 0 -1px 0 {colors.line}" },
      }}
    >
      <Flex
        alignItems="center"
        justifyContent="space-between"
        gap={{ base: "3", md: "6" }}
        className={css(wideContainer)}
        w="full"
        h="64px"
      >
        <HStack gap="8" h="full">
          <HStack gap="3">
            <LogoWithLink />
            <VersionSelect />
          </HStack>
          <HStack as="nav" aria-label="Main" hideBelow="lg" gap="28px" h="full">
            <NavLinks />
          </HStack>
        </HStack>
        <HStack gap="2" ms="auto">
          <a
            className={cx(sponsor, hideOnMobile)}
            href={siteConfig.openCollective.url}
            target="_blank"
            rel="noreferrer"
          >
            <HeartIcon />
            Sponsor
          </a>
          <Box w={{ md: "200px" }}>
            <Search />
          </Box>
          <div className={navCluster}>
            <a
              className={cx(navControl, hideOnMobile)}
              href={siteConfig.repo.url}
              target="_blank"
              rel="noreferrer"
              aria-label="View Zag.js on GitHub"
            >
              <GithubIcon />
            </a>
            <ThemeToggle className={navControl} />
            <MobileNav className={navControl} />
          </div>
        </HStack>
      </Flex>
    </Box>
  )
}
