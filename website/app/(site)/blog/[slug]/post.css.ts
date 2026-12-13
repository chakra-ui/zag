import { css } from "styled-system/css"
import { wideContainer } from "theme/layout"

const focusRing = {
  outline: "2px solid {colors.primary}",
  outlineOffset: "2px",
} as const

// same columns as the docs shell: the article lines up with docs content, the
// table of contents with the docs one; the left rail stays empty to keep it centered
export const root = css({
  display: "grid",
  gridTemplateColumns: {
    base: "minmax(0, 1fr)",
    xl: "232px minmax(0, 1fr) 232px",
  },
  columnGap: "12",
  ...wideContainer,
})

export const article = css({
  display: "flex",
  flexDirection: "column",
  minW: "0",
  w: "full",
  maxW: "690px",
  mx: "auto",
  gridColumn: { xl: "2" },
  gridRow: { xl: "1" },
  pt: { base: "12", md: "20" },
  pb: "24",
})

// three blocks: breadcrumb, title with lede, byline
export const header = css({
  display: "flex",
  flexDirection: "column",
  gap: { base: "8", md: "10" },
})

export const heading = css({
  display: "flex",
  flexDirection: "column",
  gap: "5",
})

export const crumbs = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  fontSize: "13px",
  color: "ink.muted",
})

export const crumb = css({
  color: "ink.muted",
  transitionProperty: "color",
  transitionDuration: "fast",
  _hover: { color: "ink" },
  _focusVisible: focusRing,
  _motionReduce: { transition: "none" },
})

export const crumbType = css({ color: "ink" })

export const title = css({
  fontSize: "clamp(28px, 3.4vw, 40px)",
  lineHeight: "1.15",
  fontWeight: "medium",
  letterSpacing: "-0.03em",
  color: "ink",
  textWrap: "balance",
})

export const lead = css({
  maxW: "60ch",
  fontSize: "16px",
  lineHeight: "1.6",
  color: "ink.muted",
  textWrap: "pretty",
})

export const byline = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  columnGap: "4",
  rowGap: "3",
})

export const authors = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
})

export const avatars = css({ display: "flex", flexShrink: "0" })

export const avatar = css({
  display: "block",
  boxSize: "6",
  rounded: "full",
  bg: "ink/6",
  boxShadow: "0 0 0 2px {colors.canvas}",
  "& + &": { ms: "-6px" },
})

export const name = css({
  whiteSpace: "nowrap",
  rounded: "control",
  transitionProperty: "color",
  transitionDuration: "fast",
  _hover: { color: "ink.muted" },
  _focusVisible: focusRing,
  _motionReduce: { transition: "none" },
})

export const names = css({
  fontSize: "13px",
  fontWeight: "medium",
  color: "ink",
})

export const meta = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  fontSize: "13px",
  color: "ink.muted",
})

export const cover = css({ mt: { base: "10", md: "12" } })

// headings and code come from the shared mdx components; body text matches docs prose
export const prose = css({
  mt: { base: "10", md: "12" },
  color: "ink",
  "& :is(p, li:not([role]))": { textStyle: "body", color: "ink/80" },
  "& :is(p, li) strong": { color: "ink" },
  "& li::marker": { color: "ink.muted" },
  "& hr": { my: "10", borderColor: "line" },
  "& img": { maxW: "100%", h: "auto", rounded: "surface" },
})

export const aside = css({ gridColumn: "3", gridRow: "1", hideBelow: "xl" })

// starts level with the breadcrumb, like the docs table of contents
export const sticky = css({
  position: "sticky",
  top: "64px",
  pt: "6",
})

export const asideLinks = css({
  display: "flex",
  flexDirection: "column",
  gap: "2",
  pt: "5",
  borderTopWidth: "1px",
  borderColor: "line",
})

export const asideLink = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
  w: "fit-content",
  fontSize: "13px",
  color: "ink.muted",
  transitionProperty: "color",
  transitionDuration: "fast",
  _hover: { color: "ink" },
  _focusVisible: focusRing,
  _motionReduce: { transition: "none" },
  "& svg": { boxSize: "3.5", flexShrink: "0" },
})
