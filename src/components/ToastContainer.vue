<template>
  <div class="memphis-toast-container">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="['memphis-toast', `toast-${toast.type}`]"
        role="alert"
        :aria-live="toast.type === 'error' ? 'assertive' : 'polite'"
      >
        <!-- Decorative geometric shapes -->
        <div class="toast-shapes">
          <div class="shape shape-circle"></div>
          <div class="shape shape-triangle"></div>
          <div class="shape shape-square"></div>
        </div>

        <!-- Toast content -->
        <div class="toast-body">
          <div class="toast-icon">{{ getIcon(toast.type) }}</div>
          <div class="toast-message">{{ toast.message }}</div>
        </div>

        <!-- Confirm actions for confirm type -->
        <div v-if="toast.type === 'confirm'" class="toast-actions">
          <button @click="toast.onConfirm" class="memphis-btn btn-yes">
            <span>Yes!</span>
          </button>
          <button @click="toast.onCancel" class="memphis-btn btn-no">
            <span>Nope</span>
          </button>
        </div>

        <!-- Close button for persistent toasts -->
        <button
          v-else-if="toast.duration === 0"
          @click="remove(toast.id)"
          class="toast-close"
          aria-label="Close notification"
        >
          <span aria-hidden="true">✕</span>
        </button>

        <!-- Squiggly pattern background -->
        <svg class="toast-squiggle" viewBox="0 0 200 200" preserveAspectRatio="none">
          <path d="M0,50 Q50,30 100,50 T200,50" stroke="currentColor" fill="none" stroke-width="3" opacity="0.2"/>
          <path d="M0,100 Q50,120 100,100 T200,100" stroke="currentColor" fill="none" stroke-width="3" opacity="0.2"/>
        </svg>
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
    error: '!',
    warning: '⚠',
    info: 'i',
    confirm: '?'
  };
  return icons[type] || 'i';
};
</script>

<style scoped>
.memphis-toast-container {
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 16px;
  pointer-events: none;
  max-width: 420px;
}

.memphis-toast {
  position: relative;
  min-width: 320px;
  padding: 20px 24px;
  background: var(--bg-primary);
  border: 4px solid var(--memphis-black);
  box-shadow: 6px 6px 0 var(--memphis-black);
  pointer-events: auto;
  overflow: hidden;
  transform-origin: top right;
  font-family: var(--font-body);
}

/* Toast type colors with bold borders */
.toast-success {
  background: var(--memphis-mint);
  color: var(--memphis-black);
}

.toast-error {
  background: var(--memphis-coral);
  color: var(--memphis-white);
}

.toast-warning {
  background: var(--memphis-yellow);
  color: var(--memphis-black);
}

.toast-info {
  background: var(--memphis-blue);
  color: var(--memphis-white);
}

.toast-confirm {
  background: var(--memphis-purple);
  color: var(--memphis-white);
}

/* Decorative Memphis shapes */
.toast-shapes {
  position: absolute;
  top: 0;
  right: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
}

.shape {
  position: absolute;
  opacity: 0.15;
}

.shape-circle {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: var(--memphis-black);
  top: -20px;
  right: 40px;
  animation: float-shape 3s ease-in-out infinite;
}

.shape-triangle {
  width: 0;
  height: 0;
  border-left: 30px solid transparent;
  border-right: 30px solid transparent;
  border-bottom: 52px solid var(--memphis-black);
  bottom: -10px;
  left: 20px;
  animation: rotate-shape 4s linear infinite;
}

.shape-square {
  width: 40px;
  height: 40px;
  background: var(--memphis-black);
  transform: rotate(45deg);
  top: 50%;
  right: -10px;
  animation: pulse-shape 2s ease-in-out infinite;
}

@keyframes float-shape {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(10deg); }
}

@keyframes rotate-shape {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse-shape {
  0%, 100% { transform: rotate(45deg) scale(1); }
  50% { transform: rotate(45deg) scale(1.2); }
}

/* Squiggly background pattern */
.toast-squiggle {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  color: var(--memphis-black);
}

/* Toast body */
.toast-body {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  z-index: 1;
}

.toast-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--memphis-black);
  color: var(--memphis-white);
  font-size: 22px;
  font-weight: 900;
  font-family: var(--font-display);
  border-radius: 50%;
  box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.2);
  animation: icon-bounce 0.5s ease-out;
}

.toast-success .toast-icon {
  background: var(--memphis-black);
}

.toast-error .toast-icon,
.toast-info .toast-icon {
  background: var(--memphis-white);
  color: currentColor;
}

@keyframes icon-bounce {
  0% { transform: scale(0) rotate(-180deg); }
  50% { transform: scale(1.2) rotate(10deg); }
  100% { transform: scale(1) rotate(0deg); }
}

.toast-message {
  flex: 1;
  font-size: 15px;
  line-height: 1.5;
  font-weight: 600;
  position: relative;
  z-index: 1;
}

/* Action buttons for confirm toast */
.toast-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  position: relative;
  z-index: 1;
}

.memphis-btn {
  flex: 1;
  padding: 12px 20px;
  border: 3px solid var(--memphis-black);
  font-family: var(--font-display);
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  overflow: hidden;
}

.memphis-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: var(--memphis-black);
  transition: left 0.3s ease;
  z-index: -1;
}

.memphis-btn:hover::before {
  left: 0;
}

.memphis-btn span {
  position: relative;
  z-index: 1;
}

.btn-yes {
  background: var(--memphis-white);
  color: var(--memphis-black);
  box-shadow: 4px 4px 0 var(--memphis-black);
}

.btn-yes:hover {
  color: var(--memphis-white);
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 var(--memphis-black);
}

.btn-yes:active {
  transform: translate(4px, 4px);
  box-shadow: 0 0 0 var(--memphis-black);
}

.btn-no {
  background: transparent;
  color: var(--memphis-white);
  box-shadow: 4px 4px 0 rgba(255, 255, 255, 0.3);
}

.btn-no:hover {
  background: var(--memphis-white);
  color: var(--memphis-black);
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 rgba(255, 255, 255, 0.3);
}

.btn-no:active {
  transform: translate(4px, 4px);
  box-shadow: 0 0 0 rgba(255, 255, 255, 0.3);
}

/* Close button */
.toast-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  background: var(--memphis-black);
  color: var(--memphis-white);
  border: 2px solid var(--memphis-black);
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 900;
  transition: all 0.2s ease;
  z-index: 2;
}

.toast-close:hover {
  transform: rotate(90deg) scale(1.1);
  box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.3);
}

.toast-close:active {
  transform: rotate(90deg) scale(0.95);
}

.toast-success .toast-close,
.toast-warning .toast-close {
  background: var(--memphis-black);
  color: var(--memphis-white);
}

.toast-error .toast-close,
.toast-info .toast-close,
.toast-confirm .toast-close {
  background: var(--memphis-white);
  color: var(--memphis-black);
}

/* Vue Transitions with Memphis flair */
.toast-enter-active {
  animation: toast-slide-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.toast-leave-active {
  animation: toast-slide-out 0.4s cubic-bezier(0.6, -0.28, 0.74, 0.05);
}

@keyframes toast-slide-in {
  0% {
    opacity: 0;
    transform: translateX(120%) rotate(10deg) scale(0.8);
  }
  60% {
    transform: translateX(-10px) rotate(-2deg) scale(1.05);
  }
  100% {
    opacity: 1;
    transform: translateX(0) rotate(0deg) scale(1);
  }
}

@keyframes toast-slide-out {
  0% {
    opacity: 1;
    transform: translateX(0) rotate(0deg) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateX(150%) rotate(-10deg) scale(0.8);
  }
}

/* Responsive */
@media (max-width: 480px) {
  .memphis-toast-container {
    top: 16px;
    right: 16px;
    left: 16px;
    max-width: none;
  }

  .memphis-toast {
    min-width: auto;
    padding: 16px 20px;
  }

  .toast-icon {
    width: 36px;
    height: 36px;
    font-size: 18px;
  }

  .toast-message {
    font-size: 14px;
  }
}

/* Add visual interest with pattern variation per toast type */
.toast-success::after {
  content: '';
  position: absolute;
  bottom: 0;
  right: 0;
  width: 100px;
  height: 100px;
  background:
    linear-gradient(45deg, transparent 30%, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.05) 35%, transparent 35%),
    linear-gradient(-45deg, transparent 30%, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.05) 35%, transparent 35%);
  background-size: 20px 20px;
  pointer-events: none;
}

.toast-error::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 80px;
  height: 80px;
  background:
    radial-gradient(circle at center, rgba(255,255,255,0.1) 2px, transparent 2px),
    radial-gradient(circle at center, rgba(255,255,255,0.1) 2px, transparent 2px);
  background-size: 15px 15px;
  background-position: 0 0, 7.5px 7.5px;
  pointer-events: none;
}

.toast-warning::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 120px;
  height: 4px;
  background: repeating-linear-gradient(
    90deg,
    var(--memphis-black),
    var(--memphis-black) 8px,
    transparent 8px,
    transparent 16px
  );
  opacity: 0.2;
}
</style>
