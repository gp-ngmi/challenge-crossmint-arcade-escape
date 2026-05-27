import type { EventMap } from '../types'

type Handler<T> = (data: T) => void

export class EventBus {
  private handlers: { [K in keyof EventMap]?: Handler<EventMap[K]>[] } = {}

  on<K extends keyof EventMap>(event: K, handler: Handler<EventMap[K]>): () => void {
    const list = (this.handlers[event] as Handler<EventMap[K]>[] | undefined) ?? []
    list.push(handler)
    // TS cannot narrow mapped-type slot writes via a generic key; cast through unknown
    this.handlers[event] = list as unknown as (typeof this.handlers)[K]
    return () => this.off(event, handler)
  }

  off<K extends keyof EventMap>(event: K, handler: Handler<EventMap[K]>): void {
    const list = this.handlers[event] as Handler<EventMap[K]>[] | undefined
    if (!list) return
    this.handlers[event] = list.filter(h => h !== handler) as unknown as (typeof this.handlers)[K]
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
