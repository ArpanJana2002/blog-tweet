import { PipelineEvent, EventHandler, EventEmitter } from './types';

export class EventOrchestrator implements EventEmitter {
  private handlers: Map<string, EventHandler<any>[]> = new Map();

  on<T extends PipelineEvent>(eventType: T['type'], handler: EventHandler<T>): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }

  async emit<T extends PipelineEvent>(event: T): Promise<void> {
    console.log(`[Event Emitted] ${event.type} at ${event.timestamp.toISOString()}`);
    
    const handlers = this.handlers.get(event.type) || [];
    
    for (const handler of handlers) {
      try {
        await handler(event);
      } catch (error) {
        console.error(`Error in handler for ${event.type}:`, error);
        
        // Emit error event
        await this.emit({
          type: 'ERROR',
          payload: {
            step: event.type,
            error: error as Error
          },
          timestamp: new Date()
        } as PipelineEvent);
      }
    }
  }

  removeAllListeners(): void {
    this.handlers.clear();
  }
}
