import { Model, partSelector } from "../model"

const root = partSelector("avatar", "root")

export type AvatarStatus = "loading" | "loaded" | "error"

/** Reads an avatar: which of its image and fallback shows, and the load status */
export class AvatarModel extends Model {
  static readonly anchor = root
  readonly component = "Avatar"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get image() {
    return this.find({ from: this.rootPart, name: "image", css: partSelector("avatar", "image") })
  }

  get fallback() {
    return this.find({ from: this.rootPart, name: "fallback", css: partSelector("avatar", "fallback") })
  }

  protected parts() {
    return { root: this.rootPart, image: this.image, fallback: this.fallback }
  }

  // Grabbers

  async grabStatus(): Promise<string | null> {
    return (await this.first(this.rootPart))?.attrs["data-status"] ?? null
  }

  // Assertions

  seeStatus(status: AvatarStatus) {
    return this.see({
      name: "seeStatus",
      args: [status],
      check: async () => {
        const actual = await this.grabStatus()
        return { pass: actual === status, actual: `status is ${actual}` }
      },
    })
  }

  dontSeeStatus(status: AvatarStatus) {
    return this.see({
      name: "dontSeeStatus",
      args: [status],
      check: async () => ({ pass: (await this.grabStatus()) !== status, actual: `status is ${status}` }),
    })
  }

  /** The image shows and the fallback is hidden */
  seeImage() {
    return this.see({
      name: "seeImage",
      check: async () => {
        const [image, fallback] = await Promise.all([this.first(this.image), this.first(this.fallback)])
        return {
          pass: !!image?.visible && !fallback?.visible,
          actual: `image is ${image?.visible ? "visible" : "hidden"}, fallback is ${fallback?.visible ? "visible" : "hidden"}`,
        }
      },
    })
  }

  dontSeeImage() {
    return this.see({
      name: "dontSeeImage",
      check: async () => ({ pass: !(await this.first(this.image))?.visible, actual: "image is visible" }),
    })
  }

  /** The fallback shows and the image is hidden or gone */
  seeFallback() {
    return this.see({
      name: "seeFallback",
      check: async () => {
        const [image, fallback] = await Promise.all([this.first(this.image), this.first(this.fallback)])
        return {
          pass: !!fallback?.visible && !image?.visible,
          actual: `fallback is ${fallback?.visible ? "visible" : "hidden"}, image is ${image?.visible ? "visible" : "hidden"}`,
        }
      },
    })
  }

  dontSeeFallback() {
    return this.see({
      name: "dontSeeFallback",
      check: async () => ({ pass: !(await this.first(this.fallback))?.visible, actual: "fallback is visible" }),
    })
  }
}
