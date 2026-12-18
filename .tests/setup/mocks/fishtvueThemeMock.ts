import { vi } from "vitest"

vi.mock("fishtvue/theme", async () => {
  const actual = await vi.importActual("fishtvue/theme")
  return {
    ...actual,
    useStyle: vi.fn(() => ({
      isLoaded: true
    }))
  }
})
