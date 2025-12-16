import redisClient from '@/config/redis';
import { oauthConfig } from '@/config/oauth';
import { RequestDeduplicator } from '@/utils/requestDeduplicator';
import { logger } from '@/middleware/logger';
import axios from 'axios';

class TokenManager {
  private deduplicator = new RequestDeduplicator();
  private readonly cacheKey = oauthConfig.cacheKey;
  private readonly bufferTime = 300000; // 5 minutes before expiry

  async getAccessToken(): Promise<string> {
    const cachedToken = await redisClient.get(this.cacheKey);
    if (cachedToken) {
      logger.debug('Using cached OAuth token');
      return cachedToken;
    }

    return this.deduplicator.execute('oauth:fetch_token', () =>
      this.fetchAndCacheToken()
    );
  }

  private async fetchAndCacheToken(): Promise<string> {
    try {
      logger.info('Fetching new OAuth token');
      const response = await axios.post(
        oauthConfig.tokenUrl,
        {
          client_id: oauthConfig.clientId,
          client_secret: oauthConfig.clientSecret,
          audience: 'https://farmlokal-api',
          grant_type: 'client_credentials',
        },
        {
          timeout: 10000,
          headers: { 'Content-Type': 'application/json' },
        }
      );

      const { access_token, expires_in } = response.data;
      const ttl = Math.max(1, expires_in - Math.ceil(this.bufferTime / 1000));

      await redisClient.setEx(this.cacheKey, ttl, access_token);
      logger.info(`OAuth token cached with TTL: ${ttl}s`);

      return access_token;
    } catch (error) {
      logger.error('Failed to fetch OAuth token', error);
      throw new Error('OAuth token fetch failed');
    }
  }
}

export const tokenManager = new TokenManager();