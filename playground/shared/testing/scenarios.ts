export function matches(s: { title: string; keys: string[]; searchTerms?: string[] }, query: string) {
  return [s.title, ...s.keys, ...(s.searchTerms ?? [])].join(" ").toLowerCase().includes(query.trim().toLowerCase())
}
