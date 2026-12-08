import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker, Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocationTracking } from '../../hooks/useLocationTracking';
import { CATEGORY_COLORS, DisasterReport } from '../../models/disaster';
import { useDisasterStore } from '../../store/useDisasterStore';
import {
  calculateHaversineMeters,
  DISASTER_GEOFENCE_ZONES,
  formatDistance,
} from '../../utils/spatial';

const DEFAULT_REGION: Region = {
  latitude: -7.9212,
  longitude: 112.5993,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function DisasterMapScreen() {
  const router = useRouter();
  const reports = useDisasterStore((state) => state.reports);
  const { coords, activeGeofences } = useLocationTracking({ highPrecision: true });
  const [selectedReport, setSelectedReport] = useState<DisasterReport | null>(null);

  const initialRegion = useMemo<Region>(() => {
    if (reports.length > 0) {
      return {
        latitude: reports[0].latitude,
        longitude: reports[0].longitude,
        latitudeDelta: 0.04,
        longitudeDelta: 0.04,
      };
    }
    if (coords) {
      return {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.04,
        longitudeDelta: 0.04,
      };
    }
    return DEFAULT_REGION;
  }, [reports, coords]);

  const selectedDistance = useMemo(() => {
    if (!selectedReport || !coords) return null;
    return calculateHaversineMeters(coords, {
      latitude: selectedReport.latitude,
      longitude: selectedReport.longitude,
    });
  }, [selectedReport, coords]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Peta Spasial & Geofencing</Text>
          <Text style={styles.subtitle}>
            {reports.length} titik bukti • {DISASTER_GEOFENCE_ZONES.length} zona rawan aktif
          </Text>
        </View>
      </View>

      {activeGeofences.length > 0 && (
        <View style={styles.zoneBanner}>
          <Ionicons name="alert-circle" size={16} color="#FCA5A5" />
          <Text style={styles.zoneBannerText} numberOfLines={1}>
            Masuk Radius Geofence: {activeGeofences[0].zone.name}
          </Text>
        </View>
      )}

      <View style={styles.mapWrapper}>
        <MapView
          style={styles.map}
          initialRegion={initialRegion}
          showsUserLocation
          showsMyLocationButton
        >
          {DISASTER_GEOFENCE_ZONES.map((zone) => (
            <Circle
              key={zone.id}
              center={{ latitude: zone.latitude, longitude: zone.longitude }}
              radius={zone.radiusMeters}
              strokeWidth={2}
              strokeColor="rgba(239, 68, 68, 0.85)"
              fillColor="rgba(239, 68, 68, 0.18)"
            />
          ))}

          {reports.map((item) => (
            <Marker
              key={item.id}
              coordinate={{ latitude: item.latitude, longitude: item.longitude }}
              pinColor={CATEGORY_COLORS[item.category]}
              title={item.title}
              description={item.address}
              onPress={() => setSelectedReport(item)}
            />
          ))}
        </MapView>

        {selectedReport && (
          <View style={styles.previewCard}>
            <Image
              source={{ uri: selectedReport.photoUri }}
              style={styles.previewThumb}
              contentFit="cover"
            />
            <View style={styles.previewContent}>
              <View style={styles.previewTop}>
                <Text
                  style={[
                    styles.previewCat,
                    { color: CATEGORY_COLORS[selectedReport.category] },
                  ]}
                >
                  {selectedReport.category} • {selectedReport.severity}
                  {typeof selectedDistance === 'number'
                    ? ` (${formatDistance(selectedDistance)})`
                    : ''}
                </Text>
                <Pressable onPress={() => setSelectedReport(null)}>
                  <Ionicons name="close" size={18} color="#94A3B8" />
                </Pressable>
              </View>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {selectedReport.title}
              </Text>
              <Text style={styles.previewAddress} numberOfLines={1}>
                {selectedReport.address}
              </Text>
              <Pressable
                onPress={() => router.push(`/detail/${selectedReport.id}` as never)}
                style={styles.detailLinkBtn}
              >
                <Text style={styles.detailLinkText}>Buka Detail Bukti</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  subtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  zoneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
  },
  zoneBannerText: {
    color: '#FECACA',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  mapWrapper: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  previewCard: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  previewThumb: {
    width: 82,
    height: 82,
    borderRadius: 10,
  },
  previewContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  previewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewCat: {
    fontSize: 11,
    fontWeight: '800',
    flex: 1,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  previewAddress: {
    fontSize: 11,
    color: '#94A3B8',
  },
  detailLinkBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#38BDF8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginTop: 4,
  },
  detailLinkText: {
    color: '#0F172A',
    fontSize: 11,
    fontWeight: '700',
  },
});
