import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Members from '../views/Members.vue'
import Foods from '../views/Foods.vue'
import Tables from '../views/Tables.vue'
import Orders from '../views/Orders.vue'
import Logs from '../views/Logs.vue'
import Marketing from '../views/Marketing.vue'
import System from '../views/System.vue'
import Login from '../views/Login.vue'
import DineOrder from '../views/DineOrder.vue'
import Recommend from '../views/Recommend.vue'
import Activity from '../views/Activity.vue'
import Checkout from '../views/Checkout.vue'
import HomeConfig from '../views/HomeConfig.vue'

const routes = [
  { path: '/login', component: Login },
  { path: '/', redirect: '/dashboard' },
  { path: '/dashboard', component: Dashboard, meta: { requiresAuth: true } },
  { path: '/members', component: Members, meta: { requiresAuth: true } },
  { path: '/foods', component: Foods, meta: { requiresAuth: true } },
  { path: '/tables', component: Tables, meta: { requiresAuth: true } },
  { path: '/orders', component: Orders, meta: { requiresAuth: true } },
  { path: '/logs', component: Logs, meta: { requiresAuth: true } },
  { path: '/marketing', component: Marketing, meta: { requiresAuth: true } },
  { path: '/activity', component: Activity, meta: { requiresAuth: true } },
  { path: '/system', component: System, meta: { requiresAuth: true } },
  { path: '/recommend', component: Recommend, meta: { requiresAuth: true } },
  { path: '/checkout', component: Checkout, meta: { requiresAuth: true } },
  { path: '/home-config', component: HomeConfig, meta: { requiresAuth: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('admin_token')

  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router