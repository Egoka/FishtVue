// Старые адреса страниц и ошибочные ссылки из предыдущей публикации.
const targets = {
  "form/aria": "form/textarea",
  "form/aria/api": "form/textarea/api",
  "form/aria/customizable": "form/textarea/customizable",
  "form/calendate/api": "form/calendar/api",
  "panel/dialog/api": "overlay/dialog/api",
  "table/api": "data/table/api#expose",
  "data/table/igrouping": "data/table/api#tablegrouping"
}

export const legacyRoutes = new Map(
  ["/components/", "/ru/components/"].flatMap((prefix) =>
    Object.entries(targets).map(([from, to]) => [prefix + from, prefix + to] as const)
  )
)
