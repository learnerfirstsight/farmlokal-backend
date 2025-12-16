import { logger } from '@/middleware/logger';

export async function withExponentialBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelayMs: number = 1000,
  maxDelayMs: number = 10000
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxRetries - 1) {
        break;
      }

      const delayMs = Math.min(
        initialDelayMs * Math.pow(2, attempt),
        maxDelayMs
      );
      const jitter = Math.random() * 0.1 * delayMs;

      logger.warn(
        `Attempt ${attempt + 1} failed, retrying in ${delayMs + jitter}ms`,
        { error: lastError.message }
      );

      await new Promise((resolve) =>
        setTimeout(resolve, delayMs + jitter)
      );
    }
  }

  throw lastError;
}