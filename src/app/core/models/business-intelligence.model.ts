// Business Intelligence Models cho VietTour Analytics

// Core Tourism Data Models (Real SQL Data)
export interface TourismRecord {
  id: number;
  provinceId: number;
  provinceName: string;
  regionName: string;
  year: number;
  month?: number;
  
  // Visitor Data
  domesticVisitors: number;
  internationalVisitors: number;
  totalVisitors: number;
  
  // Development Indicators
  growthRate: number;
  marketShare: number;
  
  // Analysis Metrics
  seasonalityIndex?: number;
  competitiveIndex?: number;
  
  // Targets vs Reality
  targetVisitors?: number;
  targetAchievement?: number; // Percentage of target achieved
  
  createdAt: Date;
  updatedAt: Date;
}

// Regional Analysis
export interface RegionalAnalysis {
  regionId: number;
  regionName: string;
  
  // Aggregated Data
  totalProvinces: number;
  totalVisitors: number;
  domesticVisitors: number;
  internationalVisitors: number;
  
  // Performance Metrics
  marketShare: number;
  growthRate: number;
  rankPosition: number;
  
  // Comparison Data
  yearOverYearGrowth: number;
  seasonalTrends: SeasonalTrend[];
  
  // Top Provinces in Region
  topProvinces: ProvinceRanking[];
}

// Province Ranking & Analysis
export interface ProvinceRanking {
  rank: number;
  provinceId: number;
  provinceName: string;
  regionName: string;
  
  // Visitor Metrics
  totalVisitors: number;
  domesticVisitors: number;
  internationalVisitors: number;
  
  // Performance Indicators
  growthRate: number;
  marketShare: number;
  
  // Target Tracking
  targetVisitors?: number;
  targetAchievement?: number;
  
  // Trend Analysis
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
}

// Seasonal Trends
export interface SeasonalTrend {
  month: number;
  monthName: string;
  visitors: number;
  growthRate: number;
  seasonalityIndex: number;
}

// Forecasting Models
export interface TourismForecast {
  provinceId: number;
  provinceName: string;
  year: number;
  month?: number;
  
  // Predicted Values
  predictedVisitors: number;
  predictedDomestic: number;
  predictedInternational: number;
  
  // Confidence & Analysis
  confidenceLevel: number;
  forecastMethod: string;
  
  // Growth Projections
  projectedGrowth: number;
  
  // Scenario Analysis
  optimisticScenario: number;
  pessimisticScenario: number;
  realisticScenario: number;
}

// Comparison Analysis
export interface ComparisonAnalysis {
  type: 'province' | 'region' | 'year' | 'domestic_vs_international';
  
  // Comparison Items
  items: ComparisonItem[];
  
  // Analysis Results
  winner: string;
  insights: string[];
  recommendations: string[];
}

export interface ComparisonItem {
  id: string;
  name: string;
  value: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  color: string;
}

// Target Tracking
export interface TargetTracking {
  id: number;
  provinceId?: number;
  regionId?: number;
  year: number;
  
  // Target Values
  targetVisitors: number;
  targetGrowth: number;
  targetMarketShare: number;
  
  // Actual Values
  actualVisitors: number;
  actualGrowth: number;
  actualMarketShare: number;
  
  // Achievement Analysis
  visitorAchievement: number; // Percentage
  growthAchievement: number;
  marketShareAchievement: number;
  
  // Status
  status: 'exceeded' | 'achieved' | 'below_target' | 'critical';
  
  // Recommendations
  recommendations: string[];
}

// Heatmap Data for Vietnam Map
export interface HeatmapData {
  provinceId: number;
  provinceName: string;
  coordinates: [number, number]; // [lat, lng]
  
  // Heat Values
  visitorDensity: number;
  growthIntensity: number;
  
  // Visual Properties
  color: string;
  opacity: number;
  radius: number;
  
  // Tooltip Data
  tooltipData: {
    visitors: number;
    growth: number;
    rank: number;
    trend: string;
  };
}

// AI Chat Analysis Models
export interface ChatAnalysisRequest {
  sessionId: number;
  userId: number;
  query: string;
  context?: {
    province?: string;
    region?: string;
    year?: number;
    analysisType?: string;
  };
}

export interface ChatAnalysisResponse {
  sessionId: number;
  response: string;
  
  // Analysis Data
  analysisType: 'trend' | 'comparison' | 'forecast' | 'recommendation';
  dataUsed: string[];
  
  // Supporting Charts/Data
  chartData?: any;
  tableData?: any;
  
  // Confidence & Sources
  confidence: number;
  dataSources: string[];
  
  // Follow-up Suggestions
  followUpQuestions: string[];
}

// Dashboard KPI Models
export interface DashboardKPI {
  // Overview Metrics
  totalVisitors: number;
  totalDomestic: number;
  totalInternational: number;
  
  // Growth Metrics
  yearOverYearGrowth: number;
  monthOverMonthGrowth: number;
  
  // Market Analysis
  topRegionShare: number;
  internationalRatio: number;
  
  // Performance Indicators
  targetAchievement: number;
  growthTrend: 'up' | 'down' | 'stable';
  
  // Comparative Data
  lastYearComparison: number;
  lastMonthComparison: number;
  
  // Alerts & Insights
  alerts: KPIAlert[];
  insights: string[];
}

export interface KPIAlert {
  type: 'success' | 'warning' | 'danger' | 'info';
  title: string;
  message: string;
  value?: number;
  threshold?: number;
}

// Export & Report Models
export interface ExportRequest {
  type: 'excel' | 'pdf' | 'csv';
  data: 'tourism' | 'analysis' | 'forecast' | 'comparison';
  
  // Filters
  provinces?: string[];
  regions?: string[];
  years?: number[];
  months?: number[];
  
  // Options
  includeCharts: boolean;
  includeAnalysis: boolean;
  includeForecast: boolean;
  
  // Formatting
  template?: string;
  language: 'vi' | 'en';
}

// System Monitoring
export interface SystemMetrics {
  // Performance
  responseTime: number;
  throughput: number;
  errorRate: number;
  
  // Data Freshness
  lastDataUpdate: Date;
  dataQuality: number;
  
  // User Activity
  activeUsers: number;
  totalSessions: number;
  
  // System Health
  databaseStatus: 'healthy' | 'warning' | 'critical';
  apiStatus: 'healthy' | 'warning' | 'critical';
  
  // Alerts
  systemAlerts: SystemAlert[];
}

export interface SystemAlert {
  id: string;
  type: 'performance' | 'data' | 'security' | 'system';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  resolved: boolean;
}

// User Roles & Permissions
export interface UserRole {
  id: number;
  name: string;
  permissions: Permission[];
  description: string;
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description: string;
}

// Audit Log
export interface AuditLog {
  id: number;
  userId: number;
  username: string;
  action: string;
  resource: string;
  details: any;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  success: boolean;
}