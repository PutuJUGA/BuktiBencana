export type DisasterCategory =
    | 'Banjir'
    | 'Longsor'
    | 'Gempa Bumi'
    | 'Kebakaran'
    | 'Angin Kencang'
    | 'Lainnya';

export type DisasterSeverity = 'Ringan' | 'Sedang' | 'Berat';

export interface DisasterReport {
    id: string;
    title: string;
    category: DisasterCategory;
    severity: DisasterSeverity;
    description: string;
    photoUri: string;
    latitude: number;
    longitude: number;
    address: string;
    timestamp: string;
    formattedTime: string;
}

export const DISASTER_CATEGORIES: DisasterCategory[] = [
    'Banjir',
    'Longsor',
    'Gempa Bumi',
    'Kebakaran',
    'Angin Kencang',
    'Lainnya',
];

export const DISASTER_SEVERITIES: DisasterSeverity[] = ['Ringan', 'Sedang', 'Berat'];

export const CATEGORY_COLORS: Record<DisasterCategory, string> = {
    Banjir: '#3B82F6',
    Longsor: '#D97706',
    'Gempa Bumi': '#8B5CF6',
    Kebakaran: '#EF4444',
    'Angin Kencang': '#06B6D4',
    Lainnya: '#64748B',
};

export const SEVERITY_COLORS: Record<DisasterSeverity, string> = {
    Ringan: '#10B981',
    Sedang: '#F59E0B',
    Berat: '#EF4444',
};