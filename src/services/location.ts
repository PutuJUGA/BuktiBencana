import * as Location from 'expo-location';

export interface CapturedLocation {
    latitude: number;
    longitude: number;
    address: string;
}

export async function getCurrentLocationWithAddress(): Promise<CapturedLocation> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
        throw new Error('Izin lokasi ditolak. Aktifkan GPS untuk mengunci titik bukti bencana.');
    }

    const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
    });

    const { latitude, longitude } = position.coords;
    let address = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

    try {
        const geocoded = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (geocoded.length > 0) {
            const place = geocoded[0];
            const parts = [
                place.street,
                place.district,
                place.subregion || place.city,
                place.region,
            ].filter(Boolean);
            if (parts.length > 0) {
                address = parts.join(', ');
            }
        }
    } catch {
        // Tetap gunakan koordinat jika reverse geocoding offline
    }

    return { latitude, longitude, address };
}

export function formatIndonesianTimestamp(date: Date = new Date()): string {
    const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
    ];
    const day = String(date.getDate()).padStart(2, '0');
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${minutes} WIB`;
}