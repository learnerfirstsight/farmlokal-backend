import mysql from 'mysql2/promise';
import { logger } from '@/middleware/logger';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'farmlokal',
  waitForConnections: true,
  connectionLimit: parseInt(process.env.DB_POOL_SIZE || '20'),
  queueLimit: parseInt(process.env.DB_POOL_QUEUE_LIMIT || '1000'),
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

pool.getConnection().then(conn => {
  logger.info('Database connection pool established');
  conn.release();
}).catch(err => {
  logger.error('Database connection error:', err);
});

export default pool;