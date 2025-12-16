export const CACHE_KEYS = {
  PRODUCTS_LIST: 'products:list',
  PRODUCT_DETAIL: (id: string) => `product:${id}`,
  OAUTH_TOKEN: 'oauth:access_token',
  WEBHOOK_EVENT: (eventId: string) => `webhook:event:${eventId}`,
};

export const CACHE_TTL = {
  PRODUCTS: 3600,
  TOKEN: 3500,
  WEBHOOK_EVENT: 86400,
};

export const API_TIMEOUTS = {
  SYNC_API: 5000,
  OAUTH: 10000,
};

export const RETRY_CONFIG = {
  MAX_RETRIES: 3,
  INITIAL_DELAY: 1000,
  MAX_DELAY: 10000,
};