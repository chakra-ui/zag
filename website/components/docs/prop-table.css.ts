import { css } from "styled-system/css"

const focusRing = {
  outline: "2px solid {colors.primary}",
  outlineOffset: "2px",
}
const mono = {
  fontFamily: "mono",
  fontSize: "12.5px",
  fontWeight: "normal",
} as const

export const root = css({
  my: "8",
  rounded: "surface",
  bg: "surface",
  boxShadow: "inset 0 0 0 1px {colors.line}",
  overflowX: "auto",
})

export const table = css({
  w: "full",
  borderCollapse: "collapse",
  fontSize: "14px",
})

export const th = css({
  px: "4",
  py: "2",
  textAlign: "start",
  bg: "ink/3",
  borderBottomWidth: "1px",
  borderColor: "line",
  fontSize: "13px",
  fontWeight: "medium",
  color: "ink",
  whiteSpace: "nowrap",
})

export const thEnd = css({ textAlign: "end", w: "1%" })

export const expandAll = css({
  fontSize: "12.5px",
  fontWeight: "medium",
  color: "ink.muted",
  cursor: "pointer",
  _hover: { color: "ink" },
  _focusVisible: focusRing,
})

// each prop row and its details share a tbody
export const group = css({
  "& + &": { borderTopWidth: "1px", borderColor: "line.edge" },
})

export const summary = css({
  cursor: "pointer",
  transition: "background 120ms",
  _hover: { bg: "ink/3" },
})

// markdown and value tables
export const td = css({
  px: "4",
  py: "3",
  verticalAlign: "top",
  borderColor: "line.edge",
  "tr + tr > &": { borderTopWidth: "1px" },
})

// prop rows: one line each
export const cell = css({ h: "11", px: "4", verticalAlign: "middle" })

export const trigger = css({
  display: "inline-flex",
  alignItems: "center",
  textAlign: "start",
  cursor: "pointer",
  rounded: "control",
  _focusVisible: focusRing,
})

export const key = css({
  ...mono,
  color: "ink",
  whiteSpace: "nowrap",
})

export const type = css({
  ...mono,
  color: "syntax.function",
  whiteSpace: "nowrap",
})

export const defaultValue = css({
  ...mono,
  color: "ink.muted",
  whiteSpace: "nowrap",
})

export const empty = css({ color: "ink.muted" })

export const chevronCell = css({ w: "1%", px: "4", textAlign: "end" })

export const chevron = css({
  display: "inline-block",
  boxSize: "4",
  color: "ink.muted",
  transition: "rotate 150ms",
  "[data-state=open] &": { rotate: "180deg" },
  _motionReduce: { transition: "none" },
})

export const details = css({
  px: "4",
  pt: "1",
  pb: "4",
})

export const description = css({
  maxW: "72ch",
  color: "ink.muted",
  fontSize: "sm",
  lineHeight: "1.6",
  textWrap: "pretty",
  // the page's prose styles size p and li; keep the table's size
  "& :is(p, li)": { fontSize: "inherit", lineHeight: "inherit", my: "0" },
  "& > * + *": { mt: "2" },
  "& ul": { listStyle: "disc", ps: "5" },
  "& li + li": { mt: "1" },
})

export const inlineCode = css({
  ...mono,
  fontSize: "0.92em",
  px: "1",
  py: "0.5",
  rounded: "control",
  bg: "ink/6",
  color: "ink",
})

export const meta = css({
  display: "grid",
  gridTemplateColumns: "auto minmax(0, 1fr)",
  columnGap: "4",
  rowGap: "1",
  mt: "3",
  "& dt": { fontSize: "13px", color: "ink.muted" },
  "& dd": { m: "0" },
})

export const fullType = css({
  ...mono,
  color: "syntax.function",
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
})
