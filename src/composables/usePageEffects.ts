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
  let parallaxEls: { el: HTMLElement; speed: number; speedX: number; abs: boolean }[] = []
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
    root.value
      .querySelectorAll<HTMLElement>('[data-parallax],[data-parallax-x]')
      .forEach((el) => {
        parallaxEls.push({
          el,
          speed: parseFloat(el.dataset.parallax || '') || 0,
          speedX: parseFloat(el.dataset.parallaxX || '') || 0,
          // data-parallax-abs drifts by *distance* from centre rather than
          // signed offset, so a mirrored pair (the halves of a cut wire) always
          // travels apart instead of crossing over as it passes mid-viewport.
          abs: el.dataset.parallaxAbs !== undefined
        })
      })
  }

  function frame() {
    ticking = false
    const vh = window.innerHeight
    parallaxEls.forEach((p) => {
      if (!p.el.offsetParent) return
      const r = p.el.getBoundingClientRect()
      const mid = r.top + r.height / 2 - vh / 2
      // abs mode is clamped to half a viewport so the travel plays out over the
      // stretch where the element is actually on screen, not scaled to page height
      const d = p.abs ? Math.min(Math.abs(mid), vh / 2) : mid
      p.el.style.transform =
        `translate3d(${(d * p.speedX).toFixed(1)}px,${(d * p.speed).toFixed(1)}px,0)`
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
