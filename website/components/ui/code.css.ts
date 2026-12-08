import { css } from "styled-system/css"

export const inlineCode = css({
  py: "0.1em",
  px: "0.4em",
  mx: "0.1em",
  rounded: "control",
  bg: "bg.code.inline",
  boxShadow: "inset 0 0 0 1px {colors.line.edge}",
  fontFamily: "mono",
  fontSize: "0.86em",
  fontWeight: "medium",
  color: "ink",
  whiteSpace: { base: "normal", md: "nowrap" },
  overflowWrap: "anywhere",
  boxDecorationBreak: "clone",
})
