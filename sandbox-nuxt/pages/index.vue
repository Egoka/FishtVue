<script setup lang="ts">
  import { useScrollTo } from "~/composables/useScrollTo"
  import ComponentCatalog from "@playground/components/ComponentCatalog.vue"

  // Сохраняем дату SSR при hydration, включая переход через полночь.
  const day = useState("calendar-day", () => new Date().toISOString().slice(0, 10))
  const { scrollToPosition } = useScrollTo()
</script>

<template>
  <main
    class="max-w-[950px] mx-auto w-full min-h-screen p-4 sm:p-10 flex flex-col items-center text-gray-600 dark:text-neutral-300">
    <div class="text-center my-[24vh]">
      <h1 class="font-asap text-4xl font-bold sm:text-6xl md:text-7xl text-stone-800 dark:text-neutral-300">
        Welcome to the sandbox<br />
        <span class="text-theme-900 dark:text-theme-300">FishtVue in Nuxt</span>
      </h1>
      <p class="text-xl mb-8">Your new favorite UI library for Vue.js</p>
      <button
        class="bg-white dark:bg-neutral-800 text-theme-600 font-bold py-2 px-4 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-900 transition duration-300"
        @click="scrollToPosition(800)">
        Get Started
      </button>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
      <article
        v-for="feature in ['Simplicity', 'Flexibility', 'Performance']"
        :key="feature"
        class="bg-white dark:bg-neutral-800 text-gray-800 dark:text-gray-300 p-6 rounded-lg shadow-lg">
        <h2 class="text-2xl font-bold mb-4">{{ feature }}</h2>
        <p v-if="feature === 'Simplicity'">Intuitive components that are easy to use and customize.</p>
        <p v-else-if="feature === 'Flexibility'">Adapt components to your needs with minimal effort.</p>
        <p v-else>Optimized components for maximum performance.</p>
      </article>
    </div>
    <ComponentCatalog :calendar-day="day" dialog-teleport="#teleports" />
  </main>
</template>
