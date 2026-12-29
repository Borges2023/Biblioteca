import { ImagePlus, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { AlbumPage, PhotoSlot } from '../types/album';

interface AlbumPageViewProps {
  page: AlbumPage | null;
  pageNumber: number; // 1-based printed page number
  side: 'left' | 'right' | 'single';
  isEndPage?: boolean;
  onTurnPrev?: () => void;
  onTurnNext?: () => void;
  onAddPhotoToSlot: (pageId: string, slotId: string, file: File) => void;
  onOpenPhoto: (pageId: string, slotId: string) => void;
  onUpdateIntro: (pageId: string, patch: { title?: string; note?: string }) => void;
  onAddPage?: () => void;
  isInteractive?: boolean;
  albumTitle?: string;
}

/**
 * Physical archival photo corner mount placed on the corners of printed photos.
 */
function PhotoCorners() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1 -left-1 w-3.5 h-3.5 border-t-2 border-l-2 border-[#C7C1B2]/80 rounded-tl-[1px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1 -right-1 w-3.5 h-3.5 border-t-2 border-r-2 border-[#C7C1B2]/80 rounded-tr-[1px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b-2 border-l-2 border-[#C7C1B2]/80 rounded-bl-[1px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-2 border-r-2 border-[#C7C1B2]/80 rounded-br-[1px]"
      />
    </>
  );
}

interface SlotCardProps {
  pageId: string;
  slot: PhotoSlot;
  compact?: boolean;
  onAddPhoto: (pageId: string, slotId: string, file: File) => void;
  onOpenPhoto: (pageId: string, slotId: string) => void;
  isInteractive: boolean;
}

function PhotoSlotCard({
  pageId,
  slot,
  compact = false,
  onAddPhoto,
  onOpenPhoto,
  isInteractive,
}: SlotCardProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const inputId = `file-${pageId}-${slot.id}`;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImgFailed(false);
      onAddPhoto(pageId, slot.id, file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setImgFailed(false);
      onAddPhoto(pageId, slot.id, file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.stopPropagation();
    setIsDragOver(false);
  };

  if (slot.src && !imgFailed) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (isInteractive) onOpenPhoto(pageId, slot.id);
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="group relative w-full h-full flex flex-col bg-white p-1.5 sm:p-2 pb-2.5 sm:pb-3 rounded-[2px] print-frame transition-transform duration-200 ease-out hover:scale-[1.012] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F4538] text-left"
        aria-label={slot.caption ? `Abrir foto: ${slot.caption}` : 'Abrir foto'}
      >
        <PhotoCorners />
        <div className="relative w-full flex-1 min-h-0 overflow-hidden bg-[#EFEDE8]">
          <img
            src={slot.src}
            alt={slot.caption || 'Fotografia do álbum'}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 ease-out"
            style={{
              transform: slot.rotation ? `rotate(${slot.rotation}deg) scale(${slot.rotation % 180 !== 0 ? 1.25 : 1})` : undefined,
            }}
          />
          {isDragOver && (
            <div className="absolute inset-0 bg-[#1D1E1C]/55 flex items-center justify-center text-white text-xs font-medium">
              Soltar para trocar
            </div>
          )}
        </div>
        {(slot.caption || slot.date) && (
          <div className={`pt-1.5 flex items-baseline justify-between gap-2 ${compact ? 'text-[10px]' : 'text-[11px] sm:text-[12px]'}`}>
            <span className="font-serif italic text-[#34332E] truncate">
              {slot.caption || ' '}
            </span>
            {slot.date && !compact && (
              <span className="text-[10px] text-[#7B7870] tabular-nums shrink-0 whitespace-nowrap">
                {slot.date}
              </span>
            )}
          </div>
        )}
      </button>
    );
  }

  return (
    <label
      htmlFor={isInteractive ? inputId : undefined}
      onClick={(e) => e.stopPropagation()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`group relative w-full h-full min-h-[88px] flex flex-col items-center justify-center gap-1.5 sm:gap-2 p-3 rounded-[2px] border border-dashed transition-colors duration-200 cursor-pointer select-none ${
        isDragOver
          ? 'border-[#2F4538] bg-[#2F4538]/8 text-[#1E3127]'
          : 'border-[#CBC6BA] bg-[#F4F2EC]/80 text-[#6F6C64] hover:border-[#8C877B] hover:bg-[#EFECE4] hover:text-[#2D2C28]'
      }`}
    >
      <PhotoCorners />
      {isInteractive && (
        <input
          id={inputId}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Escolher foto do celular"
        />
      )}
      <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/85 flex items-center justify-center shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition-transform duration-200 group-hover:scale-105">
        <ImagePlus className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#55534C]" aria-hidden="true" />
      </span>
      <span className={`${compact ? 'text-[10.5px]' : 'text-[12px]'} font-medium text-center leading-snug px-1`}>
        {compact ? 'Adicionar foto' : 'Toque para adicionar'}
      </span>
      {!compact && (
        <span className="text-[10.5px] text-[#8A867D] hidden sm:inline">
          Galeria ou câmera
        </span>
      )}
    </label>
  );
}

export function AlbumPageView({
  page,
  pageNumber,
  side,
  isEndPage = false,
  onTurnPrev,
  onTurnNext,
  onAddPhotoToSlot,
  onOpenPhoto,
  onUpdateIntro,
  onAddPage,
  isInteractive = true,
  albumTitle,
}: AlbumPageViewProps) {
  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isInteractive) return;
    // Ignore clicks coming from inputs, buttons, labels, or textareas
    const target = e.target as HTMLElement;
    if (target.closest('button, label, input, textarea, a')) return;

    if (side === 'left' && onTurnPrev) {
      onTurnPrev();
    } else if (side === 'right' && onTurnNext) {
      onTurnNext();
    } else if (side === 'single') {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (relX < 0.34 && onTurnPrev) {
        onTurnPrev();
      } else if (relX > 0.66 && onTurnNext) {
        onTurnNext();
      }
    }
  };

  // End paper when album has odd number of pages on desktop spread
  if (isEndPage || !page) {
    return (
      <div
        onClick={handleSurfaceClick}
        className={`relative w-full h-full cotton-paper flex flex-col items-center justify-center p-8 sm:p-10 select-none ${
          side === 'left' ? 'rounded-l-[6px] page-stack-left' : 'rounded-r-[6px] page-stack-right'
        }`}
      >
        {side === 'right' && (
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 gutter-shadow-right" />
        )}
        <div className="max-w-[240px] text-center space-y-4">
          <p className="font-serif italic text-[20px] text-[#3F3E39]">
            Fim do álbum
          </p>
          <p className="text-[12.5px] leading-relaxed text-[#747169]">
            Acrescente mais páginas para continuar reunindo suas fotografias.
          </p>
          {onAddPage && isInteractive && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddPage();
              }}
              className="mt-2 min-h-[44px] px-4 py-2 rounded-lg bg-[#232629] text-[#FAF9F6] text-[13px] font-medium inline-flex items-center gap-2 hover:bg-[#34383C] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F4538]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Nova página
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={handleSurfaceClick}
      className={`relative w-full h-full cotton-paper flex flex-col justify-between p-5 sm:p-7 md:p-8 select-none overflow-hidden ${
        side === 'left'
          ? 'rounded-l-[6px] cursor-pointer'
          : side === 'right'
            ? 'rounded-r-[6px] cursor-pointer'
            : 'rounded-r-[8px] rounded-l-[3px]'
      }`}
    >
      {/* Binding spine gutter shading */}
      {side === 'left' && (
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 gutter-shadow-left z-10" />
      )}
      {(side === 'right' || side === 'single') && (
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 gutter-shadow-right z-10" />
      )}

      {/* Subtle corner curl visual affordance on desktop */}
      {isInteractive && side === 'right' && onTurnNext && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTurnNext();
          }}
          aria-label="Virar para próxima página"
          title="Virar página"
          className="hidden sm:block absolute bottom-0 right-0 w-9 h-9 z-20 rounded-tl-[10px] bg-gradient-to-tl from-[#DBD6CA] via-[#EDEAE2] to-transparent opacity-65 hover:opacity-100 hover:w-11 hover:h-11 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#2F4538]"
        />
      )}
      {isInteractive && side === 'left' && onTurnPrev && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTurnPrev();
          }}
          aria-label="Voltar para página anterior"
          title="Página anterior"
          className="hidden sm:block absolute bottom-0 left-0 w-9 h-9 z-20 rounded-tr-[10px] bg-gradient-to-tr from-[#DBD6CA] via-[#EDEAE2] to-transparent opacity-65 hover:opacity-100 hover:w-11 hover:h-11 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#2F4538]"
        />
      )}

      {/* Top hairline folio */}
      <div className="relative z-10 flex items-center justify-between text-[11px] text-[#8B877E] pb-2.5 sm:pb-3 mb-2 border-b border-[#E5E2D9]/80">
        {side === 'left' ? (
          <>
            <span className="tabular-nums font-medium">{String(pageNumber).padStart(2, '0')}</span>
            <span className="truncate max-w-[160px] font-serif italic">{albumTitle || 'Memória'}</span>
          </>
        ) : (
          <>
            <span className="truncate max-w-[160px] font-serif italic">
              {page.layout === 'intro' ? 'Apresentação' : albumTitle || 'Memória'}
            </span>
            <span className="tabular-nums font-medium">{String(pageNumber).padStart(2, '0')}</span>
          </>
        )}
      </div>

      {/* Page Body */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col">
        {page.layout === 'intro' ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-3 sm:px-6 gap-5">
            <span className="w-10 h-px bg-[#C7C1B2]" aria-hidden="true" />
            {isInteractive ? (
              <input
                type="text"
                value={page.title ?? ''}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => onUpdateIntro(page.id, { title: e.target.value })}
                placeholder="Título da abertura"
                aria-label="Título da página de dedicatória"
                className="w-full bg-transparent text-center font-serif text-[23px] sm:text-[26px] leading-tight text-[#252420] placeholder:text-[#A9A59B] focus:outline-none focus:bg-[#F1EFE9]/80 rounded px-2 py-1"
              />
            ) : (
              <h2 className="font-serif text-[23px] sm:text-[26px] leading-tight text-[#252420]">
                {page.title || 'Para guardar o que fica'}
              </h2>
            )}

            {isInteractive ? (
              <textarea
                value={page.note ?? ''}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => onUpdateIntro(page.id, { note: e.target.value })}
                placeholder="Escreva uma dedicatória ou lembrança..."
                aria-label="Texto da dedicatória"
                rows={4}
                className="w-full max-w-[290px] bg-transparent text-center text-[13px] sm:text-[13.5px] leading-relaxed text-[#5E5C54] placeholder:text-[#A9A59B] resize-none focus:outline-none focus:bg-[#F1EFE9]/80 rounded px-2 py-1.5"
              />
            ) : (
              <p className="max-w-[290px] text-[13px] sm:text-[13.5px] leading-relaxed text-[#5E5C54]">
                {page.note}
              </p>
            )}
            <span className="w-10 h-px bg-[#C7C1B2]" aria-hidden="true" />
          </div>
        ) : page.layout === 'single' ? (
          <div className="flex-1 min-h-0 flex items-center justify-center p-1 sm:p-2">
            <div className="w-full h-full max-h-full">
              {page.slots[0] && (
                <PhotoSlotCard
                  pageId={page.id}
                  slot={page.slots[0]}
                  onAddPhoto={onAddPhotoToSlot}
                  onOpenPhoto={onOpenPhoto}
                  isInteractive={isInteractive}
                />
              )}
            </div>
          </div>
        ) : page.layout === 'pair' ? (
          <div className="flex-1 min-h-0 grid grid-rows-2 gap-3.5 sm:gap-4 p-0.5">
            {page.slots.slice(0, 2).map((slot) => (
              <div key={slot.id} className="min-h-0 w-full h-full">
                <PhotoSlotCard
                  pageId={page.id}
                  slot={slot}
                  compact
                  onAddPhoto={onAddPhotoToSlot}
                  onOpenPhoto={onOpenPhoto}
                  isInteractive={isInteractive}
                />
              </div>
            ))}
          </div>
        ) : page.layout === 'trio' ? (
          <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-3 sm:gap-3.5 p-0.5">
            {page.slots[0] && (
              <div className="col-span-2 min-h-0 w-full h-full">
                <PhotoSlotCard
                  pageId={page.id}
                  slot={page.slots[0]}
                  compact
                  onAddPhoto={onAddPhotoToSlot}
                  onOpenPhoto={onOpenPhoto}
                  isInteractive={isInteractive}
                />
              </div>
            )}
            {page.slots.slice(1, 3).map((slot) => (
              <div key={slot.id} className="min-h-0 w-full h-full">
                <PhotoSlotCard
                  pageId={page.id}
                  slot={slot}
                  compact
                  onAddPhoto={onAddPhotoToSlot}
                  onOpenPhoto={onOpenPhoto}
                  isInteractive={isInteractive}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-3 sm:gap-3.5 p-0.5">
            {page.slots.slice(0, 4).map((slot) => (
              <div key={slot.id} className="min-h-0 w-full h-full">
                <PhotoSlotCard
                  pageId={page.id}
                  slot={slot}
                  compact
                  onAddPhoto={onAddPhotoToSlot}
                  onOpenPhoto={onOpenPhoto}
                  isInteractive={isInteractive}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Subtle footer hint only on photo pages */}
      <div className="relative z-10 pt-2 mt-1 flex items-center justify-between text-[10.5px] text-[#9A968C]">
        <span>
          {page.layout === 'intro'
            ? ''
            : `${page.slots.filter((s) => s.src).length}/${page.slots.length} ${
                page.slots.length === 1 ? 'foto' : 'fotos'
              }`}
        </span>
        {isInteractive && side === 'right' && onTurnNext && (
          <span className="hidden sm:inline opacity-75">Clique na margem para virar</span>
        )}
        {isInteractive && side === 'left' && onTurnPrev && (
          <span className="hidden sm:inline opacity-75">Clique na margem para voltar</span>
        )}
      </div>
    </div>
  );
}
