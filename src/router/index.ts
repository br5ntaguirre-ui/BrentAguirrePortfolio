import { nextTick } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { crossfade, photosReady } from '@/composables/transition'
import Home from '@/views/Home.vue'
import Projects from '@/views/Projects.vue'
import Media from '@/views/Media.vue'
import Contact from '@/views/Contact.vue'

const router = createRouter({
  history: createWebHistory('/'),
  routes: [
    { path: '/', name: 'Home', component: Home, meta: { page: 'home' } },
    { path: '/projects', name: 'Projects', component: Projects, meta: { page: 'projects', title: 'projects' } },
    // every project is on one page now; old links to a single project jump to it
    { path: '/projects/:slug', redirect: (to) => ({ path: '/projects', hash: `#${to.params.slug}` }) },
    { path: '/media', name: 'Media', component: Media, meta: { page: 'media', title: 'media' } },
    // these two used to be tabs of their own
    { path: '/esss', redirect: { path: '/media', hash: '#esss' } },
    { path: '/kbt', redirect: { path: '/media', hash: '#kbt' } },
    { path: '/contact', name: 'Contact', component: Contact, meta: { page: 'contact', title: 'contact' } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
  scrollBehavior(to, from, saved) {
    // back and forward return to where the visitor was; a refresh starts at the top, where the opening plays
    if (saved && (from.matched.length || !document.documentElement.classList.contains('opening'))) return { ...saved, behavior: 'instant' }
    // a new tab opens in place straight away; only jumps within a page glide
    const behavior = to.path === from.path ? 'smooth' : 'instant'
    if (!to.hash) return { top: 0, behavior: 'instant' }
    // whole parts of the media page start at the very top; sections leave room for the tab bar
    const el = document.getElementById(to.hash.slice(1))
    if (!el) return to.path === from.path ? false : { top: 0, behavior: 'instant' }
    return { el, top: el.matches('.part') ? 0 : 84, behavior }
  }
})

// Changing tabs cross-fades the page, drifting towards the tab that was picked.
const tabs = ['home', 'projects', 'media', 'contact']
let arrived: (() => void) | undefined

router.beforeResolve((to, from) => {
  if (!from.matched.length || to.path === from.path) return
  const move = tabs.indexOf(to.meta.page as string) > tabs.indexOf(from.meta.page as string) ? 'next' : 'back'
  return new Promise<void>((go) => {
    crossfade(() => {
      go()
      return new Promise((done) => (arrived = done))
    }, move)
  })
})

router.afterEach(async () => {
  await nextTick()
  await photosReady(300)
  arrived?.()
})

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} — brent aguirre` : 'brent aguirre — portfolio'
  // the same pages also answer on the workers.dev address; this tells search engines which one is the real one
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.append(link)
  }
  link.href = `https://brentaguirre.ca${to.path}`
})

export default router
