import * as satellite from 'satellite.js';
import type { SatellitePosition, TLE } from '../types/satellite';

export function calculateSatellitePosition(tle: TLE, date: Date): SatellitePosition | null {
  try {
    const satrec = satellite.twoline2satrec(tle.line1, tle.line2);
    const positionAndVelocity = satellite.propagate(satrec, date);

    if (!positionAndVelocity || typeof positionAndVelocity.position === 'boolean') {
      return null;
    }

    const positionEci = positionAndVelocity.position as satellite.EciVec3<number>;
    const gmst = satellite.gstime(date);
    const positionGd = satellite.eciToGeodetic(positionEci, gmst);

    return {
      latitude: satellite.degreesLat(positionGd.latitude),
      longitude: satellite.degreesLong(positionGd.longitude),
      altitude: positionGd.height,
    };
  } catch (error) {
    console.error('Error occurred while calculating satellite position:', error);
    return null;
  }
}

export function checkTLEFreshness(tle: TLE): {
  isStale: boolean;
  daysFromEpoch: number;
} {
  const now = new Date();
  const epochTime = tle.epoch.getTime();
  const nowTime = now.getTime();
  const diffMs = Math.abs(nowTime - epochTime);
  const daysFromEpoch = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  return {
    isStale: daysFromEpoch > 7,
    daysFromEpoch,
  };
}
