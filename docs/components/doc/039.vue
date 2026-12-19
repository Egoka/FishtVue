<script setup lang="ts">
  import { useEventListener, usePreferredReducedMotion } from "@vueuse/core"

  const colorMode = useColorMode()
  const motion = usePreferredReducedMotion()
  const canvas = ref<HTMLCanvasElement>()
  const pointer = { x: -100, y: -100 }
  let frame = 0

  onMounted(() => {
    const element = canvas.value
    const ctx = element?.getContext("2d")
    if (!element || !ctx) return

    let last = -Infinity
    let dirty = true
    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      element!.width = window.innerWidth * ratio
      element!.height = window.innerHeight * ratio
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
      dirty = true
    }
    function draw(time: number) {
      frame = requestAnimationFrame(draw)
      const reduced = motion.value === "reduce"
      if (!dirty && (reduced || time - last < 1000 / 30)) return
      last = time
      dirty = false
      const t = reduced ? 0 : time / 10000
      const light = colorMode.value === "light"
      ctx!.globalAlpha = 1
      ctx!.fillStyle = light ? "#f5f5f5" : "#171717"
      ctx!.fillRect(0, 0, window.innerWidth, window.innerHeight)
      // Начало сетки привязано к документу. За пределами экрана точки не хранятся.
      for (let y = -22 - (window.scrollY % 22); y < window.innerHeight + 22; y += 22) {
        for (let x = -11; x < window.innerWidth + 22; x += 22) {
          const phase = Math.sin(x / 200 + t) + Math.cos((y + window.scrollY) / 200 - t)
          const angle = phase * Math.PI
          const radius = 10 + Math.sin(phase + t) * 5
          const dx = x + Math.cos(angle) * radius
          const dy = y + Math.sin(angle) * radius
          const glow = Math.hypot(dx - pointer.x, dy - pointer.y) < 50
          ctx!.fillStyle = glow ? "#10b981" : light ? "#82b9a5" : "#0f371e"
          ctx!.globalAlpha = 0.4 + Math.abs(Math.cos(angle)) * 0.45
          ctx!.beginPath()
          ctx!.arc(dx, dy, 0.7, 0, Math.PI * 2)
          ctx!.fill()
        }
      }
    }
    resize()
    useEventListener("resize", resize)
    useEventListener("scroll", () => {
      dirty = true
    })
    useEventListener("mousemove", ({ clientX, clientY }) => {
      pointer.x = clientX
      pointer.y = clientY
      dirty = true
    })
    watch(
      () => colorMode.value,
      () => {
        dirty = true
      }
    )
    frame = requestAnimationFrame(draw)
  })
  onUnmounted(() => window.cancelAnimationFrame(frame))
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" class="pointer-events-none fixed inset-0 -z-1 h-screen w-full" />
</template>
