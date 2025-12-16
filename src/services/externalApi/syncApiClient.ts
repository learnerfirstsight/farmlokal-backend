import axios, { AxiosInstance } from 'axios';
import { withExponentialBackoff } from '@/utils/exponentialBackoff';
import { CircuitBreaker } from '@/utils/circuitBreaker';
import { logger } from '@/middleware/logger';
import { tokenManager } from '@/services/oauth/tokenManager';

export class SyncApiClient {
  private client: AxiosInstance;
  private circuitBreaker: CircuitBreaker;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.SYNC_API_URL,
      timeout: parseInt(process.env.SYNC_API_TIMEOUT || '5000'),
    });

    this.circuitBreaker = new CircuitBreaker(
      parseInt(process.env.CIRCUIT_BREAKER_FAILURE_THRESHOLD || '5'),
      parseInt(process.env.CIRCUIT_BREAKER_RESET_TIMEOUT || '30000')
    );
  }

  async fetchProducts(
    limit: number = 10,
    offset: number = 0
  ): Promise<any[]> {
    return this.circuitBreaker.execute(() =>
      withExponentialBackoff(
        async () => {
          const token = await tokenManager.getAccessToken();
          const response = await this.client.get('/posts', {
            params: { _limit: limit, _start: offset },
            headers: { Authorization: `Bearer ${token}` },
          });
          logger.info(`Fetched ${response.data.length} products from sync API`);
          return response.data;
        },
        3,
        1000,
        10000
      )
    );
  }

  getCircuitBreakerState() {
    return this.circuitBreaker.getState();
  }
}

export const syncApiClient = new SyncApiClient();