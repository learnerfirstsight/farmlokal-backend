import { Router, Request, Response } from 'express';
import productsRouter from './products';
import webhooksRouter from './webhooks';
import { getHealth } from '@/controllers/healthController';

const router = Router();

router.get('/health', getHealth);
router.use('/products', productsRouter);
router.use('/webhooks/external', webhooksRouter);

router.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'success',
    message: 'FarmLokal API Server',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      products: '/products',
      webhooks: '/webhooks/external',
    },
  });
});

export default router;