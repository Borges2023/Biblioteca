import React, { useEffect, useRef, useState } from 'react';
import { AlbumData, AlbumPage } from '../types/album';
import { AlbumPageView } from './AlbumPageView';
import { BookCover } from './BookCover';

interface AlbumBookProps {
  album: AlbumData;
  isOpen: boolean;
  activePageIndex: number; // 0-based page index
  isDesktop: boolean;
  photoCount: number;
  flipState: {
    direction: 'forward' | 'backward';
    fromSpreadStart: number;
    toSpreadStart: number;
    fromPageIndex: number;
    toPageIndex: number;
  } | null;
  onOpenCover: () => void;
  onEditCover: () => void;
  onTurnPrev: () => void;
  onTurnNext: () => void;
  onAddPhotoToSlot: (pageId: string, slotId: string, file: File) => void;
  onOpenPhoto: (pageId: string, slotId: string) => void;
  onUpdateIntro: (pageId: string, patch: { title?: string; note?: string }) => void;
  onAddPage: () => void;
}

export function AlbumBook({
  album,
  isOpen,
  activePageIndex,
  isDesktop,
  photoCount,
  flipState,
  onOpenCover,
  onEditCover,
  onTurnPrev,
  onTurnNext,
  onAddPhotoToSlot,
  onOpenPhoto,
  onUpdateIntro,
  onAddPage,
}: AlbumBookProps) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [swipeHintOffset, setSwipeHintOffset] = useState(0);

  // Reset swipe drag offset when page changes
  useEffect(() => {
    setSwipeHintOffset(0);
  }, [activePageIndex, isOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isOpen || flipState) return;
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || !isOpen || flipState) return;
    const touch = e.touches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) < 90) {
      setSwipeHintOffset(dx * 0.14);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || !isOpen || flipState) {
      setSwipeHintOffset(0);
      return;
    }
    const touch = e.changedTouches[0];
    const start = touchStartRef.current;
    touchStartRef.current = null;
    setSwipeHintOffset(0);
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) {
        onTurnNext();
      } else {
        onTurnPrev();
      }
    }
  };

  if (!isOpen) {
    return (
      <div className="w-full flex items-center justify-center px-4">
        <BookCover
          album={album}
          onOpen={onOpenCover}
          onEditCover={onEditCover}
          photoCount={photoCount}
        />
      </div>
    );
  }

  const getPage = (index: number): AlbumPage | null =>
    index >= 0 && index < album.pages.length ? album.pages[index] : null;

  // Desktop 2-page physical spread with true 3D turning leaf
  if (isDesktop) {
    const spreadStart = Math.floor(activePageIndex / 2) * 2;
    const displayLeftIndex = flipState
      ? flipState.direction === 'forward'
        ? flipState.fromSpreadStart
        : flipState.toSpreadStart
      : spreadStart;
    const displayRightIndex = flipState
      ? flipState.direction === 'forward'
        ? flipState.toSpreadStart + 1
        : flipState.fromSpreadStart + 1
      : spreadStart + 1;

    const leafFrontPage = flipState
      ? flipState.direction === 'forward'
        ? getPage(flipState.fromSpreadStart + 1)
        : getPage(flipState.fromSpreadStart)
      : null;
    const leafBackPage = flipState
      ? flipState.direction === 'forward'
        ? getPage(flipState.toSpreadStart)
        : getPage(flipState.toSpreadStart + 1)
      : null;

    const leftPage = getPage(displayLeftIndex);
    const rightPage = getPage(displayRightIndex);
    const isRightEnd = displayRightIndex >= album.pages.length;

    return (
      <div
        className="w-full flex items-center justify-center px-6 lg:px-10 select-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="book-stage relative w-full max-w-[980px] aspect-[3/2] max-h-[68vh]">
          {/* Outer hardcover board visible as thin edge around the open pages */}
          <div className="absolute -inset-x-[10px] -inset-y-[8px] rounded-[10px] bg-[#232629] book-spread-shadow pointer-events-none" />

          {/* Spread container */}
          <div className="relative w-full h-full grid grid-cols-2">
            {/* Base Left Page */}
            <div className="relative w-full h-full rounded-l-[6px] page-stack-left overflow-hidden">
              <AlbumPageView
                page={leftPage}
                pageNumber={displayLeftIndex + 1}
                side="left"
                albumTitle={album.title}
                onTurnPrev={onTurnPrev}
                onAddPhotoToSlot={onAddPhotoToSlot}
                onOpenPhoto={onOpenPhoto}
                onUpdateIntro={onUpdateIntro}
                onAddPage={onAddPage}
                isInteractive={!flipState}
              />
              {flipState?.direction === 'backward' && (
                <div className="pointer-events-none absolute inset-0 bg-[#1A1916] animate-curl-shade z-30" />
              )}
            </div>

            {/* Base Right Page */}
            <div className="relative w-full h-full rounded-r-[6px] page-stack-right overflow-hidden">
              <AlbumPageView
                page={rightPage}
                pageNumber={displayRightIndex + 1}
                side="right"
                isEndPage={isRightEnd}
                albumTitle={album.title}
                onTurnNext={onTurnNext}
                onAddPhotoToSlot={onAddPhotoToSlot}
                onOpenPhoto={onOpenPhoto}
                onUpdateIntro={onUpdateIntro}
                onAddPage={onAddPage}
                isInteractive={!flipState}
              />
              {flipState?.direction === 'forward' && (
                <div className="pointer-events-none absolute inset-0 bg-[#1A1916] animate-curl-shade z-30" />
              )}
            </div>

            {/* Center spine crease line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-r from-black/15 via-black/28 to-black/10 z-20"
            />

            {/* Animated 3D turning leaf */}
            {flipState && flipState.direction === 'forward' && (
              <div className="book-leaf absolute inset-y-0 left-1/2 w-1/2 z-40 animate-flip-forward-spread pointer-events-none">
                <div className="book-face absolute inset-0 overflow-hidden rounded-r-[6px] border-r border-[#C9C3B4] shadow-[-8px_0_28px_rgba(0,0,0,0.2)]">
                  <AlbumPageView
                    page={leafFrontPage}
                    pageNumber={flipState.fromSpreadStart + 2}
                    side="right"
                    isEndPage={flipState.fromSpreadStart + 1 >= album.pages.length}
                    albumTitle={album.title}
                    onAddPhotoToSlot={onAddPhotoToSlot}
                    onOpenPhoto={onOpenPhoto}
                    onUpdateIntro={onUpdateIntro}
                    isInteractive={false}
                  />
                  <div className="pointer-events-none absolute inset-0 animate-sheet-sheen" />
                </div>
                <div className="book-face book-face-back absolute inset-0 overflow-hidden rounded-l-[6px] border-l border-[#C9C3B4] shadow-[8px_0_28px_rgba(0,0,0,0.2)]">
                  <AlbumPageView
                    page={leafBackPage}
                    pageNumber={flipState.toSpreadStart + 1}
                    side="left"
                    albumTitle={album.title}
                    onAddPhotoToSlot={onAddPhotoToSlot}
                    onOpenPhoto={onOpenPhoto}
                    onUpdateIntro={onUpdateIntro}
                    isInteractive={false}
                  />
                  <div className="pointer-events-none absolute inset-0 animate-sheet-sheen" />
                </div>
              </div>
            )}

            {flipState && flipState.direction === 'backward' && (
              <div className="book-leaf absolute inset-y-0 left-0 w-1/2 z-40 animate-flip-backward-spread pointer-events-none">
                <div className="book-face absolute inset-0 overflow-hidden rounded-l-[6px] border-l border-[#C9C3B4] shadow-[8px_0_28px_rgba(0,0,0,0.2)]">
                  <AlbumPageView
                    page={leafFrontPage}
                    pageNumber={flipState.fromSpreadStart + 1}
                    side="left"
                    albumTitle={album.title}
                    onAddPhotoToSlot={onAddPhotoToSlot}
                    onOpenPhoto={onOpenPhoto}
                    onUpdateIntro={onUpdateIntro}
                    isInteractive={false}
                  />
                  <div className="pointer-events-none absolute inset-0 animate-sheet-sheen" />
                </div>
                <div className="book-face book-face-back absolute inset-0 overflow-hidden rounded-r-[6px] border-r border-[#C9C3B4] shadow-[-8px_0_28px_rgba(0,0,0,0.2)]">
                  <AlbumPageView
                    page={leafBackPage}
                    pageNumber={flipState.toSpreadStart + 2}
                    side="right"
                    isEndPage={flipState.toSpreadStart + 1 >= album.pages.length}
                    albumTitle={album.title}
                    onAddPhotoToSlot={onAddPhotoToSlot}
                    onOpenPhoto={onOpenPhoto}
                    onUpdateIntro={onUpdateIntro}
                    isInteractive={false}
                  />
                  <div className="pointer-events-none absolute inset-0 animate-sheet-sheen" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Mobile Single-Page Realistic Flip View
  const currentPage = getPage(activePageIndex);
  const outgoingPage = flipState ? getPage(flipState.fromPageIndex) : null;
  const incomingPage = flipState ? getPage(flipState.toPageIndex) : null;

  return (
    <div
      className="w-full flex items-center justify-center px-4 select-none"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="book-stage relative w-full max-w-[430px] aspect-[3/4] max-h-[68dvh]">
        {/* Backing cover rim */}
        <div className="absolute -inset-y-[5px] -left-[4px] -right-[8px] rounded-r-[10px] rounded-l-[4px] bg-[#232629] book-spread-shadow pointer-events-none" />

        {/* Base visible page */}
        <div
          className="relative w-full h-full rounded-r-[8px] rounded-l-[3px] page-stack-right overflow-hidden transition-transform duration-150 ease-out"
          style={{
            transform: swipeHintOffset ? `translateX(${swipeHintOffset}px)` : undefined,
          }}
        >
          <AlbumPageView
            page={
              flipState
                ? flipState.direction === 'forward'
                  ? incomingPage
                  : outgoingPage
                : currentPage
            }
            pageNumber={
              (flipState
                ? flipState.direction === 'forward'
                  ? flipState.toPageIndex
                  : flipState.fromPageIndex
                : activePageIndex) + 1
            }
            side="single"
            albumTitle={album.title}
            onTurnPrev={onTurnPrev}
            onTurnNext={onTurnNext}
            onAddPhotoToSlot={onAddPhotoToSlot}
            onOpenPhoto={onOpenPhoto}
            onUpdateIntro={onUpdateIntro}
            onAddPage={onAddPage}
            isInteractive={!flipState}
          />
          {flipState && (
            <div className="pointer-events-none absolute inset-0 animate-mobile-reveal-shade z-30" />
          )}
        </div>

        {/* Turning single-page leaf */}
        {flipState && flipState.direction === 'forward' && (
          <div className="book-leaf absolute inset-0 rounded-r-[8px] rounded-l-[3px] border-r-2 border-[#C7C0B0] overflow-hidden shadow-[0_22px_48px_rgba(0,0,0,0.28)] z-40 animate-flip-forward-single pointer-events-none">
            <AlbumPageView
              page={outgoingPage}
              pageNumber={flipState.fromPageIndex + 1}
              side="single"
              albumTitle={album.title}
              onAddPhotoToSlot={onAddPhotoToSlot}
              onOpenPhoto={onOpenPhoto}
              onUpdateIntro={onUpdateIntro}
              isInteractive={false}
            />
            <div className="pointer-events-none absolute inset-0 animate-sheet-sheen" />
          </div>
        )}

        {flipState && flipState.direction === 'backward' && (
          <div className="book-leaf absolute inset-0 rounded-r-[8px] rounded-l-[3px] border-r-2 border-[#C7C0B0] overflow-hidden shadow-[0_22px_48px_rgba(0,0,0,0.28)] z-40 animate-flip-backward-single pointer-events-none">
            <AlbumPageView
              page={incomingPage}
              pageNumber={flipState.toPageIndex + 1}
              side="single"
              albumTitle={album.title}
              onAddPhotoToSlot={onAddPhotoToSlot}
              onOpenPhoto={onOpenPhoto}
              onUpdateIntro={onUpdateIntro}
              isInteractive={false}
            />
            <div className="pointer-events-none absolute inset-0 animate-sheet-sheen" />
          </div>
        )}
      </div>
    </div>
  );
}
