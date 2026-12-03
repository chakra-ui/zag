import { css } from "styled-system/css"

export const root = css({
  position: "relative",
  my: "8",
  rounded: "surface",
  bg: "bg.code.block",
  boxShadow: "inset 0 0 0 1px {colors.line}",
  overflow: "hidden",
})

export const copy = css({
  position: "absolute",
  top: "2",
  insetInlineEnd: "2",
  zIndex: "1",
})

// the code inside sits flush on the plate
export const panel = css({
  "& > div, & .prose > div": { my: "0" },
  "& pre": {
    m: "0",
    border: "0",
    rounded: "0",
    bg: "transparent",
    // Still scrolls; the bar just isn't drawn
    scrollbarWidth: "none",
    "&::-webkit-scrollbar": { display: "none" },
  },
})

export const empty = css({ p: "4", fontSize: "14px", color: "ink.muted" })
