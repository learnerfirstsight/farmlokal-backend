export const oauthConfig = {
  clientId: process.env.OAUTH_CLIENT_ID || '',
  clientSecret: process.env.OAUTH_CLIENT_SECRET || '',
  tokenUrl: process.env.OAUTH_TOKEN_URL || '',
  provider: process.env.OAUTH_PROVIDER || 'auth0',
  cacheKey: process.env.OAUTH_CACHE_KEY || 'oauth:access_token',
};