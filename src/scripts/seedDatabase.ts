import pool from '@/config/database';
import { logger } from '@/middleware/logger';
import { faker } from '@faker-js/faker';

const TOTAL_PRODUCTS = 1000000;
const BATCH_SIZE = 10000;

async function seedDatabase() {
  const connection = await pool.getConnection();

  try {
    // Create table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        category VARCHAR(100) NOT NULL,
        stock INT NOT NULL,
        farmerId VARCHAR(36) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_category (category),
        INDEX idx_price (price),
        INDEX idx_createdAt (createdAt),
        FULLTEXT INDEX idx_search (name, description)
      )
    `);

    logger.info('Products table created');

    const [countResult] = await connection.query(
      'SELECT COUNT(*) as count FROM products'
    );
    const existingCount = (countResult as any)[0].count;
    logger.info(`Existing products: ${existingCount}`);

    if (existingCount >= TOTAL_PRODUCTS) {
      logger.info('Database already seeded');
      return;
    }

    const recordsToInsert = TOTAL_PRODUCTS - existingCount;
    const batches = Math.ceil(recordsToInsert / BATCH_SIZE);

    for (let batch = 0; batch < batches; batch++) {
      const values: any[] = [];
      const placeholders: string[] = [];

      for (let i = 0; i < BATCH_SIZE && batch * BATCH_SIZE + i < recordsToInsert; i++) {
        values.push(
          faker.string.uuid(),
          faker.commerce.productName(),
          faker.commerce.productDescription(),
          parseFloat(faker.commerce.price({ min: 100, max: 10000, dec: 2 })),
          faker.helpers.arrayElement([
            'Dairy',
            'Vegetables',
            'Fruits',
            'Grains',
            'Organic',
          ]),
          faker.number.int({ min: 0, max: 1000 }),
          faker.string.uuid()
        );
        placeholders.push('(?, ?, ?, ?, ?, ?, ?)');
      }

      const query = `
        INSERT INTO products (id, name, description, price, category, stock, farmerId)
        VALUES ${placeholders.join(',')}
      `;

      await connection.query(query, values);
      const progress = Math.min((batch + 1) * BATCH_SIZE, recordsToInsert);
      logger.info(`Seeded ${progress}/${recordsToInsert} products`);
    }

    logger.info('Database seeding completed successfully');
  } catch (error) {
    logger.error('Database seeding failed:', error);
    throw error;
  } finally {
    connection.release();
  }
}

seedDatabase()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });