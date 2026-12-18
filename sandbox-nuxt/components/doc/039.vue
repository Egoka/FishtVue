<script setup lang="ts">
  import { useEventListener, useRafFn } from "@vueuse/core"
  import { onMounted, ref } from "vue"

  const colorMode = useColorMode()
  const canvas = ref<HTMLCanvasElement | null>(null)
  const isVisible = ref(false)
  const spacing = 22
  const glowDistance = 50
  const scale = 200
  const phase = Math.random() * Math.PI * 2

  let width = 0
  let height = 0
  let mouseX = 0
  let mouseY = 0

  function resize() {
    if (!canvas.value) return
    width = window.innerWidth
    height = window.innerHeight
    const pixelRatio = window.devicePixelRatio || 1
    canvas.value.width = Math.round(width * pixelRatio)
    canvas.value.height = Math.round(height * pixelRatio)
    canvas.value.getContext("2d")?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
  }

  function field(x: number, y: number, time: number) {
    return (Math.sin(x + time) + Math.cos(y - time + Math.sin(x + y + phase))) / 2
  }

  const { resume } = useRafFn(
    ({ timestamp }) => {
      const ctx = canvas.value?.getContext("2d")
      if (!ctx) return
      const offsetY = window.scrollY
      const time = timestamp / 10000
      const isLight = colorMode.value === "light"
      const pointColor = isLight ? "#82b9a5" : "#0f371e"
      const glowColor = isLight ? "#008200" : "#82c8a0"

      ctx.globalAlpha = 1
      ctx.fillStyle = isLight ? "#f5f5f5" : "#171717"
      ctx.fillRect(0, 0, width, height)

      // Привязка сетки к документу сохраняет расположение точек при прокрутке.
      const firstY = Math.floor((offsetY - glowDistance) / spacing) * spacing
      for (let x = -spacing / 2; x < width + spacing; x += spacing) {
        for (let y = firstY; y <= offsetY + height + glowDistance; y += spacing) {
          const angle = field(x / scale, y / scale, time) * Math.PI * 2
          const length = (1 + field(x / scale, y / scale, time * 2) / 2) * 10
          const px = x + Math.cos(angle) * length
          const py = y - offsetY + Math.sin(angle) * length
          const distance = Math.hypot(px - mouseX, py - mouseY)
          const opacity = 0.75 + Math.sin(x * 12.9898 + y * 78.233 + phase) * 0.25

          ctx.strokeStyle = distance < glowDistance ? glowColor : pointColor
          ctx.globalAlpha = (Math.abs(Math.cos(angle)) * 0.5 + 0.5) * opacity
          ctx.beginPath()
          ctx.arc(px, py, 0.5, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      isVisible.value = true
    },
    { immediate: false, fpsLimit: 30 }
  )

  useEventListener("resize", resize)
  useEventListener("mousemove", (event) => {
    mouseX = event.clientX
    mouseY = event.clientY
  })

  onMounted(() => {
    if (!canvas.value?.getContext("2d")) return
    resize()
    resume()
  })
</script>

<template>
  <canvas
    ref="canvas"
    aria-hidden="true"
    class="pointer-events-none fixed inset-0 -z-1 h-full w-full fade-canvas"
    :class="{ visible: isVisible }" />
</template>

<style scoped>
  .fade-canvas {
    opacity: 0;
    transition: opacity 1s ease-in;
  }
  .fade-canvas.visible {
    opacity: 1;
  }
</style>
