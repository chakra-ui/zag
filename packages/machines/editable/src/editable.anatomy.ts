import { createAnatomy } from "@zag-js/anatomy"

export const anatomy = createAnatomy("editable").parts("preview", "input")
export const parts = anatomy.build()
