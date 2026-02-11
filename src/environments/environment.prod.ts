export const environment = {
  production: true,
  // Production .NET Core Backend
  apiUrl: 'https://your-production-domain.com/api',
  swaggerUrl: 'https://your-production-domain.com/swagger/index.html',
  
  // Authentication
  jwtConfig: {
    tokenKey: 'access_token',
    refreshTokenKey: 'refresh_token',
    userKey: 'current_user'
  },
  
  // Request Configuration
  timeout: 30000,
  retryAttempts: 2,
  enableMockData: false,
  logLevel: 'error',
  
  // Features
  features: {
    realTimeUpdates: true,
    exportData: true,
    geminiAI: true
  }
};