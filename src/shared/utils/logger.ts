const canLogDebug = import.meta.env.DEV;

export const logger = {
  debug(message: string, ...args: unknown[]) {
    if (canLogDebug) {
      console.debug(message, ...args);
    }
  },
  error(message: string, ...args: unknown[]) {
    console.error(message, ...args);
  },
};
