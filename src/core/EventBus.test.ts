import { describe, it, expect, vi } from 'vitest';
import { EventBus } from './EventBus';

describe('EventBus', () => {
  it('delivers emitted payloads to subscribers', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on('player:levelup', handler);

    bus.emit('player:levelup', { level: 3 });

    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith({ level: 3 });
  });

  it('returns an unsubscribe function that stops further delivery', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    const off = bus.on('player:levelup', handler);

    bus.emit('player:levelup', { level: 1 });
    off();
    bus.emit('player:levelup', { level: 2 });

    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith({ level: 1 });
  });

  it('delivers to multiple subscribers of the same event', () => {
    const bus = new EventBus();
    const a = vi.fn();
    const b = vi.fn();
    bus.on('player:levelup', a);
    bus.on('player:levelup', b);

    bus.emit('player:levelup', { level: 7 });

    expect(a).toHaveBeenCalledOnce();
    expect(b).toHaveBeenCalledOnce();
  });

  it('does not invoke handlers for unrelated events', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on('player:levelup', handler);

    bus.emit('player:streak', { kills: 5, multiplier: 2 });

    expect(handler).not.toHaveBeenCalled();
  });

  it('once() auto-unsubscribes after the first emit', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.once('player:levelup', handler);

    bus.emit('player:levelup', { level: 1 });
    bus.emit('player:levelup', { level: 2 });

    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith({ level: 1 });
  });

  it('isolates handler errors — one throwing handler does not block the others', () => {
    const bus = new EventBus();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const throwing = vi.fn(() => {
      throw new Error('boom');
    });
    const surviving = vi.fn();
    bus.on('player:levelup', throwing);
    bus.on('player:levelup', surviving);

    bus.emit('player:levelup', { level: 1 });

    expect(throwing).toHaveBeenCalledOnce();
    expect(surviving).toHaveBeenCalledOnce();
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('allows a handler to unsubscribe itself during emit without affecting others', () => {
    const bus = new EventBus();
    const surviving = vi.fn();
    const off = bus.on('player:levelup', () => {
      off();
    });
    bus.on('player:levelup', surviving);

    bus.emit('player:levelup', { level: 1 });
    bus.emit('player:levelup', { level: 2 });

    expect(surviving).toHaveBeenCalledTimes(2);
  });

  it('clear() removes all handlers for all events', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on('player:levelup', handler);
    bus.on('enemy:escaped', handler);

    bus.clear();
    bus.emit('player:levelup', { level: 1 });

    expect(handler).not.toHaveBeenCalled();
  });
});
