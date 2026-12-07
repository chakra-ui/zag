import * as checkbox from "./checkbox"
import * as editable from "./editable"
import * as field from "./field"
import * as fieldset from "./fieldset"
import * as form from "./form"
import * as numberInput from "./number-input"
import * as passwordInput from "./password-input"
import * as pinInput from "./pin-input"
import * as radioGroup from "./radio-group"
import * as segmentedControl from "./segmented-control"
import * as switchExamples from "./switch"
import { toggleGroupExamples } from "./toggle-group"
import { toggleExamples } from "./toggle"
import * as scrollPicker from "./scroll-picker"

export const formsExamples = {
  ...form,
  ...checkbox,
  ...radioGroup,
  ...switchExamples,
  ...segmentedControl,
  ...toggleExamples,
  ...toggleGroupExamples,
  ...numberInput,
  ...pinInput,
  ...passwordInput,
  ...editable,
  ...field,
  ...fieldset,
  ...scrollPicker,
}
