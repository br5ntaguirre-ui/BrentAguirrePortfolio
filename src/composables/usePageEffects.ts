import { onMounted, onUnmounted, type Ref } from 'vue'

/**
 * Ports the mockup's ambient behaviors to a per-view composable:
 * - .rv elements blur/slide in when they enter the viewport
 * - [data-parallax] elements drift relative to scroll
 * Call refresh() after swapping the view's content (e.g. list <-> detail).
 */
export function usePageEffects(root: Ref<HTMLElement | null>) {
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let io: IntersectionObserver | null = null
  let parallaxEls: { el: HTMLElement; speed: number }[] = []
  let ticking = false

  function observeReveals() {
    if (!root.value) return
    const els = root.value.querySelectorAll<HTMLElement>('.rv:not(.in)')
    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return
    }
    if (io) io.disconnect()
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io?.unobserve(e.target)
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
    )
    els.forEach((el) => io?.observe(el))
  }

  function collectParallax() {
    parallaxEls = []
    if (!root.value) return
    root.value.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
      parallaxEls.push({ el, speed: parseFloat(el.dataset.parallax || '') || 0 })
    })
  }

  function frame() {
    ticking = false
    const vh = window.innerHeight
    parallaxEls.forEach((p) => {
      if (!p.el.offsetParent) return
      const r = p.el.getBoundingClientRect()
      const mid = r.top + r.height / 2 - vh / 2
      p.el.style.transform = `translate3d(0,${(mid * p.speed).toFixed(1)}px,0)`
    })
  }

  function onScroll() {
    if (!ticking) {
      ticking = true
      requestAnimationFrame(frame)
    }
  }

  function refresh() {
    observeReveals()
    collectParallax()
    if (!reduced) frame()
  }

  onMounted(() => {
    refresh()
    if (!reduced) {
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll, { passive: true })
    }
  })

  onUnmounted(() => {
    io?.disconnect()
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
  })

  return { refresh }
}
