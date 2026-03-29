// Re-export everything from websocket for convenience
export * from './websocket';

/* Geolocation helper for driver location broadcasting */
export const startLocationBroadcast = (publish, interval = 5000) => {
  if (!navigator.geolocation) return null;

  const watchId = navigator.geolocation.watchPosition(
    (pos) => {
        publish('/app/driver/location', {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            driverId: localStorage.getItem('driverId') || 1,
        });
    },
    (err) => console.error('[GEO]', err),
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 2000 }
  );

  return () => navigator.geolocation.clearWatch(watchId);
};

/* Get current position as Promise */
export const getCurrentPosition = () =>
  new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
    })
  );
