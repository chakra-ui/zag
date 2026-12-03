import { defineSlotRecipe } from "@pandacss/dev"

export const playground = defineSlotRecipe({
  className: "playground",
  description: "The live demo at the top of a component page",
  slots: ["root", "stage"],
  base: {
    root: {
      my: "12",
      bg: "bg.code.block",
      borderWidth: "1px",
      borderColor: "border",
      rounded: "surface",
      overflow: "hidden",
    },
    stage: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minH: { base: "260px", md: "340px" },
      p: "10",
      minW: "0",
    },
  },
})
