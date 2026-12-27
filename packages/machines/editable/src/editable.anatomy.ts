import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("editable").parts("preview", "input")
export const parts = anatomy.build()
