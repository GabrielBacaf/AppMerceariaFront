import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import ExamplePage from '../views/ExamplePage.vue'

const entities = ['users', 'roles', 'products', 'purchases', 'suppliers', 'clients', 'sales']

const entityRoutes: RouteRecordRaw[] = entities.flatMap(entity => [
  {
    path: `/${entity}`,
    name: `${entity}-list`,
    component: () => import(`../views/${entity}/index.vue`)
  },
  {
    path: `/${entity}/create`,
    name: `${entity}-create`,
    component: () => import(`../views/${entity}/create.vue`)
  },
  {
    path: `/${entity}/:id`,
    name: `${entity}-show`,
    component: () => import(`../views/${entity}/show.vue`)
  },
  {
    path: `/${entity}/:id/edit`,
    name: `${entity}-edit`,
    component: () => import(`../views/${entity}/edit.vue`)
  },
  ...(entity === 'purchases' ? [{
    path: `/${entity}/:id/products`,
    name: `${entity}-products`,
    component: () => import(`../views/${entity}/products.vue`)
  }] : [])
])

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: ExamplePage
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/Login.vue'),
      meta: { layout: 'empty' }
    },
    {
      path: '/admin',
      name: 'central-dashboard',
      component: () => import('../views/central/Dashboard.vue'),
    },
    {
      path: '/admin/tenants/:id',
      name: 'central-tenant-show',
      component: () => import('../views/central/show.vue'),
    },
    {
      path: '/admin/login',
      name: 'central-login',
      component: () => import('../views/central/Login.vue'),
      meta: { layout: 'empty' }
    },
    ...entityRoutes
  ],
})

// Guarda de Rotas Global para verificar autenticação
router.beforeEach((to, from) => {
  const isAuthenticated = !!localStorage.getItem('auth_token')
  
  // Se está indo para a tela de login (tenant ou central) e já está autenticado
  if ((to.name === 'login' || to.name === 'central-login') && isAuthenticated) {
    if (to.name === 'central-login') {
      return { name: 'central-dashboard' }
    } else {
      return { name: 'home' }
    }
  } 
  // Se a rota não for de login e o usuário não estiver autenticado, manda pro login apropriado
  else if (to.name !== 'login' && to.name !== 'central-login' && !isAuthenticated) {
    if (to.path.startsWith('/admin')) {
      return { name: 'central-login' }
    } else {
      return { name: 'login' }
    }
  } 
  // Caso contrário, permite a navegação normal
  return true
})

export default router
