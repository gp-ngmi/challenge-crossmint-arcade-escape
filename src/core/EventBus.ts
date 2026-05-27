import type { EventMap } from '../types'

type Handler<T> = (data: T) => void

export class EventBus {
  private handlers = new Map<string, Handler<unknown>[]>()

  on<K extends keyof EventMap>(event: K, handler: Handler<EventMap[K]>): () => void {
    const list = this.handlers.get(event) ?? []
    list.push(handler as Handler<unknown>)
    this.handlers.set(event, list)
    return () => this.off(event, handler)
  }

  off<K extends keyof EventMap>(event: K, handler: Handler<EventMap[K]>): void {
    const list = this.handlers.get(event)
    if (!list) return
    const idx = list.indexOf(handler as Handler<unknown>)
    if (idx !== -1) list.splice(idx, 1)
  }

  emit<K extends keyof EventMap>(event: K, data: EventMap[K]): void {
    const list = this.handlers.get(event)
    if (!list) return
    for (const h of [...list]) h(data)
  }
}
