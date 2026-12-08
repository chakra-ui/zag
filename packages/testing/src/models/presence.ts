import { Model, partSelector } from "../model"

const root = partSelector("presence", "root")

/**
 * Drives the node a presence machine mounts and unmounts. Presence renders no attributes of its own, so pass the node
 * as `locator`, or mark it with `data-presence-root`. Open and closed are read from the node's `data-state`.
 */
export class PresenceModel extends Model {
  static readonly anchor = root
  readonly component = "Presence"

  protected parts() {
    return { node: this.root() }
  }

  // Grabbers

  async grabIsMounted() {
    return (await this.driver.snapshot(this.root())).length > 0
  }

  // Assertions

  /** The node is in the DOM, visible or not */
  seeIsMounted() {
    return this.see({
      name: "seeIsMounted",
      check: async () => ({ pass: await this.grabIsMounted(), actual: "node is not mounted" }),
    })
  }

  dontSeeIsMounted() {
    return this.see({
      name: "dontSeeIsMounted",
      check: async () => ({ pass: !(await this.grabIsMounted()), actual: "node is mounted" }),
    })
  }

  /** The node is mounted with `data-state="open"` */
  seeIsOpen() {
    return this.see({
      name: "seeIsOpen",
      check: async () => {
        const state = (await this.first(this.root()))?.attrs["data-state"]
        return { pass: state === "open", actual: `data-state=${state}` }
      },
    })
  }

  dontSeeIsOpen() {
    return this.see({
      name: "dontSeeIsOpen",
      check: async () => {
        const state = (await this.first(this.root()))?.attrs["data-state"]
        return { pass: state !== "open", actual: `data-state=${state}` }
      },
    })
  }
}
