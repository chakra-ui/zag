import { createAnatomy } from "@zag-js/anatomy"

export const anatomy = createAnatomy("radio-group").parts("root", "label", "item", "itemText", "itemControl")

export const parts = anatomy.build()
