<script setup lang="ts">
  import { useScrollTo } from "@/composables/useScrollTo"
  import AppLogo from "@/components/Logo.vue"
  import DocComponent from "@/components/doc/Component.vue"
  import Doc039 from "@/components/doc/039.vue"
  import { catalog } from "@/catalog"

  const { scrollToPosition } = useScrollTo()
</script>
<template>
  <div class="w-full h-full grow">
    <div class="w-full">
      <div
        class="-z-1 w-full h-max absolute top-0 left-0 inset-0 pointer-events-none flex justify-center overflow-hidden">
        <div class="w-[108rem] flex-none flex justify-end h-screen">
          <div
            class="fixed z-1 rounded-full bg-theme-600 dark:bg-theme-800 blur-[300px] size-60 sm:size-80 transform -translate-x-1/2 left-0 -translate-y-80">
            <div
              class="absolute z-1 rounded-full bg-theme-600 dark:bg-theme-800 blur-[300px] size-60 sm:size-80 transform -translate-x-1/2 left-0 -translate-y-80"></div>
          </div>
          <Doc039 />
        </div>
      </div>
      <main>
        <div
          class="max-w-[950px] mx-auto w-full h-full grow p-4 sm:p-10 min-h-screen flex flex-col items-center justify-center text-gray-600 dark:text-neutral-300">
          <div class="text-center my-[35vh]">
            <h1
              class="font-asap sm:leading-22 text-center text-4xl font-bold sm:text-6xl sm:font-extrabold md:text-7xl text-foreground text-stone-800 dark:text-neutral-300">
              Welcome to the sandbox <br /><span class="font-asap text-theme-900 dark:text-theme-300">FishtVue</span>
            </h1>
            <p class="text-xl mb-8">Your new favorite UI library for Vue.js</p>
            <button
              class="bg-white dark:bg-neutral-800 text-theme-600 dark:text font-bold py-2 px-4 rounded-lg hover:bg-gray-100 hover:dark:bg-gray-900 transition duration-300"
              @click="scrollToPosition(800)">
              Get Started
            </button>
          </div>
          <div class="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div class="bg-white dark:bg-neutral-800 text-gray-800 dark:text-gray-300 p-6 rounded-lg shadow-lg">
              <h2 class="text-2xl font-bold mb-4">Simplicity</h2>
              <p>Intuitive components that are easy to use and customize.</p>
            </div>
            <div class="bg-white dark:bg-neutral-800 text-gray-800 dark:text-gray-300 p-6 rounded-lg shadow-lg">
              <h2 class="text-2xl font-bold mb-4">Flexibility</h2>
              <p>Adapt components to your needs with minimal effort.</p>
            </div>
            <div class="bg-white dark:bg-neutral-800 text-gray-800 dark:text-gray-300 p-6 rounded-lg shadow-lg">
              <h2 class="text-2xl font-bold mb-4">Performance</h2>
              <p>Optimized components for maximum performance.</p>
            </div>
          </div>
          <section v-for="group in catalog" :key="group.title" class="mt-8 space-y-12 w-full">
            <h2
              :id="group.title.toLowerCase()"
              class="scroll-mt-24 font-asap tracking-wide font-semibold mb-2.5 text-3xl mt-12 ml-6 text-neutral-700 dark:text-neutral-200">
              <a :href="'#' + group.title.toLowerCase()">{{ group.title }}</a>
            </h2>
            <p class="my-5 leading-7 text-pretty text-neutral-700 dark:text-neutral-400">{{ group.description }}</p>
            <div class="px-2 md:px-18 pb-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DocComponent
                v-for="item in group.items"
                :id="'card-' + item.slug"
                :key="item.slug"
                :title="item.name"
                :subtitle="item.subtitle"
                :link="'/components/' + item.slug"
                :class="item.wide ? 'sm:col-span-2' : ''">
                <component :is="item.demo" />
              </DocComponent>
            </div>
          </section>
        </div>
      </main>
    </div>
  </div>
  <footer class="w-screen px-8 md:px-28 py-8 max-w-screen-xl mx-auto justify-center sm:justify-end flex">
    <div class="flex text-neutral-500 dark:text-neutral-400 text-xs">
      <AppLogo class="size-4 fill-neutral-500 dark:fill-neutral-400 mr-2" />
      <div>
        © 2025 <strong>FishtVue</strong> by
        <a href="/" target="_blank" rel="noopener noreferrer">Egoka</a>
      </div>
    </div>
  </footer>
</template>
