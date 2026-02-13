<template>
  <div class="toast-container">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="['toast', `toast-${toast.type}`]"
        role="alert"
        :aria-live="toast.type === 'error' ? 'assertive' : 'polite'"
      >
        <div class="toast-content">
          <span class="toast-icon">{{ getIcon(toast.type) }}</span>
          <span class="toast-message">{{ toast.message }}</span>
        </div>

        <!-- Confirm actions -->
        <div v-if="toast.type === 'confirm'" class="toast-actions">
          <button @click="toast.onConfirm" class="toast-btn toast-btn-confirm">
            Yes
          </button>
          <button @click="toast.onCancel" class="toast-btn toast-btn-cancel">
            No
          </button>
        </div>

        <!-- Close button for persistent toasts -->
        <button
          v-else-if="toast.duration === 0"
          @click="remove(toast.id)"
          class="toast-close"
          aria-label="Close notification"
        >
          ✕
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { useToast } from '../composables/useToast';

const { toasts, remove } = useToast();

const getIcon = (type) => {
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
    confirm: '?'
  };
  return icons[type] || 'ℹ';
};
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

.toast {
  min-width: 300px;
  max-width: 500px;
  padding: 16px 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  gap: 12px;
  pointer-events: auto;
  backdrop-filter: blur(10px);
  animation: slideIn 0.3s ease-out;
}

.toast-content {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.toast-icon {
  font-size: 20px;
  font-weight: bold;
}

.toast-message {
  flex: 1;
  font-size: 14px;
  line-height: 1.5;
}

.toast-success {
  background: rgba(34, 197, 94, 0.95);
  color: white;
}

.toast-error {
  background: rgba(239, 68, 68, 0.95);
  color: white;
}

.toast-warning {
  background: rgba(251, 191, 36, 0.95);
  color: #1f2937;
}

.toast-info {
  background: rgba(59, 130, 246, 0.95);
  color: white;
}

.toast-confirm {
  background: rgba(99, 102, 241, 0.95);
  color: white;
}

.toast-actions {
  display: flex;
  gap: 8px;
}

.toast-btn {
  padding: 6px 16px;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.toast-btn-confirm {
  background: white;
  color: #4f46e5;
}

.toast-btn-confirm:hover {
  background: #f3f4f6;
}

.toast-btn-cancel {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.toast-btn-cancel:hover {
  background: rgba(255, 255, 255, 0.3);
}

.toast-close {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: inherit;
  font-size: 18px;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.toast-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Transitions */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100px);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(100px) scale(0.8);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(100px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
