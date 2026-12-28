import { asyncListExamples } from "./async-list"
import { dndExamples } from "./dnd"
import { gesturesExamples } from "./gestures"
import { hotkeysExamples } from "./hotkeys"
import { inputMaskExamples } from "./input-mask"
import { layerUtilitiesExamples } from "./layer-utilities"
import { positioningExamples } from "./positioning"
import { rangeUtilityExamples } from "./range-utility"
import { searchExamples } from "./search"

export const utilitiesExamples = {
  ...positioningExamples,
  ...gesturesExamples,
  ...layerUtilitiesExamples,
  ...inputMaskExamples,
  ...dndExamples,
  ...hotkeysExamples,
  ...rangeUtilityExamples,
  ...asyncListExamples,
  ...searchExamples,
}
