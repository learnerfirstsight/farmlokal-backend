import { logger } from '@/middleware/logger';

interface PendingRequest<T> {
  promise: Promise<T>;
  timestamp: number;
}

export class RequestDeduplicator {
  private pendingRequests = new Map<string, PendingRequest<any>>();
  private readonly deduplicationTimeoutMs = 5000;

  async execute<T>(
    key: string,
    fn: () => Promise<T>
  ): Promise<T> {
    const existing = this.pendingRequests.get(key);
    if (existing) {
      logger.info(`Deduplicating request: ${key}`);
      return existing.promise;
    }

    const promise = fn()
      .then((result) => {
        this.pendingRequests.delete(key);
        return result;
      })
      .catch((error) => {
        this.pendingRequests.delete(key);
        throw error;
      });

    this.pendingRequests.set(key, {
      promise,
      timestamp: Date.now(),
    });

    setTimeout(() => {
      const entry = this.pendingRequests.get(key);
      if (
        entry &&
        Date.now() - entry.timestamp > this.deduplicationTimeoutMs
      ) {
        this.pendingRequests.delete(key);
      }
    }, this.deduplicationTimeoutMs);

    return promise;
  }
}