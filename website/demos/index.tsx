"use client"

import { useSyncExternalStore } from "react"
import { ImSpinner3 } from "react-icons/im"
import { css } from "styled-system/css"
import { center } from "styled-system/patterns"
import { DemoBoundary } from "../components/docs/demo-boundary"
import { Playground } from "../components/docs/playground"
import { lazyDemo } from "./lazy-demo"

// Prevents SSR to avoid hydration mismatch with useId()
const emptySubscribe = () => () => {}
function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )
}

const Accordion = lazyDemo(() => import("./accordion"), "Accordion")
const AngleSlider = lazyDemo(() => import("./angle-slider"), "AngleSlider")
const Avatar = lazyDemo(() => import("./avatar"), "Avatar")
const Carousel = lazyDemo(() => import("./carousel"), "Carousel")
const Checkbox = lazyDemo(() => import("./checkbox"), "Checkbox")
const Clipboard = lazyDemo(() => import("./clipboard"), "Clipboard")
const Collapsible = lazyDemo(() => import("./collapsible"), "Collapsible")
const ColorPicker = lazyDemo(() => import("./color-picker"), "ColorPicker")
const Combobox = lazyDemo(() => import("./combobox"), "Combobox")
const Autocomplete = lazyDemo(() => import("./autocomplete"), "Autocomplete")
const ContextMenu = lazyDemo(() => import("./context-menu"), "ContextMenu")
const DateInput = lazyDemo(() => import("./date-input"), "DateInput")
const DatePicker = lazyDemo(() => import("./date-picker"), "DatePicker")
const Dialog = lazyDemo(() => import("./dialog"), "Dialog")
const Editable = lazyDemo(() => import("./editable"), "Editable")
const Field = lazyDemo(() => import("./field"), "Field")
const Fieldset = lazyDemo(() => import("./fieldset"), "Fieldset")
const FileUpload = lazyDemo(() => import("./file-upload"), "FileUpload")
const HoverCard = lazyDemo(() => import("./hover-card"), "HoverCard")
const ImageCropper = lazyDemo(() => import("./image-cropper"), "ImageCropper")
const InfiniteScroll = lazyDemo(
  () => import("./infinite-scroll"),
  "InfiniteScroll",
)
const Menu = lazyDemo(() => import("./menu"), "Menu")
const MenuAsync = lazyDemo(() => import("./menu-async"), "MenuAsync")
const Menubar = lazyDemo(() => import("./menubar"), "Menubar")
const Meter = lazyDemo(() => import("./meter"), "Meter")
const NavigationMenu = lazyDemo(
  () => import("./navigation-menu"),
  "NavigationMenu",
)
const NestedMenu = lazyDemo(() => import("./nested-menu"), "NestedMenu")
const NumberInput = lazyDemo(() => import("./number-input"), "NumberInput")
const Pagination = lazyDemo(() => import("./pagination"), "Pagination")
const PinInput = lazyDemo(() => import("./pin-input"), "PinInput")
const Popover = lazyDemo(() => import("./popover"), "Popover")
const Presence = lazyDemo(() => import("./presence"), "Presence")
const ProgressCircular = lazyDemo(
  () => import("./progress-circular"),
  "ProgressCircular",
)
const ProgressLinear = lazyDemo(
  () => import("./progress-linear"),
  "ProgressLinear",
)
const QrCode = lazyDemo(() => import("./qr-code"), "QrCode")
const QueryInput = lazyDemo(() => import("./query-input"), "QueryInput")
const Radio = lazyDemo(() => import("./radio"), "Radio")
const RangeSlider = lazyDemo(() => import("./range-slider"), "RangeSlider")
const Rating = lazyDemo(() => import("./rating"), "Rating")
const ScrollArea = lazyDemo(() => import("./scroll-area"), "ScrollArea")
const SegmentedControl = lazyDemo(
  () => import("./segmented-control"),
  "SegmentedControl",
)
const Select = lazyDemo(() => import("./select"), "Select")
const SignaturePad = lazyDemo(() => import("./signature-pad"), "SignaturePad")
const Slider = lazyDemo(() => import("./slider"), "Slider")
const Splitter = lazyDemo(() => import("./splitter"), "Splitter")
const Steps = lazyDemo(() => import("./steps"), "Steps")
const Switch = lazyDemo(() => import("./switch"), "Switch")
const Tabs = lazyDemo(() => import("./tabs"), "Tabs")
const TagsInput = lazyDemo(() => import("./tags-input"), "TagsInput")
const Toc = lazyDemo(() => import("./toc"), "Toc")
const Drawer = lazyDemo(() => import("./drawer"), "Drawer")
const FloatingPanel = lazyDemo(
  () => import("./floating-panel"),
  "FloatingPanel",
)
const GridList = lazyDemo(() => import("./gridlist"), "GridList")
const Listbox = lazyDemo(() => import("./listbox"), "Listbox")
const Marquee = lazyDemo(() => import("./marquee"), "Marquee")
const NumberFlow = lazyDemo(() => import("./number-flow"), "NumberFlow")
const PasswordInput = lazyDemo(
  () => import("./password-input"),
  "PasswordInput",
)
const ScrollPicker = lazyDemo(() => import("./scroll-picker"), "ScrollPicker")
const TimerCountdown = lazyDemo(
  () => import("./timer-countdown"),
  "TimerCountdown",
)
const ToastGroup = lazyDemo(() => import("./toast"), "ToastGroup")
const Toggle = lazyDemo(() => import("./toggle"), "Toggle")
const ToggleGroup = lazyDemo(() => import("./toggle-group"), "ToggleGroup")
const Toolbar = lazyDemo(() => import("./toolbar"), "Toolbar")
const Tooltip = lazyDemo(() => import("./tooltip"), "Tooltip")
const Tour = lazyDemo(() => import("./tour"), "Tour")
const TreeView = lazyDemo(() => import("./tree-view"), "TreeView")
const Virtualizer = lazyDemo(() => import("./virtualizer"), "Virtualizer")

const components = {
  Accordion: () => (
    <Playground
      name="accordion"
      component={Accordion}
      defaultProps={{
        collapsible: true,
        multiple: false,
      }}
    />
  ),
  AngleSlider: () => (
    <Playground
      name="angle-slider"
      component={AngleSlider}
      defaultProps={{
        disabled: false,
        readOnly: false,
        step: 1,
      }}
    />
  ),
  Avatar: () => (
    <Playground
      name="avatar"
      component={Avatar}
      defaultProps={{
        name: "Jordan Miles",
        src: "https://randomuser.me/api/portraits/men/32.jpg",
      }}
    />
  ),
  Drawer: () => (
    <Playground name="drawer" component={Drawer} defaultProps={{}} />
  ),
  Carousel: () => (
    <Playground
      name="carousel"
      component={Carousel}
      defaultProps={{
        slidesPerPage: 1,
        loop: false,
        spacing: "0px",
        allowMouseDrag: false,
        orientation: {
          default: "horizontal",
          options: ["horizontal", "vertical"],
          required: true,
        },
      }}
    />
  ),
  Checkbox: () => (
    <Playground
      name="checkbox"
      component={Checkbox}
      defaultProps={{
        disabled: false,
        invalid: false,
      }}
    />
  ),
  Collapsible: () => (
    <Playground
      name="collapsible"
      component={Collapsible}
      defaultProps={{
        disabled: false,
        dir: { default: "ltr", options: ["ltr", "rtl"] },
      }}
    />
  ),
  ColorPicker: () => (
    <Playground
      name="color-picker"
      component={ColorPicker}
      defaultProps={{
        disabled: false,
        readOnly: false,
        closeOnSelect: false,
        format: {
          default: "hsla",
          options: ["rgba", "hsla", "hsba"],
          required: true,
        },
      }}
    />
  ),
  Combobox: () => (
    <Playground
      name="combobox"
      component={Combobox}
      defaultProps={{
        disabled: false,
        readOnly: false,
        loopFocus: false,
        autoHighlight: true,
        selectionBehavior: {
          default: "replace",
          options: ["replace", "clear"],
        },
      }}
    />
  ),
  QueryInput: () => (
    <Playground
      name="query-input"
      component={QueryInput}
      defaultProps={{ disabled: false, readOnly: false }}
    />
  ),
  Autocomplete: () => (
    <Playground
      name="autocomplete"
      component={Autocomplete}
      defaultProps={{
        disabled: false,
        readOnly: false,
        autoHighlight: false,
        openOnClick: false,
        loopFocus: true,
        mode: {
          default: "list",
          options: ["list", "both", "inline", "none"],
        },
      }}
    />
  ),
  Dialog: () => (
    <Playground
      name="dialog"
      component={Dialog}
      defaultProps={{
        modal: true,
        dismissable: true,
        role: { options: ["dialog", "alertdialog"], default: "dialog" },
      }}
    />
  ),
  Editable: () => (
    <Playground
      name="editable"
      component={Editable}
      defaultProps={{
        activationMode: {
          options: ["click", "dblclick", "manual"],
          default: "click",
        },
      }}
    />
  ),
  Field: () => (
    <Playground
      name="field"
      component={Field}
      defaultProps={{
        disabled: false,
        invalid: false,
        required: true,
        readOnly: false,
      }}
    />
  ),
  Fieldset: () => (
    <Playground
      name="fieldset"
      component={Fieldset}
      defaultProps={{
        disabled: false,
        invalid: false,
      }}
    />
  ),
  FileUpload: () => (
    <Playground
      name="file-upload"
      component={FileUpload}
      defaultProps={{
        disabled: false,
        allowDrop: true,
        accept: "image/png, image/jpeg",
      }}
    />
  ),
  HoverCard: () => (
    <Playground
      name="hover-card"
      component={HoverCard}
      defaultProps={{
        openDelay: 700,
        closeDelay: 300,
      }}
    />
  ),
  ImageCropper: () => (
    <Playground
      name="image-cropper"
      component={ImageCropper}
      defaultProps={{}}
    />
  ),
  Menu: () => (
    <Playground
      name="menu"
      component={Menu}
      defaultProps={{
        loopFocus: false,
        closeOnSelect: true,
        typeahead: true,
        dir: { default: "ltr", options: ["ltr", "rtl"] },
      }}
    />
  ),
  MenuAsync: () => <Playground name="menu-async" component={MenuAsync} />,
  Menubar: () => (
    <Playground
      name="menubar"
      component={Menubar}
      defaultProps={{
        orientation: {
          default: "horizontal",
          options: ["horizontal", "vertical"],
        },
      }}
    />
  ),
  ContextMenu: () => <Playground name="context-menu" component={ContextMenu} />,
  NestedMenu: () => <Playground name="nested-menu" component={NestedMenu} />,
  NumberInput: () => (
    <Playground
      name="number-input"
      component={NumberInput}
      defaultProps={{
        disabled: false,
        min: -10,
        max: 20,
        step: 1,
        allowMouseWheel: false,
      }}
    />
  ),
  Pagination: () => (
    <Playground
      name="pagination"
      component={Pagination}
      defaultProps={{
        pageSize: 10,
        siblingCount: 1,
      }}
    />
  ),
  PinInput: () => (
    <Playground
      name="pin-input"
      component={PinInput}
      defaultProps={{
        disabled: false,
        otp: false,
        validationType: {
          options: ["alphanumeric", "numeric", "alphabetic"],
          default: "alphanumeric",
        },
        mask: false,
      }}
    />
  ),
  Meter: () => (
    <Playground
      name="meter"
      component={Meter}
      defaultProps={{
        min: 0,
        max: 100,
      }}
    />
  ),
  LinearProgress: () => (
    <Playground
      name="progress-linear"
      component={ProgressLinear}
      defaultProps={{
        min: 0,
        max: 100,
      }}
    />
  ),
  CircularProgress: () => (
    <Playground
      name="progress-circular"
      component={ProgressCircular}
      defaultProps={{
        min: 0,
        max: 100,
      }}
    />
  ),
  Popover: () => (
    <Playground
      name="popover"
      component={Popover}
      defaultProps={{
        modal: false,
        dismissable: true,
      }}
    />
  ),
  Radio: () => (
    <Playground
      name="radio"
      component={Radio}
      defaultProps={{
        disabled: false,
      }}
    />
  ),
  SegmentedControl: () => (
    <Playground
      name="segmented-control"
      component={SegmentedControl}
      defaultProps={{
        disabled: false,
        previewOnHover: false,
        orientation: {
          default: "horizontal",
          options: ["horizontal", "vertical"],
        },
      }}
    />
  ),
  RangeSlider: () => (
    <Playground
      name="range-slider"
      component={RangeSlider}
      defaultProps={{
        disabled: false,
        readOnly: false,
        dir: { default: "ltr", options: ["ltr", "rtl"] },
      }}
    />
  ),
  Rating: () => (
    <Playground
      name="rating"
      component={Rating}
      defaultProps={{
        step: 1,
        disabled: false,
        readOnly: false,
        dir: {
          options: ["ltr", "rtl"],
          default: "ltr",
        },
      }}
    />
  ),
  ScrollArea: () => <Playground name="scroll-area" component={ScrollArea} />,
  Select: () => (
    <Playground
      name="select"
      component={Select}
      defaultProps={{
        loopFocus: false,
        disabled: false,
        readOnly: false,
      }}
    />
  ),
  Slider: () => (
    <Playground
      name="slider"
      component={Slider}
      defaultProps={{
        disabled: false,
        readOnly: false,
        origin: { default: "start", options: ["start", "center"] },
        dir: { default: "ltr", options: ["ltr", "rtl"] },
      }}
    />
  ),
  Splitter: () => (
    <Playground
      name="splitter"
      component={Splitter}
      defaultProps={{
        dir: { default: "ltr", options: ["ltr", "rtl"] },
        orientation: {
          default: "horizontal",
          options: ["horizontal", "vertical"],
        },
      }}
    />
  ),
  Switch: () => (
    <Playground
      name="switch"
      component={Switch}
      defaultProps={{
        disabled: false,
      }}
    />
  ),
  Tabs: () => (
    <Playground
      name="tabs"
      component={Tabs}
      defaultProps={{
        loopFocus: false,
        activationMode: {
          default: "automatic",
          options: ["manual", "automatic"],
        },
      }}
    />
  ),
  TagsInput: () => (
    <Playground
      name="tags-input"
      component={TagsInput}
      defaultProps={{
        disabled: false,
        dir: { default: "ltr", options: ["ltr", "rtl"] },
        blurBehavior: { default: undefined, options: ["add", "clear"] },
        addOnPaste: false,
      }}
    />
  ),

  Toast: () => <Playground name="toast" component={ToastGroup} />,
  Toggle: () => (
    <Playground
      name="toggle"
      component={Toggle}
      defaultProps={{
        disabled: false,
      }}
    />
  ),
  ToggleGroup: () => (
    <Playground
      name="toggle-group"
      component={ToggleGroup}
      defaultProps={{
        disabled: false,
        multiple: true,
      }}
    />
  ),
  Toolbar: () => (
    <Playground
      name="toolbar"
      component={Toolbar}
      defaultProps={{
        orientation: {
          default: "horizontal",
          options: ["horizontal", "vertical"],
        },
        disabled: false,
        loopFocus: true,
      }}
    />
  ),
  Tooltip: () => (
    <Playground
      name="tooltip"
      component={Tooltip}
      defaultProps={{
        closeOnClick: true,
        openDelay: 1000,
        closeDelay: 500,
      }}
    />
  ),
  Clipboard: () => (
    <Playground
      name="clipboard"
      component={Clipboard}
      defaultProps={{
        value: "https://zagjs.com",
        timeout: 1500,
      }}
    />
  ),
  SignaturePad: () => (
    <Playground name="signature-pad" component={SignaturePad} />
  ),
  Presence: () => <Playground name="presence" component={Presence} />,
  TimerCountdown: () => (
    <Playground name="timer-countdown" component={TimerCountdown} />
  ),
  DateInput: () => (
    <Playground
      name="date-input"
      component={DateInput}
      defaultProps={{
        disabled: false,
        readOnly: false,
        required: false,
        invalid: false,
        granularity: {
          default: "day",
          options: ["day", "hour", "minute", "second"],
        },
        selectionMode: { default: "single", options: ["single", "range"] },
        shouldForceLeadingZeros: false,
      }}
    />
  ),
  DatePicker: () => <Playground name="date-picker" component={DatePicker} />,
  QRCode: () => (
    <Playground
      name="qr-code"
      component={QrCode}
      defaultProps={{
        value: "https://github.com/chakra-ui",
      }}
    />
  ),
  Steps: () => <Playground name="steps" component={Steps} />,
  Toc: () => (
    <Playground
      name="toc"
      component={Toc}
      defaultProps={{ multiple: false, autoScroll: true }}
    />
  ),
  Tour: () => <Playground name="tour" component={Tour} />,
  TreeView: () => (
    <Playground
      name="tree-view"
      component={TreeView}
      defaultProps={{
        expandOnClick: true,
        selectionMode: {
          default: "single",
          options: ["multiple", "single"],
        },
      }}
    />
  ),
  GridList: () => (
    <Playground
      name="gridlist"
      component={GridList}
      defaultProps={{
        disabled: false,
        selectionMode: {
          default: "multiple",
          options: ["none", "single", "multiple", "extended"],
        },
      }}
    />
  ),
  Listbox: () => (
    <Playground
      name="listbox"
      component={Listbox}
      defaultProps={{
        disabled: false,
        selectionMode: {
          default: "single",
          options: ["single", "multiple", "extended"],
        },
      }}
    />
  ),
  FloatingPanel: () => (
    <Playground
      name="floating-panel"
      component={FloatingPanel}
      defaultProps={{
        resizable: true,
        draggable: true,
        disabled: false,
        lockAspectRatio: false,
      }}
    />
  ),
  NumberFlow: () => (
    <Playground
      name="number-flow"
      component={NumberFlow}
      defaultProps={{
        spinMode: "auto",
        spinTiming: { stagger: "25ms" },
      }}
    />
  ),
  PasswordInput: () => (
    <Playground
      name="password-input"
      component={PasswordInput}
      defaultProps={{
        disabled: false,
        ignorePasswordManagers: true,
      }}
    />
  ),
  ScrollPicker: () => (
    <Playground
      name="scroll-picker"
      component={ScrollPicker}
      defaultProps={{
        disabled: false,
        readOnly: false,
      }}
    />
  ),
  Marquee: () => (
    <Playground
      name="marquee"
      component={Marquee}
      defaultProps={{
        side: {
          default: "start",
          options: ["start", "end", "top", "bottom"],
        },
        // speed: 100,
        pauseOnInteraction: false,
      }}
    />
  ),
  NavigationMenu: () => (
    <Playground
      name="navigation-menu"
      component={NavigationMenu}
      defaultProps={{
        openDelay: 50,
        closeDelay: 50,
        orientation: {
          default: "horizontal",
          options: ["horizontal", "vertical"],
        },
      }}
    />
  ),
  Virtualizer: () => <Playground name="virtualizer" component={Virtualizer} />,
  InfiniteScroll: () => (
    <Playground name="infinite-scroll" component={InfiniteScroll} />
  ),
}

function ShowcaseLoading() {
  return (
    <div
      className={center({
        minHeight: "24em",
        borderWidth: "1px",
        my: "16",
        gap: "2.5",
      })}
    >
      <ImSpinner3
        className={css({
          boxSize: "4",
          animation: "spin 0.75s linear infinite",
        })}
      />
      Loading...
    </div>
  )
}

export const Showcase = (props: { id: keyof typeof components }) => {
  const isClient = useIsClient()
  if (!isClient) return <ShowcaseLoading />

  const Component = components[props.id] ?? "span"
  return (
    <DemoBoundary id={props.id} fallback={<ShowcaseLoading />}>
      <Component />
    </DemoBoundary>
  )
}
