import { css } from "styled-system/css"

export const root = css({ pt: "14", pb: "10" })

export const heading = css({
  mb: "3",
  textStyle: "eyebrow",
  color: "ink.muted",
})

export const list = css({ display: "flex", flexDirection: "column" })

export const link = css({
  display: "block",
  py: "1",
  fontSize: "13px",
  lineHeight: "1.45",
  color: "ink.muted",
  transition: "color 120ms",
  _hover: { color: "ink" },
  _focusVisible: {
    outline: "2px solid {colors.primary}",
    outlineOffset: "2px",
  },
  "[data-depth='3'] > &, [data-depth='4'] > &": { ps: "3" },
  "&[data-active]": { color: "ink", fontWeight: "medium" },
})
