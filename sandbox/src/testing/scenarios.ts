export function matches(s: { title: string; keys: string[] }, query: string) {
  return [s.title, ...s.keys].join(" ").toLowerCase().includes(query.trim().toLowerCase())
}
