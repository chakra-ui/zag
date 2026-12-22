import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("fieldset").parts("root", "legend", "helperText", "errorText")

export const parts = anatomy.build()
