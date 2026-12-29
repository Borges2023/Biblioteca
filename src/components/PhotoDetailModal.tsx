import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import React, { useEffect } from 'react';
import { PhotoSlot } from '../types/album';

interface PhotoDetailModalProps {
  slot: PhotoSlot | null;
  pageId: string | null;
  pageNumber: number;
  canStepPrev: boolean;
  canStepNext: boolean;
  onClose: () => void;
  onUpdateSlot: (pageId: string, slotId: string, patch: Partial<PhotoSlot>) => void;
  onReplacePhoto: (pageId: string, slotId: string, file: File) => void;
  onRemovePhoto: (pageId: string, slotId: string) => void;
  onStepPrev: () => void;
  onStepNext: () => void;
}

export function PhotoDetailModal({
  slot,
  pageId,
  pageNumber,
  canStepPrev,
  canStepNext,
  onClose,
  onUpdateSlot,
  onReplacePhoto,
  onRemovePhoto,
  onStepPrev,
  onStepNext,
}: PhotoDetailModalProps) {
  useEffect(() => {
    if (!slot) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && canStepPrev) onStepPrev();
      if (e.key === 'ArrowRight' && canStepNext) onStepNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [slot, canStepPrev, canStepNext, onClose, onStepPrev, onStepNext]);

  if (!slot || !pageId || !slot.src) return null;

  const replaceInputId = `replace-photo-${slot.id}`;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onReplacePhoto(pageId, slot.id, file);
    }
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#181917]/75 backdrop-blur-sm p-0 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Detalhes da fotografia"
    >
      <div
        className="w-full sm:max-w-3xl max-h-[92dvh] bg-[#FAF9F6] text-[#1D1E1C] rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Photo Stage */}
        <div className="relative bg-[#1B1C1A] flex items-center justify-center min-h-[260px] max-h-[48dvh] md:max-h-[78dvh] md:flex-1 p-4 sm:p-6 overflow-hidden">
          <img
            src={slot.src}
            alt={slot.caption || 'Fotografia ampliada'}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[42dvh] md:max-h-[68dvh] object-contain rounded-[2px] transition-transform duration-300 ease-out"
            style={{
              transform: slot.rotation ? `rotate(${slot.rotation}deg)` : undefined,
            }}
          />

          {canStepPrev && (
            <button
              type="button"
              onClick={onStepPrev}
              aria-label="Foto anterior"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
          {canStepNext && (
            <button
              type="button"
              onClick={onStepNext}
              aria-label="Próxima foto"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar visualização"
            className="md:hidden absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full bg-black/50 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Clean Editor Pane */}
        <div className="w-full md:w-[290px] flex flex-col justify-between p-5 sm:p-6 gap-5 overflow-y-auto">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E2D9]">
              <span className="text-[12px] font-medium text-[#6C6960] tabular-nums">
                Página {String(pageNumber).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="hidden md:flex min-w-[36px] min-h-[36px] rounded-lg items-center justify-center text-[#5D5B53] hover:bg-[#ECEAE3] transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <label
                  htmlFor="photo-caption-input"
                  className="block text-[12px] font-medium text-[#4F4D46]"
                >
                  Legenda
                </label>
                <textarea
                  id="photo-caption-input"
                  value={slot.caption}
                  onChange={(e) =>
                    onUpdateSlot(pageId, slot.id, { caption: e.target.value })
                  }
                  placeholder="Escreva uma lembrança sobre este momento..."
                  rows={3}
                  className="w-full rounded-lg border border-[#DCD8CD] bg-white px-3 py-2 text-[13.5px] font-serif text-[#1D1E1C] placeholder:font-sans placeholder:text-[#9D9A90] resize-none focus:outline-none focus:border-[#2F4538]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="photo-date-input"
                  className="block text-[12px] font-medium text-[#4F4D46]"
                >
                  Data
                </label>
                <input
                  id="photo-date-input"
                  type="text"
                  value={slot.date}
                  onChange={(e) =>
                    onUpdateSlot(pageId, slot.id, { date: e.target.value })
                  }
                  placeholder="Ex: 14 jan 2026"
                  className="w-full rounded-lg border border-[#DCD8CD] bg-white px-3 py-2 text-[13px] tabular-nums text-[#1D1E1C] placeholder:text-[#9D9A90] focus:outline-none focus:border-[#2F4538]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[#E5E2D9] pb-safe sm:pb-0">
            <div className="grid grid-cols-2 gap-2">
              <label
                htmlFor={replaceInputId}
                className="min-h-[44px] px-3 rounded-lg bg-[#232629] text-[#FAF9F6] text-[12.5px] font-medium flex items-center justify-center gap-1.5 hover:bg-[#35393E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                Trocar
                <input
                  id={replaceInputId}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={() =>
                  onUpdateSlot(pageId, slot.id, {
                    rotation: (slot.rotation + 90) % 360,
                  })
                }
                className="min-h-[44px] px-3 rounded-lg border border-[#DCD8CD] bg-white text-[#1D1E1C] text-[12.5px] font-medium flex items-center justify-center gap-1.5 hover:bg-[#F2EFE8] transition-colors whitespace-nowrap"
              >
                <RotateCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                Girar
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onRemovePhoto(pageId, slot.id);
                onClose();
              }}
              className="w-full min-h-[42px] px-3 rounded-lg text-[12.5px] font-medium text-[#8C3B32] hover:bg-[#8C3B32]/8 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Remover foto da página
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
