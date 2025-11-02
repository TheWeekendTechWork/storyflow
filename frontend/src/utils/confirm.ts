import { reactive } from "vue";

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

export const currentConfirm = reactive<{
  options: ConfirmOptions | null;
  resolve?: (v: boolean) => void;
}>({
  options: null,
});

export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    currentConfirm.options = options;
    currentConfirm.resolve = (v: boolean) => {
      // clear after resolving
      currentConfirm.options = null;
      // @ts-ignore
      currentConfirm.resolve = undefined;
      resolve(v);
    };
  });
}

export function resolveConfirm(value: boolean) {
  if (currentConfirm.resolve) {
    currentConfirm.resolve(value);
  }
}

export default { currentConfirm, confirm, resolveConfirm };
