import { signal } from '@preact/signals';

export const dialog = signal(null);
export const toast = signal(null);
let toastTimer;

export function show(kind, options = {}) {
  toast.value = null;
  dialog.value = { kind, ...options };
}

export function closeDialog() {
  dialog.value = null;
}

export function notify(message) {
  clearTimeout(toastTimer);
  toast.value = message;
  toastTimer = setTimeout(() => {
    toast.value = null;
  }, 3600);
}

export function report(title, error) {
  show('error', { title, message: error.message || String(error) });
}

export function confirmAction(title, message, accept, action) {
  show('confirm', { title, message, accept, action });
}
