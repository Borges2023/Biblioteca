import {
  AlbumData,
  AlbumPage,
  COVER_PRESETS,
  createEmptySlot,
  createPage,
  getSlotCountForLayout,
  PageLayout,
} from '../types/album';

const DB_NAME = 'memoria_album_db';
const DB_VERSION = 1;
const STORE_NAME = 'albums';
const PRIMARY_ALBUM_KEY = 'primary_album';

export function createDefaultAlbum(): AlbumData {
  const currentYear = String(new Date().getFullYear());
  return {
    id: PRIMARY_ALBUM_KEY,
    title: 'Nossas Memórias',
    subtitle: 'Fotografias reunidas ao longo do tempo',
    year: currentYear,
    coverTheme: 'charcoal',
    coverPhoto: COVER_PRESETS[0].src,
    coverPhotoZoom: false,
    updatedAt: Date.now(),
    pages: [
      createPage(
        'intro',
        'Para guardar o que fica',
        'Toque em qualquer moldura vazia para escolher uma foto do seu celular. Para virar a folha como em um álbum físico, toque na borda da página ou deslize para o lado.'
      ),
      createPage('single'),
      createPage('pair'),
      createPage('trio'),
      createPage('grid'),
      createPage('pair'),
    ],
  };
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open database'));
  });
}

export async function loadAlbum(): Promise<AlbumData> {
  try {
    const db = await openDB();
    return await new Promise<AlbumData>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(PRIMARY_ALBUM_KEY);
      req.onsuccess = () => {
        db.close();
        if (req.result && Array.isArray(req.result.pages) && req.result.pages.length > 0) {
          resolve(req.result as AlbumData);
        } else {
          resolve(createDefaultAlbum());
        }
      };
      req.onerror = () => {
        db.close();
        resolve(createDefaultAlbum());
      };
    });
  } catch {
    return createDefaultAlbum();
  }
}

export async function saveAlbum(album: AlbumData): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({ ...album, updatedAt: Date.now() }, PRIMARY_ALBUM_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed to save album'));
      };
    });
  } catch {
    // Gracefully skip persistence if browser storage is restricted
  }
}

/**
 * Compresses mobile camera/gallery photos smoothly while preserving aspect ratio
 * and EXIF orientation so pages flip at 60fps and fit easily inside IndexedDB.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1440,
  quality = 0.84
): Promise<{ dataUrl: string; dateHint: string }> {
  const dateHint = file.lastModified
    ? new Date(file.lastModified).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

  const fallbackRead = (): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Erro ao ler imagem'));
      reader.readAsDataURL(file);
    });

  try {
    let sourceWidth = 0;
    let sourceHeight = 0;
    let drawFn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

    if ('createImageBitmap' in window) {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() =>
        createImageBitmap(file)
      );
      sourceWidth = bitmap.width;
      sourceHeight = bitmap.height;
      drawFn = (ctx, w, h) => {
        ctx.drawImage(bitmap, 0, 0, w, h);
        bitmap.close();
      };
    } else {
      const rawUrl = await fallbackRead();
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Imagem inválida'));
        el.src = rawUrl;
      });
      sourceWidth = img.naturalWidth;
      sourceHeight = img.naturalHeight;
      drawFn = (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h);
    }

    if (!sourceWidth || !sourceHeight) {
      return { dataUrl: await fallbackRead(), dateHint };
    }

    const scale = Math.min(1, maxDimension / Math.max(sourceWidth, sourceHeight));
    const targetW = Math.max(1, Math.round(sourceWidth * scale));
    const targetH = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { dataUrl: await fallbackRead(), dateHint };
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    drawFn(ctx, targetW, targetH);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    return { dataUrl, dateHint };
  } catch {
    return { dataUrl: await fallbackRead(), dateHint };
  }
}

export function changePageLayout(page: AlbumPage, newLayout: PageLayout): AlbumPage {
  if (page.layout === newLayout) return page;
  const targetCount = getSlotCountForLayout(newLayout);
  if (newLayout === 'intro') {
    return {
      ...page,
      layout: 'intro',
      title: page.title || 'Uma pausa nesta página',
      note: page.note || '',
      slots: [],
    };
  }

  const filled = page.slots.filter((s) => s.src !== null);
  const existing = [...filled, ...page.slots.filter((s) => s.src === null)];
  const nextSlots = existing.slice(0, targetCount);
  while (nextSlots.length < targetCount) {
    nextSlots.push(createEmptySlot());
  }
  return {
    ...page,
    layout: newLayout,
    slots: nextSlots,
  };
}

export function exportAlbumJson(album: AlbumData): void {
  const blob = new Blob([JSON.stringify(album, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (album.title || 'memoria-album').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.href = url;
  a.download = `${safeName}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedAlbum(jsonText: string): AlbumData | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<AlbumData>;
    if (!parsed || typeof parsed.title !== 'string' || !Array.isArray(parsed.pages) || parsed.pages.length === 0) {
      return null;
    }
    return {
      id: PRIMARY_ALBUM_KEY,
      title: parsed.title,
      subtitle: typeof parsed.subtitle === 'string' ? parsed.subtitle : '',
      year: typeof parsed.year === 'string' ? parsed.year : String(new Date().getFullYear()),
      coverTheme: parsed.coverTheme ?? 'charcoal',
      coverPhoto: typeof parsed.coverPhoto === 'string' ? parsed.coverPhoto : null,
      coverPhotoZoom: Boolean(parsed.coverPhotoZoom),
      pages: parsed.pages,
      updatedAt: Date.now(),
    };
  } catch {
    return null;
  }
}
