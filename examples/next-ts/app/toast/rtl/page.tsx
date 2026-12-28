"use client"

import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as toast from "@zag-js/toast"
import { useId, useState } from "react"
import { ToastItem } from "@/components/toast-item"
import "@styles/toast.css"

const startToaster = toast.createStore({ placement: "bottom-start", duration: Infinity })
const endToaster = toast.createStore({ placement: "bottom-end", duration: Infinity })

type Dir = "ltr" | "rtl"

function Toaster(props: { store: toast.Store; dir: Dir }) {
  const service = useMachine(toast.group.machine, { id: useId(), store: props.store, dir: props.dir })
  const api = toast.group.connect(service, normalizeProps)

  return (
    <Portal>
      <div {...api.getGroupProps()}>
        {api.getToasts().map((actor, index) => (
          <ToastItem key={actor.id} actor={actor} index={index} parent={service} />
        ))}
      </div>
    </Portal>
  )
}

export default function Page() {
  const [dir, setDir] = useState<Dir>("rtl")
  const message = { title: "تم الحفظ", description: "تم حفظ التغييرات بنجاح" }

  return (
    <main dir={dir}>
      <label>
        <input
          type="checkbox"
          checked={dir === "rtl"}
          onChange={(e) => setDir(e.currentTarget.checked ? "rtl" : "ltr")}
        />
        RTL
      </label>
      <div className="hstack">
        <button onClick={() => startToaster.create(message)}>Show at start</button>
        <button onClick={() => endToaster.create(message)}>Show at end</button>
      </div>
      <Toaster store={startToaster} dir={dir} />
      <Toaster store={endToaster} dir={dir} />
    </main>
  )
}
