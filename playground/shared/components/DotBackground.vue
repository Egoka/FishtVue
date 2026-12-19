<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from "vue"

  const props = defineProps<{ colorMode?: string }>()
  const canvas = ref<HTMLCanvasElement>()
  const spacing = 22
  const mouse = { x: Infinity, y: Infinity }
  let frame = 0

  function move(event: PointerEvent) {
    mouse.x = event.clientX
    mouse.y = event.clientY
  }

  onMounted(() => {
    const element = canvas.value
    const context = element?.getContext("2d")
    if (!element || !context) return

    const phase = Math.random() * Math.PI * 2
    function field(x: number, y: number, time: number) {
      return (Math.sin(x + time) + Math.cos(y - time + Math.sin(x + y + phase))) / 2
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let last = -Infinity
    const draw = (now: number) => {
      frame = window.requestAnimationFrame(draw)
      if (now - last < 1000 / 30) return
      last = now

      const width = window.innerWidth
      const height = window.innerHeight
      const scale = window.devicePixelRatio || 1
      const w = Math.round(width * scale)
      const h = Math.round(height * scale)
      if (element.width !== w || element.height !== h) {
        element.width = w
        element.height = h
        context.setTransform(scale, 0, 0, scale, 0, 0)
      }

      const dark = props.colorMode ? props.colorMode === "dark" : document.documentElement.classList.contains("dark")
      context.globalAlpha = 1
      context.fillStyle = dark ? "#171717" : "#f5f5f5"
      context.fillRect(0, 0, width, height)
      const color = dark ? "#0f371e" : "#82b9a5"
      const glow = dark ? "#82c8a0" : "#008200"
      const t = reduced.matches ? 0 : now / 10000
      const top = window.scrollY

      // Координаты привязаны к документу. Рисуем только видимые строки с запасом на смещение.
      for (let y = Math.floor(top / spacing) * spacing - spacing; y < top + height + spacing; y += spacing) {
        for (let x = -spacing / 2; x < width + spacing; x += spacing) {
          const angle = field(x / 200, y / 200, t) * 2 * Math.PI
          const radius = 10 + 5 * field(x / 200, y / 200, 2 * t)
          const px = x + radius * Math.cos(angle)
          const py = y - top + radius * Math.sin(angle)
          context.strokeStyle = (px - mouse.x) ** 2 + (py - mouse.y) ** 2 < 50 ** 2 ? glow : color
          context.globalAlpha =
            (0.5 + Math.abs(Math.cos(angle)) / 2) * (0.75 + Math.sin(x * 12.9898 + y * 78.233 + phase) / 4)
          context.beginPath()
          context.arc(px, py, 0.5, 0, 2 * Math.PI)
          context.stroke()
        }
      }
    }

    window.addEventListener("pointermove", move)
    draw(window.performance.now())
  })

  onBeforeUnmount(() => {
    window.cancelAnimationFrame(frame)
    window.removeEventListener("pointermove", move)
  })
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" data-dot-background />
</template>

<style scoped>
  canvas {
    pointer-events: none;
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    z-index: -1;
  }
  @media (prefers-reduced-motion: no-preference) {
    canvas {
      animation: fade-in 1s ease-in;
    }
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
</style>
