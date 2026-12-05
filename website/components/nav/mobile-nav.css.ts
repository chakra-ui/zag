import { css, keyframes } from "styled-system/css"

const slideIn = keyframes({ from: { transform: "translateX(100%)" } })

const slideOut = keyframes({ to: { transform: "translateX(100%)" } })

const focusRing = {
  outline: "2px solid {colors.primary}",
  outlineOffset: "-2px",
}

const gutter = { base: "4", sm: "6", md: "8" }

export const trigger = css({ hideFrom: "lg" })

export const sheet = css({
  position: "fixed",
  inset: "0",
  zIndex: "100",
  overflowY: "auto",
  overscrollBehavior: "contain",
  bg: "canvas",
  outline: "0",
  _motionSafe: {
    _open: { animation: `${slideIn} 250ms cubic-bezier(0.32, 0.72, 0, 1)` },
    _closed: { animation: `${slideOut} 200ms cubic-bezier(0.32, 0.72, 0, 1)` },
  },
})

export const bar = css({
  position: "sticky",
  top: "0",
  zIndex: "1",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  h: "64px",
  px: gutter,
  bg: "canvas/72",
  backdropFilter: "blur(12px) saturate(1.4)",
})

export const brand = css({ display: "flex", alignItems: "center", gap: "3" })

export const body = css({
  display: "flex",
  flexDirection: "column",
  px: gutter,
  pb: "16",
})

export const rest = css({ display: "flex", flexDirection: "column" })

export const divider = css({ h: "1px", bg: "line", my: "6" })

export const docsBar = css({
  position: "sticky",
  top: "64px",
  zIndex: "1",
  mx: { base: "-4", sm: "-6", md: "-8" },
  px: gutter,
  pt: "2",
  pb: "3",
  bg: "canvas",
  borderBottomWidth: "1px",
  borderColor: "line",
})

export const sections = css({
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  p: "1",
  rounded: "control",
  bg: "ink/5",
})

export const sectionTab = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "1.5",
  h: "9",
  rounded: "control",
  fontSize: "14px",
  fontWeight: "medium",
  color: "ink.muted",
  cursor: "pointer",
  transition: "color 120ms, background 120ms, box-shadow 120ms",
  "& svg": { boxSize: "3.5" },
  _hover: { color: "ink" },
  _focusVisible: focusRing,
  _selected: {
    color: "ink",
    bg: "surface",
    boxShadow: "0 0 0 1px {colors.line}, 0 1px 2px rgb(0 0 0 / 0.06)",
  },
})

export const frameworkRow = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  mt: "3",
  fontSize: "15px",
  color: "ink.muted",
})

// pulls the page list out by its own link padding so the labels line up with the rest
export const pages = css({ mx: "-3" })

export const projectLinks = css({ display: "flex", flexWrap: "wrap", gap: "6" })

export const projectLink = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "2",
  fontSize: "15px",
  color: "ink.muted",
  transition: "color 120ms",
  _hover: { color: "ink" },
  _focusVisible: focusRing,
  _currentPage: { color: "ink" },
  "& svg": { boxSize: "4" },
})
