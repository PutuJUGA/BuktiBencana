import { create } from 'zustand';
import { formatIndonesianTimestamp } from '../services/location';
import {
  deletePhotoFile,
  loadReportsFromDisk,
  saveReportsToDisk,
  saveWatermarkedPhoto,
} from '../services/storage';
import { DisasterCategory, DisasterReport, DisasterSeverity } from '../models/disaster';

interface NewReportInput {
  title: string;
  category: DisasterCategory;
  severity: DisasterSeverity;
  description: string;
  latitude: number;
  longitude: number;
  address: string;
}

interface DisasterState {
  reports: DisasterReport[];
  isHydrated: boolean;
  selectedCategory: DisasterCategory | 'Semua';
  searchQuery: string;
  hydrate: () => Promise<void>;
  addReport: (input: NewReportInput, tempPhotoUri: string) => Promise<DisasterReport>;
  removeReport: (id: string) => Promise<void>;
  setSelectedCategory: (category: DisasterCategory | 'Semua') => void;
  setSearchQuery: (query: string) => void;
}

export const useDisasterStore = create<DisasterState>((set, get) => ({
  reports: [],
  isHydrated: false,
  selectedCategory: 'Semua',
  searchQuery: '',

  hydrate: async () => {
    if (get().isHydrated) return;
    const saved = await loadReportsFromDisk();
    set({ reports: saved, isHydrated: true });
  },

  addReport: async (input, tempPhotoUri) => {
    const now = new Date();
    const id = `${now.getTime()}`;
    const photoUri = await saveWatermarkedPhoto(tempPhotoUri, id);

    const newReport: DisasterReport = {
      id,
      title: input.title.trim() || `Laporan ${input.category}`,
      category: input.category,
      severity: input.severity,
      description: input.description.trim() || 'Dokumentasi lapangan bukti kejadian bencana.',
      photoUri,
      latitude: input.latitude,
      longitude: input.longitude,
      address: input.address,
      timestamp: now.toISOString(),
      formattedTime: formatIndonesianTimestamp(now),
    };

    const updated = [newReport, ...get().reports];
    set({ reports: updated });
    await saveReportsToDisk(updated);
    return newReport;
  },

  removeReport: async (id) => {
    const target = get().reports.find((item) => item.id === id);
    if (target) {
      await deletePhotoFile(target.photoUri);
    }
    const updated = get().reports.filter((item) => item.id !== id);
    set({ reports: updated });
    await saveReportsToDisk(updated);
  },

  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));
