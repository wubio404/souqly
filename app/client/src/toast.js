let nextId = 1;
const listeners = new Set();

function emit(type, message) {
  const item = { id: nextId++, type, message };
  listeners.forEach((fn) => fn(item));
}

export const toast = {
  success: (message) => emit('ok', message),
  error: (message) => emit('error', message),
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
