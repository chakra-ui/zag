import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { LuArrowLeftRight, LuCheck, LuPipette } from "react-icons/lu"
import styles from "../../styles/machines/color-picker.module.css"
import { Button, Log, Logs, Row, Stack } from "./shared"

const presets = ["#e5484d", "#f76b15", "#46a758", "#0090ff", "#8e4ec6"]

const channelsByFormat: Record<
  colorPicker.ColorFormat,
  colorPicker.ColorChannel[]
> = {
  rgba: ["red", "green", "blue", "alpha"],
  hsla: ["hue", "saturation", "lightness", "alpha"],
  hsba: ["hue", "saturation", "brightness", "alpha"],
  oklab: ["lightness", "a", "b", "alpha"],
  oklch: ["lightness", "chroma", "hue", "alpha"],
}

const channelLabels: Partial<Record<colorPicker.ColorChannel, string>> = {
  red: "R",
  green: "G",
  blue: "B",
  hue: "H",
  saturation: "S",
  lightness: "L",
  brightness: "B",
  chroma: "C",
  a: "a",
  b: "b",
  alpha: "A",
}

function useColorPicker(props: Partial<colorPicker.Props> = {}) {
  const service = useMachine(colorPicker.machine, {
    id: useId(),
    defaultValue: colorPicker.parse("#0090ff"),
    ...props,
  })
  return colorPicker.connect(service, normalizeProps)
}

interface PickerProps {
  api: colorPicker.Api
  swatches?: boolean
  channels?: boolean
  formatSelect?: boolean
  gamut?: boolean
  sliders?: boolean
}

function Picker(props: PickerProps) {
  const { api } = props
  const overlay = props.gamut ? api.getGamutOverlay() : null

  const content = (
    <div
      className={styles.Content}
      {...api.getContentProps()}
      data-inline={api.inline || undefined}
    >
      <div className={styles.Area} {...api.getAreaProps()}>
        <div
          className={styles.AreaBackground}
          {...api.getAreaBackgroundProps()}
        />
        {overlay && (
          <>
            <svg
              className={styles.GamutOverlay}
              {...api.getGamutOverlayProps()}
            >
              <path d={overlay.path} vectorEffect="non-scaling-stroke" />
            </svg>
            <span
              className={styles.GamutLabel}
              style={{
                left: `${overlay.labelPosition.x}%`,
                top: `${overlay.labelPosition.y}%`,
              }}
            >
              sRGB
            </span>
          </>
        )}
        <div className={styles.AreaThumb} {...api.getAreaThumbProps()} />
      </div>

      {props.sliders !== false && (
        <div className={styles.SliderRow}>
          <div className={styles.Sliders}>
            <Slider api={api} channel="hue" />
            {props.gamut && (
              <Slider api={api} channel="chroma" format="oklch" />
            )}
            <Slider api={api} channel="alpha" />
          </div>
          <button
            className={styles.EyeDropperTrigger}
            {...api.getEyeDropperTriggerProps()}
          >
            <LuPipette />
          </button>
        </div>
      )}

      {props.formatSelect && (
        <div className={styles.FormatRow}>
          <select
            className={styles.FormatSelect}
            {...api.getFormatSelectProps()}
          >
            {Object.keys(channelsByFormat).map((format) => (
              <option key={format} value={format}>
                {format}
              </option>
            ))}
          </select>
          <button
            className={styles.FormatTrigger}
            {...api.getFormatTriggerProps()}
          >
            <LuArrowLeftRight />
          </button>
        </div>
      )}

      {props.channels && (
        <div className={styles.ChannelInputs}>
          {channelsByFormat[api.format].map((channel) => (
            <label key={channel} className={styles.ChannelField}>
              <input
                className={styles.ChannelInput}
                {...api.getChannelInputProps({ channel })}
              />
              <span>{channelLabels[channel]}</span>
            </label>
          ))}
        </div>
      )}

      {props.swatches && (
        <div className={styles.SwatchGroup} {...api.getSwatchGroupProps()}>
          {presets.map((preset) => (
            <button
              key={preset}
              className={styles.SwatchTrigger}
              {...api.getSwatchTriggerProps({ value: preset })}
            >
              <div
                className={styles.Swatch}
                {...api.getSwatchProps({ value: preset })}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Accent color
      </label>
      {api.inline ? (
        content
      ) : (
        <>
          <div className={styles.Control} {...api.getControlProps()}>
            <button className={styles.Trigger} {...api.getTriggerProps()}>
              <div
                className={styles.TransparencyGrid}
                {...api.getTransparencyGridProps({ size: "6px" })}
              />
              <div
                className={styles.Swatch}
                {...api.getSwatchProps({ value: api.value })}
              />
            </button>
            <input
              className={styles.HexInput}
              {...api.getChannelInputProps({ channel: "hex" })}
            />
          </div>
          <Portal>
            <div className={styles.Positioner} {...api.getPositionerProps()}>
              {content}
            </div>
          </Portal>
        </>
      )}
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

function Slider(props: {
  api: colorPicker.Api
  channel: colorPicker.ColorChannel
  format?: colorPicker.ColorFormat
  orientation?: "horizontal" | "vertical"
}) {
  const { api, ...channelProps } = props
  return (
    <div
      className={styles.ChannelSlider}
      {...api.getChannelSliderProps(channelProps)}
    >
      {props.channel === "alpha" && (
        <div
          className={styles.TransparencyGrid}
          {...api.getTransparencyGridProps({ size: "8px" })}
        />
      )}
      <div
        className={styles.ChannelSliderTrack}
        {...api.getChannelSliderTrackProps(channelProps)}
      />
      <div
        className={styles.ChannelSliderThumb}
        {...api.getChannelSliderThumbProps(channelProps)}
      />
    </div>
  )
}

export function ColorPickerControlled() {
  const [color, setColor] = useState(() => colorPicker.parse("#0090ff"))
  const [reason, setReason] = useState("—")
  const api = useColorPicker({
    value: color,
    onValueChange(details) {
      setColor(details.value)
      setReason(details.reason ?? "—")
    },
  })
  return (
    <Stack align="center">
      <Picker api={api} />
      <Row>
        <Button onClick={() => api.setValue("#e5484d")}>Red</Button>
        <Button onClick={() => api.setValue("#46a758")}>Green</Button>
      </Row>
      <Logs>
        <Log label="value" value={color.toString("hex")} />
        <Log label="reason" value={reason} />
      </Logs>
    </Stack>
  )
}

export function ColorPickerValueChange() {
  const [changing, setChanging] = useState("—")
  const [changed, setChanged] = useState("—")
  const api = useColorPicker({
    onValueChange: (details) => setChanging(details.valueAsString),
    onValueChangeEnd: (details) => setChanged(details.valueAsString),
  })
  return (
    <Stack align="center">
      <Picker api={api} />
      <Logs>
        <Log label="onValueChange" value={changing} />
        <Log label="onValueChangeEnd" value={changed} />
      </Logs>
    </Stack>
  )
}

export function ColorPickerFormat() {
  const api = useColorPicker({ defaultFormat: "hsla" })
  return (
    <Stack align="center">
      <Picker api={api} formatSelect channels />
      <Log label="valueAsString" value={api.valueAsString} />
    </Stack>
  )
}

export function ColorPickerWideGamut() {
  const api = useColorPicker({
    format: "oklch",
    defaultValue: colorPicker.parse("oklch(0.7 0.25 150)"),
  })
  return (
    <Stack align="center">
      <Picker api={api} gamut channels />
      <Logs>
        <Log label="value" value={api.valueAsString} />
        <Log label="isInSrgbGamut" value={String(api.isInSrgbGamut)} />
      </Logs>
    </Stack>
  )
}

export function ColorPickerFitToGamut() {
  const api = useColorPicker({
    format: "oklch",
    defaultValue: colorPicker.parse("oklch(0.8 0.3 145)"),
  })
  return (
    <Stack align="center">
      <Picker api={api} gamut channels />
      <Row>
        <Button
          disabled={api.isInSrgbGamut}
          onClick={() => api.fitToGamut("srgb")}
        >
          Fit to sRGB
        </Button>
      </Row>
      <Logs>
        <Log label="value" value={api.valueAsString} />
        <Log label="isInSrgbGamut" value={String(api.isInSrgbGamut)} />
      </Logs>
    </Stack>
  )
}

export function ColorPickerSwatches() {
  const api = useColorPicker()
  return <Picker api={api} swatches />
}

export function ColorPickerModal() {
  const api = useColorPicker({ modal: true })
  return (
    <Stack align="center">
      <Picker api={api} />
      <Log label="modal" value="true" />
    </Stack>
  )
}

export function ColorPickerOpenControlled() {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("—")
  const api = useColorPicker({
    open,
    onOpenChange(details) {
      setOpen(details.open)
      setReason(details.reason ?? "—")
    },
  })
  return (
    <Stack align="center">
      <Picker api={api} swatches />
      <Button onClick={() => api.setOpen(!open)}>Toggle</Button>
      <Log label="reason" value={reason} />
    </Stack>
  )
}

export function ColorPickerChannelInputs() {
  const api = useColorPicker({ inline: true })
  return <Picker api={api} channels sliders={false} />
}

export function ColorPickerInline() {
  const api = useColorPicker({ inline: true })
  return <Picker api={api} channels swatches />
}

const areaChannels = { xChannel: "hue", yChannel: "saturation" } as const

export function ColorPickerAreaChannels() {
  const api = useColorPicker({ inline: true, format: "hsla" })
  return (
    <Stack align="center">
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Accent color
        </label>
        <div className={styles.Content} {...api.getContentProps()} data-inline>
          <div className={styles.Area} {...api.getAreaProps(areaChannels)}>
            <div
              className={styles.AreaBackground}
              {...api.getAreaBackgroundProps(areaChannels)}
            />
            <div
              className={styles.AreaThumb}
              {...api.getAreaThumbProps(areaChannels)}
            />
          </div>
          <div className={styles.Sliders}>
            <Slider api={api} channel="lightness" format="hsla" />
          </div>
        </div>
      </div>
      <Log label="value" value={api.valueAsString} />
    </Stack>
  )
}

export function ColorPickerSwatchesOnly() {
  const api = useColorPicker({ defaultValue: colorPicker.parse("#46a758") })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Label color
      </label>
      <div className={styles.SwatchRow} {...api.getSwatchGroupProps()}>
        {presets.map((preset) => (
          <button
            key={preset}
            className={styles.SwatchOption}
            {...api.getSwatchTriggerProps({ value: preset })}
          >
            <div
              className={styles.Swatch}
              {...api.getSwatchProps({ value: preset })}
            />
            <span
              className={styles.SwatchIndicator}
              {...api.getSwatchIndicatorProps({ value: preset })}
            >
              <LuCheck />
            </span>
          </button>
        ))}
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

export function ColorPickerEyeDropper() {
  const api = useColorPicker()
  return (
    <Stack align="center">
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Accent color
        </label>
        <div className={styles.Control} {...api.getControlProps()}>
          <div className={styles.Preview}>
            <div
              className={styles.Swatch}
              {...api.getSwatchProps({ value: api.value })}
            />
          </div>
          <input
            className={styles.HexInput}
            {...api.getChannelInputProps({ channel: "hex" })}
          />
          <button
            className={styles.EyeDropperTrigger}
            {...api.getEyeDropperTriggerProps()}
          >
            <LuPipette />
          </button>
        </div>
      </div>
      <Log label="value" value={api.value.toString("hex")} />
    </Stack>
  )
}

const sliderFormats = ["rgba", "hsla", "hsba"] as const

export function ColorPickerChannelSliders() {
  const api = useColorPicker({ inline: true, defaultFormat: "rgba" })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Accent color
      </label>
      <div className={styles.Content} {...api.getContentProps()} data-inline>
        <select className={styles.FormatSelect} {...api.getFormatSelectProps()}>
          {sliderFormats.map((format) => (
            <option key={format} value={format}>
              {format}
            </option>
          ))}
        </select>
        {channelsByFormat[api.format].map((channel) => (
          <div key={channel} className={styles.ChannelSliderField}>
            <div className={styles.ChannelSliderHeader}>
              <span {...api.getChannelSliderLabelProps({ channel })}>
                {channel}
              </span>
              <span {...api.getChannelSliderValueTextProps({ channel })}>
                {api.getChannelValueText(channel)}
              </span>
            </div>
            <div className={styles.Sliders}>
              <Slider api={api} channel={channel} format={api.format} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ColorPickerVerticalSliders() {
  const api = useColorPicker({ inline: true, format: "hsla" })
  return (
    <Stack align="center">
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Accent color
        </label>
        <div className={styles.Content} {...api.getContentProps()} data-inline>
          <div className={styles.VerticalSliders}>
            {channelsByFormat.hsla.map((channel) => (
              <div key={channel} className={styles.VerticalSliderField}>
                <Slider api={api} channel={channel} orientation="vertical" />
                <span {...api.getChannelSliderLabelProps({ channel })}>
                  {channelLabels[channel]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Log label="value" value={api.valueAsString} />
    </Stack>
  )
}

export function ColorPickerDisabled() {
  const disabled = useColorPicker({ disabled: true })
  const readOnly = useColorPicker({ readOnly: true })
  return (
    <div className={styles.Pair}>
      <Stack align="center">
        <Picker api={disabled} />
        <Log label="disabled" value="true" />
      </Stack>
      <Stack align="center">
        <Picker api={readOnly} />
        <Log label="readOnly" value="true" />
      </Stack>
    </div>
  )
}

export function ColorPickerForm() {
  const [submitted, setSubmitted] = useState("—")
  const api = useColorPicker({ name: "accent" })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(String(new FormData(event.currentTarget).get("accent")))
      }}
      onReset={() => setSubmitted("—")}
    >
      <Stack align="center">
        <Picker api={api} />
        <Row>
          <Button type="submit">Submit</Button>
          <Button type="reset">Reset</Button>
        </Row>
        <Log label="accent" value={submitted} />
      </Stack>
    </form>
  )
}
