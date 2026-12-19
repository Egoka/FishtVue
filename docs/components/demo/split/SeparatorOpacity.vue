<template>
  <Split
    class="relative rounded-lg border dark:border-gray-800"
    :classes="{ panel: 'h-32 p-5' }"
    :panels="[{ name: 't1' }, { name: 't2' }]"
    :separatorFade="false"></Split>
  <Split
    class="relative rounded-lg border dark:border-gray-800"
    :classes="{ panel: 'h-32 p-5' }"
    :panels="[{ name: 't1' }, { name: 't2' }]"
    :separatorFade="true"></Split>
</template>
