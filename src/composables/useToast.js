import { ref } from "vue";

const toasts = ref([]);
let nextId = 0;

export function useToast() {
  const show = (type, title, message = "", duration = 5000) => {
    // Enforce minimum duration of 4 seconds to ensure readability
    const actualDuration = Math.max(duration, 4000);

    const id = nextId++;
    const toast = {
      id,
      type,
      title,
      message,
      duration: actualDuration,
      visible: true,
    };

    toasts.value.push(toast);

    if (actualDuration > 0) {
      setTimeout(() => {
        remove(id);
      }, actualDuration);
    }

    return id;
  };

  const remove = (id) => {
    const index = toasts.value.findIndex((t) => t.id === id);
    if (index > -1) {
      toasts.value.splice(index, 1);
    }
  };

  const success = (title, message = "", duration = 30000) => {
    return show("success", title, message, duration);
  };

  const error = (title, message = "", duration = 30000) => {
    return show("error", title, message, duration);
  };

  const warning = (title, message = "", duration = 30000) => {
    return show("warning", title, message, duration);
  };

  const info = (title, message = "", duration = 30000) => {
    return show("info", title, message, duration);
  };

  return {
    toasts,
    show,
    remove,
    success,
    error,
    warning,
    info,
  };
}
