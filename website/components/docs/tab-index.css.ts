import { css } from "styled-system/css"

export const sections = css({
  display: "flex",
  flexDirection: "column",
  gap: "8",
  mt: "8",
  mb: "16",
})

// a small label, so the groups read as one page and not as doc sections
export const heading = css({
  mt: "0 !important",
  mb: "3 !important",
  fontSize: "12px !important",
  fontWeight: "semibold",
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "ink.muted",
})

export const grid = css({
  display: "grid",
  gridTemplateColumns: {
    base: "minmax(0, 1fr)",
    sm: "repeat(2, minmax(0, 1fr))",
    md: "repeat(3, minmax(0, 1fr))",
  },
  gap: "2",
  m: "0",
  p: "0",
  listStyle: "none",
  // the docs text styles space list items apart
  "& > li": { m: "0" },
})

export const card = css({
  display: "flex",
  flexDirection: "column",
  h: "full",
  rounded: "surface",
  bg: "surface",
  boxShadow: "inset 0 0 0 1px {colors.line}",
  color: "ink",
  textDecoration: "none",
  transition: "box-shadow 150ms, translate 150ms",
  _hover: {
    translate: "0 -2px",
    boxShadow:
      "inset 0 0 0 1px {colors.line.strong}, 0 12px 24px -16px rgb(0 0 0 / 0.25)",
  },
  _focusVisible: {
    outline: "2px solid {colors.primary}",
    outlineOffset: "2px",
  },
})

export const body = css({
  display: "flex",
  flexDirection: "column",
  gap: "1",
  px: "4",
  py: "3",
})

export const title = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  fontSize: "15px",
  fontWeight: "medium",
})

export const badge = css({
  px: "1.5",
  rounded: "control",
  bg: "primary.soft",
  color: "primary",
  fontSize: "11px",
  fontWeight: "medium",
  lineHeight: "1.6",
})
