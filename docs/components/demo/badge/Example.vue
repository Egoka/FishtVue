<script setup lang="ts">
  const styleOne = {
    gray: "m-1 text-xs bg-gray-100 text-gray-600 ring-gray-500/10 dark:bg-gray-950 dark:text-gray-400 dark:ring-gray-500/10",
    red: "m-1 text-xs bg-red-50 text-red-700 ring-red-600/10 dark:bg-red-950 dark:text-red-300 dark:ring-red-400/10",
    yellow:
      "m-1 text-xs bg-yellow-50 text-yellow-800 ring-yellow-600/20 dark:bg-yellow-950 dark:text-yellow-200 dark:ring-yellow-400/20",
    green:
      "m-1 text-xs bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-950 dark:text-green-300 dark:ring-green-400/20",
    blue: "m-1 text-xs bg-blue-50 text-blue-700 ring-blue-700/10 dark:bg-blue-950 dark:text-blue-300 dark:ring-blue-300/10",
    indigo:
      "m-1 text-xs bg-indigo-50 text-indigo-700 ring-indigo-700/10 dark:bg-indigo-950 dark:text-indigo-300 dark:ring-indigo-300/10",
    purple:
      "m-1 text-xs bg-purple-50 text-purple-700 ring-purple-700/10 dark:bg-purple-950 dark:text-purple-300 dark:ring-purple-300/10"
  }
  const styleTwo = {
    gray: "m-1 text-xs bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-400 ring-transparent",
    red: "m-1 text-xs bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 ring-transparent",
    yellow: "m-1 text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 ring-transparent",
    green: "m-1 text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 ring-transparent",
    blue: "m-1 text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 ring-transparent",
    indigo: "m-1 text-xs bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 ring-transparent",
    purple: "m-1 text-xs bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 ring-transparent"
  }
  const fill = {
    gray: "fill-gray-500",
    red: "fill-red-500",
    yellow: "fill-yellow-500",
    green: "fill-green-500",
    blue: "fill-blue-500",
    indigo: "fill-indigo-500",
    purple: "fill-purple-500"
  }
  const badges = ref(
    ["plain", "close", "point"].flatMap((feature) =>
      [styleOne, styleTwo].flatMap((palette, variant) =>
        [false, true].flatMap((rounded) =>
          (Object.keys(fill) as (keyof typeof fill)[]).map((color) => ({
            id: [feature, variant, rounded, color].join("-"),
            style: [palette[color], rounded ? "rounded-full" : ""],
            fill: fill[color],
            feature
          }))
        )
      )
    )
  )
</script>

<template>
  <div
    data-badge-grid
    class="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2 justify-items-center">
    <Badge
      v-for="badge in badges"
      :key="badge.id"
      variant="neutral"
      :class="badge.style"
      :classes="{ content: badge.fill }"
      :point="badge.feature === 'point'"
      :close-button="badge.feature !== 'plain'"
      @close="badges = badges.filter((item) => item.id !== badge.id)"
      >Badge</Badge
    >
  </div>
</template>
