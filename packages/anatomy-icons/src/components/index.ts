import { AccordionAnatomy } from "./accordion"
import { AngleSliderAnatomy } from "./angle-slider"
import { AvatarAnatomy } from "./avatar"
import { CarouselAnatomy } from "./carousel"
import { CascadeSelectAnatomy } from "./cascade-select"
import { CheckboxAnatomy } from "./checkbox"
import { CircularProgressAnatomy } from "./circular-progress"
import { ClipboardAnatomy } from "./clipboard"
import { CollapsibleAnatomy } from "./collapsible"
import { ColorPickerAnatomy } from "./color-picker"
import { ComboboxAnatomy } from "./combobox"
import { DateInputAnatomy } from "./date-input"
import { DatePickerAnatomy } from "./date-picker"
import { DialogAnatomy } from "./dialog"
import { DrawerAnatomy } from "./drawer"
import { EditableAnatomy } from "./editable"
import { FieldAnatomy } from "./field"
import { FieldsetAnatomy } from "./fieldset"
import { FileUploadAnatomy } from "./file-upload"
import { FloatingPanelAnatomy } from "./floating-panel"
import { HoverCardAnatomy } from "./hover-card"
import { ImageCropperAnatomy } from "./image-cropper"
import { LinearProgressAnatomy } from "./linear-progress"
import { ListboxAnatomy } from "./listbox"
import { MarqueeAnatomy } from "./marquee"
import { MenuAnatomy } from "./menu"
import { NavigationMenuAnatomy } from "./navigation-menu"
import { NumberInputAnatomy } from "./number-input"
import { PaginationAnatomy } from "./pagination"
import { PasswordInputAnatomy } from "./password-input"
import { ScrollPickerAnatomy } from "./scroll-picker"
import { PinInputAnatomy } from "./pin-input"
import { PopoverAnatomy } from "./popover"
import { QRCodeAnatomy } from "./qr-code"
import { RadioGroupAnatomy } from "./radio-group"
import { RatingGroupAnatomy } from "./rating-group"
import { ScrollAreaAnatomy } from "./scroll-area"
import { SegmentedControlAnatomy } from "./segmented-control"
import { SelectAnatomy } from "./select"
import { SignaturePadAnatomy } from "./signature-pad"
import { SliderAnatomy } from "./slider"
import { SplitterAnatomy } from "./splitter"
import { StepsAnatomy } from "./steps"
import { SwitchAnatomy } from "./switch"
import { TabsAnatomy } from "./tabs"
import { TagsInputAnatomy } from "./tags-input"
import { TimerAnatomy } from "./timer"
import { ToastAnatomy } from "./toast"
import { TocAnatomy } from "./toc"
import { ToggleAnatomy } from "./toggle"
import { ToggleGroupAnatomy } from "./toggle-group"
import { TooltipAnatomy } from "./tooltip"
import { TourAnatomy } from "./tour"
import { TreeViewAnatomy } from "./tree-view"

export const allComponents = {
  "angle-slider": AngleSliderAnatomy,
  "cascade-select": CascadeSelectAnatomy,
  collapsible: CollapsibleAnatomy,
  drawer: DrawerAnatomy,
  "image-cropper": ImageCropperAnatomy,
  listbox: ListboxAnatomy,
  marquee: MarqueeAnatomy,
  "navigation-menu": NavigationMenuAnatomy,
  timer: TimerAnatomy,
  "date-input": DateInputAnatomy,
  toc: TocAnatomy,
  "scroll-area": ScrollAreaAnatomy,
  "password-input": PasswordInputAnatomy,
  "scroll-picker": ScrollPickerAnatomy,
  "floating-panel": FloatingPanelAnatomy,
  tour: TourAnatomy,
  fieldset: FieldsetAnatomy,
  field: FieldAnatomy,
  steps: StepsAnatomy,
  "qr-code": QRCodeAnatomy,
  "signature-pad": SignaturePadAnatomy,
  clipboard: ClipboardAnatomy,
  "tree-view": TreeViewAnatomy,
  "circular-progress": CircularProgressAnatomy,
  "color-picker": ColorPickerAnatomy,
  "date-picker": DatePickerAnatomy,
  "file-upload": FileUploadAnatomy,
  "hover-card": HoverCardAnatomy,
  "linear-progress": LinearProgressAnatomy,
  "number-input": NumberInputAnatomy,
  "pin-input": PinInputAnatomy,
  "radio-group": RadioGroupAnatomy,
  "rating-group": RatingGroupAnatomy,
  "segmented-control": SegmentedControlAnatomy,
  "tags-input": TagsInputAnatomy,
  "toggle-group": ToggleGroupAnatomy,
  toggle: ToggleAnatomy,
  accordion: AccordionAnatomy,
  autocomplete: ComboboxAnatomy,
  avatar: AvatarAnatomy,
  carousel: CarouselAnatomy,
  checkbox: CheckboxAnatomy,
  combobox: ComboboxAnatomy,
  dialog: DialogAnatomy,
  editable: EditableAnatomy,
  menu: MenuAnatomy,
  pagination: PaginationAnatomy,
  popover: PopoverAnatomy,
  select: SelectAnatomy,
  slider: SliderAnatomy,
  splitter: SplitterAnatomy,
  switch: SwitchAnatomy,
  tabs: TabsAnatomy,

  toast: ToastAnatomy,
  tooltip: TooltipAnatomy,
}

export type ComponentAnatomyName = keyof typeof allComponents

export function getComponent(name: ComponentAnatomyName) {
  return allComponents[name]
}
