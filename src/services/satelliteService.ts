import type { GroundLocation, Satellite, TLE } from '../types/satellite';
import type {
  CatalogResponse,
  CreateSatelliteDto,
  NextPassResponse,
  PredictPassesResponse,
  SatellitePositionResponse,
  SatellitesResponse,
  UpdateSatelliteDto,
} from '../types/service';
import apiClient from './api';

class SatelliteService {
  async getAllSatellites(): Promise<Satellite[]> {
    const response = await apiClient.get<SatellitesResponse>('/satellites');
    return response.data.satellites.map((sat) => ({
      ...sat,
      tle: {
        ...sat.tle,
        epoch: new Date(sat.tle.epoch),
      },
      createdAt: new Date(sat.createdAt),
      updatedAt: new Date(sat.updatedAt),
    }));
  }

  async getSatelliteById(id: string): Promise<Satellite> {
    const response = await apiClient.get<Satellite>(`/satellites/${id}`);
    return {
      ...response.data,
      tle: {
        ...response.data.tle,
        epoch: new Date(response.data.tle.epoch),
      },
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
    };
  }

  async createSatellite(data: CreateSatelliteDto): Promise<Satellite> {
    const response = await apiClient.post<Satellite>('/satellites', data);
    return {
      ...response.data,
      tle: {
        ...response.data.tle,
        epoch: new Date(response.data.tle.epoch),
      },
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
    };
  }

  async updateSatellite(id: string, data: UpdateSatelliteDto): Promise<Satellite> {
    const response = await apiClient.put<Satellite>(`/satellites/${id}`, data);
    return {
      ...response.data,
      tle: {
        ...response.data.tle,
        epoch: new Date(response.data.tle.epoch),
      },
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
    };
  }

  async refreshSatelliteTLE(id: string): Promise<Satellite> {
    const response = await apiClient.post<Satellite>(`/satellites/${id}/refresh`);
    return {
      ...response.data,
      tle: {
        ...response.data.tle,
        epoch: new Date(response.data.tle.epoch),
      },
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
    };
  }

  async deleteSatellite(id: string): Promise<void> {
    await apiClient.delete(`/satellites/${id}`);
  }

  async searchCatalog(search?: string, limit: number = 50): Promise<CatalogResponse> {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    params.append('limit', limit.toString());

    const response = await apiClient.get<CatalogResponse>(`/catalog?${params.toString()}`);
    return {
      ...response.data,
      satellites: response.data.satellites.map((sat) => ({
        ...sat,
        tle: {
          ...sat.tle,
          epoch: new Date(sat.tle.epoch),
        },
      })),
    };
  }

  async getNextPass(params: {
    noradId: string;
    groundLocation: GroundLocation;
    minElevation?: number;
    searchHours?: number;
    tle?: TLE;
    startTime?: Date;
  }): Promise<NextPassResponse> {
    const response = await apiClient.post<NextPassResponse>('/passes/next', {
      ...params,
      startTime: params.startTime?.toISOString(),
    });
    return response.data;
  }

  async predictPasses(params: {
    noradId: string;
    groundLocation: GroundLocation;
    maxPasses?: number;
    minElevation?: number;
    searchHours?: number;
    tle?: TLE;
    startTime?: Date;
  }): Promise<PredictPassesResponse> {
    const response = await apiClient.post<PredictPassesResponse>('/passes/predict', {
      ...params,
      startTime: params.startTime?.toISOString(),
    });
    return response.data;
  }

  async getSatellitePosition(params: {
    noradId: string;
    time?: Date;
    tle?: TLE;
  }): Promise<SatellitePositionResponse> {
    const response = await apiClient.post<SatellitePositionResponse>('/passes/position', {
      ...params,
      time: params.time?.toISOString(),
    });
    return response.data;
  }
}

const satelliteService = new SatelliteService();
export default satelliteService;
