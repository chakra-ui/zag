import { css } from "styled-system/css"

const focusRing = {
  outline: "2px solid",
  outlineColor: "accent",
  outlineOffset: "1px",
}

export const shell = css({
  display: "grid",
  gridTemplateColumns: { base: "minmax(0, 1fr)", lg: "272px minmax(0, 1fr)" },
  minH: "100dvh",
})

// Sidebar, from desktop width

export const sidebar = css({
  display: { base: "none", lg: "flex" },
  position: "sticky",
  top: "0",
  flexDirection: "column",
  gap: "4",
  h: "100dvh",
  p: "4",
})

export const sidebarTop = css({
  display: "flex",
  alignItems: "center",
  gap: "3",
  h: "10",
  px: "1",
})

export const sidebarDocs = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  h: "9",
  px: "3",
  rounded: "control",
  fontSize: "14px",
  color: "ink.muted",
  transition: "background 120ms, color 120ms",
  _hover: { bg: "ink/5", color: "ink" },
  _focusVisible: focusRing,
  "& svg": { boxSize: "4" },
})

export const sidebarSettings = css({
  display: "flex",
  alignItems: "center",
  gap: "1",
  ms: "auto",
})

export const searchField = css({ position: "relative" })

export const search = css({
  w: "full",
  h: "8",
  ps: "3",
  pe: "8",
  rounded: "control",
  bg: "ink/5",
  fontSize: "13.5px",
  color: "ink",
  _placeholder: { color: "ink.muted" },
  _focusVisible: focusRing,
  // the browser's own clear icon, replaced by `searchClear`
  "&::-webkit-search-cancel-button": { display: "none" },
})

export const searchClear = css({
  position: "absolute",
  insetEnd: "1",
  top: "1",
  display: "grid",
  placeItems: "center",
  boxSize: "6",
  rounded: "control",
  color: "ink.muted",
  _hover: { color: "ink", bg: "ink/5" },
  _focusVisible: focusRing,
})

// a scroll area: the scrollbar shows only while you hover or scroll
export const navScroll = css({
  position: "relative",
  flex: "1",
  minH: "0",
  mx: "-2",
})

export const navViewport = css({
  h: "full",
  px: "2",
  scrollbarWidth: "none",
  "&::-webkit-scrollbar": { display: "none" },
  _focusVisible: focusRing,
  maskImage:
    "linear-gradient(to bottom, transparent, #000 min(1.5rem, var(--scroll-area-overflow-y-start)), #000 calc(100% - min(1.5rem, var(--scroll-area-overflow-y-end))), transparent)",
})

export const navScrollbar = css({
  display: "flex",
  flexDirection: "column",
  w: "2",
  p: "0.5",
  opacity: "0",
  transition: "opacity 200ms 300ms",
  "&[data-hover], &[data-scrolling], &[data-dragging]": {
    opacity: "1",
    transitionDuration: "75ms",
    transitionDelay: "0ms",
  },
  "&:not([data-overflow-y])": { display: "none" },
})

export const navThumb = css({
  rounded: "full",
  bg: "ink/25",
  _hover: { bg: "ink/40" },
  "&[data-dragging]": { bg: "ink/40" },
})

export const sidebarNav = css({
  display: "flex",
  flexDirection: "column",
  gap: "5",
  pt: "1",
  pb: "6",
})

export const navGroup = css({
  display: "flex",
  flexDirection: "column",
  gap: "1",
})

export const navHeading = css({
  px: "2",
  fontSize: "11px",
  fontWeight: "semibold",
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "ink.muted",
})

export const navList = css({ display: "flex", flexDirection: "column" })

export const navLink = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
  h: "7",
  px: "2",
  rounded: "control",
  fontSize: "13.5px",
  color: "ink/80",
  transition: "color 120ms",
  _hover: { color: "ink" },
  _focusVisible: focusRing,
  _currentPage: {
    color: "ink",
    fontWeight: "semibold",
    bg: { base: "ink/5", lg: "transparent" },
  },
})

export const navCount = css({
  fontSize: "12px",
  fontWeight: "normal",
  color: "ink.muted",
  fontVariantNumeric: "tabular-nums",
})

export const navEmpty = css({ px: "2", fontSize: "13px", color: "ink.muted" })

// Top bar, below desktop width

export const bar = css({
  display: { base: "grid", lg: "none" },
  position: "sticky",
  top: "0",
  // below the demo popups, which start at 50
  zIndex: "40",
  gridTemplateColumns: "1fr auto 1fr",
  alignItems: "center",
  gap: "4",
  h: "14",
  px: { base: "4", md: "6" },
  bg: "canvas/80",
  backdropFilter: "blur(12px) saturate(1.4)",
})

export const barStart = css({ display: "flex", alignItems: "center", gap: "3" })

export const barCenter = css({
  display: "flex",
  alignItems: "center",
  gap: "1",
})

export const barEnd = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: "2",
})

export const switcher = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
  minW: { base: "140px", sm: "200px" },
  h: "8",
  ps: "3",
  pe: "2",
  rounded: "control",
  bg: "ink/6",
  fontSize: "14px",
  fontWeight: "medium",
  color: "ink",
  cursor: "pointer",
  transition: "background 120ms",
  _hover: { bg: "ink/10" },
  _open: { bg: "ink/10" },
  _focusVisible: focusRing,
})

export const switcherChevron = css({ color: "ink.muted" })

export const menuPositioner = css({ zIndex: "1000" })

export const menuContent = css({
  w: "260px",
  maxH: "min(70dvh, 560px)",
  overflowY: "auto",
  p: "1.5",
  rounded: "surface",
  bg: "surface",
  boxShadow: {
    base: "0 0 0 1px rgb(0 0 0 / 0.08), 0 4px 8px -4px rgb(0 0 0 / 0.04), 0 16px 24px -8px rgb(0 0 0 / 0.06)",
    _dark:
      "0 0 0 1px rgb(255 255 255 / 0.1), 0 16px 32px -8px rgb(0 0 0 / 0.6)",
  },
  outline: "0",
})

export const menuGroup = css({ "& + &": { mt: "2" } })

export const menuGroupLabel = css({
  px: "2",
  py: "1.5",
  fontSize: "11px",
  fontWeight: "semibold",
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "ink.muted",
})

export const menuItem = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
  h: "8",
  px: "2",
  rounded: "control",
  fontSize: "14px",
  color: "ink/80",
  cursor: "pointer",
  _highlighted: { bg: "ink/5", color: "ink" },
})

export const menuCount = css({
  fontSize: "12px",
  color: "ink.muted",
  fontVariantNumeric: "tabular-nums",
})

export const menuCheck = css({ color: "ink" })

// Page

export const main = css({
  display: "flex",
  flexDirection: "column",
  gap: "5",
  w: "full",
  px: { base: "3", md: "5" },
  pt: { base: "4", lg: "5" },
  pb: "16",
})

// One line, so the demos start near the top
export const header = css({
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  columnGap: "3",
  rowGap: "1",
  px: "1",
})

export const title = css({
  fontSize: "18px",
  fontWeight: "semibold",
  letterSpacing: "-0.01em",
  color: "ink",
})

export const prompt = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
  ms: { md: "auto" },
  fontSize: "13px",
  color: "ink.muted",
})

export const promptIcon = css({ flexShrink: 0, color: "accent" })

export const count = css({
  fontSize: "13px",
  color: "ink.muted",
  fontVariantNumeric: "tabular-nums",
})

export const headerNav = css({
  display: "flex",
  alignItems: "center",
  gap: "0.5",
  ms: "auto",
})

export const grid = css({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 520px), 1fr))",
  gap: "3",
  "&[data-featured]": {
    gridTemplateColumns: {
      base: "minmax(0, 1fr)",
      md: "repeat(2, minmax(0, 1fr))",
      "2xl": "repeat(3, minmax(0, 1fr))",
    },
  },
})

export const tile = css({
  display: "flex",
  flexDirection: "column",
  rounded: "16px",
  bg: "ink/3",
  scrollMarginTop: "20",
})

export const tileBar = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
  h: "11",
  ps: "4",
  pe: "2",
})

export const tileTitle = css({
  minW: "0",
  truncate: true,
  fontSize: "13px",
  fontWeight: "medium",
  color: "ink/80",
})

export const tileActions = css({
  display: "flex",
  alignItems: "center",
  gap: "0.5",
})

const action = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "1.5",
  h: "7",
  rounded: "control",
  fontSize: "12.5px",
  color: "ink.muted",
  transitionProperty: "color, background",
  transitionDuration: "fast",
  _hover: { color: "ink", bg: "ink/6" },
  _focusVisible: focusRing,
  "&:disabled, &[data-disabled]": { opacity: "0.4", pointerEvents: "none" },
  "& svg": { boxSize: "3.5" },
} as const

export const tileAction = css(action, { px: "2" })

export const iconAction = css(action, { w: "7" })

// the demo sits on an inset card, so the tile needs no border
export const stage = css({
  flex: "1",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minH: "320px",
  mx: "1.5",
  mb: "1.5",
  p: { base: "6", md: "10" },
  rounded: "12px",
  bg: "canvas",
  "& > *": { maxW: "full", minW: "0" },
})

export const pager = css({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "3",
  pt: "6",
})

export const pagerLink = css({
  display: "flex",
  flexDirection: "column",
  gap: "1",
  px: "5",
  py: "4",
  rounded: "16px",
  bg: "ink/3",
  fontSize: "15px",
  fontWeight: "medium",
  color: "ink",
  transition: "background 120ms",
  _hover: { bg: "ink/6" },
  _focusVisible: focusRing,
  "&[data-next]": { gridColumn: "2", alignItems: "flex-end", textAlign: "end" },
})

export const pagerLabel = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
  fontSize: "12.5px",
  fontWeight: "normal",
  color: "ink.muted",
  "& svg": { boxSize: "3.5" },
})

export const placeholder = css({ fontSize: "13px", color: "ink.muted" })

// Code sheet

export const sheetHeader = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
  h: "14",
  ps: "5",
  pe: "3",
  flexShrink: "0",
})

export const sheetTitle = css({
  minW: "0",
  truncate: true,
  fontSize: "15px",
  fontWeight: "medium",
  color: "ink",
})

export const sheetBody = css({
  flex: "1",
  minH: "0",
  display: "flex",
  flexDirection: "column",
  gap: "3",
  overflowY: "auto",
  px: "3",
  pb: "3",
})

export const sheetStage = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: "0",
  minH: "260px",
  p: "8",
  rounded: "12px",
  bg: "ink/3",
  "& > *": { maxW: "full", minW: "0" },
})

export const sheetCode = css({
  // the snippet brings its own frame
  "& > div": { my: "0" },
  // the sheet scrolls, so code shows whole instead of behind "Show more"
  "& pre": { maxH: "none !important" },
  "& [data-collapsible]::after, & [data-collapsible] > button": {
    display: "none",
  },
})
