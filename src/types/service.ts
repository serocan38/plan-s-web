import type { GroundLocation, Satellite, TLE } from './satellite';

// ============================================
// DTOs (Data Transfer Objects)
// ============================================

export interface CreateSatelliteDto {
  noradId: string;
  name: string;
  tle?: TLE;
}

export interface UpdateSatelliteDto {
  name: string;
}

// ============================================
// API Response Types
// ============================================

export interface SatellitesResponse {
  satellites: Satellite[];
}

export interface CatalogResponse {
  satellites: Array<{
    noradId: string;
    name: string;
    tle: TLE;
  }>;
  count: number;
  search?: string;
}

export interface PassInfo {
  aos: string;
  tca: string;
  los: string;
  maxElevation: number;
  duration: number;
  azimuthAos: number;
  azimuthTca: number;
  azimuthLos: number;
  range: number;
}

export interface NextPassResponse {
  noradId: string;
  groundLocation: GroundLocation;
  startTime: string;
  minElevation: number;
  pass: PassInfo | null;
}

export interface PredictPassesResponse {
  noradId: string;
  groundLocation: GroundLocation;
  startTime: string;
  minElevation: number;
  passes: PassInfo[];
}

export interface SatellitePositionResponse {
  noradId: string;
  time: string;
  position: {
    latitude: number;
    longitude: number;
    altitude: number;
    velocity: {
      x: number;
      y: number;
      z: number;
    };
  };
}

export interface RefreshTLEResponse {
  success: boolean;
  satellite: Satellite;
  message?: string;
}
