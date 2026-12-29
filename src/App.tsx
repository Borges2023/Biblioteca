import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Layers,
  Plus,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlbumBook } from './components/AlbumBook';
import { CoverSettingsModal } from './components/CoverSettingsModal';
import { PagesOverviewDrawer } from './components/PagesOverviewDrawer';
import { PhotoDetailModal } from './components/PhotoDetailModal';
import {
  changePageLayout,
  compressImageFile,
  createDefaultAlbum,
  exportAlbumJson,
  loadAlbum,
  parseImportedAlbum,
  saveAlbum,
} from './lib/albumStorage';
import { playPageFlipSound } from './lib/pageSound';
import {
  AlbumData,
  createEmptySlot,
  createPage,
  PageLayout,
  PhotoSlot,
} from './types/album';

interface FlipState {
  direction: 'forward' | 'backward';
  fromSpreadStart: number;
  toSpreadStart: number;
  fromPageIndex: number;
  toPageIndex: number;
}

const SOUND_PREF_KEY = 'memoria_sound_enabled';

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

export default function App() {
  const isDesktop = useIsDesktop();
  const [album, setAlbum] = useState<AlbumData>(() => createDefaultAlbum());
  const [hydrated, setHydrated] = useState(false);

  const [isOpen, setIsOpen] = useState(false);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [flipState, setFlipState] = useState<FlipState | null>(null);
  const flipTimerRef = useRef<number | null>(null);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem(SOUND_PREF_KEY);
    return saved === null ? true : saved === 'true';
  });

  const [showOverview, setShowOverview] = useState(false);
  const [showCoverSettings, setShowCoverSettings] = useState(false);
  const [selectedPhotoRef, setSelectedPhotoRef] = useState<{
    pageId: string;
    slotId: string;
  } | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Hydrate saved album from IndexedDB
  useEffect(() => {
    let active = true;
    loadAlbum().then((loaded) => {
      if (!active) return;
      setAlbum(loaded);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Debounced auto-save to IndexedDB
  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      saveAlbum(album);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [album, hydrated]);

  // Persist sound preference
  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_PREF_KEY, String(soundEnabled));
    } catch {
      // Ignore storage quota errors
    }
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const totalPhotos = useMemo(
    () =>
      album.pages.reduce(
        (sum, page) => sum + page.slots.filter((s) => Boolean(s.src)).length,
        0
      ),
    [album.pages]
  );

  // Flat list of placed photos for lightbox prev/next navigation
  const allPlacedPhotos = useMemo(() => {
    const list: { pageId: string; slotId: string; pageIndex: number }[] = [];
    album.pages.forEach((page, pageIndex) => {
      page.slots.forEach((slot) => {
        if (slot.src) {
          list.push({ pageId: page.id, slotId: slot.id, pageIndex });
        }
      });
    });
    return list;
  }, [album.pages]);

  const currentSpreadStart = Math.floor(activePageIndex / 2) * 2;
  const maxSpreadStart = Math.floor(Math.max(0, album.pages.length - 1) / 2) * 2;

  const canTurnPrev = isOpen && (isDesktop ? true : true);
  const canTurnNext =
    isOpen &&
    (isDesktop
      ? currentSpreadStart < maxSpreadStart
      : activePageIndex < album.pages.length - 1);

  const performFlip = useCallback(
    (direction: 'forward' | 'backward', targetPageIndex: number) => {
      if (flipState) return;
      const fromSpreadStart = Math.floor(activePageIndex / 2) * 2;
      const toSpreadStart = Math.floor(targetPageIndex / 2) * 2;
      const duration = isDesktop ? 1050 : 950;

      playPageFlipSound(soundEnabled, direction);

      setFlipState({
        direction,
        fromSpreadStart,
        toSpreadStart,
        fromPageIndex: activePageIndex,
        toPageIndex: targetPageIndex,
      });

      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = window.setTimeout(() => {
        setActivePageIndex(targetPageIndex);
        setFlipState(null);
      }, duration);
    },
    [activePageIndex, flipState, isDesktop, soundEnabled]
  );

  const handleOpenCover = useCallback(() => {
    playPageFlipSound(soundEnabled, 'forward');
    setActivePageIndex(0);
    setIsOpen(true);
  }, [soundEnabled]);

  const handleGoToCover = useCallback(() => {
    if (flipState) return;
    playPageFlipSound(soundEnabled, 'backward');
    setIsOpen(false);
  }, [flipState, soundEnabled]);

  const handleTurnNext = useCallback(() => {
    if (!isOpen) {
      handleOpenCover();
      return;
    }
    if (flipState) return;
    if (isDesktop) {
      if (currentSpreadStart < maxSpreadStart) {
        performFlip('forward', Math.min(album.pages.length - 1, currentSpreadStart + 2));
      }
    } else if (activePageIndex < album.pages.length - 1) {
      performFlip('forward', activePageIndex + 1);
    }
  }, [
    activePageIndex,
    album.pages.length,
    currentSpreadStart,
    flipState,
    handleOpenCover,
    isDesktop,
    isOpen,
    maxSpreadStart,
    performFlip,
  ]);

  const handleTurnPrev = useCallback(() => {
    if (!isOpen || flipState) return;
    if (isDesktop) {
      if (currentSpreadStart === 0) {
        handleGoToCover();
      } else {
        performFlip('backward', Math.max(0, currentSpreadStart - 2));
      }
    } else {
      if (activePageIndex === 0) {
        handleGoToCover();
      } else {
        performFlip('backward', activePageIndex - 1);
      }
    }
  }, [
    activePageIndex,
    currentSpreadStart,
    flipState,
    handleGoToCover,
    isDesktop,
    isOpen,
    performFlip,
  ]);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showOverview || showCoverSettings || selectedPhotoRef) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleTurnNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleTurnPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTurnNext, handleTurnPrev, selectedPhotoRef, showCoverSettings, showOverview]);

  const handleAddPhotoToSlot = useCallback(
    async (pageId: string, slotId: string, file: File) => {
      if (!file.type.startsWith('image/')) {
        showToast('Escolha um arquivo de imagem');
        return;
      }
      try {
        const { dataUrl, dateHint } = await compressImageFile(file);
        setAlbum((prev) => ({
          ...prev,
          pages: prev.pages.map((page) => {
            if (page.id !== pageId) return page;
            return {
              ...page,
              slots: page.slots.map((slot) => {
                if (slot.id !== slotId) return slot;
                return {
                  ...slot,
                  src: dataUrl,
                  date: slot.date || dateHint,
                  rotation: 0,
                  fileName: file.name,
                };
              }),
            };
          }),
        }));
        showToast('Foto adicionada à página');
      } catch {
        showToast('Não foi possível abrir esta imagem');
      }
    },
    [showToast]
  );

  // Batch add multiple photos from mobile gallery into open slots (auto-creating pages if needed)
  const handleBatchAddPhotos = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []).filter((f) =>
        f.type.startsWith('image/')
      );
      e.target.value = '';
      if (files.length === 0) return;

      showToast(
        files.length === 1
          ? 'Adicionando foto...'
          : `Adicionando ${files.length} fotos...`
      );

      const compressed = await Promise.all(
        files.map((file) => compressImageFile(file).then((res) => ({ ...res, name: file.name })))
      );

      let firstTargetPageIndex = activePageIndex;

      setAlbum((prev) => {
        const nextPages = prev.pages.map((p) => ({
          ...p,
          slots: p.slots.map((s) => ({ ...s })),
        }));

        const startIdx = isOpen ? activePageIndex : 0;
        let photoCursor = 0;
        let recordedFirst = false;

        // First try empty slots starting from the currently visible page
        for (let pass = 0; pass < 2 && photoCursor < compressed.length; pass++) {
          const from = pass === 0 ? startIdx : 0;
          const to = pass === 0 ? nextPages.length : startIdx;
          for (let i = from; i < to && photoCursor < compressed.length; i++) {
            const page = nextPages[i];
            for (let j = 0; j < page.slots.length && photoCursor < compressed.length; j++) {
              if (!page.slots[j].src) {
                const item = compressed[photoCursor++];
                page.slots[j] = {
                  ...page.slots[j],
                  src: item.dataUrl,
                  date: page.slots[j].date || item.dateHint,
                  rotation: 0,
                  fileName: item.name,
                };
                if (!recordedFirst) {
                  firstTargetPageIndex = i;
                  recordedFirst = true;
                }
              }
            }
          }
        }

        // Create new pages if photos still remain
        while (photoCursor < compressed.length) {
          const remaining = compressed.length - photoCursor;
          const layout: PageLayout =
            remaining >= 4 ? 'grid' : remaining === 3 ? 'trio' : remaining === 2 ? 'pair' : 'single';
          const newPage = createPage(layout);
          for (let j = 0; j < newPage.slots.length && photoCursor < compressed.length; j++) {
            const item = compressed[photoCursor++];
            newPage.slots[j] = {
              ...newPage.slots[j],
              src: item.dataUrl,
              date: item.dateHint,
              rotation: 0,
              fileName: item.name,
            };
          }
          if (!recordedFirst) {
            firstTargetPageIndex = nextPages.length;
            recordedFirst = true;
          }
          nextPages.push(newPage);
        }

        return { ...prev, pages: nextPages };
      });

      setIsOpen(true);
      setActivePageIndex(firstTargetPageIndex);
      showToast(
        compressed.length === 1
          ? '1 foto adicionada ao álbum'
          : `${compressed.length} fotos adicionadas ao álbum`
      );
    },
    [activePageIndex, isOpen, showToast]
  );

  const handleUpdateSlot = useCallback(
    (pageId: string, slotId: string, patch: Partial<PhotoSlot>) => {
      setAlbum((prev) => ({
        ...prev,
        pages: prev.pages.map((page) => {
          if (page.id !== pageId) return page;
          return {
            ...page,
            slots: page.slots.map((slot) =>
              slot.id === slotId ? { ...slot, ...patch } : slot
            ),
          };
        }),
      }));
    },
    []
  );

  const handleRemovePhoto = useCallback(
    (pageId: string, slotId: string) => {
      setAlbum((prev) => ({
        ...prev,
        pages: prev.pages.map((page) => {
          if (page.id !== pageId) return page;
          return {
            ...page,
            slots: page.slots.map((slot) =>
              slot.id === slotId
                ? { ...createEmptySlot(), id: slot.id }
                : slot
            ),
          };
        }),
      }));
      showToast('Foto removida da página');
    },
    [showToast]
  );

  const handleUpdateIntro = useCallback(
    (pageId: string, patch: { title?: string; note?: string }) => {
      setAlbum((prev) => ({
        ...prev,
        pages: prev.pages.map((page) =>
          page.id === pageId ? { ...page, ...patch } : page
        ),
      }));
    },
    []
  );

  const handleAddPage = useCallback(
    (layout: PageLayout = 'pair') => {
      const newPage = createPage(layout);
      const nextIndex = album.pages.length;
      setAlbum((prev) => ({
        ...prev,
        pages: [...prev.pages, newPage],
      }));
      setIsOpen(true);
      setActivePageIndex(nextIndex);
      playPageFlipSound(soundEnabled, 'forward');
      showToast('Nova página adicionada');
    },
    [album.pages.length, showToast, soundEnabled]
  );

  const handleDeletePage = useCallback(
    (pageId: string) => {
      setAlbum((prev) => {
        if (prev.pages.length <= 1) return prev;
        const filtered = prev.pages.filter((p) => p.id !== pageId);
        return { ...prev, pages: filtered };
      });
      setActivePageIndex((prevIdx) => Math.max(0, Math.min(prevIdx, album.pages.length - 2)));
      showToast('Página removida');
    },
    [album.pages.length, showToast]
  );

  const handleMovePage = useCallback((pageIndex: number, direction: 'up' | 'down') => {
    setAlbum((prev) => {
      const targetIndex = direction === 'up' ? pageIndex - 1 : pageIndex + 1;
      if (targetIndex < 0 || targetIndex >= prev.pages.length) return prev;
      const copy = [...prev.pages];
      const [moved] = copy.splice(pageIndex, 1);
      copy.splice(targetIndex, 0, moved);
      return { ...prev, pages: copy };
    });
    setActivePageIndex((prevIdx) => {
      if (prevIdx !== pageIndex) return prevIdx;
      return direction === 'up' ? Math.max(0, prevIdx - 1) : prevIdx + 1;
    });
  }, []);

  const handleSetLayoutForActivePage = useCallback(
    (layout: PageLayout) => {
      // On desktop, target the active right photo page if left is intro; otherwise left/active page
      let targetIdx = activePageIndex;
      if (isDesktop) {
        const left = album.pages[currentSpreadStart];
        const right = album.pages[currentSpreadStart + 1];
        if (left?.layout === 'intro' && right) {
          targetIdx = currentSpreadStart + 1;
        }
      }
      const targetPage = album.pages[targetIdx];
      if (!targetPage || targetPage.layout === layout) return;
      const hasOverflowLoss =
        targetPage.slots.filter((s) => s.src).length >
        (layout === 'single' ? 1 : layout === 'pair' ? 2 : layout === 'trio' ? 3 : 4);

      setAlbum((prev) => ({
        ...prev,
        pages: prev.pages.map((p, idx) =>
          idx === targetIdx ? changePageLayout(p, layout) : p
        ),
      }));
      if (hasOverflowLoss) {
        showToast('Layout alterado (apenas as fotos que cabem foram mantidas)');
      }
    },
    [activePageIndex, album.pages, currentSpreadStart, isDesktop, showToast]
  );

  const handleUploadCoverPhoto = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) return;
      try {
        const { dataUrl } = await compressImageFile(file, 1200, 0.86);
        setAlbum((prev) => ({ ...prev, coverPhoto: dataUrl, coverPhotoZoom: false }));
        showToast('Foto da capa atualizada');
      } catch {
        showToast('Não foi possível usar esta imagem');
      }
    },
    [showToast]
  );

  const handleExportBackup = useCallback(() => {
    exportAlbumJson(album);
    showToast('Backup salvo no dispositivo');
  }, [album, showToast]);

  const handleImportBackup = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = parseImportedAlbum(text);
        if (!parsed) {
          showToast('Arquivo de backup inválido');
          return;
        }
        setAlbum(parsed);
        setActivePageIndex(0);
        setIsOpen(false);
        setShowCoverSettings(false);
        showToast('Álbum restaurado com sucesso');
      } catch {
        showToast('Erro ao restaurar arquivo');
      }
    },
    [showToast]
  );

  // Selected photo modal data
  const selectedPhotoData = useMemo(() => {
    if (!selectedPhotoRef) return null;
    const pageIndex = album.pages.findIndex((p) => p.id === selectedPhotoRef.pageId);
    if (pageIndex === -1) return null;
    const slot = album.pages[pageIndex].slots.find(
      (s) => s.id === selectedPhotoRef.slotId
    );
    if (!slot || !slot.src) return null;
    const flatIdx = allPlacedPhotos.findIndex(
      (item) => item.pageId === selectedPhotoRef.pageId && item.slotId === selectedPhotoRef.slotId
    );
    return { slot, pageIndex, flatIdx };
  }, [album.pages, allPlacedPhotos, selectedPhotoRef]);

  // Human-readable page label
  const pageStatusLabel = useMemo(() => {
    if (!isOpen) return 'Capa';
    if (isDesktop) {
      const left = currentSpreadStart + 1;
      const right = Math.min(album.pages.length, currentSpreadStart + 2);
      return left === right
        ? `Página ${String(left).padStart(2, '0')} de ${String(album.pages.length).padStart(2, '0')}`
        : `Páginas ${String(left).padStart(2, '0')}–${String(right).padStart(2, '0')} de ${String(album.pages.length).padStart(2, '0')}`;
    }
    return `Página ${String(activePageIndex + 1).padStart(2, '0')} de ${String(album.pages.length).padStart(2, '0')}`;
  }, [activePageIndex, album.pages.length, currentSpreadStart, isDesktop, isOpen]);

  // Current layout highlighted in bottom toolbar
  const layoutTargetPage = useMemo(() => {
    if (!isOpen) return null;
    if (isDesktop) {
      const left = album.pages[currentSpreadStart];
      const right = album.pages[currentSpreadStart + 1];
      if (left?.layout === 'intro' && right) return right;
      return left ?? null;
    }
    return album.pages[activePageIndex] ?? null;
  }, [activePageIndex, album.pages, currentSpreadStart, isDesktop, isOpen]);

  return (
    <div className="min-h-[100dvh] h-[100dvh] flex flex-col studio-desk overflow-hidden">
      {/* Compact single-row Top Bar */}
      <header className="h-14 shrink-0 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-[#D8D4CA]/75 bg-[#E8E6E1]/85 backdrop-blur-md z-30">
        <button
          type="button"
          onClick={handleGoToCover}
          className="font-serif text-[20px] font-medium tracking-[-0.02em] text-[#1D1E1C] whitespace-nowrap shrink-0 hover:opacity-75 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F4538]"
        >
          Memória
        </button>

        <span className="hidden md:inline text-[13px] text-[#5F5D55] tabular-nums whitespace-nowrap shrink-0">
          {pageStatusLabel}
        </span>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-label={soundEnabled ? 'Silenciar som das páginas' : 'Ativar som das páginas'}
            title={soundEnabled ? 'Som ligado' : 'Som desligado'}
            className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-[#4C4A43] hover:bg-[#DDD9CF]/80 transition-colors focus-visible:outline-2 focus-visible:outline-[#2F4538]"
          >
            {soundEnabled ? (
              <Volume2 className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-[18px] h-[18px] opacity-60" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowOverview(true)}
            aria-label="Ver todas as páginas"
            title="Páginas"
            className="min-w-[40px] min-h-[40px] sm:px-3 rounded-lg flex items-center justify-center gap-1.5 text-[13px] font-medium text-[#2C2B27] hover:bg-[#DDD9CF]/80 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#2F4538]"
          >
            <Layers className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="hidden sm:inline">Páginas</span>
          </button>

          <label
            htmlFor="batch-add-photos"
            className="min-h-[40px] px-3.5 sm:px-4 rounded-lg bg-[#232629] text-[#FAF9F6] text-[13px] font-medium inline-flex items-center gap-1.5 hover:bg-[#35393E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ImagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Adicionar fotos</span>
            <input
              id="batch-add-photos"
              type="file"
              accept="image/*"
              multiple
              onChange={handleBatchAddPhotos}
              className="sr-only"
            />
          </label>
        </div>
      </header>

      {/* Main Physical Album Stage */}
      <main className="flex-1 min-h-0 flex flex-col items-center justify-center py-3 sm:py-5 overflow-hidden">
        <AlbumBook
          album={album}
          isOpen={isOpen}
          activePageIndex={activePageIndex}
          isDesktop={isDesktop}
          photoCount={totalPhotos}
          flipState={flipState}
          onOpenCover={handleOpenCover}
          onEditCover={() => setShowCoverSettings(true)}
          onTurnPrev={handleTurnPrev}
          onTurnNext={handleTurnNext}
          onAddPhotoToSlot={handleAddPhotoToSlot}
          onOpenPhoto={(pageId, slotId) => setSelectedPhotoRef({ pageId, slotId })}
          onUpdateIntro={handleUpdateIntro}
          onAddPage={() => handleAddPage('pair')}
        />
      </main>

      {/* Compact Ergonomic Bottom Toolbar */}
      <footer className="shrink-0 px-4 pt-2 pb-safe sm:pb-4 flex items-center justify-center z-20">
        {!isOpen ? (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowCoverSettings(true)}
              className="min-h-[44px] px-4 rounded-lg border border-[#CFCBC0] bg-[#FAF9F6]/90 text-[#262522] text-[13px] font-medium inline-flex items-center gap-2 hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              Personalizar capa
            </button>
            <button
              type="button"
              onClick={handleOpenCover}
              className="min-h-[44px] px-5 rounded-lg bg-[#232629] text-[#FAF9F6] text-[13px] font-medium inline-flex items-center gap-1.5 hover:bg-[#35393E] transition-colors whitespace-nowrap shrink-0"
            >
              Abrir álbum
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="w-full max-w-[980px] flex items-center justify-between gap-2 sm:gap-4">
            {/* Prev Page */}
            <button
              type="button"
              onClick={handleTurnPrev}
              disabled={!canTurnPrev || Boolean(flipState)}
              aria-label={
                (isDesktop ? currentSpreadStart === 0 : activePageIndex === 0)
                  ? 'Voltar para capa'
                  : 'Página anterior'
              }
              className="min-h-[44px] min-w-[44px] sm:px-3.5 rounded-lg border border-[#D4D0C5] bg-[#FAF9F6]/92 text-[#1D1E1C] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-white disabled:opacity-35 transition-colors whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">
                {(isDesktop ? currentSpreadStart === 0 : activePageIndex === 0)
                  ? 'Capa'
                  : 'Anterior'}
              </span>
            </button>

            {/* Center: Layout switcher & mobile page count */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {layoutTargetPage && layoutTargetPage.layout !== 'intro' ? (
                <div
                  className="flex items-center gap-0.5 p-1 rounded-lg bg-[#DEDBD2]/85"
                  role="group"
                  aria-label="Quantidade de fotos na página"
                >
                  {(['single', 'pair', 'trio', 'grid'] as PageLayout[]).map((layout, idx) => {
                    const active = layoutTargetPage.layout === layout;
                    return (
                      <button
                        key={layout}
                        type="button"
                        onClick={() => handleSetLayoutForActivePage(layout)}
                        aria-label={`${idx + 1} ${idx === 0 ? 'foto' : 'fotos'} por página`}
                        className={`min-w-[34px] min-h-[34px] rounded-md text-[12px] font-medium tabular-nums transition-colors ${
                          active
                            ? 'bg-[#FAF9F6] text-[#1D1E1C] shadow-sm'
                            : 'text-[#5C5951] hover:text-[#1D1E1C]'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <span className="text-[12.5px] text-[#5F5D55] tabular-nums md:hidden whitespace-nowrap">
                  {pageStatusLabel}
                </span>
              )}

              <button
                type="button"
                onClick={() => handleAddPage('pair')}
                aria-label="Nova página"
                className="min-h-[44px] min-w-[44px] sm:px-3.5 rounded-lg border border-[#D4D0C5] bg-[#FAF9F6]/92 text-[#1D1E1C] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-white transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Nova página</span>
              </button>
            </div>

            {/* Next Page */}
            <button
              type="button"
              onClick={handleTurnNext}
              disabled={!canTurnNext || Boolean(flipState)}
              aria-label="Próxima página"
              className="min-h-[44px] min-w-[44px] sm:px-3.5 rounded-lg border border-[#D4D0C5] bg-[#FAF9F6]/92 text-[#1D1E1C] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-white disabled:opacity-35 transition-colors whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline">Próxima</span>
              <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}
      </footer>

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-[#232629] text-[#FAF9F6] text-[12.5px] font-medium shadow-lg whitespace-nowrap pointer-events-none"
        >
          {toast}
        </div>
      )}

      {/* Photo Lightbox & Caption Editor */}
      <PhotoDetailModal
        slot={selectedPhotoData?.slot ?? null}
        pageId={selectedPhotoRef?.pageId ?? null}
        pageNumber={(selectedPhotoData?.pageIndex ?? 0) + 1}
        canStepPrev={Boolean(selectedPhotoData && selectedPhotoData.flatIdx > 0)}
        canStepNext={Boolean(
          selectedPhotoData && selectedPhotoData.flatIdx < allPlacedPhotos.length - 1
        )}
        onClose={() => setSelectedPhotoRef(null)}
        onUpdateSlot={handleUpdateSlot}
        onReplacePhoto={handleAddPhotoToSlot}
        onRemovePhoto={handleRemovePhoto}
        onStepPrev={() => {
          if (!selectedPhotoData || selectedPhotoData.flatIdx <= 0) return;
          const target = allPlacedPhotos[selectedPhotoData.flatIdx - 1];
          setSelectedPhotoRef({ pageId: target.pageId, slotId: target.slotId });
          setActivePageIndex(target.pageIndex);
        }}
        onStepNext={() => {
          if (
            !selectedPhotoData ||
            selectedPhotoData.flatIdx >= allPlacedPhotos.length - 1
          )
            return;
          const target = allPlacedPhotos[selectedPhotoData.flatIdx + 1];
          setSelectedPhotoRef({ pageId: target.pageId, slotId: target.slotId });
          setActivePageIndex(target.pageIndex);
        }}
      />

      {/* Cover Customization & Backup Modal */}
      <CoverSettingsModal
        open={showCoverSettings}
        album={album}
        onClose={() => setShowCoverSettings(false)}
        onUpdateAlbum={(patch) => setAlbum((prev) => ({ ...prev, ...patch }))}
        onUploadCoverPhoto={handleUploadCoverPhoto}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      {/* Visual Pages Overview Drawer */}
      <PagesOverviewDrawer
        open={showOverview}
        album={album}
        isOpen={isOpen}
        activePageIndex={activePageIndex}
        onClose={() => setShowOverview(false)}
        onGoToCover={handleGoToCover}
        onSelectPage={(idx) => {
          setIsOpen(true);
          setActivePageIndex(idx);
          playPageFlipSound(soundEnabled, idx >= activePageIndex ? 'forward' : 'backward');
        }}
        onAddPage={handleAddPage}
        onDeletePage={handleDeletePage}
        onMovePage={handleMovePage}
      />
    </div>
  );
}
