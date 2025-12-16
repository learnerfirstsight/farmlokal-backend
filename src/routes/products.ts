import { Router } from 'express';
import { getProducts, getProductById } from '@/controllers/productController';
import { rateLimiter } from '@/middleware/rateLimiter';

const router = Router();

router.get('/', rateLimiter, getProducts);
router.get('/:id', rateLimiter, getProductById);

export default router;