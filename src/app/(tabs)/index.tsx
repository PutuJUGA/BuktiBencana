import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { of, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { ReportCard } from '../../components/ReportCard';
import { useLocationTracking } from '../../hooks/useLocationTracking';
import { DISASTER_CATEGORIES, DisasterCategory } from '../../models/disaster';
import {
  getSecureReporterProfile,
  ReporterProfile,
  saveSecureReporterProfile,
} from '../../services/secureIdentity';
import { useDisasterStore } from '../../store/useDisasterStore';
import { calculateHaversineMeters } from '../../utils/spatial';

export default function HomeScreen() {
  const router = useRouter();
  const reports = useDisasterStore((state) => state.reports);
  const selectedCategory = useDisasterStore((state) => state.selectedCategory);
  const searchQuery = useDisasterStore((state) => state.searchQuery);
  const setSelectedCategory = useDisasterStore((state) => state.setSelectedCategory);
  const setSearchQuery = useDisasterStore((state) => state.setSearchQuery);

  const { coords, activeGeofences } = useLocationTracking({ highPrecision: false });

  const [rawSearch, setRawSearch] = useState(searchQuery);
  const searchSubject = useRef(new Subject<string>()).current;

  const [reporter, setReporter] = useState<ReporterProfile | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [inputName, setInputName] = useState('');
  const [inputNik, setInputNik] = useState('');

  useEffect(() => {
    getSecureReporterProfile().then((saved) => {
      if (saved) {
        setReporter(saved);
        setInputName(saved.fullName);
        setInputNik(saved.nik);
      }
    });
  }, []);

  // RxJS Pipeline lengkap: debounceTime -> distinctUntilChanged -> switchMap
  useEffect(() => {
    const subscription = searchSubject
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        switchMap((term) => of(term.trim()))
      )
      .subscribe((cleanQuery) => setSearchQuery(cleanQuery));

    return () => subscription.unsubscribe();
  }, [searchSubject, setSearchQuery]);

  const handleSearchChange = useCallback(
    (text: string) => {
      setRawSearch(text);
      searchSubject.next(text);
    },
    [searchSubject]
  );

  const handleSaveIdentity = async () => {
    if (!inputName.trim() || inputNik.trim().length < 6) {
      Alert.alert('Data Tidak Lengkap', 'Masukkan nama lengkap dan NIK/ID relawan minimal 6 digit.');
      return;
    }
    const profile: ReporterProfile = {
      fullName: inputName.trim(),
      nik: inputNik.trim(),
      role: 'Relawan Siaga Bencana',
    };
    await saveSecureReporterProfile(profile);
    setReporter(profile);
    setModalVisible(false);
    Alert.alert('Terenkripsi', 'Identitas pelapor disimpan aman di SecureStore perangkat.');
  };

  const filteredReports = useMemo(() => {
    return reports.filter((item) => {
      const matchCategory =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [reports, selectedCategory, searchQuery]);

  const severeCount = useMemo(
    () => reports.filter((item) => item.severity === 'Berat').length,
    [reports]
  );

  const categories: (DisasterCategory | 'Semua')[] = ['Semua', ...DISASTER_CATEGORIES];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.appTitle}>BuktiBencana</Text>
          <Text style={styles.appSubtitle}>SDG 11 • Civic Disaster Mitigation</Text>
        </View>

        <Pressable
          onPress={() => setModalVisible(true)}
          style={styles.vaultBtn}
        >
          <Ionicons
            name={reporter ? 'lock-closed' : 'person-add-outline'}
            size={16}
            color="#38BDF8"
          />
          <Text style={styles.vaultBtnText} numberOfLines={1}>
            {reporter ? reporter.fullName.split(' ')[0] : 'ID Pelapor'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.navigate('/lapor')}
          style={styles.quickCaptureBtn}
        >
          <Ionicons name="camera" size={18} color="#0F172A" />
          <Text style={styles.quickCaptureText}>Rekam</Text>
        </Pressable>
      </View>

      {activeGeofences.length > 0 && (
        <View style={styles.geofenceAlert}>
          <Ionicons name="warning" size={18} color="#FBBF24" />
          <Text style={styles.geofenceAlertText} numberOfLines={2}>
            PERINGATAN GEOFENCE ({activeGeofences[0].zone.riskLevel}): Anda berada di{' '}
            {activeGeofences[0].zone.name}
          </Text>
        </View>
      )}

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{reports.length}</Text>
          <Text style={styles.statLabel}>Total Bukti</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: '#EF4444' }]}>{severeCount}</Text>
          <Text style={styles.statLabel}>Dampak Berat</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: '#10B981' }]}>
            {reporter ? 'AMANAH' : 'GUEST'}
          </Text>
          <Text style={styles.statLabel}>SecureStore ID</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color="#64748B" />
        <TextInput
          value={rawSearch}
          onChangeText={handleSearchChange}
          placeholder="Cari judul kejadian atau alamat lokasi..."
          placeholderTextColor="#64748B"
          style={styles.searchInput}
        />
        {rawSearch.length > 0 && (
          <Pressable onPress={() => handleSearchChange('')}>
            <Ionicons name="close-circle" size={18} color="#64748B" />
          </Pressable>
        )}
      </View>

      <View style={styles.filterWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredReports}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const dist = coords
            ? calculateHaversineMeters(coords, {
                latitude: item.latitude,
                longitude: item.longitude,
              })
            : null;
          return (
            <ReportCard
              report={item}
              distanceMeters={dist}
              onPress={() => router.push(`/detail/${item.id}` as never)}
            />
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="document-text-outline" size={44} color="#475569" />
            <Text style={styles.emptyTitle}>Belum Ada Bukti Tersimpan</Text>
            <Text style={styles.emptyDesc}>
              Ambil foto kejadian bencana dengan kamera untuk mengunci waktu dan koordinat GPS secara otomatis.
            </Text>
            <Pressable
              onPress={() => router.navigate('/lapor')}
              style={styles.emptyBtn}
            >
              <Text style={styles.emptyBtnText}>Ambil Bukti Sekarang</Text>
            </Pressable>
          </View>
        }
      />

      <Modal visible={modalVisible} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Identitas Pelapor (SecureStore)</Text>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </Pressable>
            </View>
            <Text style={styles.modalDesc}>
              Data disimpan terenkripsi menggunakan hardware-backed SecureStore sebagai bukti akuntabilitas laporan.
            </Text>

            <Text style={styles.modalLabel}>Nama Lengkap Relawan / Warga</Text>
            <TextInput
              value={inputName}
              onChangeText={setInputName}
              placeholder="Contoh: Ahmad Fauzi"
              placeholderTextColor="#64748B"
              style={styles.modalInput}
            />

            <Text style={styles.modalLabel}>NIK / Nomor Identitas</Text>
            <TextInput
              value={inputNik}
              onChangeText={setInputNik}
              placeholder="Masukkan 16 digit NIK"
              placeholderTextColor="#64748B"
              keyboardType="numeric"
              style={styles.modalInput}
            />

            <Pressable onPress={handleSaveIdentity} style={styles.modalSaveBtn}>
              <Ionicons name="shield-checkmark" size={18} color="#0F172A" />
              <Text style={styles.modalSaveText}>Simpan Terenkripsi</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 8,
  },
  appTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  appSubtitle: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  vaultBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 5,
    maxWidth: 110,
  },
  vaultBtnText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '600',
  },
  quickCaptureBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#38BDF8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 5,
  },
  quickCaptureText: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 13,
  },
  geofenceAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: '#F59E0B',
    borderWidth: 1,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 10,
    borderRadius: 10,
    gap: 8,
  },
  geofenceAlertText: {
    flex: 1,
    color: '#FDE68A',
    fontSize: 11,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  statLabel: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    marginHorizontal: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 13,
  },
  filterWrapper: {
    marginTop: 12,
    marginBottom: 8,
  },
  filterList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipActive: {
    backgroundColor: '#38BDF8',
    borderColor: '#38BDF8',
  },
  chipText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#0F172A',
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 24,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E2E8F0',
    marginTop: 12,
  },
  emptyDesc: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  emptyBtn: {
    marginTop: 16,
    backgroundColor: '#38BDF8',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyBtnText: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 13,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  modalDesc: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 6,
    marginBottom: 14,
    lineHeight: 18,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E2E8F0',
    marginBottom: 6,
    marginTop: 8,
  },
  modalInput: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#F8FAFC',
    fontSize: 13,
  },
  modalSaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#38BDF8',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 18,
    gap: 8,
  },
  modalSaveText: {
    color: '#0F172A',
    fontWeight: '800',
    fontSize: 13,
  },
});
