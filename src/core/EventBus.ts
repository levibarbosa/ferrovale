import type { EventMap, EventName } from '../contracts/events.types';

type Handler<K extends EventName> = (payload: EventMap[K]) => void;

/**
 * [CAMADA 1] Pub/Sub tipado e síncrono.
 *
 * - `emit` chama os ouvintes na ordem de inscrição, imediatamente (sem fila): quem emite pode contar
 *   com o efeito já aplicado quando `emit` retorna — isso preserva a ordem original dos efeitos.
 * - Um ouvinte que lança exceção não impede os demais; o erro vai para o console.
 */
export class EventBus {
  private handlers = new Map<EventName, Set<Handler<any>>>();

  on<K extends EventName>(name: K, fn: Handler<K>): () => void {
    let set = this.handlers.get(name);
    if (!set) this.handlers.set(name, (set = new Set()));
    set.add(fn);
    return () => this.off(name, fn);
  }

  once<K extends EventName>(name: K, fn: Handler<K>): () => void {
    const off = this.on(name, (p) => {
      off();
      fn(p);
    });
    return off;
  }

  off<K extends EventName>(name: K, fn: Handler<K>): void {
    this.handlers.get(name)?.delete(fn);
  }

  emit<K extends EventName>(name: K, payload: EventMap[K]): void {
    const set = this.handlers.get(name);
    if (!set) return;
    for (const fn of [...set]) {
      try {
        fn(payload);
      } catch (err) {
        console.error(`[EventBus] erro no ouvinte de "${name}"`, err);
      }
    }
  }

  /** Quantidade de ouvintes (útil em testes e para depuração). */
  listenerCount(name: EventName): number {
    return this.handlers.get(name)?.size ?? 0;
  }
}

/** Instância única do jogo. */
export const bus = new EventBus();
