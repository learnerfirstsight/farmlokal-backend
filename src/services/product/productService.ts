import pool from '@/config/database';
import { cacheManager } from '@/services/cache/cacheManager';
import { CACHE_KEYS, CACHE_TTL } from '@/utils/constants';
import { logger } from '@/middleware/logger';
import { Product, ProductFilter, ProductListResponse } from '@/models/product';

export class ProductService {
  async getProducts(filters: ProductFilter): Promise<ProductListResponse> {
    const cacheKey = this.generateCacheKey(filters);

    const cachedData = await cacheManager.get<ProductListResponse>(cacheKey);
    if (cachedData) {
      return { ...cachedData, cacheStatus: 'hit' };
    }

    const connection = await pool.getConnection();

    try {
      let query = 'SELECT * FROM products WHERE 1=1';
      const params: any[] = [];

      if (filters.search) {
        query += ' AND (name LIKE ? OR description LIKE ?)';
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm);
      }

      if (filters.category) {
        query += ' AND category = ?';
        params.push(filters.category);
      }

      if (filters.minPrice !== undefined) {
        query += ' AND price >= ?';
        params.push(filters.minPrice);
      }

      if (filters.maxPrice !== undefined) {
        query += ' AND price <= ?';
        params.push(filters.maxPrice);
      }

      // Count total
      const countQuery = query.replace(/SELECT \*/, 'SELECT COUNT(*) as total');
      const [countResult] = await connection.query(countQuery, params);
      const total = (countResult as any)[0]?.total || 0;

      // Add sorting and pagination
      query += ` ORDER BY ${filters.sortBy || 'createdAt'} ${filters.sortOrder || 'DESC'}`;
      query += ` LIMIT ? OFFSET ?`;
      params.push(filters.limit, filters.offset);

      const [products] = await connection.query(query, params);

      // Calculate cursor for next page
      const nextOffset = filters.offset + filters.limit;
      const cursor = Buffer.from(JSON.stringify({ offset: nextOffset })).toString('base64');
      const hasMore = nextOffset < total;

      const response: ProductListResponse = {
        data: products as Product[],
        pagination: {
          cursor,
          hasMore,
          total,
        },
        cacheStatus: 'miss',
      };

      // Cache the result
      await cacheManager.set(cacheKey, response, CACHE_TTL.PRODUCTS);

      logger.info(
        `Fetched ${(products as Product[]).length} products`,
        { total, offset: filters.offset }
      );

      return response;
    } catch (error) {
      logger.error('Error fetching products:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  async getProductById(id: string): Promise<Product | null> {
    const cacheKey = CACHE_KEYS.PRODUCT_DETAIL(id);

    // Try cache
    const cachedProduct = await cacheManager.get<Product>(cacheKey);
    if (cachedProduct) {
      logger.debug(`Product ${id} fetched from cache`);
      return cachedProduct;
    }

    const connection = await pool.getConnection();

    try {
      const [products] = await connection.query(
        'SELECT * FROM products WHERE id = ? LIMIT 1',
        [id]
      );

      const product = (products as Product[])[0] || null;

      if (product) {
        await cacheManager.set(cacheKey, product, CACHE_TTL.PRODUCTS);
      }

      return product;
    } finally {
      connection.release();
    }
  }

  private generateCacheKey(filters: ProductFilter): string {
    const keyParts = [
      CACHE_KEYS.PRODUCTS_LIST,
      filters.search || 'all',
      filters.category || 'all',
      filters.minPrice || '0',
      filters.maxPrice || 'inf',
      filters.sortBy || 'createdAt',
      filters.sortOrder || 'DESC',
      filters.limit,
      filters.offset,
    ];
    return keyParts.join(':');
  }
}

export const productService = new ProductService();