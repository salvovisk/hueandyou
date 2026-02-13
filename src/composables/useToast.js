/**
 * Toast Notification Composable
 * Provides a reactive toast notification system
 */

import { ref, readonly } from 'vue';

const toasts = ref([]);
let nextId = 0;

export function useToast() {
  /**
   * Show a toast notification
   * @param {Object} options - Toast options
   * @param {string} options.message - Message to display
   * @param {string} options.type - Toast type: 'success', 'error', 'info', 'warning'
   * @param {number} options.duration - Duration in ms (0 = persistent)
   * @returns {number} Toast ID
   */
  const show = ({ message, type = 'info', duration = 3000 }) => {
    const id = nextId++;
    const toast = { id, message, type, duration };

    toasts.value.push(toast);

    if (duration > 0) {
      setTimeout(() => {
        remove(id);
      }, duration);
    }

    return id;
  };

  /**
   * Show success toast
   */
  const success = (message, duration = 3000) => {
    return show({ message, type: 'success', duration });
  };

  /**
   * Show error toast
   */
  const error = (message, duration = 4000) => {
    return show({ message, type: 'error', duration });
  };

  /**
   * Show info toast
   */
  const info = (message, duration = 3000) => {
    return show({ message, type: 'info', duration });
  };

  /**
   * Show warning toast
   */
  const warning = (message, duration = 3500) => {
    return show({ message, type: 'warning', duration });
  };

  /**
   * Show confirmation dialog (using toast with actions)
   * @param {Object} options - Confirmation options
   * @param {string} options.message - Message to display
   * @param {Function} options.onConfirm - Callback when confirmed
   * @param {Function} options.onCancel - Callback when cancelled
   */
  const confirm = ({ message, onConfirm, onCancel }) => {
    const id = nextId++;
    const toast = {
      id,
      message,
      type: 'confirm',
      duration: 0, // Persistent until user acts
      onConfirm: () => {
        onConfirm?.();
        remove(id);
      },
      onCancel: () => {
        onCancel?.();
        remove(id);
      }
    };

    toasts.value.push(toast);
    return id;
  };

  /**
   * Remove a toast by ID
   */
  const remove = (id) => {
    const index = toasts.value.findIndex(t => t.id === id);
    if (index !== -1) {
      toasts.value.splice(index, 1);
    }
  };

  /**
   * Clear all toasts
   */
  const clear = () => {
    toasts.value = [];
  };

  return {
    toasts: readonly(toasts),
    show,
    success,
    error,
    info,
    warning,
    confirm,
    remove,
    clear
  };
}
