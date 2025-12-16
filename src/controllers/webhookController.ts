import { Request, Response, NextFunction } from 'express';
import { webhookHandler, WebhookEvent } from '@/services/externalApi/webhookHandler';
import { AppError } from '@/middleware/errorHandler';
import { logger } from '@/middleware/logger';

export const receiveWebhook = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const signature = req.headers['x-webhook-signature'] as string;
    const payload = JSON.stringify(req.body);

    if (!signature || !webhookHandler.verifySignature(payload, signature)) {
      throw new AppError(401, 'Invalid webhook signature');
    }

    const event: WebhookEvent = req.body;

    if (!event.id || !event.type || !event.data) {
      throw new AppError(400, 'Invalid webhook payload');
    }

    await webhookHandler.processWebhook(event);

    res.json({
      status: 'success',
      message: 'Webhook processed',
      eventId: event.id,
    });
  } catch (error) {
    logger.error('Webhook processing error:', error);
    next(error);
  }
};

export const getWebhookStatus = (
  req: Request,
  res: Response
) => {
  res.json({
    status: 'success',
    webhookUrl: process.env.WEBHOOK_URL,
    message: 'Webhook endpoint is active',
  });
};