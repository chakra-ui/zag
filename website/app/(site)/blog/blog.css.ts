import { css } from "styled-system/css"
import { container } from "theme/layout"

const focusRing = {
  outline: "2px solid {colors.primary}",
  outlineOffset: "2px",
} as const

// a reading list: one narrow column
export const column = css({ ...container, maxW: "768px", pb: "32" })

export const header = css({
  display: "flex",
  flexDirection: { base: "column", md: "row" },
  alignItems: { base: "flex-start", md: "flex-end" },
  justifyContent: "space-between",
  gap: "5",
  pt: { base: "10", md: "14" },
  pb: { base: "6", md: "8" },
})

export const headerCopy = css({
  display: "flex",
  flexDirection: "column",
  gap: "2",
  maxW: "560px",
})

export const title = css({
  fontSize: { base: "30px", md: "36px" },
  lineHeight: "1.1",
  fontWeight: "medium",
  letterSpacing: "-0.03em",
  color: "ink",
})

export const lead = css({
  fontSize: "15px",
  lineHeight: "1.6",
  color: "ink.muted",
  textWrap: "pretty",
})

// plain text links, the current one in full colour
export const filters = css({
  display: "flex",
  gap: "5",
  mb: "6",
})

export const filter = css({
  fontSize: "14px",
  fontWeight: "medium",
  color: "ink.muted",
  rounded: "control",
  transitionProperty: "color",
  transitionDuration: "fast",
  _hover: { color: "ink" },
  _focusVisible: focusRing,
  _motionReduce: { transition: "none" },
  "&[aria-current=page]": { color: "ink" },
})

export const featured = css({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  bg: "surface",
  rounded: "surface",
  borderWidth: "1px",
  borderColor: "line",
  boxShadow: "0 1px 2px color-mix(in oklab, {colors.ink} 5%, transparent)",
  overflow: "hidden",
  transitionProperty: "border-color",
  transitionDuration: "normal",
  _hover: {
    borderColor: "line.strong",
    "& [data-part=arrow]": { color: "ink", translate: "2px -2px" },
  },
  _focusVisible: focusRing,
  _motionReduce: { transition: "none" },
  "&[data-cover]": {
    gridTemplateColumns: { md: "220px minmax(0, 1fr)" },
  },
})

// the post page shows the cover large; on phones the index keeps it out of the way
export const featuredCover = css({
  display: { base: "none", md: "block" },
})

export const featuredBody = css({
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  gap: "2",
  px: { base: "5", md: "7" },
  py: { base: "5", md: "6" },
})

export const meta = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "2.5",
  fontSize: "13px",
  color: "ink.muted",
})

export const featuredTitle = css({
  mt: "1",
  fontSize: { base: "20px", md: "22px" },
  lineHeight: "1.25",
  fontWeight: "medium",
  letterSpacing: "-0.03em",
  color: "ink",
  textWrap: "balance",
})

export const featuredLead = css({
  maxW: "64ch",
  lineClamp: "2",
  fontSize: "15px",
  lineHeight: "1.65",
  color: "ink.muted",
  textWrap: "pretty",
})

export const featuredAuthors = css({
  display: "flex",
  flexWrap: "wrap",
  gap: "4",
  mt: "2",
})

export const featuredAuthor = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "2",
  fontSize: "13px",
  color: "ink.muted",
})

export const featuredArrow = css({
  position: "absolute",
  top: { base: "5", md: "6" },
  right: { base: "5", md: "6" },
  boxSize: "4",
  color: "ink.muted",
  transitionProperty: "color, translate",
  transitionDuration: "fast",
  _motionReduce: { transition: "none" },
})

export const list = css({
  display: "flex",
  flexDirection: "column",
  mt: { base: "4", md: "6" },
  listStyle: "none",
  p: "0",
  // faint lines between posts only, not around the list
  "& > li + li": { borderTopWidth: "1px", borderColor: "line/50" },
})

// title, then summary, then one quiet line of date and authors
export const row = css({
  display: "flex",
  flexDirection: "column",
  gap: "1.5",
  py: "6",
  rounded: "control",
  _focusVisible: focusRing,
  "&:hover [data-part=title]": { textDecorationColor: "ink" },
})

export const rowTitle = css({
  fontSize: "17px",
  lineHeight: "1.35",
  fontWeight: "medium",
  letterSpacing: "-0.015em",
  color: "ink",
  textWrap: "balance",
  textDecoration: "underline",
  textDecorationColor: "transparent",
  textUnderlineOffset: "4px",
  textDecorationThickness: "1px",
  transitionProperty: "text-decoration-color",
  transitionDuration: "fast",
  _motionReduce: { transition: "none" },
})

export const rowLead = css({
  fontSize: "15px",
  lineHeight: "1.6",
  color: "ink.muted",
  textWrap: "pretty",
})

export const rowMeta = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "1.5",
  mt: "1",
  fontSize: "13px",
  color: "ink.muted",
})

// filled pin: the post stays at the top of the list
export const pinned = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1",
  me: "1.5",
  fontWeight: "medium",
  color: "ink",
  "& svg": { boxSize: "3.5", fill: "currentColor", rotate: "45deg" },
})

export const avatar = css({
  boxSize: "20px",
  rounded: "full",
  bg: "ink/6",
  boxShadow: "0 0 0 2px {colors.canvas}",
  "& + &": { ms: "-6px" },
})
