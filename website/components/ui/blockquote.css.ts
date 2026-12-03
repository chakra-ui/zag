import { css } from "styled-system/css"

export const root = css({
  my: "6",
  px: "5",
  py: "4",
  rounded: "surface",
  bg: "surface",
  boxShadow: "inset 0 0 0 1px {colors.line}",
  color: "ink/80",
  "& p": { m: "0" },
  "& p + p": { mt: "3" },
  "& strong": { color: "ink", fontWeight: "medium" },
})

export const label = css({
  display: "block",
  mb: "2",
  fontFamily: "mono",
  fontSize: "11px",
  fontWeight: "medium",
  lineHeight: "1",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "primary",
})
