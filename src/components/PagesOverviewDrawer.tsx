import {
  ArrowDown,
  ArrowUp,
  Book,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  AlbumData,
  COVER_THEMES,
  getLayoutLabel,
  PageLayout,
} from '../types/album';

interface PagesOverviewDrawerProps {
  open: boolean;
  album: AlbumData;
  isOpen: boolean;
  activePageIndex: number;
  onClose: () => void;
  onGoToCover: () => void;
  onSelectPage: (index: number) => void;
  onAddPage: (layout?: PageLayout) => void;
  onDeletePage: (pageId: string) => void;
  onMovePage: (pageIndex: number, direction: 'up' | 'down') => void;
}

export function PagesOverviewDrawer({
  open,
  album,
  isOpen,
  activePageIndex,
  onClose,
  onGoToCover,
  onSelectPage,
  onAddPage,
  onDeletePage,
  onMovePage,
}: PagesOverviewDrawerProps) {
  if (!open) return null;

  const theme = COVER_THEMES.find((t) => t.id === album.coverTheme) ?? COVER_THEMES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#181917]/55 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Sumário de páginas do álbum"
    >
      <div
        className="w-full max-w-sm h-full bg-[#FAF9F6] text-[#1D1E1C] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E2D9]">
          <div>
            <h2 className="font-serif text-[20px] font-medium leading-tight">Páginas</h2>
            <p className="text-[12px] text-[#706D64] tabular-nums">
              {album.pages.length} {album.pages.length === 1 ? 'página' : 'páginas'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar sumário"
            className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-[#5A5850] hover:bg-[#ECEAE3] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {/* Cover entry */}
          <button
            type="button"
            onClick={() => {
              onGoToCover();
              onClose();
            }}
            className={`w-full flex items-center gap-3.5 p-2.5 rounded-xl border transition-colors text-left ${
              !isOpen
                ? 'border-[#232629] bg-[#EFEDE7]'
                : 'border-[#E7E4DC] bg-white hover:bg-[#F3F1EC]'
            }`}
          >
            <div
              className="w-12 h-16 rounded-r-[4px] rounded-l-[2px] shrink-0 flex items-center justify-center linen-texture shadow-sm overflow-hidden"
              style={{ backgroundColor: theme.bg, color: theme.foil }}
            >
              {album.coverPhoto ? (
                <img
                  src={album.coverPhoto}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-8 h-6 object-cover rounded-[1px]"
                />
              ) : (
                <Book className="w-4 h-4 opacity-80" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-[14.5px] font-medium truncate">
                {album.title || 'Capa do álbum'}
              </p>
              <p className="text-[12px] text-[#706D64]">Capa principal · {album.year}</p>
            </div>
          </button>

          {/* Inner pages */}
          {album.pages.map((page, index) => {
            const isCurrent = isOpen && index === activePageIndex;
            const filledCount = page.slots.filter((s) => s.src).length;
            const firstPhoto = page.slots.find((s) => s.src)?.src;

            return (
              <div
                key={page.id}
                className={`flex items-center gap-2 p-2 rounded-xl border transition-colors ${
                  isCurrent
                    ? 'border-[#232629] bg-[#EFEDE7]'
                    : 'border-[#E7E4DC] bg-white hover:bg-[#F3F1EC]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectPage(index);
                    onClose();
                  }}
                  className="flex-1 min-w-0 flex items-center gap-3 text-left"
                >
                  <div className="w-12 h-16 rounded-[3px] shrink-0 bg-[#FAF9F6] border border-[#DBD6CA] overflow-hidden flex items-center justify-center p-1">
                    {page.layout === 'intro' ? (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                        <span className="w-6 h-px bg-[#BCB7AA]" />
                        <span className="w-8 h-px bg-[#D3CFC5]" />
                        <span className="w-5 h-px bg-[#BCB7AA]" />
                      </div>
                    ) : firstPhoto ? (
                      <div className="w-full h-full grid grid-cols-1 gap-0.5">
                        <img
                          src={firstPhoto}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded-[1px]"
                        />
                      </div>
                    ) : (
                      <div
                        className={`w-full h-full grid gap-0.5 ${
                          page.layout === 'single'
                            ? 'grid-cols-1'
                            : page.layout === 'pair'
                              ? 'grid-rows-2'
                              : 'grid-cols-2 grid-rows-2'
                        }`}
                      >
                        {page.slots.map((s) => (
                          <span key={s.id} className="bg-[#ECE9E1] rounded-[1px]" />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-medium text-[#1D1E1C] tabular-nums">
                      Página {String(index + 1).padStart(2, '0')}
                    </p>
                    <p className="text-[12px] text-[#706D64] truncate">
                      {page.layout === 'intro'
                        ? page.title || 'Dedicatória'
                        : `${getLayoutLabel(page.layout)} · ${filledCount}/${page.slots.length}`}
                    </p>
                  </div>
                </button>

                <div className="flex items-center shrink-0">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMovePage(index, 'up')}
                    aria-label="Mover página para cima"
                    className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-[#646158] hover:bg-[#E5E2D9] disabled:opacity-30 transition-colors"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={index === album.pages.length - 1}
                    onClick={() => onMovePage(index, 'down')}
                    aria-label="Mover página para baixo"
                    className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-[#646158] hover:bg-[#E5E2D9] disabled:opacity-30 transition-colors"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={album.pages.length <= 1}
                    onClick={() => onDeletePage(page.id)}
                    aria-label="Excluir página"
                    className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-[#8C3B32] hover:bg-[#8C3B32]/10 disabled:opacity-30 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 border-t border-[#E5E2D9] bg-[#FAF9F6] pb-safe sm:pb-4 space-y-2.5">
          <p className="text-[11.5px] font-medium text-[#6C6960]">Acrescentar nova página</p>
          <div className="grid grid-cols-4 gap-1.5">
            {(['single', 'pair', 'trio', 'grid'] as PageLayout[]).map((layout) => (
              <button
                key={layout}
                type="button"
                onClick={() => {
                  onAddPage(layout);
                  onClose();
                }}
                className="min-h-[40px] px-2 rounded-lg border border-[#DCD8CD] bg-white text-[12px] font-medium text-[#1D1E1C] hover:bg-[#232629] hover:text-[#FAF9F6] hover:border-[#232629] transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3 h-3 shrink-0" aria-hidden="true" />
                {layout === 'single' ? '1' : layout === 'pair' ? '2' : layout === 'trio' ? '3' : '4'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
