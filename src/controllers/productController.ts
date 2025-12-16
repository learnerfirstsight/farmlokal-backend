import { Request, Response, NextFunction } from 'express';
import { productService } from '@/services/product/productService';
import { AppError } from '@/middleware/errorHandler';
import { logger } from '@/middleware/logger';

export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);
    const search = (req.query.search as string) || undefined;
    const category = (req.query.category as string) || undefined;
    const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined;
    const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined;
    const sortBy = (req.query.sortBy as 'price' | 'createdAt' | 'name') || 'createdAt';
    const sortOrder = (req.query.sortOrder as 'ASC' | 'DESC') || 'DESC';

    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      throw new AppError(400, 'minPrice cannot be greater than maxPrice');
    }

    const startTime = Date.now();
    const result = await productService.getProducts({
      limit,
      offset,
      search,
      category,
      minPrice,
      maxPrice,
      sortBy,
      sortOrder,
    });

    const responseTime = Date.now() - startTime;
    res.set('X-Response-Time', `${responseTime}ms`);
    res.set('X-Cache-Status', result.cacheStatus);

    logger.info(`GET /products - ${responseTime}ms (${result.cacheStatus})`);

    res.json({
      status: 'success',
      data: result.data,
      pagination: result.pagination,
      meta: {
        responseTimeMs: responseTime,
        cacheStatus: result.cacheStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const product = await productService.getProductById(id);

    if (!product) {
      throw new AppError(404, 'Product not found');
    }

    res.json({
      status: 'success',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};