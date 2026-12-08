import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CATEGORY_COLORS, DisasterReport, SEVERITY_COLORS } from '../models/disaster';
import { formatDistance } from '../utils/spatial';

interface ReportCardProps {
  report: DisasterReport;
  distanceMeters?: number | null;
  onPress: () => void;
}

// Dibungkus React.memo untuk mematuhi 16-Millisecond Mandate (60 FPS)
export const ReportCard = React.memo(function ReportCard({
  report,
  distanceMeters,
  onPress,
}: ReportCardProps) {
  const categoryColor = CATEGORY_COLORS[report.category];
  const severityColor = SEVERITY_COLORS[report.severity];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <Image source={{ uri: report.photoUri }} style={styles.thumbnail} contentFit="cover" />

      <View style={styles.content}>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: `${categoryColor}25`, borderColor: categoryColor }]}>
            <Text style={[styles.badgeText, { color: categoryColor }]}>{report.category}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: `${severityColor}20`, borderColor: severityColor }]}>
            <Text style={[styles.badgeText, { color: severityColor }]}>{report.severity}</Text>
          </View>
          {typeof distanceMeters === 'number' && (
            <View style={styles.distanceBadge}>
              <Text style={styles.distanceText}>{formatDistance(distanceMeters)}</Text>
            </View>
          )}
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {report.title}
        </Text>

        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={13} color="#94A3B8" />
          <Text style={styles.metaText} numberOfLines={1}>
            {report.address}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={13} color="#94A3B8" />
          <Text style={styles.metaText}>{report.formattedTime}</Text>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 12,
  },
  cardPressed: {
    opacity: 0.85,
  },
  thumbnail: {
    width: 88,
    height: 88,
    borderRadius: 10,
    backgroundColor: '#0F172A',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  distanceBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  distanceText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#38BDF8',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#94A3B8',
    flex: 1,
  },
});
