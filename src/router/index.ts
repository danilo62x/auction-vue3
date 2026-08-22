import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Site público
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/leiloes',
      name: 'auctions',
      component: () => import('@/views/public/AuctionsView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/leilao/:slug',
      name: 'auction',
      component: () => import('@/views/public/AuctionView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/lote/:slug',
      name: 'lot',
      component: () => import('@/views/public/LotView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/meus-lances',
      name: 'my-bids',
      component: () => import('@/views/public/MyBidsView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/como-funciona',
      name: 'how-it-works',
      component: () => import('@/views/public/HowItWorksView.vue'),
      meta: { layout: 'public' },
    },

    // Autenticação (layout em branco)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // Área do leiloeiro (guardada, layout com sidebar)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/leiloes',
      name: 'auctions-admin',
      component: () => import('@/views/app/AuctionsAdminView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/lotes',
      name: 'lots-admin',
      component: () => import('@/views/app/LotsAdminView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/lotes/:id',
      name: 'lot-editor',
      component: () => import('@/views/app/LotEditorView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/arremates',
      name: 'awards',
      component: () => import('@/views/app/AwardsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/participantes',
      name: 'bidders',
      component: () => import('@/views/app/BiddersView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    // 404 (layout em branco)
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

// Equivalente ao RequireAuth do React: manda para /login?redirect=…
router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.path } })
  } else {
    next()
  }
})

export default router
