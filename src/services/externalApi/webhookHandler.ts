import redisClient from '@/config/redis';
import { CACHE_KEYS, CACHE_TTL } from '@/utils/constants';
import { logger } from '@/middleware/logger';
import crypto from 'crypto';

export interface WebhookEvent {
  id: string;
  type: string;
  data: any;
  timestamp: number;
}

export class WebhookHandler {
  private webhookSecret = process.env.WEBHOOK_SECRET || 'webhook_secret_key';

  async processWebhook(payload: WebhookEvent): Promise<void> {
    const eventKey = CACHE_KEYS.WEBHOOK_EVENT(payload.id);
    const existingEvent = await redisClient.get(eventKey);

    if (existingEvent) {
      logger.warn(`Duplicate webhook event received: ${payload.id}`);
      return;
    }

    await redisClient.setEx(
      eventKey,
      CACHE_TTL.WEBHOOK_EVENT,
      JSON.stringify(payload)
    );

    switch (payload.type) {
      case 'product.created':
      case 'product.updated':
      case 'product.deleted':
        await this.handleProductEvent(payload);
        break;
      default:
        logger.warn(`Unknown webhook event type: ${payload.type}`);
    }

    logger.info(`Successfully processed webhook: ${payload.id}`);
  }

  private async handleProductEvent(event: WebhookEvent): Promise<void> {
    await redisClient.del(CACHE_KEYS.PRODUCTS_LIST);
    logger.info(`Cache invalidated for product event: ${event.type}`);
  }

  verifySignature(payload: string, signature: string): boolean {
    const hash = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(payload)
      .digest('hex');
    return hash === signature;
  }
}

export const webhookHandler = new WebhookHandler();