import { BookOpen, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { AlbumData, COVER_THEMES } from '../types/album';

interface BookCoverProps {
  album: AlbumData;
  onOpen: () => void;
  onEditCover: () => void;
  photoCount: number;
}

export function BookCover({ album, onOpen, onEditCover, photoCount }: BookCoverProps) {
  const theme = COVER_THEMES.find((t) => t.id === album.coverTheme) ?? COVER_THEMES[0];
  const [imgFailed, setImgFailed] = useState(false);

  const showPhoto = Boolean(album.coverPhoto) && !imgFailed;

  return (
    <div className="flex flex-col items-center justify-center w-full py-2 sm:py-4">
      <div className="relative group w-full max-w-[360px] sm:max-w-[430px] aspect-[3/4]">
        {/* Main clickable hardcover book */}
        <button
          type="button"
          onClick={onOpen}
          aria-label="Abrir álbum de fotos"
          className="relative w-full h-full rounded-r-[10px] rounded-l-[4px] overflow-hidden text-left transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-[-0.4deg] active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2F4538] book-cover-shadow linen-texture"
          style={{ backgroundColor: theme.bg, color: theme.foil }}
        >
          {/* Left binding spine crease */}
          <div className="absolute inset-y-0 left-0 w-7 sm:w-8 spine-groove pointer-events-none z-10" />
          <div
            className="absolute inset-y-0 left-[26px] sm:left-[30px] w-px pointer-events-none z-10"
            style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
          />

          {/* Blind-debossed inner perimeter frame */}
          <div
            className="absolute inset-y-5 right-5 left-11 sm:inset-y-7 sm:right-7 sm:left-14 border rounded-[2px] flex flex-col justify-between p-5 sm:p-7"
            style={{ borderColor: theme.border }}
          >
            {/* Top metadata */}
            <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.18em] uppercase font-medium" style={{ color: theme.foilMuted }}>
              <span>Álbum</span>
              <span className="tabular-nums">{album.year}</span>
            </div>

            {/* Center title + cameo photograph */}
            <div className="flex flex-col items-center text-center my-auto gap-4 sm:gap-5">
              {showPhoto ? (
                <div
                  className="relative w-full aspect-[4/3] overflow-hidden rounded-[2px] shadow-[inset_0_1px_4px_rgba(0,0,0,0.45),0_1px_0_rgba(255,255,255,0.12)] border"
                  style={{ borderColor: theme.border }}
                >
                  <img
                    src={album.coverPhoto ?? ''}
                    alt={album.title || 'Capa do álbum'}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
                      album.coverPhotoZoom ? 'scale-[1.32]' : ''
                    }`}
                  />
                  {/* Subtle recessed bevel shadow */}
                  <div className="absolute inset-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.28)] pointer-events-none" />
                </div>
              ) : (
                <div
                  className="w-16 h-px my-4"
                  style={{ backgroundColor: theme.border }}
                />
              )}

              <div className="space-y-1.5 max-w-full px-1">
                <h1
                  className="font-serif text-[26px] sm:text-[32px] leading-[1.12] font-medium tracking-[-0.015em] break-words"
                  style={{ color: theme.foil, textWrap: 'balance' }}
                >
                  {album.title || 'Nossas Memórias'}
                </h1>
                {album.subtitle && (
                  <p
                    className="text-[12.5px] sm:text-[13px] leading-relaxed line-clamp-2"
                    style={{ color: theme.foilMuted }}
                  >
                    {album.subtitle}
                  </p>
                )}
              </div>
            </div>

            {/* Bottom tactile open invitation */}
            <div className="flex items-center justify-between pt-3 border-t text-[12px]" style={{ borderColor: theme.border, color: theme.foilMuted }}>
              <span className="tabular-nums">
                {photoCount === 0
                  ? 'Pronto para fotos'
                  : photoCount === 1
                    ? '1 foto'
                    : `${photoCount} fotos`}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: theme.foil }}>
                Abrir
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>

        {/* Discreet cover customize trigger outside book hit target */}
        <button
          type="button"
          onClick={onEditCover}
          className="absolute top-3 right-3 z-20 min-h-[40px] px-3 rounded-lg flex items-center gap-1.5 text-[12px] font-medium bg-[#FAF9F6]/92 text-[#1D1E1C] shadow-md backdrop-blur-sm hover:bg-white transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#2F4538]"
          aria-label="Personalizar capa do álbum"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          Capa
        </button>
      </div>

      {/* Quiet caption below cover */}
      <p className="mt-5 text-[13px] text-[#5B5A55] text-center">
        Toque na capa para abrir e virar as páginas
      </p>
    </div>
  );
}
