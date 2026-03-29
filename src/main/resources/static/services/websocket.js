import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { getToken } from './auth';

let stompClient = null;
const subscriptions = new Map();

export const connectWebSocket = (onConnected, onError) => {
  if (stompClient?.connected) return;

  stompClient = new Client({
    // 🔥 FIXED URL
    webSocketFactory: () => new SockJS('http://localhost:8080/ws'),

    connectHeaders: {
      Authorization: `Bearer ${getToken() || ''}`,
    },

    debug: (str) => console.log('[WS]', str),

    reconnectDelay: 5000,
  });

  stompClient.onConnect = () => {
    console.log('[WS] Connected');
    onConnected?.();
  };

  stompClient.onStompError = (frame) => {
    console.error('[WS ERROR]', frame);
    onError?.(frame);
  };

  stompClient.activate();
};

export const disconnectWebSocket = () => {
  subscriptions.forEach((sub) => sub.unsubscribe());
  subscriptions.clear();
  stompClient?.deactivate();
  stompClient = null;
};

export const subscribe = (topic, callback) => {
  if (!stompClient?.connected) return;

  const sub = stompClient.subscribe(topic, (msg) => {
    const data = JSON.parse(msg.body);
    callback(data);
  });

  subscriptions.set(topic, sub);
};

export const publish = (destination, body) => {
  if (!stompClient?.connected) return;

  stompClient.publish({
    destination,
    body: JSON.stringify(body),
  });
};

export const isConnected = () => stompClient?.connected ?? false;

/* Topics */
export const WS_TOPICS = {
  SOS_UPDATES:     (userId)   => `/topic/sos/${userId}`,
  DRIVER_SOS:      (driverId) => `/topic/driver/${driverId}/sos`,
  HOSPITAL_NOTIFY: (id)       => `/topic/hospital/${id}/notify`,
};

/* Publish endpoints */
export const WS_PUBLISH = {
  UPDATE_LOCATION: '/app/driver/location',
};