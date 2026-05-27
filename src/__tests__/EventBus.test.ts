import { describe, it, expect, vi } from 'vitest'
import { EventBus } from '../core/EventBus'

describe('EventBus', () => {
  it('calls a registered handler when event is emitted', () => {
    const bus = new EventBus()
    const handler = vi.fn()
    bus.on('puzzle:solved', handler)
    bus.emit('puzzle:solved', { puzzleId: 'observation', code: '5374' })
    expect(handler).toHaveBeenCalledOnce()
    expect(handler).toHaveBeenCalledWith({ puzzleId: 'observation', code: '5374' })
  })

  it('does not call handler after off()', () => {
    const bus = new EventBus()
    const handler = vi.fn()
    bus.on('puzzle:failed', handler)
    bus.off('puzzle:failed', handler)
    bus.emit('puzzle:failed', { puzzleId: 'logic', attempt: '00', reason: 'wrong_value' })
    expect(handler).not.toHaveBeenCalled()
  })

  it('unsubscribes via the returned cleanup function', () => {
    const bus = new EventBus()
    const handler = vi.fn()
    const unsub = bus.on('game:won', handler)
    unsub()
    bus.emit('game:won', { elapsedMs: 1000 })
    expect(handler).not.toHaveBeenCalled()
  })

  it('calls multiple handlers for the same event', () => {
    const bus = new EventBus()
    const h1 = vi.fn()
    const h2 = vi.fn()
    bus.on('hint:show', h1)
    bus.on('hint:show', h2)
    bus.emit('hint:show', { message: 'test' })
    expect(h1).toHaveBeenCalledOnce()
    expect(h2).toHaveBeenCalledOnce()
  })

  it('does nothing when emitting an event with no handlers', () => {
    const bus = new EventBus()
    expect(() => bus.emit('game:won', { elapsedMs: 0 })).not.toThrow()
  })

  it('isolates handler errors so subsequent handlers still receive the event', () => {
    const bus = new EventBus()
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const bad  = vi.fn(() => { throw new Error('boom') })
    const good = vi.fn()
    bus.on('hint:show', bad)
    bus.on('hint:show', good)
    bus.emit('hint:show', { message: 'x' })
    expect(bad).toHaveBeenCalledOnce()
    expect(good).toHaveBeenCalledOnce()
    errSpy.mockRestore()
  })
})
