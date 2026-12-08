import { sva } from "styled-system/css"

// same dotted plate as the docs link cards, so covers follow the theme
export const postCover = sva({
  slots: ["root", "mark", "label", "glyph", "foot"],
  base: {
    root: {
      position: "relative",
      display: "grid",
      gridTemplateColumns: "1fr auto",
      gridTemplateRows: "auto 1fr",
      gap: "6",
      overflow: "hidden",
      bg: "color-mix(in oklab, {colors.ink} 3%, {colors.surface})",
      bgImage:
        "radial-gradient(circle, color-mix(in oklab, {colors.ink} 14%, transparent) 1px, transparent 1.5px)",
      bgSize: "14px 14px",
      color: "ink",
    },
    mark: {
      display: "grid",
      placeItems: "center",
      rounded: "surface",
      bg: "surface",
      boxShadow: "0 0 0 1px {colors.line}",
      color: "primary",
      "& svg": { w: "56%", h: "auto" },
    },
    label: {
      justifySelf: "end",
      fontFamily: "mono",
      letterSpacing: "0.04em",
      textTransform: "uppercase",
      color: "ink.muted",
    },
    glyph: {
      alignSelf: "end",
      fontWeight: "medium",
      lineHeight: "0.82",
      letterSpacing: "-0.06em",
      color: "ink",
    },
    foot: {
      alignSelf: "end",
      justifySelf: "end",
      fontFamily: "mono",
      color: "ink.muted",
    },
  },
  variants: {
    size: {
      lg: {
        root: {
          aspectRatio: { base: "16/7", md: "3/1" },
          p: { base: "4", md: "6" },
          gap: "3",
          rounded: "surface",
          boxShadow: "0 0 0 1px {colors.line}",
        },
        mark: { boxSize: "8" },
        label: { fontSize: "11px" },
        glyph: { fontSize: { base: "64px", md: "96px" } },
        foot: { fontSize: "11px" },
      },
      sm: {
        root: { h: "full", minH: "168px", gap: "3", p: "5" },
        mark: { boxSize: "7" },
        label: { fontSize: "10px" },
        glyph: { fontSize: "72px" },
        foot: { fontSize: "10px" },
      },
    },
  },
  defaultVariants: { size: "lg" },
})
