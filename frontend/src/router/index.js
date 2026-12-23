import { createRouter, createWebHistory } from 'vue-router'
import LogInView from '../views/LogInView.vue'
import CalendarView from '../views/CalendarView.vue'
import EditorView from '../views/EditorView.vue'
import CalendarEditorView from '../views/CalendarEditorView.vue'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LogInView,
    },
    {
      path: '/calendars/:id',
      name: 'calendar',
      component: CalendarView,
    },
    {
      path: '/editor',
      name: 'editor',
      component: EditorView,
    },
    {
      path: '/editor/:id',
      name: 'editor',
      component: CalendarEditorView,
    },
    {
      path: '/:pathMatch(.*)*',
      name: '404',
      component:LogInView,
    }
  ],
})

export default router
