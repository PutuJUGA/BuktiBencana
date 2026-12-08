import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const REPORTER_KEY = 'buktibencana_reporter_profile_v1';

export interface ReporterProfile {
  fullName: string;
  nik: string;
  role: string;
}

export async function saveSecureReporterProfile(profile: ReporterProfile): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(REPORTER_KEY, JSON.stringify(profile));
    return;
  }
  await SecureStore.setItemAsync(REPORTER_KEY, JSON.stringify(profile));
}

export async function getSecureReporterProfile(): Promise<ReporterProfile | null> {
  try {
    const raw =
      Platform.OS === 'web'
        ? globalThis.localStorage?.getItem(REPORTER_KEY)
        : await SecureStore.getItemAsync(REPORTER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ReporterProfile;
  } catch {
    return null;
  }
}

export async function clearSecureReporterProfile(): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(REPORTER_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(REPORTER_KEY);
}
