import * as qrCode from "@zag-js/qr-code"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { LuCheck, LuCopy, LuDownload } from "react-icons/lu"
import styles from "../../styles/machines/qr-code.module.css"
import { Button, Log, Stack } from "./shared"

const logo = "https://avatars.githubusercontent.com/u/54212428?s=88&v=4"

function useQrCode(props: Partial<qrCode.Props> = {}) {
  const service = useMachine(qrCode.machine, {
    id: useId(),
    defaultValue: "https://zagjs.com",
    ...props,
  })
  return qrCode.connect(service, normalizeProps)
}

interface CodeProps {
  api: qrCode.Api
  logo?: boolean
  branded?: boolean
  caption?: React.ReactNode
}

function Code(props: CodeProps) {
  const { api } = props
  return (
    <figure className={styles.Card}>
      <div
        className={styles.Root}
        data-branded={props.branded || undefined}
        {...api.getRootProps()}
      >
        <svg className={styles.Frame} {...api.getFrameProps()}>
          <path className={styles.Pattern} {...api.getPatternProps()} />
          <path className={styles.Finder} {...api.getFinderProps()} />
          <path className={styles.FinderDot} {...api.getFinderDotProps()} />
        </svg>
        {props.logo && (
          <div className={styles.Overlay} {...api.getOverlayProps()}>
            <img src={logo} alt="" crossOrigin="anonymous" />
          </div>
        )}
      </div>
      {props.caption && (
        <figcaption className={styles.Caption}>{props.caption}</figcaption>
      )}
    </figure>
  )
}

function Field(props: { label: string; children: React.ReactNode }) {
  return (
    <label className={styles.Field}>
      <span className={styles.Label}>{props.label}</span>
      {props.children}
    </label>
  )
}

function Segmented<T extends string>(props: {
  label: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div className={styles.Field}>
      <span className={styles.Label}>{props.label}</span>
      <div className={styles.Segmented} role="group" aria-label={props.label}>
        {props.options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={props.value === option}
            onClick={() => props.onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

const hostname = (value: string) => {
  try {
    return new URL(value).hostname
  } catch {
    return value
  }
}

export function QrCodeControlled() {
  const [value, setValue] = useState("https://zagjs.com/components/qr-code")
  const api = useQrCode({
    value,
    onValueChange(details) {
      setValue(details.value)
    },
  })
  return (
    <div className={styles.Layout}>
      <Code api={api} caption={hostname(value)} />
      <div className={styles.Panel}>
        <Field label="Link">
          <input
            className={styles.Input}
            value={value}
            placeholder="https://"
            onChange={(event) => setValue(event.target.value)}
          />
        </Field>
      </div>
    </div>
  )
}

const pages = {
  Docs: "https://zagjs.com/overview/introduction",
  GitHub: "https://github.com/chakra-ui/zag",
  Discord: "https://zagjs.com/discord",
}

type Page = keyof typeof pages

export function QrCodeValueChange() {
  const [page, setPage] = useState<Page>("Docs")
  const [value, setValue] = useState("")
  const api = useQrCode({
    defaultValue: pages.Docs,
    onValueChange(details) {
      setValue(details.value)
    },
  })
  return (
    <div className={styles.Layout}>
      <Code api={api} caption={`Scan for ${page}`} />
      <div className={styles.Panel}>
        <Segmented
          label="Share"
          options={Object.keys(pages) as Page[]}
          value={page}
          onChange={(next) => {
            setPage(next)
            api.setValue(pages[next])
          }}
        />
        <Log label="onValueChange" value={value} />
      </div>
    </div>
  )
}

const levels = ["L", "M", "Q", "H"] as const
type Level = (typeof levels)[number]

const recovery: Record<Level, string> = {
  L: "Recovers 7%, for screens",
  M: "Recovers 15%, for print",
  Q: "Recovers 25%, for worn print",
  H: "Recovers 30%, for a logo",
}

export function QrCodeEcc() {
  const [ecc, setEcc] = useState<Level>("L")
  const api = useQrCode({ encoding: { ecc } })
  return (
    <div className={styles.Layout}>
      <Code api={api} />
      <div className={styles.Panel}>
        <Segmented
          label="Error correction"
          options={levels}
          value={ecc}
          onChange={setEcc}
        />
        <p className={styles.Hint}>{recovery[ecc]}</p>
      </div>
    </div>
  )
}

export function QrCodeLogo() {
  const [excavate, setExcavate] = useState(true)
  const api = useQrCode({ encoding: { ecc: "H" }, excavate })
  return (
    <div className={styles.Layout}>
      <Code api={api} logo />
      <div className={styles.Panel}>
        <label className={styles.Checkbox}>
          <input
            type="checkbox"
            checked={excavate}
            onChange={(event) => setExcavate(event.target.checked)}
          />
          Clear modules under the logo
        </label>
      </div>
    </div>
  )
}

const shapes = ["square", "rounded", "circle"] as const
type Shape = (typeof shapes)[number]

export function QrCodeShapes() {
  const [pattern, setPattern] = useState<Shape>("rounded")
  const [finder, setFinder] = useState<Shape>("rounded")
  const [finderDot, setFinderDot] = useState<Shape>("circle")
  const api = useQrCode({ shape: { pattern, finder, finderDot } })
  return (
    <div className={styles.Layout}>
      <Code api={api} />
      <div className={styles.Panel}>
        <Segmented
          label="Pattern"
          options={shapes}
          value={pattern}
          onChange={setPattern}
        />
        <Segmented
          label="Finder"
          options={shapes}
          value={finder}
          onChange={setFinder}
        />
        <Segmented
          label="Finder dot"
          options={shapes}
          value={finderDot}
          onChange={setFinderDot}
        />
      </div>
    </div>
  )
}

const brandColors = {
  Green: "#2f855a",
  Violet: "#7c3aed",
  Orange: "#ea580c",
  Blue: "#2563eb",
}

type BrandColor = keyof typeof brandColors

export function QrCodeFinders() {
  const [finderMode, setFinderMode] = useState<qrCode.FinderMode>("separate")
  const [color, setColor] = useState<BrandColor>("Green")
  const api = useQrCode({
    finderMode,
    shape: { pattern: "circle", finder: "rounded", finderDot: "rounded" },
  })
  const separate = finderMode === "separate"
  return (
    <div className={styles.Layout}>
      <div style={{ "--qr-finder": brandColors[color] } as React.CSSProperties}>
        <Code api={api} caption="zagjs.com" />
      </div>
      <div className={styles.Panel}>
        <Segmented
          label="Finder mode"
          options={["merged", "separate"] as const}
          value={finderMode}
          onChange={setFinderMode}
        />
        <div className={styles.Field}>
          <span className={styles.Label}>Finder color</span>
          <div
            className={styles.Swatches}
            role="group"
            aria-label="Finder color"
          >
            {(Object.keys(brandColors) as BrandColor[]).map((name) => (
              <button
                key={name}
                type="button"
                className={styles.Swatch}
                aria-label={name}
                aria-pressed={color === name}
                disabled={!separate}
                style={{ background: brandColors[name] }}
                onClick={() => setColor(name)}
              />
            ))}
          </div>
          <p className={styles.Hint}>
            {separate
              ? "The corner markers have their own paths."
              : "Merged markers take the pattern's color."}
          </p>
        </div>
      </div>
    </div>
  )
}

function escapeWifi(value: string) {
  return value.replace(/([\\;,:"])/g, "\\$1")
}

export function QrCodeWifi() {
  const [ssid, setSsid] = useState("Studio Guest")
  const [password, setPassword] = useState("sunny-otter-42")
  const value = `WIFI:T:WPA;S:${escapeWifi(ssid)};P:${escapeWifi(password)};;`
  const api = useQrCode({ value })
  return (
    <div className={styles.Layout}>
      <Code api={api} caption={`Scan to join ${ssid || "Wi-Fi"}`} />
      <div className={styles.Panel}>
        <Field label="Network name">
          <input
            className={styles.Input}
            value={ssid}
            onChange={(event) => setSsid(event.target.value)}
          />
        </Field>
        <Field label="Password">
          <input
            className={styles.Input}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
      </div>
    </div>
  )
}

async function copyImage(dataUrl: string) {
  const blob = await (await fetch(dataUrl)).blob()
  await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })])
}

export function QrCodeExport() {
  const [copied, setCopied] = useState(false)
  const api = useQrCode({
    value: "https://github.com/chakra-ui",
    encoding: { ecc: "H" },
    excavate: true,
  })
  return (
    <div className={styles.Layout}>
      <Code api={api} logo caption="github.com/chakra-ui" />
      <Stack>
        <button
          className={styles.Primary}
          {...api.getDownloadTriggerProps({
            mimeType: "image/png",
            fileName: "chakra-ui.png",
          })}
        >
          <LuDownload /> Download PNG
        </button>
        <Button
          {...api.getDownloadTriggerProps({
            mimeType: "image/svg+xml",
            fileName: "chakra-ui.svg",
          })}
        >
          <LuDownload /> Download SVG
        </Button>
        <Button
          onClick={async () => {
            await copyImage(await api.getDataUrl("image/png"))
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
        >
          {copied ? <LuCheck /> : <LuCopy />} {copied ? "Copied" : "Copy image"}
        </Button>
      </Stack>
    </div>
  )
}

export const qrCodeExamples = {
  QrCodeControlled,
  QrCodeValueChange,
  QrCodeEcc,
  QrCodeLogo,
  QrCodeShapes,
  QrCodeFinders,
  QrCodeWifi,
  QrCodeExport,
}
