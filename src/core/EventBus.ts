export type EventMap = {
  'score:changed': { distance: number; bonus: number; best: number };
  'score:bonus': { amount: number };
  'game:over': { reason: string };
  'game:paused': { paused: boolean };
  'game:resumed': void;
  'game:restarted': void;
  'cat:selected': { key: string };
  'hazard:deflected': { hazard: Phaser.GameObjects.Rectangle };
  'hazard:spawned': void;
  'decor:knocked': { item: Phaser.GameObjects.Sprite };
  'particle:spawn': { x: number; y: number };
  'banner:show': { text: string };
  'touch:jump': { value: boolean };
};

export type EventAction = keyof EventMap;

export type EventPayload<E extends EventAction> = EventMap[E];

type Listener<E extends EventAction> = (payload: EventPayload<E>) => void;

class EventBusClass {
  private listeners: { event: EventAction; callback: Listener<EventAction> }[] = [];

  // Returns an unsubscribe function so a scene can tear down exactly its own
  // listeners on shutdown, instead of the blunt removeAll() that also wiped
  // app-level listeners (the HUD, main.ts) shared across scene restarts.
  on<E extends EventAction>(event: E, callback: Listener<E>): () => void {
    const entry = { event, callback: callback as Listener<EventAction> };
    this.listeners.push(entry);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== entry);
    };
  }

  off<E extends EventAction>(event: E, callback: Listener<E>): void {
    this.listeners = this.listeners.filter(
      (l) => l.event !== event || l.callback !== callback as Listener<EventAction>
    );
  }

  emit<E extends EventAction>(event: E, payload: EventPayload<E>): void {
    this.listeners
      .filter((l) => l.event === event)
      .forEach((l) => l.callback(payload));
  }

  removeAll(): void {
    this.listeners = [];
  }
}

export const EventBus = new EventBusClass();
