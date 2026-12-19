import { inject } from "vue"
import { FishtVueSymbol } from "fishtvue/config"
import locales, { type DefaultMessages } from "fishtvue/locale"

type Key = keyof NonNullable<DefaultMessages["calendar"]> | "previous" | "next"
export function useCalendarText(locale: () => string) {
  const config = inject(FishtVueSymbol, undefined)
  return (key: Key) => {
    const code = locale()
    const language = code.split("-")[0]
    const settings = config?.config.locale
    const read = (messages?: Partial<DefaultMessages>) =>
      key === "previous" || key === "next" ? messages?.[key] : messages?.calendar?.[key]
    for (const id of [code, language, settings?.activeLocale, settings?.defaultLocale, "en"]) {
      if (!id) continue
      const message = read(settings?.messages?.[id]) ?? read(locales[id])
      if (message) return message
    }
    return key
  }
}
