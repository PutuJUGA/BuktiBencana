import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Coordinates,
  detectActiveGeofences,
  GeofenceAlert,
} from '../utils/spatial';

interface UseLocationTrackingOptions {
  highPrecision?: boolean;
}

export function useLocationTracking(options: UseLocationTrackingOptions = {}) {
  const { highPrecision = true } = options;
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [activeGeofences, setActiveGeofences] = useState<GeofenceAlert[]>([]);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);

  const startTracking = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionGranted(false);
        setErrorMsg('Izin lokasi ditolak pengguna.');
        return;
      }

      setPermissionGranted(true);
      setErrorMsg(null);

      // Bersihkan subscription lama sebelum membuat yang baru (Zero Memory Leak)
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }

      // Adaptive distanceInterval: 5m saat mode presisi kamera/geofence, 20m saat hemat daya
      const distanceInterval = highPrecision ? 5 : 20;

      subscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: highPrecision
            ? Location.Accuracy.High
            : Location.Accuracy.Balanced,
          distanceInterval,
          timeInterval: 4000,
        },
        (position) => {
          const nextCoords: Coordinates = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setCoords(nextCoords);
          setActiveGeofences(detectActiveGeofences(nextCoords));
        }
      );
    } catch {
      setErrorMsg('Gagal mengaktifkan pelacakan GPS real-time.');
    }
  }, [highPrecision]);

  useEffect(() => {
    startTracking();

    // Cleanup wajib saat component unmount (Architect Audit Check 3: Zero Memory Leak)
    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
    };
  }, [startTracking]);

  return {
    coords,
    activeGeofences,
    permissionGranted,
    errorMsg,
    restartTracking: startTracking,
  };
}
