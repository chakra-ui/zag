import { css } from "styled-system/css"

export const actions = css({
  display: "flex",
  gap: "1",
  ms: { base: "-2", sm: "auto" },
  me: "-2",
})

export const action = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
  h: "7",
  px: "2",
  rounded: "control",
  fontSize: "13px",
  fontWeight: "medium",
  color: "ink.muted",
  whiteSpace: "nowrap",
  transitionProperty: "color, background",
  transitionDuration: "fast",
  _hover: { color: "ink", bg: "ink/5" },
  _focusVisible: {
    outline: "2px solid {colors.primary}",
    outlineOffset: "2px",
  },
  _motionReduce: { transition: "none" },
  "& svg": { boxSize: "3.5", flexShrink: "0" },
})
