import type { Satellite, SatellitePosition } from './satellite';

// ============================================
// WebSocket Service Types
// ============================================

export type EventCallback<T = unknown> = (data: T) => void;

export interface WebSocketConfig {
  url: string;
  transports?: ('websocket' | 'polling')[];
  reconnection?: boolean;
  reconnectionDelay?: number;
  reconnectionDelayMax?: number;
  reconnectionAttempts?: number;
}

export interface SatelliteUpdateEvent {
  satellite: Satellite;
  position?: SatellitePosition;
  timestamp: Date;
}

export interface ConnectionEvent {
  connected: boolean;
  socketId?: string;
  timestamp: Date;
}

export interface ErrorEvent {
  error: string;
  code?: string;
  timestamp: Date;
}
