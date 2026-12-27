import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("toggle", ["root", "indicator"])

export const parts = anatomy.build()
