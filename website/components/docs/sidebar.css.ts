import { css } from "styled-system/css"

const focusRing = {
  outline: "2px solid {colors.primary}",
  outlineOffset: "-2px",
}

export const root = css({ pt: "12", pb: "10" })

export const framework = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  mb: "7",
  px: "2",
  "& > span": { textStyle: "eyebrow", color: "ink.muted" },
})

export const groups = css({
  display: "flex",
  flexDirection: "column",
  gap: "7",
})

export const group = css({ display: "flex", flexDirection: "column" })

export const heading = css({
  px: "2",
  pb: "2",
  textStyle: "eyebrow",
  color: "ink.muted",
})

export const list = css({ display: "flex", flexDirection: "column" })

export const link = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  h: "7",
  px: "2",
  rounded: "control",
  // Our font runs wider than most, so 13.5px reads like other docs' 14px
  fontSize: "13.5px",
  color: "ink/80",
  transition: "color 120ms",
  _hover: { color: "ink" },
  _focusVisible: focusRing,
  _currentPage: { color: "ink", fontWeight: "semibold" },
})

export const badge = css({
  px: "1.5",
  rounded: "full",
  bg: "primary.soft",
  fontSize: "11px",
  fontWeight: "medium",
  lineHeight: "18px",
  color: "primary",
})

// marks recently added pages; the hidden text keeps it announced
export const newDot = css({
  boxSize: "1.5",
  flexShrink: "0",
  rounded: "full",
  bg: "primary.solid",
})

export const srOnly = css({ srOnly: true })
