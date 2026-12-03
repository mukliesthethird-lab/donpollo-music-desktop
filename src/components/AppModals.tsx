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
  Users,
} from 'lucide-react';
import { ShortcutsModal } from './ShortcutsModal';
import { isMixPlaylist, getMixPlaylistCover } from '../utils/spotifyMixCover';
import { spawnTrackArc } from '../utils/actionMotion';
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
  addSongToPlaylist: (playlistId: string, song: any) => void;
  showCollabModal: boolean;
  setShowCollabModal: (open: boolean) => void;
  collabPlaylistId: string | null;
  onlineUsers: any[];
  collabUserCache: Record<string, { username?: string; avatarUrl?: string }>;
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
}) => {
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
        <div className="modal-overlay" onClick={() => setPlaylistToDelete(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('confirmDeletePlaylist')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('cannotUndo')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setPlaylistToDelete(null)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white' }} onClick={() => deletePlaylist(playlistToDelete)}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Keyboard Shortcuts Cheat Sheet */}
      <ShortcutsModal isOpen={showShortcutsModal} onClose={() => setShowShortcutsModal(false)} />

      {/* Modal: Hapus Cache */}
      {showClearCacheConfirm && (
        <div className="modal-overlay" onClick={() => setShowClearCacheConfirm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('clearAudioCache')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('confirmClearCache')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowClearCacheConfirm(false)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white' }} onClick={confirmClearCacheAction}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Logout Confirm */}
      {showLogoutConfirm && (
        <div className="modal-overlay" onClick={() => setShowLogoutConfirm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('logout')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('confirmLogout')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowLogoutConfirm(false)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white' }} onClick={confirmLogoutAction}>{t('logout')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Kick User Confirm */}
      {userToKick && (
        <div className="modal-overlay" onClick={() => setUserToKick(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('kickUser')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              {t('confirmKick')} {userToKick.name}?
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setUserToKick(null)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white' }} onClick={confirmKickAction}>{t('btnKick') || 'Yes, Kick'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Clear Queue Confirm */}
      {showClearQueueConfirm && (
        <div className="modal-overlay" onClick={() => setShowClearQueueConfirm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('confirmClearQueueTitle')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('confirmClearQueueDesc')}</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowClearQueueConfirm(false)}>{t('cancel')}</button>
              <button className="btn-primary" style={{ backgroundColor: '#ff5555', color: 'white' }} onClick={confirmClearQueueAction}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Clear History Confirm */}
      {showClearHistoryConfirm && (
        <div className="modal-overlay" onClick={() => setShowClearHistoryConfirm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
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
      {showAvatarPrompt && (
        <div className="modal-overlay" onClick={() => setShowAvatarPrompt(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('changeImage')}</h3>
            <input
              className="modal-input"
              type="text"
              placeholder={t('imageUrlPlaceholder')}
              value={avatarUrlInput}
              onChange={e => setAvatarUrlInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && activePlaylistId && handleUpdatePlaylistAvatar(activePlaylistId)}
              autoFocus
            />
            {avatarUrlInput.trim() && (
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
                <img
                  src={avatarUrlInput.trim()}
                  alt="Preview"
                  style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  onLoad={e => { (e.currentTarget as HTMLImageElement).style.display = 'block'; }}
                />
              </div>
            )}
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowAvatarPrompt(false)}>{t('cancel')}</button>
              <button className="btn-primary" onClick={() => activePlaylistId && handleUpdatePlaylistAvatar(activePlaylistId)}>{t('save')}</button>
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

            <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t('profileStats')}</div>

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
                    <div style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{value}</div>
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
                  <div style={{ fontSize: '11px', color: 'var(--accent-primary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>Last Played</div>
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
        <div className="modal-overlay" onClick={() => setShareCodeResult(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'rgba(59, 130, 246, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              color: 'var(--accent-primary)'
            }}>
              <Share2 size={26} />
            </div>
            <h3 className="modal-title">{t('sharePlaylistTitle')}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '20px' }}>
              {t('sharePlaylistDesc')}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px', justifyContent: 'center' }}>
              <span style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '4px', color: 'var(--accent-primary)', fontFamily: 'monospace' }}>{shareCodeResult.code}</span>
              <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '4px', display: 'flex', alignItems: 'center' }}
                onMouseOver={e => e.currentTarget.style.color = 'var(--accent-primary)'}
                onMouseOut={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                title={t('copyCode')}
                onClick={() => {
                  navigator.clipboard.writeText(shareCodeResult.code);
                  showToast(t('codeCopied'), 'success');
                }}>
                <Copy size={20} />
              </button>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '11px', marginBottom: '20px' }}>
              {t('sharePlaylistHint')}
            </p>
            <div className="modal-actions" style={{ justifyContent: 'center' }}>
              <button className="btn-secondary" onClick={() => setShareCodeResult(null)}>{t('close')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Impor Playlist YouTube */}
      {showImportPlaylist && (
        <div className="modal-overlay" onClick={() => !isImporting && setShowImportPlaylist(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('importPlaylist')}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '12px' }}>
              {t('importPlaylistHint')}
            </p>
            <input
              className="modal-input"
              type="text"
              placeholder={t('importPlaylistPlaceholder')}
              value={importPlaylistUrl}
              onChange={e => setImportPlaylistUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !isImporting && handleImportPlaylist()}
              autoFocus
              disabled={isImporting}
              style={{ marginBottom: '16px' }}
            />
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowImportPlaylist(false)} disabled={isImporting}>{t('cancel')}</button>
              <button className="btn-primary" onClick={handleImportPlaylist} disabled={isImporting}>
                {isImporting ? <Loader2 size={16} className="spin" /> : <Download size={16} />}
                {isImporting ? t('importing') : t('importPlaylist')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Buat Playlist */}
      {showCreatePlaylist && (
        <div className="modal-overlay" onClick={() => setShowCreatePlaylist(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('newPlaylistTitle')}</h3>
            <input
              className="modal-input"
              type="text"
              placeholder={t('playlistNamePlaceholder')}
              value={newPlaylistName}
              onChange={e => setNewPlaylistName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && createPlaylist()}
              autoFocus
              style={{ marginBottom: '12px' }}
            />
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>{t('coverOptional')}</p>
            <input
              className="modal-input"
              type="text"
              placeholder={t('imageUrlPlaceholder')}
              value={newPlaylistAvatar}
              onChange={e => setNewPlaylistAvatar(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && createPlaylist()}
              style={{ marginBottom: '10px' }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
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
              <label
                htmlFor="modal-playlist-cover-upload"
                className="btn-secondary"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  padding: '6px 14px',
                  fontSize: '12px',
                  borderRadius: '6px'
                }}
              >
                <Upload size={14} />
                <span>{newPlaylistAvatar ? t('changeFile') : t('chooseFile')}</span>
              </label>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {newPlaylistAvatar ? t('fileChosen') : t('noFileChosen')}
              </span>
            </div>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowCreatePlaylist(false)}>{t('cancel')}</button>
              <button className="btn-primary" onClick={createPlaylist} disabled={!newPlaylistName.trim()}>{t('create')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Tambah ke Playlist */}
      {addToPlaylistSong && (
        <div className="modal-overlay" onClick={() => setAddToPlaylistSong(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">{t('addToPlaylist')}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px' }}>"{addToPlaylistSong.title}"</p>
            {playlists.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <p style={{ color: 'var(--text-muted)' }}>{t('noPlaylists')}</p>
                <button className="btn-primary" style={{ marginTop: '12px' }} onClick={() => { setAddToPlaylistSong(null); setShowCreatePlaylist(true); }}>
                  <Plus size={16} /> {t('createPlaylist')}
                </button>
              </div>
            ) : (
              <div className="modal-playlist-list">
                {playlists.filter(pl => pl.discordId === discordUser?.id || pl.collaborators?.includes(discordUser?.id || '')).map(pl => (
                  <div
                    key={pl.id}
                    className="modal-playlist-item"
                    onClick={(e) => {
                      spawnTrackArc(
                        e.currentTarget,
                        `playlist:${pl.id}`,
                        getCleanThumbnail(addToPlaylistSong.thumbnail) || getHighResImage(addToPlaylistSong.cover)
                      );
                      addSongToPlaylist(pl.id, addToPlaylistSong);
                    }}
                  >
                    <div className="modal-playlist-art">
                      {isMixPlaylist(pl) ? (
                        <img src={getMixPlaylistCover(pl, { songs: pl.songs, playHistory, likedSongs })} alt="" />
                      ) : pl.avatar ? (
                        <img src={pl.avatar} alt="" />
                      ) : pl.songs[0] ? (
                        <img src={(getCleanThumbnail(pl.songs[0].thumbnail) || getHighResImage(pl.songs[0].cover))} alt="" />
                      ) : (
                        <ListMusic size={16} color="var(--text-muted)" />
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>{pl.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{pl.songs.length} {t('songs')}</div>
                    </div>
                    {pl.songs.some(s => s.id === addToPlaylistSong.id) && (
                      <Check size={16} color="var(--accent-primary)" style={{ marginLeft: 'auto' }} />
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setAddToPlaylistSong(null)}>{t('cancel')}</button>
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

        return (
          <div className="modal-overlay" onClick={() => setShowCollabModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', color: 'var(--accent-primary)' }}>
                <Users size={24} />
                <h3 className="modal-title" style={{ margin: 0 }}>{t('collabModalTitle')}</h3>
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '20px' }}>
                {t('collabModalDesc', { '0': pl.name })}
              </p>

              {/* Current Collaborators */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 'bold' }}>{t('currentCollabsLabel', { '0': String(currentCollabs.length) })}</label>
                {currentCollabs.length === 0 ? (
                  <div style={{ padding: '12px', background: 'var(--bg-card-hover)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>
                    {t('noCollabsYet')}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {currentCollabs.map(cid => {
                      const friend = onlineUsers.find(u => u.discordId === cid);
                      const cachedInfo = collabUserCache[cid];
                      const displayName = friend?.username || cachedInfo?.username || null;
                      const displayAvatar = friend?.avatarUrl || cachedInfo?.avatarUrl || null;
                      const isOnline = !!friend;
                      return (
                        <div key={cid} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-card-hover)', borderRadius: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {displayAvatar ? (
                              <div style={{ position: 'relative' }}>
                                <img src={displayAvatar} alt="" style={{ width: 24, height: 24, borderRadius: '50%' }} onError={(e) => handleAvatarError(e, cid, displayName || '')} />
                                {!isOnline && (
                                  <div style={{ position: 'absolute', bottom: 0, right: 0, width: 8, height: 8, borderRadius: '50%', background: '#6b7280', border: '1.5px solid var(--bg-card-hover)' }} title="Offline" />
                                )}
                              </div>
                            ) : (
                              <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--surface-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', position: 'relative' }}>
                                {displayName?.charAt(0).toUpperCase() || 'U'}
                                {!isOnline && (
                                  <div style={{ position: 'absolute', bottom: 0, right: 0, width: 8, height: 8, borderRadius: '50%', background: '#6b7280', border: '1.5px solid var(--bg-card-hover)' }} title="Offline" />
                                )}
                              </div>
                            )}
                            <div style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{displayName || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '12px' }}>{cid.slice(0, 8)}...</span>}</div>
                          </div>
                          {isMyPlaylist && (
                            <button className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11px', color: '#ff5555' }} onClick={async () => {
                              const updated = { ...pl, collaborators: currentCollabs.filter(id => id !== cid) };
                              if ((window as any).electronAPI) {
                                await (window as any).electronAPI.savePlaylist(updated);
                                setPlaylists(prev => prev.map(p => p.id === pl.id ? updated : p));
                              }
                              showToast(t('collaboratorRemoved'), 'success');
                            }}>
                              {t('removeCollab')}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Add Collaborator */}
              {isMyPlaylist && (
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 'bold' }}>{t('inviteFriendsLabel')}</label>

                  {/* Online Friends List */}
                  {onlineUsers.filter(u => u.discordId !== discordUser?.id && !currentCollabs.includes(u.discordId)).length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '200px', overflowY: 'auto' }}>
                      {onlineUsers.filter(u => u.discordId !== discordUser?.id && !currentCollabs.includes(u.discordId)).map(friend => (
                        <div key={friend.discordId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <img src={friend.avatarUrl || getDefaultDiscordAvatar(friend.discordId, friend.username)} alt="" style={{ width: 20, height: 20, borderRadius: '50%' }} onError={(e) => handleAvatarError(e, friend.discordId, friend.username)} />
                            <span style={{ fontSize: '12px' }}>{friend.username}</span>
                          </div>
                          <button className="btn-secondary" style={{ padding: '3px 6px', fontSize: '10px' }} onClick={async () => {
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
                          }}>
                            {t('sendInvite')}
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ padding: '12px', background: 'var(--bg-card-hover)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>
                      {t('noCollabsYet')}
                    </div>
                  )}
                </div>
              )}

              <div className="modal-actions" style={{ marginTop: '24px' }}>
                <button className="btn-secondary" onClick={() => setShowCollabModal(false)}>{t('close')}</button>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
};
