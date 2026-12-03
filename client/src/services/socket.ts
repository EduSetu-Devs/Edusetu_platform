import { io, type Socket } from 'socket.io-client';

let socket: Socket | null = null;

const SOCKET_URL =
  import.meta.env.VITE_BACKEND_URL ||
  (typeof window !== 'undefined' && window.location.origin ? window.location.origin : 'http://localhost:5000');

export type Unsubscribe = () => void;

/** Initialize and connect WebSocket using the HttpOnly session cookie. */
export const connectSocket = (): Socket => {
  if (socket && socket.connected) return socket;
  if (socket) socket.disconnect();

  socket = io(SOCKET_URL, {
    withCredentials: true,
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000
  });

  socket.on('connect', () => {
    console.log('[Socket Client] Connected to EduSetu Real-Time Engine (ID:', socket?.id, ')');
  });
  socket.on('connect_error', (err: Error) => {
    console.warn('[Socket Client] Connection Error:', err.message);
  });
  socket.on('disconnect', (reason: string) => {
    console.log('[Socket Client] Disconnected:', reason);
  });

  return socket;
};

/** Disconnect socket cleanly on logout */
export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('[Socket Client] Socket disconnected cleanly');
  }
};

/** Get active socket instance */
export const getSocket = (): Socket => {
  if (!socket) return connectSocket();
  return socket;
};

/** Subscribe to real-time incoming messages */
export const subscribeToMessages = <T = unknown>(callback: (message: T) => void): Unsubscribe => {
  const s = getSocket();
  if (!s) return () => {};
  s.on('message:new', callback as (payload: unknown) => void);
  return () => {
    s.off('message:new', callback as (payload: unknown) => void);
  };
};

export const subscribeToSocketReconnect = (callback: () => void): Unsubscribe => {
  const s = getSocket();
  if (!s) return () => {};
  s.on('connect', callback);
  return () => s.off('connect', callback);
};

/** Subscribe to real-time notifications */
export const subscribeToNotifications = <T = unknown>(callback: (notification: T) => void): Unsubscribe => {
  const s = getSocket();
  if (!s) return () => {};
  s.on('notification:new', callback as (payload: unknown) => void);
  return () => {
    s.off('notification:new', callback as (payload: unknown) => void);
  };
};

/** Subscribe to real-time teaching session events */
export const subscribeToSessionEvents = ({
  onStarted,
  onEnded
}: {
  onStarted?: () => void;
  onEnded?: () => void;
}): Unsubscribe => {
  const s = getSocket();
  if (!s) return () => {};
  if (onStarted) s.on('session:started', onStarted);
  if (onEnded) s.on('session:completed', onEnded);
  return () => {
    if (onStarted) s.off('session:started', onStarted);
    if (onEnded) s.off('session:completed', onEnded);
  };
};
