import { defineRecipe } from "@pandacss/dev"

export const steps = defineRecipe({
  className: "steps",
  description: "Numbered guide steps: each h3 inside gets a marker on one rule",
  base: {
    counterReset: "step",
    position: "relative",
    mt: "10",
    ms: "3.5",
    ps: "9",
    borderInlineStartWidth: "1px",
    borderColor: "border",
    "& > h3": {
      position: "relative",
      counterIncrement: "step",
      scrollMarginTop: "28",
    },
    "& > h3:first-child": { mt: "0 !important" },
    "& > h3::before": {
      content: "counter(step)",
      position: "absolute",
      insetInlineStart: "calc(-2.25rem - 14.5px)",
      top: "0.1em",
      display: "grid",
      placeItems: "center",
      boxSize: "7",
      rounded: "control",
      bg: "surface",
      color: "ink",
      boxShadow: "inset 0 0 0 1px {colors.line.strong}",
      fontFamily: "mono",
      fontSize: "12px",
      fontWeight: "medium",
      letterSpacing: "0",
    },
  },
})
