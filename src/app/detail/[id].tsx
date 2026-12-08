import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    Alert,
    Pressable,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { CATEGORY_COLORS, SEVERITY_COLORS } from '../../models/disaster';
import { useDisasterStore } from '../../store/useDisasterStore';

export default function ReportDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const report = useDisasterStore((state) => state.reports.find((item) => item.id === id));
    const removeReport = useDisasterStore((state) => state.removeReport);

    if (!report) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Data bukti bencana tidak ditemukan.</Text>
                <Pressable onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={styles.backBtnText}>Kembali</Text>
                </Pressable>
            </View>
        );
    }

    const handleShare = async () => {
        await Share.share({
            message:
                `[BUKTI BENCANA]\n` +
                `Judul: ${report.title}\n` +
                `Kategori: ${report.category} (${report.severity})\n` +
                `Waktu: ${report.formattedTime}\n` +
                `Koordinat: ${report.latitude.toFixed(6)}, ${report.longitude.toFixed(6)}\n` +
                `Lokasi: ${report.address}\n` +
                `Keterangan: ${report.description}`,
        });
    };

    const handleDelete = () => {
        Alert.alert(
            'Hapus Bukti Bencana',
            'Foto ber-watermark dan catatan lokasi ini akan dihapus permanen. Lanjutkan?',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus',
                    style: 'destructive',
                    onPress: async () => {
                        await removeReport(report.id);
                        router.back();
                    },
                },
            ]
        );
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Image source={{ uri: report.photoUri }} style={styles.fullImage} contentFit="cover" />

            <View style={styles.badgeRow}>
                <View
                    style={[
                        styles.badge,
                        {
                            backgroundColor: `${CATEGORY_COLORS[report.category]}25`,
                            borderColor: CATEGORY_COLORS[report.category],
                        },
                    ]}
                >
                    <Text style={[styles.badgeText, { color: CATEGORY_COLORS[report.category] }]}>
                        {report.category}
                    </Text>
                </View>
                <View
                    style={[
                        styles.badge,
                        {
                            backgroundColor: `${SEVERITY_COLORS[report.severity]}20`,
                            borderColor: SEVERITY_COLORS[report.severity],
                        },
                    ]}
                >
                    <Text style={[styles.badgeText, { color: SEVERITY_COLORS[report.severity] }]}>
                        Tingkat {report.severity}
                    </Text>
                </View>
            </View>

            <Text style={styles.title}>{report.title}</Text>

            <View style={styles.infoCard}>
                <View style={styles.infoRow}>
                    <Ionicons name="time-outline" size={18} color="#38BDF8" />
                    <View style={styles.infoTextBox}>
                        <Text style={styles.infoLabel}>Waktu Pengambilan</Text>
                        <Text style={styles.infoValue}>{report.formattedTime}</Text>
                    </View>
                </View>

                <View style={styles.infoRow}>
                    <Ionicons name="navigate-outline" size={18} color="#38BDF8" />
                    <View style={styles.infoTextBox}>
                        <Text style={styles.infoLabel}>Titik Koordinat GPS</Text>
                        <Text style={styles.infoValue}>
                            {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
                        </Text>
                    </View>
                </View>

                <View style={styles.infoRow}>
                    <Ionicons name="location-outline" size={18} color="#38BDF8" />
                    <View style={styles.infoTextBox}>
                        <Text style={styles.infoLabel}>Alamat Lokasi</Text>
                        <Text style={styles.infoValue}>{report.address}</Text>
                    </View>
                </View>
            </View>

            <Text style={styles.sectionTitle}>Deskripsi Kejadian</Text>
            <Text style={styles.description}>{report.description}</Text>

            <View style={styles.actionRow}>
                <Pressable onPress={handleShare} style={styles.shareBtn}>
                    <Ionicons name="share-social-outline" size={18} color="#0F172A" />
                    <Text style={styles.shareBtnText}>Bagikan Laporan</Text>
                </Pressable>

                <Pressable onPress={handleDelete} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </Pressable>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
    },
    content: {
        padding: 16,
        paddingBottom: 36,
    },
    emptyContainer: {
        flex: 1,
        backgroundColor: '#0F172A',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    emptyText: {
        color: '#94A3B8',
        fontSize: 15,
        marginBottom: 16,
    },
    backBtn: {
        backgroundColor: '#38BDF8',
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 8,
    },
    backBtnText: {
        color: '#0F172A',
        fontWeight: '700',
    },
    fullImage: {
        width: '100%',
        height: 340,
        borderRadius: 16,
        backgroundColor: '#1E293B',
    },
    badgeRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 14,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '700',
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: '#F8FAFC',
        marginTop: 10,
    },
    infoCard: {
        backgroundColor: '#1E293B',
        borderRadius: 14,
        padding: 14,
        marginTop: 14,
        gap: 12,
        borderWidth: 1,
        borderColor: '#334155',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
    },
    infoTextBox: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 11,
        color: '#94A3B8',
    },
    infoValue: {
        fontSize: 13,
        color: '#F8FAFC',
        fontWeight: '600',
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#E2E8F0',
        marginTop: 18,
        marginBottom: 6,
    },
    description: {
        fontSize: 13,
        color: '#CBD5E1',
        lineHeight: 20,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 24,
    },
    shareBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#38BDF8',
        paddingVertical: 13,
        borderRadius: 12,
        gap: 8,
    },
    shareBtnText: {
        color: '#0F172A',
        fontSize: 14,
        fontWeight: '800',
    },
    deleteBtn: {
        width: 48,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1E293B',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#EF4444',
    },
});
