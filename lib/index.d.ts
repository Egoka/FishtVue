// Типовой близнец рантайм-barrel'а `index.ts` (`package.json.types` → этот файл).
// Набор имён обязан совпадать с ним один в один — паритет проверяет `lib/package.test.ts`,
// describe «корневой barrel: index.ts ↔ index.d.ts».
//
// Compound-дети (MenuItem/MenuGroup, AccordionItem, Column/ColumnGroup, SelectItem/SelectGroup,
// FormField/FormSection) приезжают сюда через `export *` из родительского `.d.ts` — subpath-строк
// вида `fishtvue/menu/MenuItem` здесь быть не должно: raw-`.vue` не публикуется в tarball.
// Accordion (+ AccordionItem — реэкспортируется из Accordion.d.ts)
export * from "fishtvue/accordion"
export { default as Accordion } from "fishtvue/accordion"
// Alert
export * from "fishtvue/alert"
export { default as Alert } from "fishtvue/alert"
// Textarea
export * from "fishtvue/textarea"
export { default as Textarea } from "fishtvue/textarea"
// Badge
export * from "fishtvue/badge"
export { default as Badge } from "fishtvue/badge"
// Button
export * from "fishtvue/button"
export { default as Button } from "fishtvue/button"
// Calendar
export * from "fishtvue/calendar"
export { default as Calendar } from "fishtvue/calendar"
export * from "fishtvue/date-picker"
export { default as DatePicker } from "fishtvue/date-picker"
export * from "fishtvue/time-picker"
export { default as TimePicker } from "fishtvue/time-picker"
// Config
export * from "fishtvue/config"
export { default as Config } from "fishtvue/config"
// Dialog
export * from "fishtvue/dialog"
export { default as Dialog } from "fishtvue/dialog"
// FixWindow
export * from "fishtvue/fixwindow"
export { default as FixWindow } from "fishtvue/fixwindow"
// Form
export * from "fishtvue/form"
export { default as Form } from "fishtvue/form"
// Icons
export * from "fishtvue/icons"
export { default as Icons } from "fishtvue/icons"
// Input
export * from "fishtvue/input"
export { default as Input } from "fishtvue/input"
// InputLayout
export * from "fishtvue/inputlayout"
export { default as InputLayout } from "fishtvue/inputlayout"
// Label
export * from "fishtvue/label"
export { default as Label } from "fishtvue/label"
// Loading
export * from "fishtvue/loading"
export { default as Loading } from "fishtvue/loading"
// Menu (+ MenuItem/MenuGroup — реэкспортируются из Menu.d.ts)
export * from "fishtvue/menu"
export { default as Menu } from "fishtvue/menu"
// Pagination
export * from "fishtvue/pagination"
export { default as Pagination } from "fishtvue/pagination"
// Select
export * from "fishtvue/select"
export { default as Select } from "fishtvue/select"
// Separator
export * from "fishtvue/separator"
export { default as Separator } from "fishtvue/separator"
// Split
export * from "fishtvue/split"
export { default as Split } from "fishtvue/split"
// Switch
export * from "fishtvue/switch"
export { default as Switch } from "fishtvue/switch"
// Table
export * from "fishtvue/table"
export { default as Table } from "fishtvue/table"
// TextEditor
export * from "fishtvue/texteditor"
export { default as TextEditor } from "fishtvue/texteditor"
// VirtualScroller
export * from "fishtvue/virtualscroller"
export { default as VirtualScroller } from "fishtvue/virtualscroller"
