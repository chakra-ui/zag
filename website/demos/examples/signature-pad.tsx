import { normalizeProps, useMachine } from "@zag-js/react"
import * as signaturePad from "@zag-js/signature-pad"
import { useId, useState } from "react"
import { LuDownload, LuRotateCcw, LuUndo2 } from "react-icons/lu"
import styles from "../../styles/machines/signature-pad.module.css"
import { Button, Log, Row, Stack } from "./shared"
import { sampleSignature } from "./signature-pad-sample"

function useSignaturePad(props: Partial<signaturePad.Props> = {}) {
  const service = useMachine(signaturePad.machine, { id: useId(), ...props })
  return signaturePad.connect(service, normalizeProps)
}

interface PadProps {
  api: signaturePad.Api
  label?: string
  clearTrigger?: boolean
}

function Pad(props: PadProps) {
  const { api, label = "Sign here", clearTrigger = true } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        {label}
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <svg className={styles.Segment} {...api.getSegmentProps()}>
          {api.paths.map((path, i) => (
            <path key={i} {...api.getSegmentPathProps({ path })} />
          ))}
          {api.currentPath && (
            <path {...api.getSegmentPathProps({ path: api.currentPath })} />
          )}
        </svg>
        {clearTrigger && (
          <button
            className={styles.ClearTrigger}
            {...api.getClearTriggerProps()}
          >
            <LuRotateCcw />
          </button>
        )}
        <div className={styles.Guide} {...api.getGuideProps()} />
      </div>
    </div>
  )
}

export function SignaturePadDefaultPaths() {
  const api = useSignaturePad({ defaultPaths: sampleSignature })
  return <Pad api={api} />
}

export function SignaturePadControlled() {
  const [paths, setPaths] = useState<string[]>([])
  const api = useSignaturePad({
    paths,
    onDraw(details) {
      setPaths(details.paths)
    },
  })
  return (
    <Stack>
      <Pad api={api} clearTrigger={false} />
      <Row>
        <Button
          disabled={!paths.length}
          onClick={() => setPaths((current) => current.slice(0, -1))}
        >
          <LuUndo2 /> Undo
        </Button>
        <Button disabled={!paths.length} onClick={() => setPaths([])}>
          Clear
        </Button>
      </Row>
      <Log label="strokes" value={paths.length} />
    </Stack>
  )
}

export function SignaturePadDrawEvents() {
  const [drawing, setDrawing] = useState("—")
  const [ended, setEnded] = useState("—")
  const api = useSignaturePad({
    onDraw(details) {
      setDrawing(
        details.currentPath ? "drawing" : `${details.paths.length} strokes`,
      )
    },
    onDrawEnd(details) {
      setEnded(`${details.paths.length} strokes`)
    },
  })
  return (
    <Stack>
      <Pad api={api} />
      <Log label="onDraw" value={drawing} />
      <Log label="onDrawEnd" value={ended} />
    </Stack>
  )
}

export function SignaturePadExport() {
  const [imageURL, setImageURL] = useState("")
  const api = useSignaturePad({
    onDrawEnd(details) {
      details.getDataUrl("image/png").then(setImageURL)
    },
  })
  return (
    <Stack>
      <Pad api={api} />
      {imageURL && !api.empty && (
        <div className={styles.Export}>
          <img className={styles.Preview} src={imageURL} alt="Your signature" />
          <a
            className={styles.Download}
            href={imageURL}
            download="signature.png"
          >
            <LuDownload /> Download PNG
          </a>
        </div>
      )}
    </Stack>
  )
}

export function SignaturePadForm() {
  const [signature, setSignature] = useState("")
  const [submitted, setSubmitted] = useState("—")
  const api = useSignaturePad({
    name: "signature",
    required: true,
    onDrawEnd(details) {
      details.getDataUrl("image/svg+xml").then(setSignature)
    },
  })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const value = new FormData(event.currentTarget).get("signature")
        setSubmitted(value ? `${String(value).length} characters` : "empty")
      }}
    >
      <Stack>
        <Pad api={api} label="Signature" />
        <input
          {...api.getHiddenInputProps({ value: api.empty ? "" : signature })}
        />
        <Button type="submit">Submit</Button>
        <Log label="signature" value={submitted} />
      </Stack>
    </form>
  )
}

export function SignaturePadFieldStates() {
  const [disabled, setDisabled] = useState(false)
  const [readOnly, setReadOnly] = useState(false)
  const [invalid, setInvalid] = useState(true)
  const api = useSignaturePad({
    defaultPaths: sampleSignature,
    disabled,
    readOnly,
    invalid,
  })
  return (
    <Stack>
      <Pad api={api} />
      {invalid && (
        <span className={styles.Hint} data-invalid="">
          Sign inside the box
        </span>
      )}
      <Row>
        <Button aria-pressed={disabled} onClick={() => setDisabled((v) => !v)}>
          disabled
        </Button>
        <Button aria-pressed={readOnly} onClick={() => setReadOnly((v) => !v)}>
          readOnly
        </Button>
        <Button aria-pressed={invalid} onClick={() => setInvalid((v) => !v)}>
          invalid
        </Button>
      </Row>
    </Stack>
  )
}

export function SignaturePadColor() {
  const api = useSignaturePad({ drawing: { fill: "#1d4ed8" } })
  return <Pad api={api} />
}

const pens = {
  pen: { size: 2 },
  marker: { size: 5, thinning: 0 },
  brush: { size: 6, simulatePressure: true },
} satisfies Record<string, signaturePad.DrawingOptions>

type Pen = keyof typeof pens

export function SignaturePadPen() {
  const [pen, setPen] = useState<Pen>("brush")
  const api = useSignaturePad({ drawing: pens[pen] })
  return (
    <Stack>
      <Pad api={api} />
      <Row>
        {(Object.keys(pens) as Pen[]).map((name) => (
          <Button
            key={name}
            aria-pressed={pen === name}
            onClick={() => setPen(name)}
          >
            {name}
          </Button>
        ))}
      </Row>
    </Stack>
  )
}

export const signaturePadExamples = {
  SignaturePadDefaultPaths,
  SignaturePadControlled,
  SignaturePadDrawEvents,
  SignaturePadExport,
  SignaturePadForm,
  SignaturePadFieldStates,
  SignaturePadColor,
  SignaturePadPen,
}
