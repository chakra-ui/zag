import * as toast from "@zag-js/toast"
import { Toaster } from "./examples/toast"
import { Button, Row } from "./examples/shared"

interface ToastGroupProps extends Omit<toast.GroupProps, "id" | "store"> {}

const toaster = toast.createStore({
  overlap: true,
  placement: "bottom-end",
})

export function ToastGroup(props: ToastGroupProps) {
  function save() {
    toaster.promise(wait(1500), {
      loading: { title: "Saving changes…" },
      success: {
        title: "Changes saved",
        description: "Your profile is up to date.",
      },
    })
  }

  function archive() {
    toaster.create({
      title: "Message archived",
      action: { label: "Undo", onClick() {} },
    })
  }

  function fail() {
    toaster.error({
      title: "Couldn't send message",
      description: "Check your connection and try again.",
    })
  }

  return (
    <Row>
      <Button onClick={save}>Save</Button>
      <Button onClick={archive}>Archive</Button>
      <Button onClick={fail}>Send</Button>
      <Toaster store={toaster} groupProps={props} />
    </Row>
  )
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
