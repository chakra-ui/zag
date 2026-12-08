import { css, cva } from "styled-system/css"

const focusRing = {
  outline: "2px solid {colors.primary}",
  outlineOffset: "2px",
} as const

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

export const filters = css({
  display: "inline-flex",
  flexShrink: "0",
  gap: "2px",
  p: "2px",
  mt: { base: "10", md: "12" },
  rounded: "surface",
  bg: "ink/5",
})

export const filter = css({
  display: "inline-flex",
  alignItems: "center",
  h: "28px",
  px: "3",
  rounded: "control",
  fontSize: "13px",
  fontWeight: "medium",
  color: "ink.muted",
  transitionProperty: "color, background",
  transitionDuration: "fast",
  _hover: { color: "ink" },
  _focusVisible: { ...focusRing, outlineOffset: "-2px" },
  _motionReduce: { transition: "none" },
  "&[aria-current=page]": {
    bg: "surface",
    color: "ink",
    boxShadow: "0 1px 2px color-mix(in oklab, {colors.ink} 10%, transparent)",
  },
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
    gridTemplateColumns: { md: "300px minmax(0, 1fr)" },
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

export const featuredTag = css({
  px: "1.5",
  py: "0.5",
  rounded: "control",
  bg: "ink/6",
  fontSize: "12px",
  fontWeight: "medium",
  color: "ink",
})

export const meta = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "2.5",
  fontSize: "13px",
  color: "ink.muted",
})

// plain mono label; releases get a small dot as the only accent
export const typeLabel = cva({
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: "1.5",
    fontFamily: "mono",
    fontSize: "11px",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    color: "ink.muted",
    whiteSpace: "nowrap",
  },
  variants: {
    type: {
      release: {
        _before: {
          content: '""',
          boxSize: "5px",
          rounded: "full",
          bg: "primary",
        },
      },
      article: {},
    },
  },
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
  display: "grid",
  gridTemplateColumns: {
    base: "minmax(0, 1fr)",
    md: "repeat(2, minmax(0, 1fr))",
  },
  columnGap: "10",
  rowGap: { base: "2", md: "4" },
  mt: "4",
})

// date and labels on top, then the title and summary
export const row = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto",
  gridTemplateAreas: '"date aside" "text text"',
  alignItems: "center",
  rowGap: "2.5",
  columnGap: "4",
  py: "4",
  rounded: "control",
  _focusVisible: focusRing,
  "&:hover [data-part=title]": { textDecorationColor: "ink" },
})

export const date = css({
  gridArea: "date",
  fontFamily: "mono",
  fontSize: "12px",
  color: "ink.muted",
  whiteSpace: "nowrap",
})

export const rowText = css({
  gridArea: "text",
  display: "flex",
  flexDirection: "column",
  gap: "1",
  minW: "0",
})

export const rowTitle = css({
  fontSize: "15px",
  fontWeight: "medium",
  letterSpacing: "-0.01em",
  color: "ink",
  textDecoration: "underline",
  textDecorationColor: "transparent",
  textUnderlineOffset: "4px",
  textDecorationThickness: "1px",
  transitionProperty: "text-decoration-color",
  transitionDuration: "fast",
  _motionReduce: { transition: "none" },
})

export const featuredMark = css({
  display: "inline-block",
  boxSize: "3.5",
  ms: "1.5",
  verticalAlign: "-2px",
  color: "ink.muted",
})

export const rowLead = css({
  fontSize: "14px",
  lineHeight: "1.55",
  color: "ink.muted",
  lineClamp: "2",
})

export const rowAside = css({
  gridArea: "aside",
  display: "flex",
  alignItems: "center",
  gap: "3",
})

export const avatars = css({ display: "flex" })

export const avatar = css({
  boxSize: "20px",
  rounded: "full",
  bg: "ink/6",
  boxShadow: "0 0 0 2px {colors.canvas}",
  "& + &": { ms: "-6px" },
})

export const empty = css({
  py: "12",
  mt: "8",
  fontSize: "14px",
  color: "ink.muted",
})
