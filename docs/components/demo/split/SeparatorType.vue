<script setup lang="ts"></script>

<template>
  <Split
    class="relative rounded-lg border dark:border-gray-800"
    :classes="{ panel: 'h-32 p-5' }"
    :panels="[{ name: 't1' }, { name: 't2' }]"
    :separatorFade="false"
    separatorType="strip"></Split>
  <Split
    class="relative rounded-lg border dark:border-gray-800"
    :classes="{ panel: 'h-32 p-5' }"
    :panels="[{ name: 't1' }, { name: 't2' }]"
    :separatorFade="false"
    separatorType="hexagon"></Split>
  <Split
    class="relative rounded-lg border dark:border-gray-800"
    :classes="{ panel: 'h-32 p-5' }"
    :panels="[{ name: 't1' }, { name: 't2' }]"
    :separatorFade="false"
    separatorType="user"></Split>
</template>
