import { createRouter, createWebHistory } from 'vue-router'
import BackendLayout from '@/components/BackendLayout.vue'
import AuthLayout from '@/components/AuthLayout.vue'
import FrontendLayout from '@/components/FrontendLayout.vue'

const backendLayout = [
        {
            path: '/back',
            redirect: '/back/dashboard',
            component: BackendLayout,
            children: [
                {
                    path: 'dashboard',
                    component: () => import('@/views/dashboard.vue'),
                    meta: {
                        title: '控制台',
                        icon: 'PieChart'
                    }
                },
                {
                    path: 'knowledge',
                    component: () => import('@/views/knowledge.vue'),
                    meta: {
                        title: '知识文章',
                        icon: 'ChatLineSquare'
                    }
                },
                {
                    path: 'consultations',
                    component: () => import('@/views/consultations.vue'),
                    meta: {
                        title: '咨询记录',
                        icon: 'Message'
                    }
                },
                {
                    path: 'emotional',
                    component: () => import('@/views/emotional.vue'),
                    meta: {
                        title: '情感分析',
                        icon: 'User'
                    }
                }
            ]
        },
        {
            path:'/auth',
            component: AuthLayout,
            children: [
                {
                    path: 'login',
                    component: () => import('@/views/login.vue'),
                    meta: {
                        title: '登录',
                    }
                },
                {
                    path: 'register',
                    component: () => import('@/views/register.vue'),
                    meta: {
                        title: '注册',
                    }
                }
            ]
        }
]

const frontendLayout = [
    {
        path:'/',
        component: FrontendLayout,
        children: [
            {
                path:'/',
                component: () => import('@/views/home.vue')
            },
            {
                path:'consultation',
                component: () => import('@/views/consultation.vue')
            },
            {
                path:'emotion-diary',
                component: () => import('@/views/emotionDiary.vue')
            },
            {
                path:'knowledge',
                component: () => import('@/views/frontendknowledge.vue')
            },
            {
                path:'knowledge/article/:id',
                component: () => import('@/views/articleDetail.vue'),
                props: true
            }
        ]
    }
]

const router = createRouter({
  history: createWebHistory(),
  routes:[...backendLayout, ...frontendLayout]
})

// 路由守卫 - 权限控制
router.beforeEach((to, from, next) => {
    // 获取本地存储的 token
    const token = localStorage.getItem('token')

    // 已登录状态
    if (token) {
        // 获取用户信息
        const userInfo = JSON.parse(localStorage.getItem('userInfo'))

        // 用户类型为 2（管理员）
        if (userInfo.userType==2) {
            // 访问后台路径，放行
            if(to.path.startsWith('/back')) {
                next()
            } else {
                // 访问非后台路径，重定向到后台首页
                next('/back/dashboard')
            }
        }
        // 用户类型为 1（普通用户）
        else if (userInfo.userType==1) {
            // 访问后台或认证路径，重定向到前台首页
            if(to.path.startsWith('/back') || to.path.startsWith('/auth')) {
                next('/')
            } else {
                // 访问前台路径，放行
                next()
            }
        }
    }
    // 未登录状态
    else {
        // 访问后台路径，重定向到登录页
        if (to.path.startsWith('/back')) {
            next('/auth/login')
        } else {
            // 访问前台或认证路径，放行
            next()
        }
    }
})

export default router