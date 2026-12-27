import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("splitter").parts("root", "panel", "resizeTrigger", "resizeTriggerIndicator")

export const parts = anatomy.build()
