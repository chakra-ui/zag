import { createAnatomy } from "@zag-js/anatomy"

export const anatomy = createAnatomy("segmented-control").parts("root", "label", "item", "itemText", "indicator")

export const parts = anatomy.build()
