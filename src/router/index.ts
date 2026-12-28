import { createRouter, createWebHistory } from 'vue-router'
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
  scrollBehavior(to, from) {
    // a new tab opens in place straight away; only jumps within a page glide
    const behavior = to.path === from.path ? 'smooth' : 'instant'
    if (!to.hash) return { top: 0, behavior: 'instant' }
    // whole parts of the media page start at the very top; sections leave room for the tab bar
    return { el: to.hash, top: document.querySelector(to.hash)?.matches('.part') ? 0 : 84, behavior }
  }
})

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} — brent aguirre` : 'brent aguirre — portfolio'
})

export default router
