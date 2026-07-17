import { ref } from 'vue'

// Shared open state so the nav (or any page) can open the contact dialog.
const isOpen = ref(false)

export function useContactDialog() {
  return {
    isOpen,
    open: () => (isOpen.value = true),
    close: () => (isOpen.value = false)
  }
}
