import { Key, normalizeProps, useMachine } from "@zag-js/solid"
import * as toast from "@zag-js/toast"
import { createMemo, createSignal, createUniqueId } from "solid-js"
import { Portal } from "@solidjs/web"
import { ToastItem } from "~/components/toast-item"
import "@styles/toast.css"

const startToaster = toast.createStore({ placement: "bottom-start", duration: Infinity })
const endToaster = toast.createStore({ placement: "bottom-end", duration: Infinity })

type Dir = "ltr" | "rtl"

function Toaster(props: { store: toast.Store; dir: Dir }) {
  const id = createUniqueId()
  const service = useMachine(toast.group.machine, () => ({ id, store: props.store, dir: props.dir }))
  const api = createMemo(() => toast.group.connect(service, normalizeProps))

  return (
    <Portal>
      <div {...api().getGroupProps()}>
        <Key each={api().getToasts()} by={(actor) => actor.id}>
          {(actor, index) => <ToastItem actor={actor} index={index} parent={service} />}
        </Key>
      </div>
    </Portal>
  )
}

export default function Page() {
  const [dir, setDir] = createSignal<Dir>("rtl")
  const message = { title: "تم الحفظ", description: "تم حفظ التغييرات بنجاح" }

  return (
    <main dir={dir()}>
      <label>
        <input
          type="checkbox"
          checked={dir() === "rtl"}
          onChange={(e) => setDir(e.currentTarget.checked ? "rtl" : "ltr")}
        />
        RTL
      </label>
      <div class="hstack">
        <button onClick={() => startToaster.create(message)}>Show at start</button>
        <button onClick={() => endToaster.create(message)}>Show at end</button>
      </div>
      <Toaster store={startToaster} dir={dir()} />
      <Toaster store={endToaster} dir={dir()} />
    </main>
  )
}
