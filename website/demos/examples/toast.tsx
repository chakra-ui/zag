import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as toast from "@zag-js/toast"
import { useId, useRef, useState } from "react"
import {
  LuCircleCheck,
  LuCircleX,
  LuInfo,
  LuLoaderCircle,
  LuTriangleAlert,
  LuX,
} from "react-icons/lu"
import styles from "../../styles/machines/toast.module.css"
import { Button, Log, Row, Stack } from "./shared"

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

function useToaster(props: toast.StoreProps = {}) {
  const [store] = useState(() =>
    toast.createStore({ placement: "bottom-end", ...props }),
  )
  return store
}

export function Toaster(props: {
  store: toast.Store
  groupProps?: Partial<toast.GroupProps>
  progress?: boolean
}) {
  const service = useMachine(toast.group.machine, {
    id: useId(),
    store: props.store,
    ...props.groupProps,
  })
  const api = toast.group.connect(service, normalizeProps)
  return (
    <Portal>
      <div className={styles.Group} {...api.getGroupProps()}>
        {api.getToasts().map((item, index) => (
          <Toast
            key={item.id}
            item={item}
            index={index}
            parent={service}
            progress={props.progress}
          />
        ))}
      </div>
    </Portal>
  )
}

const icons: Record<string, React.ReactNode> = {
  success: <LuCircleCheck />,
  error: <LuCircleX />,
  warning: <LuTriangleAlert />,
  info: <LuInfo />,
  loading: <LuLoaderCircle />,
}

function Toast(props: {
  item: toast.Options<React.ReactNode>
  index: number
  parent: toast.GroupService
  progress?: boolean
}) {
  const { item, index, parent } = props
  const service = useMachine(toast.machine, { ...item, index, parent })
  const api = toast.connect(service, normalizeProps)
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <span {...api.getGhostBeforeProps()} />
      <span className={styles.Indicator} aria-hidden>
        {icons[api.type] ?? icons.info}
      </span>
      <div className={styles.Content} {...api.getContentProps()}>
        <div className={styles.Title} {...api.getTitleProps()}>
          {api.title}
        </div>
        {api.description && (
          <div className={styles.Description} {...api.getDescriptionProps()}>
            {api.description}
          </div>
        )}
        {item.action && (
          <button
            className={styles.ActionTrigger}
            {...api.getActionTriggerProps()}
          >
            {item.action.label}
          </button>
        )}
      </div>
      {api.closable && (
        <button className={styles.CloseTrigger} {...api.getCloseTriggerProps()}>
          <LuX />
        </button>
      )}
      {props.progress && (
        <span className={styles.ProgressTrack} aria-hidden>
          <span className={styles.Progress} />
        </span>
      )}
      <span {...api.getGhostAfterProps()} />
    </div>
  )
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/* -----------------------------------------------------------------------------
 * Demos
 * -----------------------------------------------------------------------------*/

export function ToastTypes() {
  const toaster = useToaster()
  return (
    <Row>
      <Button onClick={() => toaster.success({ title: "Changes saved" })}>
        Success
      </Button>
      <Button
        onClick={() =>
          toaster.error({
            title: "Couldn't save changes",
            description: "Check your connection and try again.",
          })
        }
      >
        Error
      </Button>
      <Button
        onClick={() =>
          toaster.warning({
            title: "Storage almost full",
            description: "4.5 GB of 5 GB used.",
          })
        }
      >
        Warning
      </Button>
      <Button
        onClick={() => toaster.info({ title: "A new version is available" })}
      >
        Info
      </Button>
      <Button
        onClick={() =>
          toaster.loading({ title: "Uploading files…", duration: 3000 })
        }
      >
        Loading
      </Button>
      <Toaster store={toaster} />
    </Row>
  )
}

export function ToastPlacement() {
  const toaster = useToaster({ placement: "top" })
  return (
    <>
      <Button onClick={() => toaster.info({ title: "Shown at the top" })}>
        Show toast
      </Button>
      <Toaster store={toaster} />
    </>
  )
}

export function ToastOverlap() {
  const toaster = useToaster({ overlap: true })
  const count = useRef(0)
  return (
    <>
      <Button
        onClick={() => {
          count.current += 1
          toaster.create({
            title: `Notification ${count.current}`,
            description: "Hover the stack to expand it.",
          })
        }}
      >
        Add toast
      </Button>
      <Toaster store={toaster} />
    </>
  )
}

export function ToastDuration() {
  const toaster = useToaster()
  return (
    <Row>
      <Button
        onClick={() =>
          toaster.info({ title: "Gone in 10 seconds", duration: 10_000 })
        }
      >
        10 seconds
      </Button>
      <Button
        onClick={() =>
          toaster.info({
            title: "Stays until closed",
            duration: Infinity,
          })
        }
      >
        Until closed
      </Button>
      <Toaster store={toaster} />
    </Row>
  )
}

export function ToastAction() {
  const toaster = useToaster()
  const [archived, setArchived] = useState(0)
  return (
    <Stack>
      <Button
        onClick={() => {
          setArchived((n) => n + 1)
          toaster.create({
            title: "Message archived",
            action: {
              label: "Undo",
              onClick: () => setArchived((n) => n - 1),
            },
          })
        }}
      >
        Archive message
      </Button>
      <Log label="archived" value={archived} />
      <Toaster store={toaster} />
    </Stack>
  )
}

export function ToastAsyncAction() {
  const toaster = useToaster()
  const [fail, setFail] = useState(false)

  function restoreMessage() {
    return wait(1200).then(() => {
      if (fail) throw new Error("Network error")
    })
  }

  function archive() {
    const id = toaster.create({
      title: "Message archived",
      action: {
        label: "Undo",
        onClick(event) {
          event.preventDefault()
          toaster.promise(
            restoreMessage(),
            {
              loading: { title: "Restoring…", action: undefined },
              success: { title: "Message restored" },
              error: { title: "Couldn't undo" },
            },
            { id },
          )
        },
      },
    })
  }

  return (
    <Stack>
      <Row>
        <Button onClick={archive}>Archive message</Button>
        <label className={styles.Option}>
          <input
            type="checkbox"
            checked={fail}
            onChange={(event) => setFail(event.currentTarget.checked)}
          />
          Fail the undo
        </label>
      </Row>
      <Toaster store={toaster} />
    </Stack>
  )
}

export function ToastProgrammatic() {
  const toaster = useToaster()
  const [id, setId] = useState<string>()
  return (
    <Stack>
      <Row>
        <Button
          onClick={() =>
            setId(
              toaster.loading({ title: "Saving draft…", duration: Infinity }),
            )
          }
        >
          Create
        </Button>
        <Button
          disabled={!id}
          onClick={() =>
            id &&
            toaster.update(id, {
              title: "Draft saved",
              type: "success",
              duration: 3000,
            })
          }
        >
          Update
        </Button>
        <Button disabled={!id} onClick={() => id && toaster.dismiss(id)}>
          Dismiss
        </Button>
        <Button disabled={!id} onClick={() => id && toaster.remove(id)}>
          Remove
        </Button>
      </Row>
      <Log label="id" value={id ?? "—"} />
      <Toaster store={toaster} />
    </Stack>
  )
}

const upload = (ok: boolean) =>
  wait(1500).then(() => {
    if (!ok) throw new Error("Upload failed")
    return "report.pdf"
  })

export function ToastPromise() {
  const toaster = useToaster()
  const [result, setResult] = useState("—")
  const run = (ok: boolean) => {
    setResult("pending")
    toaster
      .promise(upload(ok), {
        loading: { title: "Uploading report.pdf…" },
        success: (name) => ({ title: `Uploaded ${name}` }),
        error: (error) => ({
          title: "Couldn't upload the file",
          description: (error as Error).message,
        }),
      })
      ?.unwrap()
      .then(setResult, (error: Error) => setResult(error.message))
  }
  return (
    <Stack>
      <Row>
        <Button onClick={() => run(true)}>Upload</Button>
        <Button onClick={() => run(false)}>Upload and fail</Button>
      </Row>
      <Log label="unwrap()" value={result} />
      <Toaster store={toaster} />
    </Stack>
  )
}

export function ToastPause() {
  const toaster = useToaster()
  const [paused, setPaused] = useState(false)
  return (
    <Stack>
      <Row>
        <Button
          onClick={() =>
            toaster.info({ title: "Pausable toast", duration: 5000 })
          }
        >
          Show toast
        </Button>
        <Button
          onClick={() => {
            if (paused) toaster.resume()
            else toaster.pause()
            setPaused(!paused)
          }}
        >
          {paused ? "Resume all" : "Pause all"}
        </Button>
      </Row>
      <Log label="paused" value={String(paused)} />
      <Toaster store={toaster} />
    </Stack>
  )
}

export function ToastMax() {
  const toaster = useToaster({ max: 3 })
  const count = useRef(0)
  return (
    <>
      <Button
        onClick={() => {
          for (let i = 0; i < 5; i++) {
            count.current += 1
            toaster.create({
              title: `Notification ${count.current}`,
              duration: 2500,
            })
          }
        }}
      >
        Add 5 toasts
      </Button>
      <Toaster store={toaster} />
    </>
  )
}

export function ToastPriority() {
  const toaster = useToaster({ max: 1 })
  return (
    <>
      <Button
        onClick={() => {
          toaster.info({ title: "Info 1", duration: 2000 })
          toaster.info({ title: "Info 2", duration: 2000 })
          toaster.info({ title: "Info 3", duration: 2000 })
          toaster.info({
            title: "Critical update",
            priority: 1,
            duration: 2000,
          })
        }}
      >
        Queue 4 toasts
      </Button>
      <Toaster store={toaster} />
    </>
  )
}

export function ToastStatus() {
  const toaster = useToaster()
  const [status, setStatus] = useState("—")
  return (
    <Stack>
      <Button
        onClick={() =>
          toaster.info({
            title: "Watch the status",
            duration: 3000,
            onStatusChange: (details) =>
              setStatus(
                details.reason
                  ? `${details.status} (${details.reason})`
                  : details.status,
              ),
          })
        }
      >
        Show toast
      </Button>
      <Log label="onStatusChange" value={status} />
      <Toaster store={toaster} />
    </Stack>
  )
}

export function ToastSwipe() {
  const toaster = useToaster({ swipeDirections: ["right"] })
  return (
    <Row>
      <Button
        onClick={() =>
          toaster.info({
            title: "Swipe me right",
            duration: Infinity,
          })
        }
      >
        Swipe right
      </Button>
      <Button
        onClick={() =>
          toaster.info({
            title: "This one can't be swiped",
            duration: Infinity,
            swipeDirections: [],
          })
        }
      >
        No swipe
      </Button>
      <Toaster store={toaster} />
    </Row>
  )
}

export function ToastProgress() {
  const toaster = useToaster()
  return (
    <>
      <Button
        onClick={() =>
          toaster.success({
            title: "Changes saved",
            description: "Hover the toast to pause the bar.",
            duration: 6000,
          })
        }
      >
        Show toast
      </Button>
      <Toaster store={toaster} progress />
    </>
  )
}

export function ToastSpacing() {
  const toaster = useToaster({ gap: 8, offsets: "2rem" })
  const count = useRef(0)
  return (
    <>
      <Button
        onClick={() => {
          count.current += 1
          toaster.create({ title: `Notification ${count.current}` })
        }}
      >
        Add toast
      </Button>
      <Toaster store={toaster} />
    </>
  )
}

export const toastExamples = {
  ToastTypes,
  ToastPlacement,
  ToastOverlap,
  ToastDuration,
  ToastAction,
  ToastAsyncAction,
  ToastProgrammatic,
  ToastPromise,
  ToastPause,
  ToastMax,
  ToastPriority,
  ToastStatus,
  ToastSwipe,
  ToastSpacing,
  ToastProgress,
}
