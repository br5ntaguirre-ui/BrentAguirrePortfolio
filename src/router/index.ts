import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Projects from '@/views/Projects.vue'
import Esss from '@/views/Esss.vue'
import Kbt from '@/views/Kbt.vue'
import Contact from '@/views/Contact.vue'

const router = createRouter({
  history: createWebHistory('/'),
  routes: [
    { path: '/', name: 'Home', component: Home, meta: { page: 'home' } },
    { path: '/projects', name: 'Projects', component: Projects, meta: { page: 'projects', title: 'projects' } },
    // every project is on one page now; old links to a single project jump to it
    { path: '/projects/:slug', redirect: (to) => ({ path: '/projects', hash: `#${to.params.slug}` }) },
    { path: '/esss', name: 'Esss', component: Esss, meta: { page: 'esss', title: 'esss' } },
    { path: '/kbt', name: 'Kbt', component: Kbt, meta: { page: 'kbt', title: '@1030kbt' } },
    { path: '/contact', name: 'Contact', component: Contact, meta: { page: 'contact', title: 'contact' } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
  scrollBehavior(to) {
    // a new tab opens at its top straight away; only jumps within a page glide
    return to.hash ? { el: to.hash, top: 84 } : { top: 0, behavior: 'instant' }
  }
})

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} — brent aguirre` : 'brent aguirre — portfolio'
})

export default router
