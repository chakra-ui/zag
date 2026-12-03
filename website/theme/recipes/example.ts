import { defineSlotRecipe } from "@pandacss/dev"

export const example = defineSlotRecipe({
  className: "example",
  description: "Usage example: Preview and Code tabs over a bordered box",
  slots: ["root", "bar", "list", "tab", "stage", "code"],
  base: {
    root: {
      my: "6",
      borderWidth: "1px",
      borderColor: "border",
      rounded: "surface",
      overflow: "hidden",
    },
    bar: {
      display: "flex",
      alignItems: "center",
      gap: "1",
      h: "10",
      ps: "1.5",
      pe: "2",
      bg: "bg.code.block",
    },
    list: { display: "flex", alignItems: "center", gap: "0.5" },
    tab: {
      display: "inline-flex",
      alignItems: "center",
      h: "7",
      px: "2.5",
      rounded: "control",
      fontSize: "13px",
      fontWeight: "medium",
      color: "fg.subtle",
      cursor: "pointer",
      transitionProperty: "color, background",
      transitionDuration: "fast",
      _hover: { color: "fg" },
      _selected: { color: "fg", bg: "ink/6" },
      _focusVisible: {
        outline: "2px solid",
        outlineColor: "accent",
        outlineOffset: "1px",
      },
    },
    stage: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      p: { base: "6", md: "10" },
      bg: "bg.code.block",
      // centered like the top demo; a demo keeps its own max width
      "& > *": { w: "full", maxW: "fit-content", minW: "0" },
    },
    code: {
      "& pre": {
        my: "0 !important",
        borderWidth: "0 !important",
        rounded: "0 !important",
      },
      "& [role=tabpanel]": { mt: "0 !important" },
      "& > div, & > figure": {
        maxW: "none !important",
        my: "0 !important",
        borderWidth: "0 !important",
        rounded: "0 !important",
        boxShadow: "none !important",
      },
    },
  },
})
