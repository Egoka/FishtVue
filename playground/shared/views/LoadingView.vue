<script setup lang="ts">
  import { onBeforeUnmount, ref, watch } from "vue"
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import LoadingScenario from "@playground/components/testing/LoadingScenario.vue"
  import { chapters } from "@playground/testing/loading"

  type MotionListener = (event: { matches: boolean }) => void
  type MotionQuery = { matches: boolean; listeners: Set<MotionListener> }
  type MotionMediaQueryList = ReturnType<typeof window.matchMedia>

  const originalMatchMedia = typeof window !== "undefined" ? window.matchMedia : undefined
  const nativeMatchMedia = originalMatchMedia?.bind(window)
  const reducedMotion = ref(nativeMatchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false)
  const motionQueries = new Set<MotionQuery>()

  if (nativeMatchMedia && originalMatchMedia) {
    window.matchMedia = ((query: string) => {
      if (query !== "(prefers-reduced-motion: reduce)") return nativeMatchMedia(query)

      const state: MotionQuery = { matches: reducedMotion.value, listeners: new Set() }
      motionQueries.add(state)
      const media = {
        media: query,
        get matches() {
          return state.matches
        },
        onchange: null,
        addEventListener: (_type: string, listener: MotionListener) => state.listeners.add(listener),
        removeEventListener: (_type: string, listener: MotionListener) => state.listeners.delete(listener),
        addListener: (listener: MotionListener) => state.listeners.add(listener),
        removeListener: (listener: MotionListener) => state.listeners.delete(listener),
        dispatchEvent: () => true
      }
      return media as unknown as MotionMediaQueryList
    }) as typeof window.matchMedia
  }

  watch(reducedMotion, (matches) => {
    for (const query of motionQueries) {
      query.matches = matches
      query.listeners.forEach((listener) => listener({ matches }))
    }
  })

  onBeforeUnmount(() => {
    if (originalMatchMedia) window.matchMedia = originalMatchMedia
  })
</script>

<template>
  <ScenarioPage title="Loading" slug="loading" :chapters="chapters" v-slot="{ scenario, eager }">
    <LoadingScenario
      :scenario="scenario"
      :eager="eager"
      :reduced-motion="reducedMotion"
      @toggle-reduced-motion="reducedMotion = $event" />
  </ScenarioPage>
</template>
