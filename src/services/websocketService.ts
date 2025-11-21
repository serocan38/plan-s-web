import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';
import type { Satellite } from '../types/satellite';
import type { EventCallback } from '../types/websocket';

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<EventCallback>> = new Map();

  connect(url: string = 'http://localhost:3000'): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(url, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected:', this.socket?.id);
      this.subscribeToSatellites();
    });

    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error(' WebSocket connection error:', error);
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('WebSocket reconnected after', attemptNumber, 'attempts');
      this.subscribeToSatellites();
    });

    this.socket.on('satellite:updated', (satellite: Satellite) => {
      console.log('WS Event: satellite:updated', satellite);
      this.emit('satellite:updated', satellite);
    });

    this.socket.on('satellite:deleted', (satelliteId: string) => {
      console.log('WS Event: satellite:deleted', satelliteId);
      this.emit('satellite:deleted', satelliteId);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.unsubscribeFromSatellites();
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
      console.log('WebSocket disconnected');
    }
  }

  subscribeToSatellites(): void {
    if (this.socket?.connected) {
      this.socket.emit('subscribe:satellites');
      console.log('Subscribed to satellite updates');
    }
  }

  unsubscribeFromSatellites(): void {
    if (this.socket?.connected) {
      this.socket.emit('unsubscribe:satellites');
      console.log('Unsubscribed from satellite updates');
    }
  }

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)?.add(callback);
  }

  off(event: string, callback: EventCallback): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  private emit(event: string, data: unknown): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}

const websocketService = new WebSocketService();
export default websocketService;
