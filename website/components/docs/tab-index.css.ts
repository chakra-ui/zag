import { css } from "styled-system/css"

export const grid = css({
  display: "grid",
  gridTemplateColumns: {
    base: "minmax(0, 1fr)",
    sm: "repeat(2, minmax(0, 1fr))",
  },
  gap: "4",
  mt: "8",
  mb: "16",
  p: "0",
  listStyle: "none",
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
  p: "4",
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

export const description = css({
  fontSize: "13.5px",
  lineHeight: "1.5",
  color: "ink.muted",
  textWrap: "pretty",
  lineClamp: "2",
  // Two lines either way, so every card in the grid is the same height
  minH: "2lh",
})
