import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAdminStore = defineStore('admin', () => {
  // 状态
  const isCollapsed = ref(false)
  
  // 动作
  const  toggleCollapsed= () => {
    isCollapsed.value = !isCollapsed.value
  }
  
  return {
    isCollapsed,
    toggleCollapsed
  }
})