import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("switch").parts("root", "label", "control", "thumb", "hiddenInput")
export const parts = anatomy.build()
