export const environment = {
  production: false,
  apiUrl: 'http://192.168.126.129/api',
  //swaggerUrl: 'https://localhost:7079/swagger/index.html',
  sslBypass: true,
  jwtConfig: {
    tokenKey: 'access_token',
    refreshTokenKey: 'refresh_token',
    userKey: 'current_user',
    issuer: 'VietTourAnalyticsAPI',
    audience: 'VietTourAnalyticsClient',
    expireMinutes: 120
  },
  database: {
    name: 'VietTourAnalytics',
    server: 'WIN-I5QF9SMFS7U'
  },
  timeout: 30000,
  retryAttempts: 3,
  enableMockData: false,
  logLevel: 'info',
  features: {
    realTimeUpdates: true,
    authentication: true,
    dashboard: true,
    dataAnalysis: true,
    comparison: true,
    forecasting: true,
    targetTracking: true,
    charts: true,
    heatmap: true,
    vietnamMap: true,
    exportData: true,
    aiChat: true,
    chatHistory: true,
    smartAnalysis: true,
  },
  endpoints: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      logout: '/auth/logout',
      profile: '/auth/profile'
    },
    tourism: {
      data: '/tourism',
      top: '/tourism/top',
      provinces: '/tourism/provinces',
      regions: '/tourism/regions',
      yearly: '/tourism/yearly',
      monthly: '/tourism/monthly',
      comparison: '/tourism/comparison',
      byProvince: '/tourism/province'
    },
    forecast: {
      byProvince: '/forecast',
      yearly: '/forecast/yearly',
      growth: '/forecast/growth',
      trends: '/forecast/trends'
    },
    chat: {
      send: '/chat',
      history: '/chat/history',
      sessions: '/chat/sessions',
      analysis: '/chat/analysis'
    },
    system: {
      health: '/system/health',
      logs: '/system/logs',
      audit: '/system/audit'
    },
    map: {
       base: '/map'
    },
    master: {
       regions: '/master/regions',
       provinces: '/master/provinces',
       years: '/master/years'
    }
  },
  charts: {
    defaultColors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
    heatmapColors: {
      low: '#e0f2fe',
      medium: '#0ea5e9',
      high: '#0369a1',
      highest: '#1e3a8a'
    },
    animationDuration: 750
  },
  map: {
    center: [16.0583, 108.2772],
    zoom: 6,
    style: 'mapbox://styles/mapbox/light-v10'
  },
  business: {
    maxChatHistory: 100,
    chatSessionTimeout: 3600000,
    forecastMonths: 12,
    growthThreshold: 0.05
  }
};