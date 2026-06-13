import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/library'
  },
  {
    path: '/library',
    name: 'library',
    component: () => import('../views/LibraryView.vue'),
    meta: { title: '书库', icon: '📚' }
  },
  {
    path: '/borrow',
    name: 'borrow',
    component: () => import('../views/BorrowView.vue'),
    meta: { title: '借阅', icon: '📤' }
  },
  {
    path: '/shelf',
    name: 'shelf',
    component: () => import('../views/ShelfView.vue'),
    meta: { title: '书架', icon: '🗄️' }
  },
  {
    path: '/wishlist',
    name: 'wishlist',
    component: () => import('../views/WishlistView.vue'),
    meta: { title: '愿望单', icon: '⭐' }
  },
  {
    path: '/statistics',
    name: 'statistics',
    component: () => import('../views/StatisticsView.vue'),
    meta: { title: '统计', icon: '📊' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
