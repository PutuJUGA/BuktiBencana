export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface HazardZone {
  id: string;
  name: string;
  hazardType: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  riskLevel: 'Waspada' | 'Siaga' | 'Awas';
}

// Formulasi Haversine: menghitung jarak lurus (meter) antar dua titik koordinat bumi
export function calculateHaversineMeters(pointA: Coordinates, pointB: Coordinates): number {
  const R = 6371000; // Radius rata-rata bumi dalam meter
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(pointB.latitude - pointA.latitude);
  const dLon = toRad(pointB.longitude - pointA.longitude);
  const lat1 = toRad(pointA.latitude);
  const lat2 = toRad(pointB.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

// Zona Geofencing Area Rawan Bencana (bisa ditambah/disesuaikan lokasi demo)
export const DISASTER_GEOFENCE_ZONES: HazardZone[] = [
  {
    id: 'zone-1',
    name: 'Zona Rawan Banjir & Luapan Sungai Brantas',
    hazardType: 'Banjir',
    latitude: -7.9212,
    longitude: 112.5993,
    radiusMeters: 800,
    riskLevel: 'Siaga',
  },
  {
    id: 'zone-2',
    name: 'Zona Rawan Longsor Tebing Dau - Batu',
    hazardType: 'Longsor',
    latitude: -7.9125,
    longitude: 112.5785,
    radiusMeters: 1000,
    riskLevel: 'Awas',
  },
];

export interface GeofenceAlert {
  zone: HazardZone;
  distanceMeters: number;
}

export function detectActiveGeofences(
  currentPos: Coordinates,
  zones: HazardZone[] = DISASTER_GEOFENCE_ZONES
): GeofenceAlert[] {
  return zones
    .map((zone) => ({
      zone,
      distanceMeters: calculateHaversineMeters(currentPos, {
        latitude: zone.latitude,
        longitude: zone.longitude,
      }),
    }))
    .filter((item) => item.distanceMeters <= item.zone.radiusMeters);
}
