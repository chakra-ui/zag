import { expect, type Page } from "@playwright/test"
import { Model } from "./model"
import { part, rect } from "../_utils"

type Channel = "red" | "green" | "blue" | "alpha" | "hue" | "saturation" | "lightness" | "brightness"

export class ColorPickerModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  goto(url = "/color-picker/basic") {
    return this.page.goto(url)
  }

  gotoInline() {
    return this.page.goto("/color-picker/inline")
  }

  private get trigger() {
    return this.page.locator(part("trigger"))
  }

  private get content() {
    return this.page.locator(part("content"))
  }

  private get hexInput() {
    return this.page.locator(`[data-part=control] [data-channel=hex]`)
  }

  private get alphaInput() {
    return this.page.locator(`[data-part=control] [data-channel=alpha]`)
  }

  private get areaThumb() {
    return this.page.locator(part("area-thumb"))
  }

  private get area() {
    return this.page.locator(part("area"))
  }

  channelInput(channel: string) {
    return this.page.locator(`[data-part=channel-input][data-channel=${channel}]`)
  }

  channelThumb(channel: string) {
    return this.page.locator(`[data-part=channel-slider-thumb][data-channel=${channel}]`)
  }

  channelSlider(channel: string) {
    return this.page.locator(`[data-part=channel-slider][data-channel=${channel}]`)
  }

  private get swatchTriggers() {
    return this.page.locator(part("swatch-trigger"))
  }

  private get resetButton() {
    return this.page.getByRole("button", { name: "Reset" })
  }

  private get valueText() {
    return this.page.getByTestId("value-text").first()
  }

  type(value: string) {
    return this.hexInput.fill(value)
  }

  seeHexInputHasValue(value: string) {
    return expect(this.hexInput).toHaveValue(value)
  }

  typeInAlphaInput(value: string) {
    return this.alphaInput.fill(value)
  }

  seeAlphaInputHasValue(value: string) {
    return expect(this.alphaInput).toHaveValue(value)
  }

  seeValueText(value: string) {
    return expect(this.valueText).toContainText(value)
  }

  clickTrigger() {
    return this.trigger.click()
  }

  seeColorPicker() {
    return expect(this.content).toBeVisible()
  }

  dontSeeColorPicker() {
    return expect(this.content).not.toBeVisible()
  }

  seeTriggerIsFocused() {
    return expect(this.trigger).toBeFocused()
  }

  seeAreaThumbIsFocused() {
    return expect(this.areaThumb).toBeFocused()
  }

  seeChannelThumbIsFocused(channel: Channel) {
    return expect(this.channelThumb(channel)).toBeFocused()
  }

  seeChannelThumbValue(channel: Channel, value: string) {
    return expect(this.channelThumb(channel)).toHaveAttribute("aria-valuenow", value)
  }

  seeAreaThumbIsDisabled() {
    return expect(this.areaThumb).toHaveAttribute("aria-disabled", "true")
  }

  seeChannelThumbIsDisabled(channel: Channel) {
    return expect(this.channelThumb(channel)).toHaveAttribute("aria-disabled", "true")
  }

  async seeHexInputIsInvalid() {
    await expect(this.hexInput).toHaveAttribute("aria-invalid", "true")
  }

  async dontSeeHexInputIsInvalid() {
    await expect(this.hexInput).not.toHaveAttribute("aria-invalid")
  }

  seeAreaThumbIsInvalid() {
    return expect(this.areaThumb).toHaveAttribute("aria-invalid", "true")
  }

  seeChannelThumbIsInvalid(channel: Channel) {
    return expect(this.channelThumb(channel)).toHaveAttribute("aria-invalid", "true")
  }

  async tabToHueThumb() {
    await this.clickTrigger()
    await this.seeAreaThumbIsFocused()
    await this.pressKey("Tab")
    await this.seeChannelThumbIsFocused("hue")
  }

  async clickHueStart() {
    const track = await rect(this.channelSlider("hue"))
    await this.page.mouse.click(track.x, track.midY)
  }

  clickFirstSwatch() {
    return this.swatchTriggers.first().click()
  }

  clickSwatch(index: number) {
    return this.swatchTriggers.nth(index).click()
  }

  clickResetButton() {
    return this.resetButton.click()
  }

  clickChannelSlider(channel: Channel) {
    return this.channelSlider(channel).click()
  }

  async getAreaBounds() {
    return rect(this.area)
  }

  async dragAreaToPoint(point: { x: number; y: number }) {
    const thumbBox = await this.areaThumb.boundingBox()
    if (!thumbBox) throw new Error("Color area thumb not found")

    const startX = thumbBox.x + thumbBox.width / 2
    const startY = thumbBox.y + thumbBox.height / 2

    await this.page.mouse.move(startX, startY)
    await this.page.mouse.down()
    await this.page.mouse.move(point.x, point.y, { steps: 10 })
    await this.page.mouse.up()
  }
}
