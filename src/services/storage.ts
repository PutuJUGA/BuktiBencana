import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { DisasterReport } from '../models/disaster';

const BUKTI_DIR = new Directory(Paths.document, 'bukti-bencana');
const INDEX_FILE = new File(BUKTI_DIR, 'reports.json');
const WEB_STORAGE_KEY = 'buktibencana_reports_web';

function ensureDirectory() {
  if (!BUKTI_DIR.exists) {
    BUKTI_DIR.create({ intermediates: true });
  }
}

export async function saveWatermarkedPhoto(tempUri: string, reportId: string): Promise<string> {
  if (Platform.OS === 'web') return tempUri;
  ensureDirectory();
  const sourceFile = new File(tempUri);
  const destFile = new File(BUKTI_DIR, `bukti_${reportId}.jpg`);
  if (destFile.exists) {
    destFile.delete();
  }
  sourceFile.copy(destFile);
  return destFile.uri;
}

export async function deletePhotoFile(uri: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Abaikan jika file sudah terhapus
  }
}

export async function loadReportsFromDisk(): Promise<DisasterReport[]> {
  if (Platform.OS === 'web') {
    try {
      const raw = globalThis.localStorage?.getItem(WEB_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as DisasterReport[]) : [];
    } catch {
      return [];
    }
  }
  try {
    ensureDirectory();
    if (!INDEX_FILE.exists) {
      return [];
    }
    const raw = await INDEX_FILE.text();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DisasterReport[]) : [];
  } catch {
    return [];
  }
}

export async function saveReportsToDisk(reports: DisasterReport[]): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(WEB_STORAGE_KEY, JSON.stringify(reports));
    return;
  }
  ensureDirectory();
  INDEX_FILE.write(JSON.stringify(reports));
}
