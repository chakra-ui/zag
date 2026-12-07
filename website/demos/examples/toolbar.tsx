import * as menu from "@zag-js/menu"
import * as numberInput from "@zag-js/number-input"
import * as popover from "@zag-js/popover"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import * as toggleGroup from "@zag-js/toggle-group"
import * as toolbar from "@zag-js/toolbar"
import * as tooltip from "@zag-js/tooltip"
import { useId, useState } from "react"
import type { IconType } from "react-icons"
import {
  LuAlignCenter,
  LuAlignLeft,
  LuAlignRight,
  LuBold,
  LuCheck,
  LuChevronDown,
  LuChevronsUpDown,
  LuEraser,
  LuHand,
  LuItalic,
  LuLink,
  LuMessageSquare,
  LuMinus,
  LuMousePointer2,
  LuPencil,
  LuPlus,
  LuSquare,
  LuType,
  LuUnderline,
  LuZoomIn,
  LuZoomOut,
} from "react-icons/lu"
import menuStyles from "../../styles/machines/menu.module.css"
import popoverStyles from "../../styles/machines/popover.module.css"
import selectStyles from "../../styles/machines/select.module.css"
import styles from "../../styles/machines/toolbar.module.css"
import tooltipStyles from "../../styles/machines/tooltip.module.css"
import { Ghost, Log, Stack } from "./shared"

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

export function useToolbar(props: Partial<toolbar.Props> = {}) {
  const service = useMachine(toolbar.machine, { id: useId(), ...props })
  return toolbar.connect(service, normalizeProps)
}

interface ToolbarButtonProps {
  api: toolbar.Api
  value: string
  label: string
  icon?: IconType
  disabled?: boolean
  focusableWhenDisabled?: boolean
  onClick?: () => void
}

export function ToolbarButton(props: ToolbarButtonProps) {
  const {
    api,
    value,
    label,
    icon: Icon,
    disabled,
    focusableWhenDisabled,
  } = props
  const itemProps = { value, disabled, focusableWhenDisabled }
  const itemState = api.getItemState(itemProps)
  return (
    <button
      className={styles.Item}
      aria-label={Icon ? label : undefined}
      {...api.getItemProps(itemProps)}
      onClick={itemState.disabled ? undefined : props.onClick}
    >
      {Icon ? <Icon /> : label}
    </button>
  )
}

interface ToggleItem {
  value: string
  label: string
  icon: IconType
}

export const formatItems: ToggleItem[] = [
  { value: "bold", label: "Bold", icon: LuBold },
  { value: "italic", label: "Italic", icon: LuItalic },
  { value: "underline", label: "Underline", icon: LuUnderline },
]

export const alignItems: ToggleItem[] = [
  { value: "left", label: "Align left", icon: LuAlignLeft },
  { value: "center", label: "Align center", icon: LuAlignCenter },
  { value: "right", label: "Align right", icon: LuAlignRight },
]

interface TogglesProps extends Partial<toggleGroup.Props> {
  toolbar: toolbar.Api
  label: string
  items: ToggleItem[]
}

/** A toggle group joins the toolbar's arrow-key navigation on its own */
export function Toggles(props: TogglesProps) {
  const { toolbar: toolbarApi, label, items, ...groupProps } = props
  const service = useMachine(toggleGroup.machine, {
    id: useId(),
    disabled: toolbarApi.disabled,
    orientation: toolbarApi.orientation,
    ...groupProps,
  })
  const api = toggleGroup.connect(service, normalizeProps)
  return (
    <div className={styles.Group} aria-label={label} {...api.getRootProps()}>
      {items.map((item) => (
        <button
          key={item.value}
          className={styles.Item}
          aria-label={item.label}
          {...api.getItemProps({ value: item.value })}
        >
          <item.icon />
        </button>
      ))}
    </div>
  )
}

function Separator(props: { api: toolbar.Api }) {
  return <div className={styles.Separator} {...props.api.getSeparatorProps()} />
}

/* -----------------------------------------------------------------------------
 * Demos
 * -----------------------------------------------------------------------------*/

export function ToolbarToggleGroups() {
  const api = useToolbar()
  const [format, setFormat] = useState<string[]>([])
  const [align, setAlign] = useState<string[]>(["left"])
  return (
    <Stack>
      <div
        className={styles.Root}
        aria-label="Formatting"
        {...api.getRootProps()}
      >
        <Toggles
          toolbar={api}
          label="Text style"
          items={formatItems}
          multiple
          onValueChange={(details) => setFormat(details.value)}
        />
        <Separator api={api} />
        <Toggles
          toolbar={api}
          label="Alignment"
          items={alignItems}
          defaultValue={["left"]}
          deselectable={false}
          onValueChange={(details) => setAlign(details.value)}
        />
      </div>
      <Log label="style" value={format.join(", ") || "—"} />
      <Log label="align" value={align[0]} />
    </Stack>
  )
}

export function ToolbarGroups() {
  const api = useToolbar()
  const [clipboardDisabled, setClipboardDisabled] = useState(false)
  return (
    <Stack>
      <div className={styles.Root} aria-label="Edit" {...api.getRootProps()}>
        <div
          className={styles.Group}
          aria-label="History"
          {...api.getGroupProps({ value: "history" })}
        >
          <ToolbarButton api={api} value="undo" label="Undo" />
          <ToolbarButton api={api} value="redo" label="Redo" />
        </div>
        <Separator api={api} />
        <div
          className={styles.Group}
          aria-label="Clipboard"
          {...api.getGroupProps({
            value: "clipboard",
            disabled: clipboardDisabled,
          })}
        >
          <ToolbarButton
            api={api}
            value="cut"
            label="Cut"
            disabled={clipboardDisabled}
          />
          <ToolbarButton
            api={api}
            value="copy"
            label="Copy"
            disabled={clipboardDisabled}
          />
          <ToolbarButton
            api={api}
            value="paste"
            label="Paste"
            disabled={clipboardDisabled}
          />
        </div>
      </div>
      <Ghost onClick={() => setClipboardDisabled((v) => !v)}>
        {clipboardDisabled ? "Enable" : "Disable"} clipboard
      </Ghost>
    </Stack>
  )
}

function ShareMenu(props: {
  api: toolbar.Api
  onSelect: (value: string) => void
}) {
  const { api } = props
  const service = useMachine(menu.machine, {
    id: useId(),
    ids: { trigger: api.getItemId("share") },
    onSelect: (details) => props.onSelect(details.value),
  })
  const menuApi = menu.connect(service, normalizeProps)
  return (
    <>
      <button
        className={styles.Item}
        {...mergeProps(
          menuApi.getTriggerProps(),
          api.getItemProps({ value: "share" }),
        )}
      >
        Share
        <LuChevronDown />
      </button>
      <Portal>
        <div
          className={menuStyles.Positioner}
          {...menuApi.getPositionerProps()}
        >
          <div className={menuStyles.Content} {...menuApi.getContentProps()}>
            <div {...menuApi.getListProps()}>
              <div
                className={menuStyles.Item}
                {...menuApi.getItemProps({ value: "email" })}
              >
                Email
              </div>
              <div
                className={menuStyles.Item}
                {...menuApi.getItemProps({ value: "link" })}
              >
                Copy link
              </div>
            </div>
          </div>
        </div>
      </Portal>
    </>
  )
}

export function ToolbarMenu() {
  const api = useToolbar()
  const [action, setAction] = useState("")
  return (
    <Stack>
      <div
        className={styles.Root}
        aria-label="Document"
        {...api.getRootProps()}
      >
        <ToolbarButton
          api={api}
          value="save"
          label="Save"
          onClick={() => setAction("save")}
        />
        <ShareMenu
          api={api}
          onSelect={(value) => setAction(`share by ${value}`)}
        />
        <ToolbarButton
          api={api}
          value="print"
          label="Print"
          onClick={() => setAction("print")}
        />
      </div>
      <Log label="action" value={action || "—"} />
    </Stack>
  )
}

const zooms = select.collection({
  items: ["50%", "75%", "100%", "150%", "200%"],
})

function ZoomSelect(props: {
  api: toolbar.Api
  value: string
  onChange: (value: string) => void
}) {
  const { api } = props
  const service = useMachine(select.machine, {
    id: useId(),
    ids: { trigger: api.getItemId("zoom") },
    collection: zooms,
    value: [props.value],
    onValueChange: (details) => props.onChange(details.value[0]),
  })
  const selectApi = select.connect(service, normalizeProps)
  return (
    <>
      <label {...selectApi.getLabelProps()} hidden>
        Zoom
      </label>
      <button
        className={styles.Item}
        {...mergeProps(
          selectApi.getTriggerProps(),
          api.getItemProps({ value: "zoom" }),
        )}
      >
        {selectApi.valueAsString}
        <LuChevronsUpDown />
      </button>
      <Portal>
        <div
          className={selectStyles.Positioner}
          {...selectApi.getPositionerProps()}
        >
          <div
            className={`${selectStyles.Content} ${styles.SelectContent}`}
            {...selectApi.getContentProps()}
          >
            <div className={selectStyles.List} {...selectApi.getListProps()}>
              {zooms.items.map((item) => (
                <div
                  key={item}
                  className={selectStyles.Item}
                  {...selectApi.getItemProps({ item })}
                >
                  <span
                    className={selectStyles.ItemText}
                    {...selectApi.getItemTextProps({ item })}
                  >
                    {item}
                  </span>
                  <span
                    className={selectStyles.ItemIndicator}
                    {...selectApi.getItemIndicatorProps({ item })}
                  >
                    <LuCheck />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Portal>
    </>
  )
}

export function ToolbarSelect() {
  const api = useToolbar()
  const [zoom, setZoom] = useState("100%")
  const index = zooms.items.indexOf(zoom)
  return (
    <div className={styles.Root} aria-label="View" {...api.getRootProps()}>
      <ToolbarButton
        api={api}
        value="zoom-out"
        label="Zoom out"
        icon={LuZoomOut}
        disabled={index === 0}
        onClick={() => setZoom(zooms.items[index - 1])}
      />
      <ZoomSelect api={api} value={zoom} onChange={setZoom} />
      <ToolbarButton
        api={api}
        value="zoom-in"
        label="Zoom in"
        icon={LuZoomIn}
        disabled={index === zooms.items.length - 1}
        onClick={() => setZoom(zooms.items[index + 1])}
      />
    </div>
  )
}

function FontSizeInput(props: { api: toolbar.Api }) {
  const { api } = props
  const service = useMachine(numberInput.machine, {
    id: useId(),
    ids: { input: api.getItemId("font-size") },
    disabled: api.disabled,
    defaultValue: 14,
    min: 8,
    max: 72,
  })
  const numberApi = numberInput.connect(service, normalizeProps)
  return (
    <div className={styles.Group} {...numberApi.getControlProps()}>
      <button
        className={styles.Item}
        {...numberApi.getDecrementTriggerProps()}
        aria-label="Decrease font size"
      >
        <LuMinus />
      </button>
      <input
        className={styles.Input}
        aria-label="Font size"
        {...mergeProps(
          numberApi.getInputProps(),
          api.getInputProps({ value: "font-size" }),
        )}
      />
      <button
        className={styles.Item}
        {...numberApi.getIncrementTriggerProps()}
        aria-label="Increase font size"
      >
        <LuPlus />
      </button>
    </div>
  )
}

export function ToolbarInputs() {
  const api = useToolbar()
  return (
    <div className={styles.Root} aria-label="Text" {...api.getRootProps()}>
      <FontSizeInput api={api} />
      <Separator api={api} />
      <input
        className={styles.Input}
        aria-label="Find"
        placeholder="Find…"
        {...api.getInputProps({ value: "find" })}
      />
    </div>
  )
}

function TooltipButton(props: { api: toolbar.Api; item: ToggleItem }) {
  const { api, item } = props
  const service = useMachine(tooltip.machine, {
    id: useId(),
    ids: { trigger: api.getItemId(item.value) },
  })
  const tooltipApi = tooltip.connect(service, normalizeProps)
  return (
    <>
      <button
        className={styles.Item}
        aria-label={item.label}
        {...mergeProps(
          tooltipApi.getTriggerProps(),
          api.getItemProps({ value: item.value }),
        )}
      >
        <item.icon />
      </button>
      {tooltipApi.open && (
        <Portal>
          <div
            className={tooltipStyles.Positioner}
            {...tooltipApi.getPositionerProps()}
          >
            <div
              className={tooltipStyles.Content}
              {...tooltipApi.getContentProps()}
            >
              {item.label}
            </div>
          </div>
        </Portal>
      )}
    </>
  )
}

export function ToolbarTooltips() {
  const api = useToolbar()
  return (
    <div className={styles.Root} aria-label="Alignment" {...api.getRootProps()}>
      {alignItems.map((item) => (
        <TooltipButton key={item.value} api={api} item={item} />
      ))}
    </div>
  )
}

function LinkPopover(props: {
  api: toolbar.Api
  onSubmit: (url: string) => void
}) {
  const { api } = props
  const service = useMachine(popover.machine, {
    id: useId(),
    ids: { trigger: api.getItemId("link") },
  })
  const popoverApi = popover.connect(service, normalizeProps)
  return (
    <>
      <button
        className={styles.Item}
        aria-label="Insert link"
        {...mergeProps(
          popoverApi.getTriggerProps(),
          api.getItemProps({ value: "link" }),
        )}
      >
        <LuLink />
      </button>
      <Portal>
        <div
          className={popoverStyles.Positioner}
          {...popoverApi.getPositionerProps()}
        >
          <form
            className={popoverStyles.Content}
            {...popoverApi.getContentProps()}
            onSubmit={(event) => {
              event.preventDefault()
              const url = new FormData(event.currentTarget).get("url")
              props.onSubmit(String(url))
              popoverApi.setOpen(false)
            }}
          >
            <input
              className={styles.Input}
              name="url"
              aria-label="URL"
              placeholder="https://"
            />
          </form>
        </div>
      </Portal>
    </>
  )
}

export function ToolbarPopover() {
  const api = useToolbar()
  const [url, setUrl] = useState("")
  return (
    <Stack>
      <div
        className={styles.Root}
        aria-label="Formatting"
        {...api.getRootProps()}
      >
        <Toggles
          toolbar={api}
          label="Text style"
          items={formatItems}
          multiple
        />
        <Separator api={api} />
        <LinkPopover api={api} onSubmit={setUrl} />
      </div>
      <Log label="link" value={url || "—"} />
    </Stack>
  )
}

export function ToolbarLinks() {
  const api = useToolbar()
  const [action, setAction] = useState("")
  return (
    <Stack>
      <div
        className={styles.Root}
        aria-label="Pull request"
        {...api.getRootProps()}
      >
        <ToolbarButton
          api={api}
          value="approve"
          label="Approve"
          icon={LuCheck}
          onClick={() => setAction("approve")}
        />
        <ToolbarButton
          api={api}
          value="comment"
          label="Comment"
          icon={LuMessageSquare}
          onClick={() => setAction("comment")}
        />
        <Separator api={api} />
        <a
          className={styles.Link}
          href="#files"
          {...api.getLinkProps({ value: "files" })}
        >
          Files changed
        </a>
        <a
          className={styles.Link}
          href="#checks"
          {...api.getLinkProps({ value: "checks" })}
        >
          Checks
        </a>
      </div>
      <Log label="action" value={action || "—"} />
    </Stack>
  )
}

const tools: ToggleItem[] = [
  { value: "select", label: "Select", icon: LuMousePointer2 },
  { value: "hand", label: "Hand", icon: LuHand },
  { value: "pen", label: "Pen", icon: LuPencil },
  { value: "shape", label: "Shape", icon: LuSquare },
  { value: "text", label: "Text", icon: LuType },
]

export function ToolbarVertical() {
  const api = useToolbar({ orientation: "vertical" })
  return (
    <div className={styles.Root} aria-label="Tools" {...api.getRootProps()}>
      <Toggles
        toolbar={api}
        label="Tool"
        items={tools}
        defaultValue={["select"]}
        deselectable={false}
      />
      <Separator api={api} />
      <ToolbarButton
        api={api}
        value="erase"
        label="Clear canvas"
        icon={LuEraser}
      />
    </div>
  )
}

export function ToolbarDisabledItems() {
  const api = useToolbar()
  const [action, setAction] = useState("")
  return (
    <Stack>
      <div className={styles.Root} aria-label="Message" {...api.getRootProps()}>
        <ToolbarButton
          api={api}
          value="reply"
          label="Reply"
          onClick={() => setAction("reply")}
        />
        <ToolbarButton
          api={api}
          value="archive"
          label="Archive"
          disabled
          onClick={() => setAction("archive")}
        />
        <ToolbarButton
          api={api}
          value="delete"
          label="Delete"
          disabled
          focusableWhenDisabled={false}
          onClick={() => setAction("delete")}
        />
        <ToolbarButton
          api={api}
          value="forward"
          label="Forward"
          onClick={() => setAction("forward")}
        />
      </div>
      <Log label="action" value={action || "—"} />
    </Stack>
  )
}

export function ToolbarDisabled() {
  const api = useToolbar({ disabled: true })
  return (
    <div
      className={styles.Root}
      aria-label="Formatting"
      {...api.getRootProps()}
    >
      <Toggles toolbar={api} label="Text style" items={formatItems} multiple />
      <Separator api={api} />
      <ToolbarButton api={api} value="link" label="Insert link" icon={LuLink} />
    </div>
  )
}

export function ToolbarNoLoop() {
  const api = useToolbar({ loopFocus: false })
  return (
    <div
      className={styles.Root}
      aria-label="Formatting"
      {...api.getRootProps()}
    >
      <Toggles toolbar={api} label="Text style" items={formatItems} multiple />
      <Separator api={api} />
      <ToolbarButton api={api} value="link" label="Insert link" icon={LuLink} />
    </div>
  )
}

export function ToolbarRtl() {
  const api = useToolbar({ dir: "rtl" })
  return (
    <div dir="rtl">
      <div className={styles.Root} aria-label="تنسيق" {...api.getRootProps()}>
        <ToolbarButton api={api} value="undo" label="تراجع" />
        <ToolbarButton api={api} value="redo" label="إعادة" />
        <Separator api={api} />
        <Toggles
          toolbar={api}
          label="المحاذاة"
          items={alignItems}
          dir="rtl"
          defaultValue={["right"]}
        />
      </div>
    </div>
  )
}

export function ToolbarFocusShortcut() {
  const api = useToolbar()

  function focusToolbar() {
    const value = api.focusedValue ?? "bold"
    document.getElementById(api.getItemId(value))?.focus()
  }

  return (
    <Stack>
      <div
        className={styles.Root}
        aria-label="Notes formatting"
        {...api.getRootProps()}
      >
        {formatItems.map((item) => (
          <ToolbarButton
            key={item.value}
            api={api}
            value={item.value}
            label={item.label}
            icon={item.icon}
          />
        ))}
        <Separator api={api} />
        <ToolbarButton
          api={api}
          value="link"
          label="Insert link"
          icon={LuLink}
        />
      </div>
      <textarea
        className={styles.Notes}
        aria-label="Notes"
        placeholder="Type, then press Alt+F10"
        onKeyDown={(event) => {
          if (!event.altKey || event.key !== "F10") return
          event.preventDefault()
          focusToolbar()
        }}
      />
    </Stack>
  )
}
