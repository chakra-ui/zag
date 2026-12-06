import { createAnatomy } from "@zag-js/anatomy"

export const anatomy = createAnatomy("scroll-picker").parts("root", "label", "control", "viewport", "item", "indicator")

export const parts = anatomy.build()
