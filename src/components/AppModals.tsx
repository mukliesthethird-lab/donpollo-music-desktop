import React from 'react';
import {
  Loader2,
  MessageSquare,
  Clock,
  X,
  ListMusic,
  Heart,
  FolderPlus,
  Download,
  Mic2,
  Trophy,
  Share2,
  Copy,
  Upload,
  Plus,
  Check,
  Link2,
  Search,
} from 'lucide-react';
import { ShortcutsModal } from './ShortcutsModal';
import { isMixPlaylist, getMixPlaylistCover } from '../utils/spotifyMixCover';
import { spawnTrackArc } from '../utils/actionMotion';
import { isSongInPlaylist } from '../utils/playlistUtils';
import {
  getCleanThumbnail,
  getHighResImage,
  type Playlist,
  type DiscordUser,
  type Page,
} from '../utils/mediaHelpers';

export interface AppModalsProps {
  t: (key: any, params?: Record<string, string>) => string;
  toastData: { id?: number; msg: string; type?: string; icon?: React.ReactNode } | null;
  showToast: (msg: string, type?: any, icon?: React.ReactNode) => void;
  playlistToDelete: string | null;
  setPlaylistToDelete: (id: string | null) => void;
  deletePlaylist: (id: string) => void;
  showShortcutsModal: boolean;
  setShowShortcutsModal: (open: boolean) => void;
  showClearCacheConfirm: boolean;
  setShowClearCacheConfirm: (open: boolean) => void;
  confirmClearCacheAction: () => void;
  showLogoutConfirm: boolean;
  setShowLogoutConfirm: (open: boolean) => void;
  confirmLogoutAction: () => void;
  userToKick: { id: string; name: string } | null;
  setUserToKick: (u: { id: string; name: string } | null) => void;
  confirmKickAction: () => void;
  showClearQueueConfirm: boolean;
  setShowClearQueueConfirm: (open: boolean) => void;
  confirmClearQueueAction: () => void;
  showClearHistoryConfirm: boolean;
  setShowClearHistoryConfirm: (open: boolean) => void;
  setPlayHistory: React.Dispatch<React.SetStateAction<any[]>>;
  showClearPlaylistsConfirm: boolean;
  setShowClearPlaylistsConfirm: (open: boolean) => void;
  setPlaylists: React.Dispatch<React.SetStateAction<Playlist[]>>;
  isGlobalLoading: boolean;
  playlistToRemove: string | null;
  setPlaylistToRemove: (id: string | null) => void;
  discordUser: DiscordUser | null;
  setSavedPlaylists: React.Dispatch<React.SetStateAction<string[]>>;
  activePlaylistId: string | null;
  setActivePage: (page: Page) => void;
  showStatusModal: boolean;
  setShowStatusModal: (open: boolean) => void;
  customStatusInput: string;
  setCustomStatusInput: (val: string) => void;
  customStatusDuration: number;
  setCustomStatusDuration: (hours: number) => void;
  myCustomStatus: string;
  handleSaveCustomStatus: (text: string, durationHours: number) => void;
  showAvatarPrompt: boolean;
  setShowAvatarPrompt: (open: boolean) => void;
  avatarUrlInput: string;
  setAvatarUrlInput: (val: string) => void;
  handleUpdatePlaylistAvatar: (id: string) => void;
  showProfileStats: boolean;
  setShowProfileStats: (open: boolean) => void;
  getDiscordAvatar: (user: DiscordUser) => string | null;
  getDefaultDiscordAvatar: (id: string, name?: string) => string;
  handleAvatarError: (e: any, id: string, name?: string) => void;
  userStatus: string;
  playHistory: any[];
  totalListenSeconds: number;
  likedSongs: any[];
  playlists: Playlist[];
  downloadedSongs: any[];
  shareCodeResult: { code: string; [key: string]: any } | null;
  setShareCodeResult: (val: any) => void;
  showImportPlaylist: boolean;
  setShowImportPlaylist: (open: boolean) => void;
  isImporting: boolean;
  importPlaylistUrl: string;
  setImportPlaylistUrl: (val: string) => void;
  handleImportPlaylist: () => void;
  showCreatePlaylist: boolean;
  setShowCreatePlaylist: (open: boolean) => void;
  newPlaylistName: string;
  setNewPlaylistName: (val: string) => void;
  newPlaylistAvatar: string;
  setNewPlaylistAvatar: (val: string) => void;
  createPlaylist: () => void;
  addToPlaylistSong: any | null;
  setAddToPlaylistSong: (song: any | null) => void;
  addSongToPlaylist: (playlistId: string, song: any, force?: boolean) => void;
  showCollabModal: boolean;
  setShowCollabModal: (open: boolean) => void;
  collabPlaylistId: string | null;
  onlineUsers: any[];
  collabUserCache: Record<string, { username?: string; avatarUrl?: string }>;
  following?: string[];
}

export const AppModals: React.FC<AppModalsProps> = ({
  t,
  toastData,
  showToast,
  playlistToDelete,
  setPlaylistToDelete,
  deletePlaylist,
  showShortcutsModal,
  setShowShortcutsModal,
  showClearCacheConfirm,
  setShowClearCacheConfirm,
  confirmClearCacheAction,
  showLogoutConfirm,
  setShowLogoutConfirm,
  confirmLogoutAction,
  userToKick,
  setUserToKick,
  confirmKickAction,
  showClearQueueConfirm,
  setShowClearQueueConfirm,
  confirmClearQueueAction,
  showClearHistoryConfirm,
  setShowClearHistoryConfirm,
  setPlayHistory,
  showClearPlaylistsConfirm,
  setShowClearPlaylistsConfirm,
  setPlaylists,
  isGlobalLoading,
  playlistToRemove,
  setPlaylistToRemove,
  discordUser,
  setSavedPlaylists,
  activePlaylistId,
  setActivePage,
  showStatusModal,
  setShowStatusModal,
  customStatusInput,
  setCustomStatusInput,
  customStatusDuration,
  setCustomStatusDuration,
  myCustomStatus,
  handleSaveCustomStatus,
  showAvatarPrompt,
  setShowAvatarPrompt,
  avatarUrlInput,
  setAvatarUrlInput,
  handleUpdatePlaylistAvatar,
  showProfileStats,
  setShowProfileStats,
  getDiscordAvatar,
  getDefaultDiscordAvatar,
  handleAvatarError,
  userStatus,
  playHistory,
  totalListenSeconds,
  likedSongs,
  playlists,
  downloadedSongs,
  shareCodeResult,
  setShareCodeResult,
  showImportPlaylist,
  setShowImportPlaylist,
  isImporting,
  importPlaylistUrl,
  setImportPlaylistUrl,
  handleImportPlaylist,
  showCreatePlaylist,
  setShowCreatePlaylist,
  newPlaylistName,
  setNewPlaylistName,
  newPlaylistAvatar,
  setNewPlaylistAvatar,
  createPlaylist,
  addToPlaylistSong,
  setAddToPlaylistSong,
  addSongToPlaylist,
  showCollabModal,
  setShowCollabModal,
  collabPlaylistId,
  onlineUsers,
  collabUserCache,
  following = [],
}) => {
  const [duplicateConfirmPlaylist, setDuplicateConfirmPlaylist] = React.useState<{ id: string; name: string } | null>(null);
  const [resolvedCollabs, setResolvedCollabs] = React.useState<Record<string, { username?: string; avatarUrl?: string }>>({});
  const [collabToRemove, setCollabToRemove] = React.useState<{ cid: string; displayName: string } | null>(null);
  const [collabInviteQuery, setCollabInviteQuery] = React.useState('');

  React.useEffect(() => {
    setDuplicateConfirmPlaylist(null);
  }, [addToPlaylistSong]);

  React.useEffect(() => {
    if (!showCollabModal) {
      setCollabToRemove(null);
      setCollabInviteQuery('');
      return;
    }
    if (!collabPlaylistId) return;
    const pl = playlists.find(p => p.id === collabPlaylistId);
    const collabs: string[] = pl?.collaborators || [];
    const candidateIds = Array.from(new Set([...collabs, ...following]));
    const missing = candidateIds.filter((cid) => {
      if (cid === discordUser?.id) return false;
      const hasOnline = onlineUsers.some(u => u.discordId === cid);
      const hasCache = Boolean(collabUserCache[cid]?.username);
      const hasResolved = Boolean(resolvedCollabs[cid]?.username);
      return !hasOnline && !hasCache && !hasResolved;
    });
    if (missing.length === 0) return;

    let cancelled = false;
    missing.forEach(async (cid) => {
      // Check if user info already exists in any song's addedBy metadata
      const fromSong = pl?.songs?.find((s: any) => s?.addedBy?.id === cid)?.addedBy;
      if (fromSong?.name || fromSong?.username) {
        if (!cancelled) {
          setResolvedCollabs(prev => ({
            ...prev,
            [cid]: {
              username: fromSong.name || fromSong.username,
              avatarUrl: fromSong.avatarUrl || fromSong.avatar || getDefaultDiscordAvatar(cid, fromSong.name || fromSong.username),
            },
          }));
        }
        return;
      }

      if ((window as any).electronAPI?.getProfile) {
        try {
          const prof = await (window as any).electronAPI.getProfile(cid);
          if (!cancelled && prof) {
            const uname = prof.global_name || prof.username || prof.name;
            if (uname) {
              setResolvedCollabs(prev => ({
                ...prev,
                [cid]: {
                  username: uname,
                  avatarUrl: prof.avatarUrl || prof.avatar_url || prof.avatar || getDefaultDiscordAvatar(cid, uname),
                },
              }));
            }
          }
        } catch {
          // Ignore failed profile lookup
        }
      }
    });

    return () => { cancelled = true; };
  }, [showCollabModal, collabPlaylistId, playlists, onlineUsers, collabUserCache, resolvedCollabs, following, discordUser?.id, getDefaultDiscordAvatar]);

  return (
    <>
      {/* Toast Container */}
      <div style={{ position: 'fixed', bottom: '110px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', gap: '12px', zIndex: 9999 }}>
        {toastData && (
          <div
            key={toastData.id ?? toastData.msg}
            className={`toast-popup toast-popup-inline ${toastData.type === 'error' ? 'toast-error' : 'toast-success'}`}
            style={{ position: 'relative', top: 0, left: 0, transform: 'none' }}
          >
            {toastData.icon}
            {toastData.msg}
          </div>
        )}
      </div>

      {/* Modal: Hapus Playlist */}
      {playlistToDelete && (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => setPlaylistToDelete(null)}>
          <div className="dp-confirm-glass" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('confirmDeletePlaylist')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('cannotUndo')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setPlaylistToDelete(null)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white', boxShadow: 'none' }} onClick={() => deletePlaylist(playlistToDelete)}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Keyboard Shortcuts Cheat Sheet */}
      <ShortcutsModal isOpen={showShortcutsModal} onClose={() => setShowShortcutsModal(false)} t={t} />

      {/* Modal: Hapus Cache */}
      {showClearCacheConfirm && (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => setShowClearCacheConfirm(false)}>
          <div className="dp-confirm-glass" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('clearAudioCache')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('confirmClearCache')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowClearCacheConfirm(false)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white', boxShadow: 'none' }} onClick={confirmClearCacheAction}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Logout Confirm */}
      {showLogoutConfirm && (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => setShowLogoutConfirm(false)}>
          <div className="dp-confirm-glass" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('logout')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('confirmLogout')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowLogoutConfirm(false)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white', boxShadow: 'none' }} onClick={confirmLogoutAction}>{t('logout')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Kick User Confirm */}
      {userToKick && (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => setUserToKick(null)}>
          <div className="dp-confirm-glass" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('kickUser')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              {t('confirmKick')} {userToKick.name}?
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setUserToKick(null)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white', boxShadow: 'none' }} onClick={confirmKickAction}>{t('btnKick') || 'Yes, Kick'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Clear Queue Confirm */}
      {showClearQueueConfirm && (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => setShowClearQueueConfirm(false)}>
          <div className="dp-confirm-glass" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('confirmClearQueueTitle')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('confirmClearQueueDesc')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowClearQueueConfirm(false)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white', boxShadow: 'none' }} onClick={confirmClearQueueAction}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Clear History Confirm */}
      {showClearHistoryConfirm && (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => setShowClearHistoryConfirm(false)}>
          <div className="dp-confirm-glass" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('clearHistory')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('confirmClearHistory')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowClearHistoryConfirm(false)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white' }} onClick={() => {
                setPlayHistory([]);
                showToast(t('toastHistoryCleared') || 'History cleared!');
                setShowClearHistoryConfirm(false);
              }}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Clear Playlists Confirm */}
      {showClearPlaylistsConfirm && (
        <div className="modal-overlay" onClick={() => setShowClearPlaylistsConfirm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('deleteAllPlaylists')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('confirmDeletePlaylists')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowClearPlaylistsConfirm(false)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white' }} onClick={() => {
                setPlaylists([]);
                showToast(t('toastHistoryCleared') || 'Playlists deleted!');
                setShowClearPlaylistsConfirm(false);
              }}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Global Fake Loading Overlay */}
      {isGlobalLoading && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 9999,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="loading-state" style={{ background: 'var(--bg-card)', padding: '24px 32px', borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
            <Loader2 className="spin" size={40} color="var(--accent-primary)" />
            <div style={{ marginTop: '12px', color: 'var(--text-primary)', fontWeight: 600 }}>{t('loadingPleaseWait')}</div>
          </div>
        </div>
      )}

      {/* Modal: Remove Playlist Confirm */}
      {playlistToRemove && (
        <div className="modal-overlay" onClick={() => setPlaylistToRemove(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('removeFromLibrary')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('confirmRemovePlaylist')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setPlaylistToRemove(null)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white' }} onClick={() => {
                if ((window as any).electronAPI && discordUser) {
                  (window as any).electronAPI.toggleSavePlaylist(discordUser.id, playlistToRemove).then((newSaved: string[]) => {
                    if (newSaved) {
                      setSavedPlaylists(newSaved);
                      showToast(t('toastPlaylistRemoved'), 'success');
                      if (activePlaylistId === playlistToRemove) setActivePage('home');
                    }
                    setPlaylistToRemove(null);
                  });
                }
              }}>{t('removeFromLibrary')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Set Custom Status */}
      {showStatusModal && (
        <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '420px', borderRadius: '16px', boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <MessageSquare size={22} color="var(--accent-primary)" />
              <h3 className="modal-title" style={{ margin: 0 }}>{t('customStatusTitle')}</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '18px', lineHeight: '1.4' }}>
              {t('customStatusDesc')}
            </p>

            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <input
                className="modal-input"
                type="text"
                maxLength={60}
                placeholder={t('customStatusPlaceholder')}
                value={customStatusInput}
                onChange={e => setCustomStatusInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSaveCustomStatus(customStatusInput, customStatusDuration);
                }}
                autoFocus
                style={{
                  paddingRight: '50px',
                  margin: 0,
                  height: '42px',
                  fontSize: '14px',
                  boxShadow: 'none',
                  outline: 'none'
                }}
              />
              <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '11px', color: 'var(--text-muted)' }}>
                {customStatusInput.length}/60
              </span>
            </div>

            {/* Template Durasi Status */}
            <div style={{ marginBottom: '22px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={13} color="var(--text-secondary)" /> {t('customStatusDuration')}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                {[
                  { label: t('customStatus1h'), hours: 1 },
                  { label: t('customStatus5h'), hours: 5 },
                  { label: t('customStatus12h'), hours: 12 },
                  { label: t('customStatus24h'), hours: 24 }
                ].map(opt => {
                  const isSelected = customStatusDuration === opt.hours;
                  return (
                    <button
                      key={opt.hours}
                      type="button"
                      onClick={() => setCustomStatusDuration(opt.hours)}
                      style={{
                        height: '34px',
                        padding: '0',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        border: isSelected ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)',
                        background: isSelected ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.04)',
                        color: isSelected ? 'var(--accent-text, #ffffff)' : 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: 'none',
                        outline: 'none',
                        transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease'
                      }}
                      onMouseEnter={e => {
                        if (customStatusDuration !== opt.hours) {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.16)';
                          e.currentTarget.style.color = '#ffffff';
                        }
                      }}
                      onMouseLeave={e => {
                        if (customStatusDuration !== opt.hours) {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                          e.currentTarget.style.borderColor = 'var(--border-color)';
                          e.currentTarget.style.color = 'var(--text-secondary)';
                        }
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Uniform Action Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              {myCustomStatus ? (
                <button
                  type="button"
                  style={{
                    height: '38px',
                    padding: '0 16px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#f23f43',
                    background: 'rgba(237, 66, 69, 0.08)',
                    border: '1px solid rgba(237, 66, 69, 0.25)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'none',
                    outline: 'none',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(237, 66, 69, 0.18)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(237, 66, 69, 0.08)'}
                  onClick={() => handleSaveCustomStatus('', customStatusDuration)}
                >
                  {t('customStatusClear')}
                </button>
              ) : <div />}
              <div style={{ display: 'flex', gap: '10px', marginLeft: 'auto' }}>
                <button
                  type="button"
                  style={{
                    height: '38px',
                    padding: '0 18px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    background: 'transparent',
                    border: '1px solid var(--border-color)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'none',
                    outline: 'none',
                    transition: 'background-color 0.15s ease, color 0.15s ease'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)'; e.currentTarget.style.color = '#ffffff'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                  onClick={() => setShowStatusModal(false)}
                >
                  {t('cancel')}
                </button>
                <button
                  type="button"
                  style={{
                    height: '38px',
                    padding: '0 22px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--accent-text, #ffffff)',
                    background: 'var(--accent-primary)',
                    border: 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'none',
                    filter: 'none',
                    outline: 'none',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--accent-primary)'}
                  onClick={() => handleSaveCustomStatus(customStatusInput, customStatusDuration)}
                >
                  {t('save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Ubah Avatar Playlist */}
      {/* Modal: Edit Playlist Image */}
      {showAvatarPrompt && (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => setShowAvatarPrompt(false)}>
          <div className="dp-create-floating" onClick={e => e.stopPropagation()}>
            <div className="dp-add-pl-header">
              <div>
                <h3 className="dp-add-pl-title">{t('changeImage')}</h3>
              </div>
              <button
                type="button"
                className="dp-add-pl-close"
                onClick={() => setShowAvatarPrompt(false)}
                aria-label={t('cancel')}
              >
                <X size={16} />
              </button>
            </div>

            <div className="dp-create-body">
              <div className="dp-create-cover-wrap">
                <input
                  id="modal-edit-playlist-cover-upload"
                  type="file"
                  style={{ display: 'none' }}
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      const p = (e.target.files[0] as any).path;
                      if (p) setAvatarUrlInput(`file:///${p.replace(/\\/g, '/')}`);
                      else setAvatarUrlInput(URL.createObjectURL(e.target.files[0]));
                    }
                  }}
                />
                <label htmlFor="modal-edit-playlist-cover-upload" className="dp-create-cover-box" title={avatarUrlInput.trim() ? t('changeFile') : t('chooseFile')}>
                  {avatarUrlInput.trim() ? (
                    <img
                      src={avatarUrlInput.trim()}
                      alt="Preview"
                      onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      onLoad={e => { (e.currentTarget as HTMLImageElement).style.display = 'block'; }}
                    />
                  ) : (
                    <div className="dp-create-cover-empty">
                      <ListMusic size={28} />
                      <span>{t('chooseFile')}</span>
                    </div>
                  )}
                  <div className="dp-create-cover-hover">
                    <Upload size={16} />
                    <span>{avatarUrlInput.trim() ? t('changeFile') : t('chooseFile')}</span>
                  </div>
                </label>
                {avatarUrlInput.trim() && (
                  <button
                    type="button"
                    className="dp-create-cover-clear"
                    onClick={() => setAvatarUrlInput('')}
                    aria-label="Clear"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              <div className="dp-create-fields" style={{ justifyContent: 'flex-end' }}>
                <div className="dp-import-bar dp-create-input-bar" style={{ marginBottom: 'auto' }}>
                  <Link2 size={15} className="dp-import-input-icon" />
                  <input
                    className="dp-import-input"
                    type="text"
                    placeholder={t('imageUrlPlaceholder')}
                    value={avatarUrlInput}
                    onChange={e => setAvatarUrlInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && activePlaylistId && handleUpdatePlaylistAvatar(activePlaylistId)}
                    autoFocus
                  />
                  {avatarUrlInput && (
                    <button
                      type="button"
                      className="dp-import-clear-btn"
                      onClick={() => setAvatarUrlInput('')}
                      aria-label="Clear"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="dp-create-actions">
                  <button
                    type="button"
                    className="btn-primary dp-create-submit-btn"
                    onClick={() => activePlaylistId && handleUpdatePlaylistAvatar(activePlaylistId)}
                  >
                    <Check size={15} />
                    <span>{t('save')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profile Stats Popup */}
      {showProfileStats && discordUser && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-start', padding: '0 0 80px 80px' }} onClick={() => setShowProfileStats(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'var(--bg-card, #1c1c1c)',
            borderRadius: '16px',
            padding: '24px',
            width: '380px',
            boxShadow: '0 12px 32px rgba(0,0,0,0.3)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            position: 'relative'
          }}>
            {/* Close Button */}
            <button onClick={() => setShowProfileStats(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px', borderRadius: '50%' }}>
              <X size={18} />
            </button>

            {/* User Profile Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ position: 'relative', width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--bg-card, #1c1c1c)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 'bold', color: 'var(--text-primary)', border: '2px solid var(--border-color)' }}>
                {getDiscordAvatar(discordUser) ? (
                  <img src={getDiscordAvatar(discordUser)!} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} onError={(e) => handleAvatarError(e, discordUser.id, discordUser.username)} />
                ) : (
                  <span>{(discordUser.global_name || discordUser.username).charAt(0).toUpperCase()}</span>
                )}
                {/* Status indicator on bottom right */}
                <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--surface-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div className={`status-dot ${userStatus}`} style={{ width: '12px', height: '12px', margin: 0 }}></div>
                </div>
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{discordUser.global_name || discordUser.username}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>@{discordUser.username}</div>
              </div>
            </div>

            <div style={{ height: '1px', background: 'var(--border-color)', margin: '4px 0' }}></div>

            <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>{t('profileStats')}</div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[
                { label: t('totalSongsPlayed'), value: playHistory.length, icon: <ListMusic size={16} /> },
                { label: t('listeningTime'), value: totalListenSeconds >= 3600 ? `${Math.floor(totalListenSeconds / 3600)}${t('listeningTimeHours')} ${Math.floor((totalListenSeconds % 3600) / 60)}${t('listeningTimeMins')}` : `${Math.floor(totalListenSeconds / 60)}${t('listeningTimeMins')}`, icon: <Clock size={16} /> },
                { label: t('songsLikedStat'), value: likedSongs.length, icon: <Heart size={16} /> },
                { label: t('playlistsCreated'), value: playlists.length, icon: <FolderPlus size={16} /> },
                { label: t('songsDownloaded'), value: downloadedSongs.length, icon: <Download size={16} /> },
                { label: t('topArtist'), value: (() => { const freq: Record<string, number> = {}; playHistory.forEach((s: any) => { const a = s.artist || (s.title?.split(' - ')[0]) || ''; if (a) freq[a] = (freq[a] || 0) + 1; }); const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]); return sorted[0]?.[0] || t('noneYet'); })(), icon: <Mic2 size={16} /> },
              ].map(({ label, value, icon }, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '12px' }}>
                  <div style={{ color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{value}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.3' }}>{label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Top song */}
            {playHistory.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '12px', marginTop: '4px' }}>
                <div style={{ color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Trophy size={24} />
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontSize: '12px', color: 'var(--accent-primary)', fontWeight: '600', marginBottom: '2px' }}>{t('lastPlayedLabel')}</div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{playHistory[0]?.title || '-'}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{playHistory[0]?.artist || ''}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Share Code */}
      {shareCodeResult && (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => setShareCodeResult(null)}>
          <div className="dp-share-floating" onClick={e => e.stopPropagation()}>
            <div className="dp-add-pl-header">
              <div>
                <h3 className="dp-add-pl-title">{t('sharePlaylistTitle')}</h3>
                <div className="dp-import-floating-sub">{t('sharePlaylistDesc')}</div>
              </div>
              <button
                type="button"
                className="dp-add-pl-close"
                onClick={() => setShareCodeResult(null)}
                aria-label={t('close')}
              >
                <X size={16} />
              </button>
            </div>

            <div className="dp-share-bar">
              <div className="dp-share-code-left">
                <Share2 size={16} className="dp-import-input-icon" />
                <span className="dp-share-code-text">{shareCodeResult.code}</span>
              </div>
              <button
                type="button"
                className="btn-primary dp-share-copy-btn"
                onClick={() => {
                  navigator.clipboard.writeText(shareCodeResult.code);
                  showToast(t('codeCopied'), 'success');
                }}
              >
                <Copy size={14} />
                <span>{t('copyCode')}</span>
              </button>
            </div>

            <div className="dp-share-hint">{t('sharePlaylistHint')}</div>
          </div>
        </div>
      )}

      {/* Modal: Impor Playlist YouTube Music */}
      {showImportPlaylist && (() => {
        const trimmedImport = importPlaylistUrl.trim();
        const isImportShareCode = /^DP-[A-Z0-9]{6}$/i.test(trimmedImport);
        const isImportValidUrl = (() => {
          if (!trimmedImport || isImportShareCode) return true;
          try {
            const parsed = new URL(trimmedImport);
            return parsed.hostname.toLowerCase() === 'music.youtube.com' && Boolean(parsed.searchParams.get('list'));
          } catch {
            return false;
          }
        })();
        const showInvalidUrlHint = trimmedImport.length > 0 && !isImportShareCode && !isImportValidUrl;

        return (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => !isImporting && setShowImportPlaylist(false)}>
          <div className="dp-import-floating" onClick={e => e.stopPropagation()}>
            <div className="dp-add-pl-header">
              <div>
                <h3 className="dp-add-pl-title">{t('importPlaylist')}</h3>
                <div className="dp-import-floating-sub">{t('importPlaylistHint')}</div>
              </div>
              <button
                type="button"
                className="dp-add-pl-close"
                onClick={() => !isImporting && setShowImportPlaylist(false)}
                disabled={isImporting}
                aria-label={t('cancel')}
              >
                <X size={16} />
              </button>
            </div>

            <div className={`dp-import-bar ${showInvalidUrlHint ? 'is-invalid' : ''}`}>
              <Link2 size={16} className="dp-import-input-icon" />
              <input
                className="dp-import-input"
                type="text"
                placeholder={t('importPlaylistPlaceholder')}
                value={importPlaylistUrl}
                onChange={e => setImportPlaylistUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !isImporting && trimmedImport && !showInvalidUrlHint && handleImportPlaylist()}
                autoFocus
                disabled={isImporting}
              />
              {importPlaylistUrl && !isImporting && (
                <button
                  type="button"
                  className="dp-import-clear-btn"
                  onClick={() => setImportPlaylistUrl('')}
                  aria-label="Clear"
                >
                  <X size={13} />
                </button>
              )}
              <button
                type="button"
                className="btn-primary dp-import-submit-btn"
                onClick={handleImportPlaylist}
                disabled={isImporting || !trimmedImport || showInvalidUrlHint}
              >
                {isImporting ? <Loader2 size={15} className="spin" /> : <Download size={15} />}
                <span>{isImporting ? t('importing') : t('importAction')}</span>
              </button>
            </div>

            {showInvalidUrlHint && (
              <div className="dp-import-error-hint">{t('importYtMusicOnlyError')}</div>
            )}
          </div>
        </div>
        );
      })()}

      {/* Modal: Buat Playlist */}
      {showCreatePlaylist && (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => setShowCreatePlaylist(false)}>
          <div className="dp-create-floating" onClick={e => e.stopPropagation()}>
            <div className="dp-add-pl-header">
              <div>
                <h3 className="dp-add-pl-title">{t('newPlaylistTitle')}</h3>
              </div>
              <button
                type="button"
                className="dp-add-pl-close"
                onClick={() => setShowCreatePlaylist(false)}
                aria-label={t('cancel')}
              >
                <X size={16} />
              </button>
            </div>

            <div className="dp-create-body">
              <div className="dp-create-cover-wrap">
                <input
                  id="modal-playlist-cover-upload"
                  type="file"
                  style={{ display: 'none' }}
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      const p = (e.target.files[0] as any).path;
                      if (p) setNewPlaylistAvatar(`file:///${p.replace(/\\/g, '/')}`);
                      else setNewPlaylistAvatar(URL.createObjectURL(e.target.files[0]));
                    }
                  }}
                />
                <label htmlFor="modal-playlist-cover-upload" className="dp-create-cover-box" title={newPlaylistAvatar ? t('changeFile') : t('chooseFile')}>
                  {newPlaylistAvatar ? (
                    <img src={newPlaylistAvatar} alt="" />
                  ) : (
                    <div className="dp-create-cover-empty">
                      <ListMusic size={28} />
                      <span>{t('chooseFile')}</span>
                    </div>
                  )}
                  <div className="dp-create-cover-hover">
                    <Upload size={16} />
                    <span>{newPlaylistAvatar ? t('changeFile') : t('chooseFile')}</span>
                  </div>
                </label>
                {newPlaylistAvatar && (
                  <button
                    type="button"
                    className="dp-create-cover-clear"
                    onClick={() => setNewPlaylistAvatar('')}
                    aria-label="Clear"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              <div className="dp-create-fields">
                <div className="dp-import-bar dp-create-input-bar">
                  <ListMusic size={15} className="dp-import-input-icon" />
                  <input
                    className="dp-import-input"
                    type="text"
                    placeholder={t('playlistNamePlaceholder')}
                    value={newPlaylistName}
                    onChange={e => setNewPlaylistName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && newPlaylistName.trim() && createPlaylist()}
                    autoFocus
                  />
                  {newPlaylistName && (
                    <button
                      type="button"
                      className="dp-import-clear-btn"
                      onClick={() => setNewPlaylistName('')}
                      aria-label="Clear"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="dp-import-bar dp-create-input-bar">
                  <Link2 size={15} className="dp-import-input-icon" />
                  <input
                    className="dp-import-input"
                    type="text"
                    placeholder={t('imageUrlPlaceholder')}
                    value={newPlaylistAvatar}
                    onChange={e => setNewPlaylistAvatar(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && newPlaylistName.trim() && createPlaylist()}
                  />
                  {newPlaylistAvatar && (
                    <button
                      type="button"
                      className="dp-import-clear-btn"
                      onClick={() => setNewPlaylistAvatar('')}
                      aria-label="Clear"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="dp-create-actions">
                  <button
                    type="button"
                    className="btn-primary dp-create-submit-btn"
                    onClick={createPlaylist}
                    disabled={!newPlaylistName.trim()}
                  >
                    <Plus size={15} />
                    <span>{t('create')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Tambah ke Playlist */}
      {addToPlaylistSong && (
        <div className="modal-overlay dp-add-pl-overlay" onClick={() => setAddToPlaylistSong(null)}>
          <div className="dp-add-pl-modal" onClick={e => e.stopPropagation()}>
            <div className="dp-add-pl-header">
              <div>
                <h3 className="dp-add-pl-title">{t('addToPlaylist')}</h3>
                <div className="dp-add-pl-song-meta">
                  <span className="dp-add-pl-song-title">{addToPlaylistSong.title}</span>
                  {addToPlaylistSong.artist && (
                    <span className="dp-add-pl-song-artist"> · {addToPlaylistSong.artist}</span>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="dp-add-pl-close"
                onClick={() => setAddToPlaylistSong(null)}
                aria-label={t('cancel')}
              >
                <X size={16} />
              </button>
            </div>

            {playlists.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <p style={{ color: 'var(--text-muted)' }}>{t('noPlaylists')}</p>
                <button className="btn-primary" style={{ marginTop: '12px' }} onClick={() => { setAddToPlaylistSong(null); setShowCreatePlaylist(true); }}>
                  <Plus size={16} /> {t('createPlaylist')}
                </button>
              </div>
            ) : (
              <div className="dp-add-pl-shelf">
                {playlists.filter(pl => pl.discordId === discordUser?.id || pl.collaborators?.includes(discordUser?.id || '')).map(pl => {
                  const alreadyIn = isSongInPlaylist(pl.songs, addToPlaylistSong);
                  return (
                  <button
                    type="button"
                    key={pl.id}
                    className={`dp-add-pl-card ${alreadyIn ? 'is-added' : ''}`}
                    onClick={(e) => {
                      if (alreadyIn) {
                        setDuplicateConfirmPlaylist({ id: pl.id, name: pl.name });
                        return;
                      }
                      spawnTrackArc(
                        e.currentTarget,
                        `playlist:${pl.id}`,
                        getCleanThumbnail(addToPlaylistSong.thumbnail) || getHighResImage(addToPlaylistSong.cover)
                      );
                      addSongToPlaylist(pl.id, addToPlaylistSong);
                    }}
                  >
                    <div className="dp-add-pl-art">
                      {isMixPlaylist(pl) ? (
                        <img src={getMixPlaylistCover(pl, { songs: pl.songs, playHistory, likedSongs })} alt="" />
                      ) : pl.avatar ? (
                        <img src={pl.avatar} alt="" />
                      ) : pl.songs[0] ? (
                        <img src={(getCleanThumbnail(pl.songs[0].thumbnail) || getHighResImage(pl.songs[0].cover))} alt="" />
                      ) : (
                        <ListMusic size={28} color="var(--text-muted)" />
                      )}
                      {alreadyIn && (
                        <span className="dp-add-pl-check" aria-label="Already in playlist">
                          <Check size={14} strokeWidth={2.75} />
                        </span>
                      )}
                    </div>
                    <div className="dp-add-pl-card-info">
                      <div className="dp-add-pl-card-name" title={pl.name}>{pl.name}</div>
                      <div className="dp-add-pl-card-count">{pl.songs.length} {t('songs')}</div>
                    </div>
                  </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Konfirmasi Tambah Lagu Duplikat ke Playlist */}
      {addToPlaylistSong && duplicateConfirmPlaylist && (
        <div className="modal-overlay dp-add-pl-overlay" style={{ zIndex: 10050 }} onClick={() => setDuplicateConfirmPlaylist(null)}>
          <div className="dp-confirm-glass" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('alreadyInPlaylistTitle')}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: 1.5, marginBottom: '20px' }}>
              {t('alreadyInPlaylistConfirm', {
                song: addToPlaylistSong.title || '',
                playlist: duplicateConfirmPlaylist.name,
              })}
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setDuplicateConfirmPlaylist(null)}>
                {t('cancel')}
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  const targetId = duplicateConfirmPlaylist.id;
                  setDuplicateConfirmPlaylist(null);
                  addSongToPlaylist(targetId, addToPlaylistSong, true);
                }}
              >
                {t('addAnyway')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Collaborators Management */}
      {showCollabModal && collabPlaylistId && (() => {
        const pl = playlists.find(p => p.id === collabPlaylistId);
        if (!pl) return null;
        const isMyPlaylist = !pl.discordId || pl.discordId === discordUser?.id;
        const currentCollabs = pl.collaborators || [];
        const availableInvitees = (() => {
          const seen = new Set<string>();
          const list: Array<{ discordId: string; username: string; avatarUrl?: string; isOnline: boolean }> = [];
          for (const u of onlineUsers) {
            if (!u?.discordId || u.discordId === discordUser?.id || currentCollabs.includes(u.discordId) || seen.has(u.discordId)) continue;
            seen.add(u.discordId);
            list.push({
              discordId: u.discordId,
              username: u.username || u.discordId.slice(0, 8),
              avatarUrl: u.avatarUrl,
              isOnline: true,
            });
          }
          const offlineIds = Array.from(new Set([...following, ...Object.keys(collabUserCache || {})]));
          for (const fid of offlineIds) {
            if (!fid || fid === discordUser?.id || currentCollabs.includes(fid) || seen.has(fid)) continue;
            seen.add(fid);
            const cached = collabUserCache[fid] || resolvedCollabs[fid];
            list.push({
              discordId: fid,
              username: cached?.username || `${fid.slice(0, 8)}...`,
              avatarUrl: cached?.avatarUrl,
              isOnline: false,
            });
          }
          const q = collabInviteQuery.trim().toLowerCase();
          if (!q) return list;
          const filtered = list.filter(
            (u) => u.username.toLowerCase().includes(q) || u.discordId.toLowerCase().includes(q)
          );
          if (filtered.length === 0 && /^\d{17,20}$/.test(q) && q !== discordUser?.id && !currentCollabs.includes(q)) {
            filtered.push({
              discordId: q,
              username: `${q.slice(0, 8)}...`,
              avatarUrl: undefined,
              isOnline: false,
            });
          }
          return filtered;
        })();

        return (
          <div className="modal-overlay dp-add-pl-overlay" onClick={() => setShowCollabModal(false)}>
            <div className="dp-collab-floating" onClick={e => e.stopPropagation()}>
              <div className="dp-add-pl-header">
                <div>
                  <h3 className="dp-add-pl-title">{t('collabModalTitle')}</h3>
                  <div className="dp-import-floating-sub">{t('collabModalDesc', { '0': pl.name })}</div>
                </div>
                <button
                  type="button"
                  className="dp-add-pl-close"
                  onClick={() => setShowCollabModal(false)}
                  aria-label={t('close')}
                >
                  <X size={16} />
                </button>
              </div>

              <div className={`dp-collab-grid ${isMyPlaylist ? 'two-col' : ''}`}>
                {/* Current Collaborators */}
                <div className="dp-collab-panel">
                  <div className="dp-collab-panel-title">
                    {t('currentCollabsLabel', { '0': String(currentCollabs.length) })}
                  </div>
                  {currentCollabs.length === 0 ? (
                    <div className="dp-collab-empty">{t('noCollabsYet')}</div>
                  ) : (
                    <div className="dp-collab-list">
                      {currentCollabs.map(cid => {
                        const friend = onlineUsers.find(u => u.discordId === cid);
                        const cachedInfo = collabUserCache[cid];
                        const resolvedInfo = resolvedCollabs[cid];
                        const displayName = friend?.username || cachedInfo?.username || resolvedInfo?.username || null;
                        const displayAvatar = friend?.avatarUrl || cachedInfo?.avatarUrl || resolvedInfo?.avatarUrl || null;
                        const isOnline = !!friend;
                        return (
                          <div key={cid} className="dp-collab-row">
                            <div className="dp-collab-user">
                              {displayAvatar ? (
                                <div className="dp-collab-avatar-wrap">
                                  <img
                                    src={displayAvatar}
                                    alt=""
                                    className="dp-collab-avatar"
                                    onError={(e) => handleAvatarError(e, cid, displayName || '')}
                                  />
                                  {!isOnline && <span className="dp-collab-offline-dot" title="Offline" />}
                                </div>
                              ) : (
                                <div className="dp-collab-avatar-fallback">
                                  {displayName?.charAt(0).toUpperCase() || 'U'}
                                  {!isOnline && <span className="dp-collab-offline-dot" title="Offline" />}
                                </div>
                              )}
                              <div className="dp-collab-name">
                                {displayName || <span className="dp-collab-id-fallback">{cid.slice(0, 8)}...</span>}
                              </div>
                            </div>
                            {isMyPlaylist && (
                              <button
                                type="button"
                                className="dp-collab-remove-btn"
                                onClick={() => setCollabToRemove({ cid, displayName: displayName || cid.slice(0, 8) })}
                              >
                                {t('removeCollab')}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Invite Friends (Online & Offline) */}
                {isMyPlaylist && (
                  <div className="dp-collab-panel">
                    <div className="dp-collab-panel-title">{t('inviteFriendsLabel')}</div>
                    <div className="dp-import-bar" style={{ height: '34px', padding: '0 8px 0 10px', borderRadius: '9px' }}>
                      <Search size={13} className="dp-import-input-icon" />
                      <input
                        className="dp-import-input"
                        style={{ fontSize: '12px' }}
                        type="text"
                        placeholder="Username / Discord ID..."
                        value={collabInviteQuery}
                        onChange={(e) => setCollabInviteQuery(e.target.value)}
                      />
                      {collabInviteQuery && (
                        <button
                          type="button"
                          className="dp-import-clear-btn"
                          style={{ width: '18px', height: '18px' }}
                          onClick={() => setCollabInviteQuery('')}
                          aria-label="Clear"
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                    {availableInvitees.length > 0 ? (
                      <div className="dp-collab-list">
                        {availableInvitees.map(friend => (
                          <div key={friend.discordId} className="dp-collab-row">
                            <div className="dp-collab-user">
                              <div className="dp-collab-avatar-wrap">
                                <img
                                  src={friend.avatarUrl || getDefaultDiscordAvatar(friend.discordId, friend.username)}
                                  alt=""
                                  className="dp-collab-avatar"
                                  onError={(e) => handleAvatarError(e, friend.discordId, friend.username)}
                                />
                                {!friend.isOnline && <span className="dp-collab-offline-dot" title="Offline" />}
                              </div>
                              <span className="dp-collab-name">{friend.username}</span>
                            </div>
                            <button
                              type="button"
                              className="dp-collab-invite-btn"
                              onClick={async () => {
                                if ((window as any).electronAPI?.sendCollabInvite && discordUser) {
                                  await (window as any).electronAPI.sendCollabInvite(
                                    pl.id,
                                    pl.name,
                                    discordUser.id,
                                    discordUser.global_name || discordUser.username,
                                    friend.discordId
                                  );
                                  showToast(t('inviteSent'), 'success');
                                }
                              }}
                            >
                              {t('sendInvite')}
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="dp-collab-empty">{t('noCollabsYet')}</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal: Konfirmasi Hapus Kolaborator */}
      {showCollabModal && collabPlaylistId && collabToRemove && (() => {
        const pl = playlists.find(p => p.id === collabPlaylistId);
        if (!pl) return null;
        const currentCollabs = pl.collaborators || [];
        return (
          <div className="modal-overlay dp-add-pl-overlay" style={{ zIndex: 10050 }} onClick={() => setCollabToRemove(null)}>
            <div className="dp-confirm-glass" onClick={e => e.stopPropagation()}>
              <h3 className="modal-title">{t('removeCollabConfirmTitle')}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: 1.5, marginBottom: '20px' }}>
                {t('removeCollabConfirmDesc', {
                  name: collabToRemove.displayName,
                  playlist: pl.name,
                })}
              </p>
              <div className="modal-actions">
                <button className="btn-secondary" onClick={() => setCollabToRemove(null)}>
                  {t('cancel')}
                </button>
                <button
                  className="btn-primary"
                  style={{ backgroundColor: '#ff5555', color: 'white', boxShadow: 'none' }}
                  onClick={async () => {
                    const targetCid = collabToRemove.cid;
                    setCollabToRemove(null);
                    const updated = { ...pl, collaborators: currentCollabs.filter(id => id !== targetCid) };
                    if ((window as any).electronAPI) {
                      await (window as any).electronAPI.savePlaylist(updated);
                      setPlaylists(prev => prev.map(p => p.id === pl.id ? updated : p));
                    }
                    showToast(t('collaboratorRemoved'), 'success');
                  }}
                >
                  {t('removeCollab')}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
};
