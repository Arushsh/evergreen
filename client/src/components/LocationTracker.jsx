import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const LocationTracker = () => {
  const { user } = useAuth();

  useEffect(() => {
    let watchId = null;
    let lastUpdate = 0;
    const UPDATE_INTERVAL = 5000; // Update every 5 seconds as requested

    if (user && user.role === 'engineer' && user.isOnline) {
      console.log('Background location tracking started for:', user.name);
      
      watchId = navigator.geolocation.watchPosition(
        async (position) => {
          const now = Date.now();
          if (now - lastUpdate >= UPDATE_INTERVAL) {
            try {
              const { latitude, longitude } = position.coords;
              await api.patch('/auth/location', { lat: latitude, lng: longitude });
              lastUpdate = now;
              console.log('Live location reported:', latitude, longitude);
            } catch (err) {
              console.error('Location reporting failed:', err);
            }
          }
        },
        (error) => {
          console.error('Geolocation error:', error);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 10000,
          timeout: 5000
        }
      );
    }

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        console.log('Background location tracking stopped');
      }
    };
  }, [user]);

  return null; // This is a background service component
};

export default LocationTracker;
