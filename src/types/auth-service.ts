import type { User } from './auth';

// ============================================
// Auth Service Types
// ============================================

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface MessageResponse {
  message: string;
}

export interface TokenResponse {
  token: string;
  expiresIn?: number;
}

export interface RefreshTokenResponse {
  token: string;
  refreshToken: string;
}
