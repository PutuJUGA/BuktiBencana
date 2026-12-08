import { Ionicons } from '@expo/vector-icons';
import { CameraType, CameraView, FlashMode, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';
import {
  DISASTER_CATEGORIES,
  DISASTER_SEVERITIES,
  DisasterCategory,
  DisasterSeverity,
} from '../../models/disaster';
import {
  CapturedLocation,
  formatIndonesianTimestamp,
  getCurrentLocationWithAddress,
} from '../../services/location';
import { useDisasterStore } from '../../store/useDisasterStore';

export default function CaptureEvidenceScreen() {
  const router = useRouter();
  const addReport = useDisasterStore((state) => state.addReport);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const viewShotRef = useRef<React.ComponentRef<typeof ViewShot>>(null);

  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('off');
  const [rawPhotoUri, setRawPhotoUri] = useState<string | null>(null);
  const [capturedTime, setCapturedTime] = useState<string>('');

  const [locationData, setLocationData] = useState<CapturedLocation | null>(null);
  const [loadingLocation, setLoadingLocation] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DisasterCategory>('Banjir');
  const [severity, setSeverity] = useState<DisasterSeverity>('Sedang');
  const [description, setDescription] = useState('');

  const refreshLocation = useCallback(async () => {
    setLoadingLocation(true);
    try {
      const loc = await getCurrentLocationWithAddress();
      setLocationData(loc);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membaca GPS';
      Alert.alert('GPS Tidak Aktif', msg);
    } finally {
      setLoadingLocation(false);
    }
  }, []);

  useEffect(() => {
    refreshLocation();
  }, [refreshLocation]);

  const handleTakePhoto = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.85 });
      if (!photo?.uri) return;
      setRawPhotoUri(photo.uri);
      setCapturedTime(formatIndonesianTimestamp(new Date()));
      if (!locationData) {
        await refreshLocation();
      }
    } catch {
      Alert.alert('Error Kamera', 'Gagal mengambil gambar dari kamera.');
    }
  };

  const handleRetake = () => {
    setRawPhotoUri(null);
  };

  const handleSaveEvidence = async () => {
    if (!rawPhotoUri) return;
    if (!locationData) {
      Alert.alert('Koordinat Belum Siap', 'Tunggu hingga lokasi GPS terkunci sebelum menyimpan.');
      return;
    }

    setSaving(true);
    try {
      const watermarkedUri = await viewShotRef.current?.capture?.();
      const finalUri = watermarkedUri || rawPhotoUri;

      await addReport(
        {
          title,
          category,
          severity,
          description,
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          address: locationData.address,
        },
        finalUri
      );

      setRawPhotoUri(null);
      setTitle('');
      setDescription('');
      router.navigate('/index');
    } catch {
      Alert.alert('Gagal Menyimpan', 'Terjadi kesalahan saat menyimpan bukti bencana.');
    } finally {
      setSaving(false);
    }
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#38BDF8" />
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Ionicons name="camera-outline" size={48} color="#38BDF8" />
        <Text style={styles.permTitle}>Izin Kamera Diperlukan</Text>
        <Text style={styles.permDesc}>
          Aplikasi membutuhkan kamera untuk mengambil bukti foto kejadian bencana secara langsung.
        </Text>
        <Pressable onPress={requestPermission} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Izinkan Akses Kamera</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (rawPhotoUri) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.topBar}>
          <Pressable onPress={handleRetake} style={styles.retakeBtn}>
            <Ionicons name="arrow-back" size={18} color="#F8FAFC" />
            <Text style={styles.retakeText}>Foto Ulang</Text>
          </Pressable>
          <Text style={styles.screenTitle}>Verifikasi Bukti</Text>
          <View style={{ width: 80 }} />
        </View>

        <ScrollView contentContainerStyle={styles.formScroll}>
          <ViewShot
            ref={viewShotRef}
            options={{ format: 'jpg', quality: 0.92 }}
            style={styles.watermarkWrapper}
          >
            <Image source={{ uri: rawPhotoUri }} style={styles.previewImage} contentFit="cover" />
            <View style={styles.watermarkOverlay}>
              <View style={styles.watermarkHeader}>
                <Text style={styles.watermarkBrand}>BUKTIBENCANA • GEOTAG VERIFIED</Text>
                <Text style={styles.watermarkCat}>{category.toUpperCase()}</Text>
              </View>
              <Text style={styles.watermarkLine}>Waktu: {capturedTime}</Text>
              <Text style={styles.watermarkLine}>
                GPS:{' '}
                {locationData
                  ? `${locationData.latitude.toFixed(6)}, ${locationData.longitude.toFixed(6)}`
                  : 'Mencari koordinat...'}
              </Text>
              <Text style={styles.watermarkLine} numberOfLines={2}>
                Lokasi: {locationData ? locationData.address : 'Memuat alamat...'}
              </Text>
            </View>
          </ViewShot>

          <Text style={styles.label}>Kategori Bencana</Text>
          <View style={styles.optionWrap}>
            {DISASTER_CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                style={[styles.optionChip, category === cat && styles.optionChipActive]}
              >
                <Text style={[styles.optionText, category === cat && styles.optionTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Tingkat Keparahan</Text>
          <View style={styles.optionWrap}>
            {DISASTER_SEVERITIES.map((sev) => (
              <Pressable
                key={sev}
                onPress={() => setSeverity(sev)}
                style={[styles.optionChip, severity === sev && styles.optionChipActive]}
              >
                <Text style={[styles.optionText, severity === sev && styles.optionTextActive]}>
                  {sev}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Judul Kejadian</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={`Contoh: ${category} di Jalan Utama`}
            placeholderTextColor="#64748B"
            style={styles.input}
          />

          <Text style={styles.label}>Keterangan Singkat</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Jelaskan kondisi lapangan atau kerusakan yang terjadi..."
            placeholderTextColor="#64748B"
            multiline
            numberOfLines={3}
            style={[styles.input, styles.textArea]}
          />

          <Pressable
            onPress={handleSaveEvidence}
            disabled={saving}
            style={[styles.saveBtn, saving && { opacity: 0.6 }]}
          >
            {saving ? (
              <ActivityIndicator color="#0F172A" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#0F172A" />
                <Text style={styles.saveBtnText}>Simpan Bukti Ber-Watermark</Text>
              </>
            )}
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          flash={flash}
        />

        <View style={styles.cameraOverlay} pointerEvents="box-none">
          <View style={styles.gpsBanner}>
            <Ionicons
              name={locationData ? 'location' : 'sync'}
              size={16}
              color={locationData ? '#10B981' : '#F59E0B'}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.gpsCoord}>
                {loadingLocation
                  ? 'Mengunci sinyal satelit GPS...'
                  : locationData
                    ? `${locationData.latitude.toFixed(6)}, ${locationData.longitude.toFixed(6)}`
                    : 'GPS belum terkunci'}
              </Text>
              {locationData && (
                <Text style={styles.gpsAddress} numberOfLines={1}>
                  {locationData.address}
                </Text>
              )}
            </View>
            <Pressable onPress={refreshLocation} style={styles.refreshGpsBtn}>
              <Ionicons name="refresh" size={16} color="#F8FAFC" />
            </Pressable>
          </View>

          <View style={styles.cameraControls}>
            <Pressable
              onPress={() => setFlash((prev) => (prev === 'off' ? 'on' : 'off'))}
              style={styles.iconCircle}
            >
              <Ionicons
                name={flash === 'on' ? 'flash' : 'flash-off'}
                size={22}
                color="#F8FAFC"
              />
            </Pressable>

            <Pressable onPress={handleTakePhoto} style={styles.shutterOuter}>
              <View style={styles.shutterInner} />
            </Pressable>

            <Pressable
              onPress={() => setFacing((prev) => (prev === 'back' ? 'front' : 'back'))}
              style={styles.iconCircle}
            >
              <Ionicons name="camera-reverse-outline" size={24} color="#F8FAFC" />
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  permTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
    marginTop: 14,
  },
  permDesc: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  primaryBtn: {
    backgroundColor: '#38BDF8',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryBtnText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  cameraContainer: {
    flex: 1,
    margin: 12,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000',
  },
  cameraOverlay: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    justifyContent: 'space-between',
    padding: 16,
    zIndex: 10,
  },
  gpsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    padding: 12,
    borderRadius: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.25)',
  },
  gpsCoord: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  gpsAddress: {
    color: '#CBD5E1',
    fontSize: 11,
    marginTop: 2,
  },
  refreshGpsBtn: {
    padding: 6,
    backgroundColor: '#1E293B',
    borderRadius: 8,
  },
  cameraControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 12,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#38BDF8',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  retakeText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
  },
  screenTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
  },
  formScroll: {
    padding: 16,
    paddingBottom: 36,
  },
  watermarkWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#000',
    marginBottom: 16,
  },
  previewImage: {
    width: '100%',
    height: 300,
  },
  watermarkOverlay: {
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#38BDF8',
  },
  watermarkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  watermarkBrand: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '800',
  },
  watermarkCat: {
    color: '#FBBF24',
    fontSize: 10,
    fontWeight: '800',
  },
  watermarkLine: {
    color: '#F8FAFC',
    fontSize: 11,
    lineHeight: 16,
  },
  label: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 10,
  },
  optionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  optionChipActive: {
    backgroundColor: '#38BDF8',
    borderColor: '#38BDF8',
  },
  optionText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  optionTextActive: {
    color: '#0F172A',
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#F8FAFC',
    fontSize: 13,
  },
  textArea: {
    minHeight: 76,
    textAlignVertical: 'top',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#38BDF8',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 20,
    gap: 8,
  },
  saveBtnText: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
});

