import { css } from "styled-system/css"
import { wideContainer } from "theme/layout"

const headerHeight = "64px"

const stickyColumn = {
  gridRow: "1 / span 2",
  position: "sticky",
  top: headerHeight,
  h: `calc(100dvh - ${headerHeight})`,
} as const

export const shell = css({
  display: "grid",
  gridTemplateColumns: {
    base: "minmax(0, 1fr)",
    lg: "220px minmax(0, 1fr)",
    xl: "220px minmax(0, 1fr) 232px",
  },
  columnGap: { lg: "10", xl: "12" },
  ...wideContainer,
})

export const sidebar = css({
  ...stickyColumn,
  gridColumn: "1",
  hideBelow: "lg",
})

export const toc = css({ ...stickyColumn, gridColumn: "3", hideBelow: "xl" })

export const scroll = css({
  // Clips the sr-only labels, which would otherwise stretch the page
  position: "relative",
  h: "full",
  overflowY: "auto",
  overscrollBehavior: "contain",
  scrollbarWidth: "none",
  // Room below the last link, so it doesn't sit on the viewport edge
  pb: "16",
  // Auto-scroll keeps the active link this far from the edges
  scrollPaddingBlock: "24",
})

export const main = css({
  minW: "0",
  w: "full",
  maxW: "690px",
  mx: "auto",
  pt: "14",
  pb: "24",
  // Prose reads lighter than headings and code, which keep full ink
  "& :is(p, li:not([role])):not([data-demo-stage] *)": {
    textStyle: "body",
    color: "ink/80",
  },
  "& :is(p, li) strong": { color: "ink" },
  // The page subtitle
  "& > p:first-of-type": {
    maxW: "60ch",
    fontSize: "16px",
    lineHeight: "1.6",
    mt: "0",
  },
})

export const header = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
  mb: "4",
})

export const titleRow = css({
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "4",
})

export const title = css({
  flex: "1",
  textStyle: "docTitle",
  color: "ink",
})

export const footer = css({
  gridColumn: { lg: "2" },
  w: "full",
  maxW: "690px",
  mx: "auto",
  borderTopWidth: "1px",
  borderColor: "line",
  py: "6",
})
