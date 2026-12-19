<script setup lang="ts" generic="S extends { id: string; title: string; keys: string[] }">
  import { computed, ref, onMounted, onUnmounted } from "vue"
  import { useMediaQuery } from "@vueuse/core"
  import { useRoute } from "vue-router"
  import Input from "fishtvue/input"
  import Button from "fishtvue/button"
  import TestPage from "@playground/components/testing/TestPage.vue"
  import { matches } from "@playground/testing/scenarios"

  const { title, slug, chapters } = defineProps<{
    title: string
    slug: string
    chapters: { title: string; items: S[] }[]
  }>()
  const scenarios = chapters.flatMap((chapter) => chapter.items)

  const query = ref("")
  const generation = ref(0)
  const open = ref(false)
  const desktop = useMediaQuery("(min-width: 768px)")
  const route = useRoute()
  const firstScenario = scenarios[0]?.id ?? ""
  const firstChapter = chapters[0]?.title ?? ""
  // Сервер не получает fragment URL. До mount обе стороны показывают первый пример.
  const mounted = ref(false)
  const target = computed(() => (mounted.value ? route.hash.slice(1) : "") || firstScenario)
  const active = ref(firstScenario)
  // До scrollBehavior отрисовываем и предыдущую секцию, чтобы она не сдвинула якорь.
  const destination = computed(() => {
    const index = scenarios.findIndex((s) => s.id === target.value)
    return index < 0 ? scenarios.slice(0, 1) : scenarios.slice(Math.max(index - 1, 0), index + 1)
  })
  const filtered = computed(() =>
    chapters.map((c) => ({ ...c, items: c.items.filter((s) => matches(s, query.value)) })).filter((c) => c.items.length)
  )
  const expanded = ref<string[]>([firstChapter])
  function resetAll() {
    generation.value++
    query.value = ""
  }
  function followLink(event: MouseEvent, navigate: (event: MouseEvent) => void) {
    open.value = false
    navigate(event)
  }
  function toggle(title: string) {
    expanded.value = expanded.value.includes(title)
      ? expanded.value.filter((t) => t !== title)
      : [...expanded.value, title]
  }
  function updateActive() {
    const current = scenarios.findLast(
      (s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) <= (desktop.value ? 125 : 175)
    )
    active.value = current?.id ?? firstScenario
  }
  let removeScrollListener: (() => void) | undefined
  onMounted(() => {
    mounted.value = true
    active.value = target.value
    expanded.value = [chapters.find((c) => c.items.some((s) => s.id === active.value))?.title ?? firstChapter]
    window.addEventListener("scroll", updateActive, { passive: true })
    removeScrollListener = () => window.removeEventListener("scroll", updateActive)
  })
  onUnmounted(() => removeScrollListener?.())
</script>

<template>
  <TestPage :title="title" :slug="slug">
    <template #actions>
      <Button variant="ghost" size="sm" v-on="{ click: resetAll }">Сбросить всё</Button>
    </template>
    <div class="md:grid md:grid-cols-[minmax(190px,21%)_minmax(0,1fr)] gap-6 lg:gap-10 pt-5 md:pt-8">
      <aside
        class="sticky top-16 z-20 md:top-24 md:z-auto max-md:bg-[#f6f7f7] max-md:dark:bg-neutral-950 max-md:py-2 self-start md:max-h-[calc(100dvh-7rem)] flex flex-col">
        <button
          class="md:hidden w-full flex justify-between text-sm font-medium bg-white dark:bg-neutral-900 p-3 rounded-lg border border-neutral-200 dark:border-neutral-800"
          :aria-expanded="open"
          @click="open = !open">
          Сценарии · {{ scenarios.length }} <span>{{ open ? "−" : "+" }}</span>
        </button>
        <nav
          v-show="desktop || open"
          :aria-label="'Сценарии ' + title"
          class="flex min-h-0 flex-col gap-3 py-3 md:py-0">
          <Input v-model="query" placeholder="Найти prop или пример" clearable :classes="{ control: 'text-sm' }" />
          <div class="overflow-auto pr-1 max-md:max-h-[50dvh]">
            <p v-if="!filtered.length" class="text-sm px-2">Ничего не найдено</p>
            <div v-for="chapter in filtered" :key="chapter.title" class="mb-1">
              <button
                class="flex items-center w-full py-2.5 gap-1 text-sm font-semibold text-left cursor-pointer"
                :aria-expanded="!!query || expanded.includes(chapter.title)"
                :disabled="!!query"
                @click="toggle(chapter.title)">
                <span>{{ chapter.title }}</span>
                <span class="ml-auto text-xs font-normal text-neutral-500 dark:text-neutral-400">{{
                  chapter.items.length
                }}</span>
                <svg
                  class="size-4"
                  :class="{ 'rotate-90': query || expanded.includes(chapter.title) }"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  aria-hidden="true">
                  <path d="m6 4 4 4-4 4" />
                </svg>
              </button>
              <div v-show="query || expanded.includes(chapter.title)">
                <RouterLink
                  v-for="s in chapter.items"
                  :key="s.id"
                  custom
                  :to="{ hash: '#' + s.id }"
                  v-slot="{ href, navigate }">
                  <a
                    :href="href"
                    :aria-current="active === s.id ? 'location' : undefined"
                    @click="followLink($event, navigate)"
                    class="block rounded-lg px-3 py-1.5 text-sm"
                    :class="[
                      s.keys.length === 1 && 'font-mono',
                      active === s.id
                        ? 'bg-emerald-100/80 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                        : 'text-slate-600 dark:text-neutral-400 hover:bg-neutral-200/60 dark:hover:bg-neutral-800'
                    ]">
                    {{ s.title }}</a
                  >
                </RouterLink>
              </div>
            </div>
          </div>
        </nav>
      </aside>

      <div class="min-w-0">
        <div class="flex items-center justify-between gap-3 mt-6 md:mt-0">
          <h1 class="text-4xl font-semibold tracking-tight">{{ title }}</h1>
          <RouterLink
            to="#custom"
            class="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 dark:text-emerald-400 hover:underline"
            >Своя комбинация <span aria-hidden="true">↓</span></RouterLink
          >
        </div>
        <div v-for="(chapter, i) in chapters" :key="chapter.title">
          <h2 class="mt-8 mb-4 flex gap-3 items-center text-lg font-semibold">
            <span class="font-mono text-sm text-emerald-700 dark:text-emerald-400">0{{ i + 1 }}</span>
            {{ chapter.title }} <span class="grow h-px bg-black/10 dark:bg-white/15" />
          </h2>
          <div v-for="s in chapter.items" :key="generation + s.id">
            <slot :scenario="s" :eager="destination.includes(s)" />
          </div>
        </div>
      </div>
    </div>
  </TestPage>
</template>
