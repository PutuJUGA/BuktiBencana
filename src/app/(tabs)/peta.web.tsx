import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORY_COLORS } from '../../models/disaster';
import { useDisasterStore } from '../../store/useDisasterStore';
import { DISASTER_GEOFENCE_ZONES } from '../../utils/spatial';

export default function DisasterMapWebPreview() {
  const router = useRouter();
  const reports = useDisasterStore((state) => state.reports);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Peta Spasial & Geofencing</Text>
        <Text style={styles.subtitle}>
          Mode Preview Browser • Peta native aktif penuh saat di-install di Android/iOS
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.noticeBox}>
          <Ionicons name="map-outline" size={22} color="#38BDF8" />
          <Text style={styles.noticeText}>
            Peta interaktif react-native-maps aktif saat dibuka di HP. Berikut ringkasan zona geofencing dan titik bukti yang tersimpan:
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Zona Geofencing Aktif ({DISASTER_GEOFENCE_ZONES.length})</Text>
        {DISASTER_GEOFENCE_ZONES.map((zone) => (
          <View key={zone.id} style={styles.card}>
            <Text style={styles.zoneTitle}>{zone.name}</Text>
            <Text style={styles.meta}>
              Status: {zone.riskLevel} • Radius: {zone.radiusMeters} m ({zone.latitude.toFixed(4)}, {zone.longitude.toFixed(4)})
            </Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Titik Laporan Terpetakan ({reports.length})</Text>
        {reports.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => router.push(`/detail/${item.id}` as never)}
            style={styles.card}
          >
            <Text style={[styles.catText, { color: CATEGORY_COLORS[item.category] }]}>
              {item.category} • {item.severity}
            </Text>
            <Text style={styles.zoneTitle}>{item.title}</Text>
            <Text style={styles.meta}>{item.address}</Text>
            <Text style={styles.meta}>
              GPS: {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: { paddingHorizontal: 16, paddingVertical: 12 },
  title: { fontSize: 20, fontWeight: '800', color: '#F8FAFC' },
  subtitle: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  content: { padding: 16, gap: 10 },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    padding: 12,
    borderRadius: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  noticeText: { flex: 1, color: '#CBD5E1', fontSize: 12, lineHeight: 18 },
  sectionTitle: { color: '#E2E8F0', fontSize: 14, fontWeight: '700', marginTop: 8 },
  card: {
    backgroundColor: '#1E293B',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 4,
  },
  catText: { fontSize: 11, fontWeight: '800' },
  zoneTitle: { color: '#F8FAFC', fontSize: 14, fontWeight: '700' },
  meta: { color: '#94A3B8', fontSize: 12 },
});
