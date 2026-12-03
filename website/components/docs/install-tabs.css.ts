import { css } from "styled-system/css"

export const root = css({
  my: "8",
  rounded: "surface",
  bg: "bg.code.block",
  boxShadow: "inset 0 0 0 1px {colors.line}",
  overflow: "hidden",
})

export const bar = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  h: "10",
  ps: "1.5",
  pe: "2",
  borderBottomWidth: "1px",
  borderColor: "line",
})

export const pre = css({
  m: "0 !important",
  border: "0 !important",
  rounded: "0 !important",
  bg: "transparent !important",
})
