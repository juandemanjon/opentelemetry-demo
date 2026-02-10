/**
 * Application configuration
 * 
 * API_BASE_URL can be configured via:
 * 1. Environment variable VITE_API_BASE_URL at build time
 * 2. Default to empty string (uses relative URLs)
 * 
 * Examples:
 * - Production with relative paths: '' (uses ./api/ relative to current page)
 * - Direct API access: 'http://opamp-server:4322/api/v1'
 */
export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',
} as const
