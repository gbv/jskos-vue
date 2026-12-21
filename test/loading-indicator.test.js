import { test, expect } from "vitest"
import { mount } from "@vue/test-utils"
import { createI18n } from "petite-vue-i18n"
import { LoadingIndicator } from "../src/index.js"

test("LoadingIndicator", async () => {
  const wrapper = mount(LoadingIndicator)
  expect(wrapper.classes()).toContain("jskos-vue-loadingIndicator")
  expect(wrapper.attributes("role")).toBe("status")
  expect(wrapper.text()).toBe("")
  expect(wrapper.attributes("aria-label")).toBe("Loading…")
  expect(wrapper.attributes("style")).toContain("width: 15px")
  expect(wrapper.attributes("style")).toContain("height: 15px")

  await wrapper.setProps({ size: "sm" })
  expect(wrapper.attributes("style")).toContain("width: 9px")
  expect(wrapper.attributes("style")).toContain("height: 9px")

  await wrapper.setProps({ size: "lg" })
  expect(wrapper.attributes("style")).toContain("width: 21px")
  expect(wrapper.attributes("style")).toContain("height: 21px")

  await wrapper.setProps({ size: "xl" })
  expect(wrapper.attributes("style")).toContain("width: 27px")
  expect(wrapper.attributes("style")).toContain("height: 27px")
})

test("overlay shows centered loading text and the existing spinner", () => {
  const wrapper = mount(LoadingIndicator, { props: { overlay: true } })
  expect(wrapper.classes()).toContain("jskos-vue-loadingIndicator-overlay")
  expect(wrapper.attributes("role")).toBe("status")
  expect(wrapper.text()).toBe("Loading…")
  expect(wrapper.get(".jskos-vue-loadingIndicator").attributes("aria-hidden")).toBe("true")
  expect(wrapper.get(".jskos-vue-loadingIndicator").attributes("style")).toContain("width: 15px")
})

test.each([
  ["en", "Loading…"],
  ["de", "Lädt…"],
])("localized loading text follows the UI locale (%s)", async (locale, expected) => {
  const i18n = createI18n({ legacy: false, locale, messages: {} })
  const wrapper = mount(LoadingIndicator, { global: { plugins: [i18n] } })
  expect(wrapper.attributes("aria-label")).toBe(expected)
  await wrapper.setProps({ overlay: true })
  expect(wrapper.text()).toBe(expected)
})

test("custom text works in both modes", async () => {
  const wrapper = mount(LoadingIndicator, { props: { text: "Starting app…" } })
  expect(wrapper.attributes("aria-label")).toBe("Starting app…")
  expect(wrapper.text()).toBe("")
  await wrapper.setProps({ overlay: true })
  expect(wrapper.text()).toBe("Starting app…")
})
