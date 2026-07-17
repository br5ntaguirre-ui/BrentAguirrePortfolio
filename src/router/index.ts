import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Projects from '@/views/Projects.vue'
import Esss from '@/views/Esss.vue'
import Kbt from '@/views/Kbt.vue'

const router = createRouter({
  history: createWebHistory('/'),
  routes: [
    { path: '/', name: 'Home', component: Home, meta: { page: 'home' } },
    { path: '/projects/:slug?', name: 'Projects', component: Projects, meta: { page: 'projects' } },
    { path: '/esss', name: 'Esss', component: Esss, meta: { page: 'esss' } },
    { path: '/kbt', name: 'Kbt', component: Kbt, meta: { page: 'kbt' } },
    // the old standalone contact page is now a dialog; keep the URL working
    { path: '/contact', redirect: '/' },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
