// .NET Core API Response Models
export interface ApiResponse<T = any> {
  success?: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  statusCode?: number;
  
  // Alternative .NET Core formats
  isSuccess?: boolean;
  result?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: UserInfo;
  expiresAt: string;
  isSuccess: boolean;
  message?: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  fullName?: string;
  phoneNumber?: string;
}

export interface UserInfo {
  id: string;
  username: string;
  email: string;
  fullName?: string;
  role: string;
  permissions: string[];
  avatar?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface TourismDataDto {
  id: string;
  provinceName: string;
  regionName: string;
  year: number;
  month: number;
  internationalVisitors: number;
  domesticVisitors: number;
  totalVisitors: number;
  revenue: number;
  growthRate: number;
  marketShare: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProvinceStatsDto {
  id: string;
  provinceName: string;
  regionName: string;
  totalVisitors: number;
  internationalVisitors: number;
  domesticVisitors: number;
  revenue: number;
  growthRate: number;
  marketShare: number;
  ranking: number;
}

export interface RegionStatsDto {
  regionName: string;
  totalVisitors: number;
  provinceCount: number;
  marketShare: number;
  growthRate: number;
  topProvinces: string[];
}

export interface DashboardKpiDto {
  totalVisitors: number;
  internationalVisitors: number;
  domesticVisitors: number;
  totalRevenue: number;
  yearOverYearGrowth: number;
  topRegionShare: number;
  lastUpdated: string;
}

export interface ForecastDto {
  id: string;
  provinceName: string;
  year: number;
  month: number;
  predictedVisitors: number;
  confidenceLevel: number;
  factors: string[];
  createdAt: string;
  generatedBy: 'AI' | 'Manual';
}

export interface GeminiAnalysisDto {
  id: string;
  query: string;
  response: string;
  insights: string[];
  recommendations: string[];
  confidence: number;
  createdAt: string;
}