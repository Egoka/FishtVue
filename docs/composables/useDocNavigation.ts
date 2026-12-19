import { queryCollectionNavigation, useAsyncData } from "#imports"
import { useI18n } from "vue-i18n"

export function useDocNavigation() {
  const { locale } = useI18n()
  return useAsyncData(
    () => `navigation-${locale.value}`,
    () => queryCollectionNavigation(locale.value, ["icon", "name"])
  )
}
