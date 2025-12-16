import { Request, Response, NextFunction } from 'express';
import redisClient from '@/config/redis';
import { AppError } from './errorHandler';

export const rateLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const clientIp = req.ip || 'unknown';
  const key = `rate-limit:${clientIp}`;
  const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000');
  const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100');

  try {
    const count = await redisClient.incr(key);

    if (count === 1) {
      await redisClient.expire(key, Math.ceil(windowMs / 1000));
    }

    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - count));

    if (count > maxRequests) {
      throw new AppError(429, 'Too many requests, please try again later');
    }

    next();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    next(error);
  }
};