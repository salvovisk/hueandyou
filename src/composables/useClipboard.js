/**
 * Clipboard Composable
 * Provides copy-to-clipboard functionality with feedback
 */

import { ref, onBeforeUnmount } from 'vue';
import { useToast } from './useToast';

export function useClipboard(options = {}) {
  const {
    successMessage = 'Copied to clipboard',
    errorMessage = 'Failed to copy to clipboard',
    showToast = true
  } = options;

  const copied = ref(false);
  const toast = showToast ? useToast() : null;
  let timeoutId = null;

  /**
   * Copy text to clipboard
   * @param {string} text - Text to copy
   * @param {Object} customOptions - Override default options for this copy
   * @returns {Promise<boolean>} Success status
   */
  const copy = async (text, customOptions = {}) => {
    try {
      await navigator.clipboard.writeText(text);
      copied.value = true;

      // Show toast if enabled
      if (toast && showToast && customOptions.showToast !== false) {
        const message = customOptions.successMessage || successMessage;
        toast.success(message);
      }

      // Reset copied state after delay
      const duration = customOptions.duration || 2000;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        copied.value = false;
        timeoutId = null;
      }, duration);

      return true;
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);

      // Show error toast if enabled
      if (toast && showToast && customOptions.showToast !== false) {
        const message = customOptions.errorMessage || errorMessage;
        toast.error(message);
      }

      return false;
    }
  };

  // Cleanup on unmount
  onBeforeUnmount(() => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  });

  return {
    copied,
    copy
  };
}
