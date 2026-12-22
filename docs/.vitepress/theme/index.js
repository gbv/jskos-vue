import DefaultTheme from "vitepress/theme"
import { enhanceAppWithComponentView } from "vitepress-plugin-sfc/client"
import "vitepress-plugin-sfc/style"
import { createI18n } from "petite-vue-i18n"
import "./custom.css"

export default {
  extends: DefaultTheme,
  async enhanceApp({ app }) {
    app.use(createI18n({
      legacy: false,
      locale: "en",
      fallbackLocale: "en",
      messages: {},
    }))
    await enhanceAppWithComponentView(app)
  }
}
