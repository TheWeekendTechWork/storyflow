import { reactive } from "vue";
import { t } from "./i18n";

export type ToastType = "info" | "success" | "error" | "warning";

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

export const toasts = reactive<ToastItem[]>([]);

export type ToastMessage =
  | string
  | { key: string; params?: Record<string, string | number> };

export function showToast(
  message: ToastMessage,
  type: ToastType = "info",
  duration = 5000
) {
  const id = Date.now() + Math.floor(Math.random() * 1000);

  const msg =
    typeof message === "string" ? message : t(message.key, message.params);

  toasts.push({ id, message: msg, type });

  if (duration > 0) {
    setTimeout(() => removeToast(id), duration);
  }

  return id;
}

export function removeToast(id: number) {
  const idx = toasts.findIndex((t) => t.id === id);
  if (idx !== -1) toasts.splice(idx, 1);
}

export default {
  toasts,
  showToast,
  removeToast,
};
