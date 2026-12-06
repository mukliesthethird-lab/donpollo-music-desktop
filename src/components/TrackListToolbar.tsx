import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowUpDown, ChevronDown, Layers, X, Check } from 'lucide-react';
import type { DuplicateGroup, PlaylistSortMode } from '../utils/playlistUtils';
import { getCleanThumbnail, getHighResImage } from '../utils/mediaHelpers';

interface TrackListToolbarProps {
  query: string;
  onQueryChange: (val: string) => void;
  sortBy: PlaylistSortMode;
  onSortChange: (val: PlaylistSortMode) => void;
  filteredCount: number;
  totalCount: number;
  duplicateGroups: DuplicateGroup[];
  canRemoveDuplicates: boolean;
  onRemoveDuplicates: (indicesToRemove: Set<number>) => void;
  formatTime: (sec: number) => string;
  t: (key: any, params?: Record<string, string>) => string;
}

export const TrackListToolbar: React.FC<TrackListToolbarProps> = ({
  query,
  onQueryChange,
  sortBy,
  onSortChange,
  filteredCount,
  totalCount,
  duplicateGroups,
  canRemoveDuplicates,
  onRemoveDuplicates,
  formatTime,
  t,
}) => {
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [showSortMenu, setShowSortMenu] = useState(false);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  const sortOptions: { id: PlaylistSortMode; label: string }[] = useMemo(
    () => [
      { id: 'default', label: t('sortDefault') },
      { id: 'title_asc', label: t('sortTitleAsc') },
      { id: 'title_desc', label: t('sortTitleDesc') },
      { id: 'artist_asc', label: t('sortArtistAsc') },
      { id: 'duration_asc', label: t('sortDurationAsc') },
      { id: 'duration_desc', label: t('sortDurationDesc') },
      { id: 'offline_first', label: t('sortOfflineFirst') },
    ],
    [t]
  );

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setShowSortMenu(false);
      }
    };
    if (showSortMenu) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showSortMenu]);

  const totalDuplicates = duplicateGroups.reduce((acc, g) => acc + g.duplicates.length, 0);

  useEffect(() => {
    if (!isReviewOpen) return;
    const allDupIndices = new Set<number>();
    for (const g of duplicateGroups) {
      for (const d of g.duplicates) {
        allDupIndices.add(d.index);
      }
    }
    setSelectedIndices(allDupIndices);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsReviewOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isReviewOpen, duplicateGroups]);

  const toggleIndex = (idx: number) => {
    setSelectedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  if (totalCount === 0) return null;

  return (
    <>
      <div className="dp-track-toolbar">
        <div className="artist-search-box" style={{ minWidth: '220px', maxWidth: '320px', height: '34px', flex: '1 1 220px' }}>
          <Search size={14} className="artist-search-icon" />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={t('filterTracksPlaceholder')}
            className="artist-search-input"
          />
          {query && (
            <button
              type="button"
              className="artist-search-clear-btn"
              onClick={() => onQueryChange('')}
              aria-label={t('clearFilter')}
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="dp-track-toolbar-right">
          <span className="dp-track-count">
            {query.trim()
              ? `${filteredCount} / ${totalCount}`
              : `${totalCount} ${t('songs')}`}
          </span>

          <div ref={sortMenuRef} style={{ position: 'relative', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setShowSortMenu((prev) => !prev)}
              aria-label={t('sortTracksLabel')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                height: '34px',
                padding: '0 12px',
                borderRadius: '8px',
                border: `1px solid ${showSortMenu ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'border-color 0.16s ease, background-color 0.16s ease',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <ArrowUpDown size={13} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                <span style={{ display: 'inline-grid', alignItems: 'center', textAlign: 'left' }}>
                  {sortOptions.map((opt) => (
                    <span
                      key={opt.id}
                      aria-hidden={opt.id !== sortBy}
                      style={{
                        gridArea: '1 / 1',
                        whiteSpace: 'nowrap',
                        visibility: opt.id === sortBy ? 'visible' : 'hidden',
                      }}
                    >
                      {opt.label}
                    </span>
                  ))}
                </span>
              </span>
              <ChevronDown
                size={13}
                style={{
                  color: 'var(--text-muted)',
                  flexShrink: 0,
                  transform: showSortMenu ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.16s ease',
                }}
              />
            </button>

            {showSortMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  right: 0,
                  minWidth: '100%',
                  background: 'var(--bg-sidebar)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '5px',
                  boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
                  zIndex: 50,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                }}
              >
                {sortOptions.map((opt) => {
                  const active = sortBy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onSortChange(opt.id);
                        setShowSortMenu(false);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        padding: '8px 10px',
                        border: 'none',
                        borderRadius: '7px',
                        background: active ? 'rgba(var(--accent-primary-rgb), 0.16)' : 'transparent',
                        color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                        fontSize: '12px',
                        fontWeight: active ? 700 : 500,
                        cursor: 'pointer',
                        textAlign: 'left',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span>{opt.label}</span>
                      {active && <Check size={13} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {canRemoveDuplicates && totalDuplicates > 0 && (
            <button
              type="button"
              className="dp-dup-trigger-btn"
              onClick={() => setIsReviewOpen(true)}
            >
              <Layers size={14} strokeWidth={1.6} />
              <span>{t('duplicatesFoundCount', { count: String(totalDuplicates) })}</span>
            </button>
          )}
        </div>
      </div>

      {isReviewOpen && (
        <div className="modal-overlay" onClick={() => setIsReviewOpen(false)} style={{ zIndex: 99999 }}>
          <div className="modal dp-dup-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dp-dup-modal-header">
              <div>
                <h3 className="dp-dup-modal-title">{t('duplicateReviewTitle')}</h3>
                <p className="dp-dup-modal-subtitle">
                  {t('duplicateReviewDesc', { count: String(totalDuplicates) })}
                </p>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setIsReviewOpen(false)}
                aria-label={t('closeModal')}
              >
                <X size={18} strokeWidth={1.6} />
              </button>
            </div>

            <div className="dp-dup-groups">
              {duplicateGroups.map((group) => (
                <div key={group.key} className="dp-dup-group">
                  <div className="dp-dup-row is-keep">
                    <img
                      src={getCleanThumbnail(group.keepSong.thumbnail) || getHighResImage(group.keepSong.cover)}
                      alt=""
                      className="dp-dup-thumb"
                    />
                    <div className="dp-dup-meta">
                      <div className="dp-dup-song-title">{group.keepSong.title}</div>
                      <div className="dp-dup-song-sub">
                        {group.keepSong.artist} · {formatTime(group.keepSong.duration)}
                      </div>
                    </div>
                    <span className="dp-dup-tag is-keep">{t('duplicateKeep')}</span>
                  </div>

                  {group.duplicates.map((dup) => {
                    const checked = selectedIndices.has(dup.index);
                    return (
                      <label key={dup.index} className={`dp-dup-row is-copy ${checked ? 'is-checked' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleIndex(dup.index)}
                          className="dp-dup-checkbox-native"
                        />
                        <span className={`dp-dup-checkbox ${checked ? 'checked' : ''}`} aria-hidden="true">
                          {checked && <Check size={12} strokeWidth={2.5} />}
                        </span>
                        <img
                          src={getCleanThumbnail(dup.song.thumbnail) || getHighResImage(dup.song.cover)}
                          alt=""
                          className="dp-dup-thumb"
                        />
                        <div className="dp-dup-meta">
                          <div className="dp-dup-song-title">{dup.song.title}</div>
                          <div className="dp-dup-song-sub">
                            {dup.song.artist} · {formatTime(dup.song.duration)}
                          </div>
                        </div>
                        <span className="dp-dup-tag is-reason">
                          {dup.reason === 'exact' ? t('duplicateExact') : t('duplicateSimilar')}
                        </span>
                      </label>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="dp-dup-modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsReviewOpen(false)}
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={selectedIndices.size === 0}
                onClick={() => {
                  onRemoveDuplicates(selectedIndices);
                  setIsReviewOpen(false);
                }}
              >
                {t('removeSelectedDuplicates', { count: String(selectedIndices.size) })}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
