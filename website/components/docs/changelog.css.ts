import { css } from "styled-system/css"

export const release = css({
  mt: "12",
  pt: "8",
  borderTopWidth: "1px",
  borderColor: "border.subtle",
  "&:first-of-type": { mt: "8" },
})

export const releaseHeader = css({
  display: "flex",
  alignItems: "baseline",
  flexWrap: "wrap",
  gap: "3",
})

export const releaseTitle = css({
  textStyle: "h2Doc",
  fontFamily: "mono",
  "& a": { _hover: { color: "primary" } },
})

export const olderTitle = css({
  textStyle: "h2Doc",
})

export const chevron = css({
  alignSelf: "center",
  flexShrink: "0",
  color: "fg.muted",
  transition: "transform 120ms",
  "details[open] > summary > &": { transform: "rotate(90deg)" },
})

export const date = css({
  textStyle: "small",
  color: "fg.muted",
  fontVariantNumeric: "tabular-nums",
})

export const sectionTitle = css({
  textStyle: "h4Doc",
  mt: "6",
  mb: "2",
})

export const pageSectionTitle = css({
  textStyle: "h2Doc",
  mt: "10",
  mb: "3",
})

export const entries = css({
  ".mdx-content &": { my: "2", pl: "0", listStyleType: "none" },
})

export const entry = css({
  py: "1.5",
})

export const labels = css({
  display: "inline-flex",
  flexWrap: "wrap",
  gap: "1",
  mr: "2",
  verticalAlign: "1px",
})

const pill = {
  display: "inline-flex",
  alignItems: "center",
  px: "2",
  rounded: "full",
  borderWidth: "1px",
  fontSize: "12px",
  fontWeight: "medium",
  lineHeight: "20px",
  whiteSpace: "nowrap",
} as const

export const label = css({
  ...pill,
  borderColor: "border.strong",
  color: "ink",
  "a&": {
    transition: "border-color 120ms, color 120ms",
    _hover: { borderColor: "primary", color: "primary" },
    _focusVisible: {
      outline: "2px solid {colors.primary}",
      outlineOffset: "2px",
    },
  },
})

export const breaking = css({
  ...pill,
  borderColor: { base: "red.300", _dark: "red.800" },
  bg: { base: "red.50", _dark: "red.950" },
  color: { base: "red.700", _dark: "red.300" },
})

export const kind = css({
  ...pill,
  borderColor: "border.subtle",
  color: "fg.muted",
})

// one change reads inline with its labels; several become a nested list
export const text = css({
  display: "inline",
  "& > p": { display: "inline" },
})

export const items = css({
  ".mdx-content &": { mt: "1", mb: "0" },
})

export const body = css({
  "& p + p": { mt: "2" },
})

export const older = css({
  mt: "4",
  borderBottomWidth: "1px",
  borderColor: "border.subtle",
  "& summary": {
    display: "flex",
    listStyle: "none",
    alignItems: "baseline",
    gap: "3",
    py: "3",
    fontFamily: "mono",
    fontWeight: "medium",
    _focusVisible: {
      outline: "2px solid {colors.primary}",
      outlineOffset: "2px",
    },
  },
  "& summary::-webkit-details-marker": { display: "none" },
  "&[open]": { pb: "3" },
  scrollMarginTop: "32",
})

export const meta = css({
  display: "flex",
  alignItems: "baseline",
  flexWrap: "wrap",
  gap: "2",
  mb: "1",
})

export const versionLink = css({
  fontFamily: "mono",
  fontSize: "13px",
  fontWeight: "medium",
  color: "ink",
  textDecoration: "underline",
  textDecorationColor: "primary.solid/60",
  textUnderlineOffset: "3px",
  _hover: { color: "primary" },
})

export const componentRelease = css({
  py: "4",
  borderBottomWidth: "1px",
  borderColor: "border.subtle",
  _last: { borderBottomWidth: "0" },
})

export const intro = css({
  color: "fg.muted",
})

export const releaseIndex = css({
  ".mdx-content &": { my: "0", pl: "7", listStyleType: "none" },
  "& li": {
    display: "flex",
    alignItems: "baseline",
    flexWrap: "wrap",
    columnGap: "3",
    py: "1",
  },
})

export const counts = css({
  textStyle: "small",
  color: "fg.muted",
})

export const releaseNav = css({
  display: "flex",
  justifyContent: "space-between",
  gap: "4",
  mt: "12",
})

export const navLink = css({
  display: "flex",
  flexDirection: "column",
  gap: "0.5",
  px: "4",
  py: "3",
  rounded: "surface",
  borderWidth: "1px",
  borderColor: "border.subtle",
  fontFamily: "mono",
  fontWeight: "medium",
  transition: "border-color 120ms",
  _hover: { borderColor: "border.strong" },
  "&[rel=next]": { textAlign: "end" },
})

export const source = css({
  mt: "8",
})
