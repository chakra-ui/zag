import { css } from "styled-system/css"

export const root = css({ mt: "4" })

export const title = css({
  mt: "10",
  mb: "2",
  fontSize: "16px",
  fontWeight: "semibold",
  color: "ink",
  scrollMarginTop: "24",
})

export const meta = css({
  display: "flex",
  flexWrap: "wrap",
  gap: "2",
  "& code": {
    fontFamily: "mono",
    fontSize: "12.5px",
    px: "1.5",
    py: "0.5",
    rounded: "sm",
    bg: "ink/5",
    color: "ink",
  },
})

export const description = css({
  mt: "3",
  color: "ink.muted",
  fontSize: "15px",
  whiteSpace: "pre-line",
})
