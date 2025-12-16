export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  farmerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFilter {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  limit: number;
  offset: number;
  sortBy?: 'price' | 'createdAt' | 'name';
  sortOrder?: 'ASC' | 'DESC';
}

export interface ProductListResponse {
  data: Product[];
  pagination: {
    cursor: string;
    hasMore: boolean;
    total: number;
  };
  cacheStatus: 'hit' | 'miss';
}