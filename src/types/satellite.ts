export interface TLE {
  line1: string;
  line2: string;
  epoch: Date;
}

export interface Satellite {
  id: string;
  noradId: string;
  name: string;
  tle: TLE;
  userId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SatellitePosition {
  latitude: number;
  longitude: number;
  altitude: number;
  velocity?: {
    x: number;
    y: number;
    z: number;
  };
}

export interface SatellitePass {
  aos: Date;
  tca: Date;
  los: Date;
  maxElevation: number;
  duration: number;
  azimuthAos: number;
  azimuthTca: number;
  azimuthLos: number;
  range: number;
}

export interface GroundLocation {
  latitude: number;
  longitude: number;
  altitude?: number;
}
