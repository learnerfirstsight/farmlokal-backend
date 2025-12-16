import { Request, Response } from 'express';
import { syncApiClient } from '@/services/externalApi/syncApiClient';
import { logger } from '@/middleware/logger';
import redisClient from '@/config/redis';
import pool from '@/config/database';

export const getHealth = async (req: Request, res: Response) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      database: false,
      redis: false,
      externalApi: false,
    },
  };

  try {
    // Check database
    const connection = await pool.getConnection();
    await connection.query('SELECT 1');
    connection.release();
    health.services.database = true;
  } catch (error) {
    logger.error('Database health check failed:', error);
  }

  try {
    // Check Redis
    await redisClient.ping();
    health.services.redis = true;
  } catch (error) {
    logger.error('Redis health check failed:', error);
  }

  // Check external API circuit breaker status
  health.services.externalApi = syncApiClient.getCircuitBreakerState() !== 'OPEN';

  const allHealthy = Object.values(health.services).every((s) => s);
  const statusCode = allHealthy ? 200 : 503;

  res.status(statusCode).json(health);
};