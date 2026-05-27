import type { EventMap } from '../types'

type Handler<T> = (data: T) => void

export class EventBus {
  private handlers: { [K in keyof EventMap]?: Handler<EventMap[K]>[] } = {}

  on<K extends keyof EventMap>(event: K, handler: Handler<EventMap[K]>): () => void {
    (this.handlers[event] ??= []).push(handler)
    return () => this.off(event, handler)
  }

  off<K extends keyof EventMap>(event: K, handler: Handler<EventMap[K]>): void {
    const list = this.handlers[event]
    if (!list) return
    this.handlers[event] = list.filter(h => h !== handler) as Handler<EventMap[K]>[]
  }

  emit<K extends keyof EventMap>(event: K, data: EventMap[K]): void {
    const list = this.handlers[event]
    if (!list) return
    for (const h of [...list]) {
      try { h(data) }
      catch (err) { console.error(`[EventBus] handler for "${String(event)}" threw`, err) }
    }
  }
}
