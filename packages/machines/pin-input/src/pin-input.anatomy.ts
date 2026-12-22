import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("pinInput").parts("root", "label", "input", "control", "hiddenInput")
export const parts = anatomy.build()
