import { Check, Download, ImagePlus, Upload, X } from 'lucide-react';
import React from 'react';
import {
  AlbumData,
  COVER_PRESETS,
  COVER_THEMES,
  CoverThemeId,
} from '../types/album';

interface CoverSettingsModalProps {
  open: boolean;
  album: AlbumData;
  onClose: () => void;
  onUpdateAlbum: (patch: Partial<AlbumData>) => void;
  onUploadCoverPhoto: (file: File) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

export function CoverSettingsModal({
  open,
  album,
  onClose,
  onUpdateAlbum,
  onUploadCoverPhoto,
  onExportBackup,
  onImportBackup,
}: CoverSettingsModalProps) {
  if (!open) return null;

  const handleCoverFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadCoverPhoto(file);
    e.target.value = '';
  };

  const handleBackupImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onImportBackup(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#181917]/65 backdrop-blur-sm p-0 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Personalizar capa do álbum"
    >
      <div
        className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto bg-[#FAF9F6] text-[#1D1E1C] rounded-t-2xl sm:rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#FAF9F6] border-b border-[#E5E2D9]">
          <h2 className="font-serif text-[20px] font-medium">Personalizar capa</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-[#5A5850] hover:bg-[#ECEAE3] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-6 pb-safe sm:pb-6">
          {/* Title / Subtitle / Year */}
          <div className="space-y-3.5">
            <div className="space-y-1">
              <label htmlFor="cover-title" className="block text-[12px] font-medium text-[#4F4D46]">
                Título do álbum
              </label>
              <input
                id="cover-title"
                type="text"
                value={album.title}
                onChange={(e) => onUpdateAlbum({ title: e.target.value })}
                placeholder="Ex: Viagem em Família"
                className="w-full rounded-lg border border-[#DCD8CD] bg-white px-3 py-2.5 text-[14px] font-serif text-[#1D1E1C] focus:outline-none focus:border-[#2F4538]"
              />
            </div>

            <div className="grid grid-cols-[1fr_92px] gap-3">
              <div className="space-y-1">
                <label htmlFor="cover-subtitle" className="block text-[12px] font-medium text-[#4F4D46]">
                  Subtítulo
                </label>
                <input
                  id="cover-subtitle"
                  type="text"
                  value={album.subtitle}
                  onChange={(e) => onUpdateAlbum({ subtitle: e.target.value })}
                  placeholder="Uma breve descrição"
                  className="w-full rounded-lg border border-[#DCD8CD] bg-white px-3 py-2.5 text-[13.5px] text-[#1D1E1C] focus:outline-none focus:border-[#2F4538]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="cover-year" className="block text-[12px] font-medium text-[#4F4D46]">
                  Ano
                </label>
                <input
                  id="cover-year"
                  type="text"
                  value={album.year}
                  onChange={(e) => onUpdateAlbum({ year: e.target.value })}
                  placeholder="2026"
                  maxLength={9}
                  className="w-full rounded-lg border border-[#DCD8CD] bg-white px-3 py-2.5 text-[13.5px] tabular-nums text-[#1D1E1C] focus:outline-none focus:border-[#2F4538]"
                />
              </div>
            </div>
          </div>

          {/* Linen Cloth Color */}
          <div className="space-y-2.5">
            <span className="block text-[12px] font-medium text-[#4F4D46]">
              Cor da capa em linho
            </span>
            <div className="grid grid-cols-5 gap-2">
              {COVER_THEMES.map((theme) => {
                const active = album.coverTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onUpdateAlbum({ coverTheme: theme.id as CoverThemeId })}
                    className={`group flex flex-col items-center gap-1.5 py-2 px-1 rounded-lg border transition-colors ${
                      active
                        ? 'border-[#232629] bg-[#EFEDE7]'
                        : 'border-transparent hover:bg-[#F3F1EC]'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center shadow-inner border border-black/10 linen-texture"
                      style={{ backgroundColor: theme.swatch }}
                    >
                      {active && (
                        <Check
                          className="w-4 h-4"
                          style={{ color: theme.isLight ? '#1D1E1C' : '#FAF9F6' }}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="text-[11px] text-[#4B4942] whitespace-nowrap">
                      {theme.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cover Photo */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-[#4F4D46]">
                Foto da capa
              </span>
              <label
                htmlFor="cover-upload-input"
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#2F4538] hover:underline cursor-pointer min-h-[36px]"
              >
                <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                Escolher do celular
                <input
                  id="cover-upload-input"
                  type="file"
                  accept="image/*"
                  onChange={handleCoverFile}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {COVER_PRESETS.map((preset) => {
                const selected = album.coverPhoto === preset.src;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onUpdateAlbum({
                        coverPhoto: preset.src,
                        coverPhotoZoom: Boolean(preset.zoom),
                      })
                    }
                    className={`relative aspect-[4/3] rounded-md overflow-hidden border-2 transition-colors ${
                      selected ? 'border-[#232629]' : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                    title={preset.label}
                    aria-label={preset.label}
                  >
                    <img
                      src={preset.src}
                      alt={preset.label}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${preset.zoom ? 'scale-[1.32]' : ''}`}
                    />
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => onUpdateAlbum({ coverPhoto: null, coverPhotoZoom: false })}
                className={`aspect-[4/3] rounded-md border-2 text-[11px] font-medium flex items-center justify-center transition-colors ${
                  album.coverPhoto === null
                    ? 'border-[#232629] bg-[#ECE9E1] text-[#1D1E1C]'
                    : 'border-dashed border-[#CBC6BA] text-[#6B685F] hover:bg-[#F3F1EC]'
                }`}
              >
                Sem foto
              </button>
            </div>
          </div>

          {/* Backup section */}
          <div className="pt-4 border-t border-[#E5E2D9] space-y-2.5">
            <span className="block text-[12px] font-medium text-[#4F4D46]">
              Backup local do álbum
            </span>
            <p className="text-[12px] text-[#6D6A61] leading-relaxed">
              Suas fotos ficam salvas neste dispositivo. Você também pode baixar uma cópia de segurança em arquivo.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={onExportBackup}
                className="min-h-[42px] px-3 rounded-lg border border-[#DCD8CD] bg-white text-[12.5px] font-medium text-[#1D1E1C] flex items-center justify-center gap-1.5 hover:bg-[#F2EFE8] transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                Salvar backup
              </button>
              <label
                htmlFor="import-backup-input"
                className="min-h-[42px] px-3 rounded-lg border border-[#DCD8CD] bg-white text-[12.5px] font-medium text-[#1D1E1C] flex items-center justify-center gap-1.5 hover:bg-[#F2EFE8] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                Restaurar
                <input
                  id="import-backup-input"
                  type="file"
                  accept="application/json,.json"
                  onChange={handleBackupImport}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
