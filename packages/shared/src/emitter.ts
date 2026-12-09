type Handler<T> = (payload: T) => void;

/** Minimal typed event emitter. Keys of `E` are event names, values are payload types. */
export class Emitter<E extends object> {
  private handlers: { [K in keyof E]?: Handler<E[K]>[] } = {};

  on<K extends keyof E>(event: K, handler: Handler<E[K]>): () => void {
    (this.handlers[event] ??= []).push(handler);
    return () => this.off(event, handler);
  }

  off<K extends keyof E>(event: K, handler: Handler<E[K]>): void {
    const list = this.handlers[event];
    if (list) this.handlers[event] = list.filter((h) => h !== handler);
  }

  emit<K extends keyof E>(event: K, payload: E[K]): void {
    const list = this.handlers[event];
    if (list) for (const h of list) h(payload);
  }

  clear(): void {
    this.handlers = {};
  }
}
