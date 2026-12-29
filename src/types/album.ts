export type PageLayout = 'intro' | 'single' | 'pair' | 'trio' | 'grid';

export type CoverThemeId = 'charcoal' | 'moss' | 'sand' | 'wine' | 'slate';

export interface CoverTheme {
  id: CoverThemeId;
  label: string;
  bg: string;
  foil: string;
  foilMuted: string;
  border: string;
  swatch: string;
  isLight: boolean;
}

export const COVER_THEMES: CoverTheme[] = [
  {
    id: 'charcoal',
    label: 'Grafite',
    bg: '#232629',
    foil: '#E8DFC8',
    foilMuted: 'rgba(232, 223, 200, 0.65)',
    border: 'rgba(232, 223, 200, 0.28)',
    swatch: '#232629',
    isLight: false,
  },
  {
    id: 'moss',
    label: 'Musgo',
    bg: '#28362F',
    foil: '#E7DEC7',
    foilMuted: 'rgba(231, 222, 199, 0.66)',
    border: 'rgba(231, 222, 199, 0.28)',
    swatch: '#28362F',
    isLight: false,
  },
  {
    id: 'slate',
    label: 'Ardósia',
    bg: '#27313D',
    foil: '#E6E2D8',
    foilMuted: 'rgba(230, 226, 216, 0.65)',
    border: 'rgba(230, 226, 216, 0.28)',
    swatch: '#27313D',
    isLight: false,
  },
  {
    id: 'wine',
    label: 'Bordô',
    bg: '#4A252A',
    foil: '#EDE0CE',
    foilMuted: 'rgba(237, 224, 206, 0.68)',
    border: 'rgba(237, 224, 206, 0.3)',
    swatch: '#4A252A',
    isLight: false,
  },
  {
    id: 'sand',
    label: 'Linho Cru',
    bg: '#DCD6C9',
    foil: '#2D2A24',
    foilMuted: 'rgba(45, 42, 36, 0.62)',
    border: 'rgba(45, 42, 36, 0.22)',
    swatch: '#DCD6C9',
    isLight: true,
  },
];

export interface CoverPreset {
  id: string;
  label: string;
  src: string;
  zoom?: boolean;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    id: 'coastal',
    label: 'Janela ao mar',
    src: `${import.meta.env.BASE_URL}src/assets/images/cover_coastal_light_1798572734907.jpg`,
  },
  {
    id: 'botanical',
    label: 'Luz da manhã',
    src: `${import.meta.env.BASE_URL}src/assets/images/cover_botanical_morning_1798572734858.jpg`,
  },
  {
    id: 'mountain',
    label: 'Horizonte',
    src: `${import.meta.env.BASE_URL}src/assets/images/cover_mountain_dusk_1798572735140.jpg`,
    zoom: true,
  },
];

export interface PhotoSlot {
  id: string;
  src: string | null;
  caption: string;
  date: string;
  rotation: number; // 0, 90, 180, 270
  fileName?: string;
}

export interface AlbumPage {
  id: string;
  layout: PageLayout;
  title?: string;
  note?: string;
  slots: PhotoSlot[];
}

export interface AlbumData {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  coverTheme: CoverThemeId;
  coverPhoto: string | null;
  coverPhotoZoom?: boolean;
  pages: AlbumPage[];
  updatedAt: number;
}

export function getSlotCountForLayout(layout: PageLayout): number {
  switch (layout) {
    case 'intro':
      return 0;
    case 'single':
      return 1;
    case 'pair':
      return 2;
    case 'trio':
      return 3;
    case 'grid':
      return 4;
  }
}

export function getLayoutLabel(layout: PageLayout): string {
  switch (layout) {
    case 'intro':
      return 'Dedicatória';
    case 'single':
      return '1 foto';
    case 'pair':
      return '2 fotos';
    case 'trio':
      return '3 fotos';
    case 'grid':
      return '4 fotos';
  }
}

export function createEmptySlot(): PhotoSlot {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `slot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    src: null,
    caption: '',
    date: '',
    rotation: 0,
  };
}

export function createPage(layout: PageLayout, title?: string, note?: string): AlbumPage {
  const count = getSlotCountForLayout(layout);
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `page-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    layout,
    title: title ?? '',
    note: note ?? '',
    slots: Array.from({ length: count }, () => createEmptySlot()),
  };
}
