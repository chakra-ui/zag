import { css } from "styled-system/css"
import { container } from "theme/layout"

export const page = css({
  display: "flex",
  flexDirection: "column",
  minH: "100dvh",
})

export const main = css({
  ...container,
  flex: "1",
  justifyContent: "center",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
  pt: { base: "20", md: "28" },
  pb: { base: "24", md: "32" },
})

// a tiny state machine: the visit ends in a state that doesn't exist
export const machine = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  mb: "10",
  fontFamily: "mono",
  fontSize: "13px",
})

export const state = css({
  display: "inline-flex",
  alignItems: "center",
  h: "8",
  px: "3",
  rounded: "control",
  bg: "surface",
  boxShadow: "inset 0 0 0 1px {colors.line.strong}",
  color: "ink",
})

// dashed: the state isn't defined
export const missing = css({
  display: "inline-flex",
  alignItems: "center",
  h: "8",
  px: "3",
  rounded: "control",
  border: "1px dashed {colors.line.strong}",
  color: "ink.muted",
})

export const edge = css({
  display: "flex",
  alignItems: "center",
  gap: "1",
  color: "ink.muted",
  fontSize: "11px",
  "& svg": { boxSize: "3.5" },
})

export const code = css({
  fontFamily: "mono",
  fontSize: "13px",
  color: "ink.muted",
  mb: "3",
})

export const title = css({
  maxW: "18ch",
  fontSize: "clamp(32px, 4.4vw, 48px)",
  lineHeight: "1.1",
  fontWeight: "medium",
  letterSpacing: "-0.035em",
  textWrap: "balance",
  color: "ink",
})

export const lead = css({
  mt: "4",
  maxW: "46ch",
  fontSize: "17px",
  lineHeight: "1.65",
  color: "ink.muted",
})

export const actions = css({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  gap: "3",
  mt: "10",
})
