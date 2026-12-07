import { css } from "styled-system/css"

export const root = css({
  my: "8",
  rounded: "surface",
  bg: "bg.code.block",
  boxShadow: "inset 0 0 0 1px {colors.line}",
  overflow: "hidden",
  "& pre": { m: "0", border: "0", rounded: "0", bg: "transparent" },
  "& [data-file-tabs-panel] > div": { my: "0" },
})

export const bar = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
  minH: "10",
  ps: "1.5",
  pe: "2",
  borderBottomWidth: "1px",
  borderColor: "line",
  "& > button": { flexShrink: "0" },
})

// long paths scroll sideways; the copy button stays put
export const list = css({
  minW: "0",
  overflowX: "auto",
  scrollbarWidth: "none",
  "&::-webkit-scrollbar": { display: "none" },
})

export const trigger = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
  fontFamily: "mono",
  fontSize: "12.5px",
  whiteSpace: "nowrap",
  "& svg": { boxSize: "3.5", flexShrink: "0" },
})
