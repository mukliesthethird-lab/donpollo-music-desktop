import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Headphones,
  LogOut,
  MessageSquare,
  MinusCircle,
  Music,
  Smartphone,
} from 'lucide-react';
import type { DiscordUser, Page } from '../utils/mediaHelpers';

export interface FriendActivityPanelProps {
  variant: 'default' | 'minimalist';
  t: (key: any, params?: Record<string, string>) => string;
  discordUser: DiscordUser;
  onlineUsers: any[];
  collabInvites: any[];
  setCollabInvites: React.Dispatch<React.SetStateAction<any[]>>;
  fetchPlaylists: () => void;
  joinRequests: { incoming: any[]; outgoing?: any[] };
  setJoinRequests: React.Dispatch<React.SetStateAction<any>>;
  activePartyId: string | null;
  setActivePartyId: (id: string | null) => void;
  popupPartyId: string | null;
  setPopupPartyId: (id: string | null) => void;
  isGuest: boolean;
  setIsGuest: (val: boolean) => void;
  currentSong: any | null;
  isPlaying: boolean;
  setIsPlaying: (val: boolean) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  setUserToKick: (u: { id: string; name: string } | null) => void;
  navigate: (page: Page, params?: any) => void;
  getDefaultDiscordAvatar: (id: string, name?: string) => string;
  handleAvatarError: (e: any, id: string, name?: string) => void;
  showToast: (msg: string, type?: any, icon?: React.ReactNode) => void;
  simulateLoading?: (fn: () => Promise<void> | void) => void;
  isFriendsOpen?: boolean;
  setIsFriendsOpen?: (val: boolean) => void;
  onJoinParty?: (hostId: string) => Promise<void> | void;
  onLeaveParty?: () => Promise<void> | void;
  onHostAcceptGuest?: () => void;
}

export const FriendActivityPanel: React.FC<FriendActivityPanelProps> = ({
  variant,
  t,
  discordUser,
  onlineUsers,
  collabInvites,
  setCollabInvites,
  fetchPlaylists,
  joinRequests,
  setJoinRequests,
  activePartyId,
  setActivePartyId,
  popupPartyId,
  setPopupPartyId,
  isGuest,
  setIsGuest,
  currentSong,
  isPlaying,
  setIsPlaying,
  audioRef,
  setUserToKick,
  navigate,
  getDefaultDiscordAvatar,
  handleAvatarError,
  showToast,
  simulateLoading,
  isFriendsOpen = false,
  setIsFriendsOpen,
  onJoinParty,
  onLeaveParty,
  onHostAcceptGuest,
}) => {
  const effectivePartyId =
    activePartyId ||
    (discordUser && onlineUsers.some((u) => u.partyId === discordUser.id)
      ? discordUser.id
      : null);
  const currentPartyMembers = onlineUsers.filter(
    (u) =>
      effectivePartyId &&
      (u.partyId === effectivePartyId || u.discordId === effectivePartyId)
  );
  const otherFriends = onlineUsers.filter(
    (u) =>
      !effectivePartyId ||
      (u.partyId !== effectivePartyId && u.discordId !== effectivePartyId)
  );

  const partyAvatars: Array<{ id: string; url: string; name: string }> = [];
  if (effectivePartyId && discordUser) {
    partyAvatars.push({
      id: discordUser.id,
      url: discordUser.avatar
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
        : `https://ui-avatars.com/api/?name=${discordUser.username}`,
      name: discordUser.username,
    });
    currentPartyMembers.forEach((u) => {
      partyAvatars.push({
        id: u.discordId,
        url: u.avatarUrl || `https://ui-avatars.com/api/?name=${u.username}`,
        name: u.username,
      });
    });
  }

  const handleLeaveParty = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (onLeaveParty) {
      await onLeaveParty();
      return;
    }
    if (isGuest) {
      setIsGuest(false);
      setActivePartyId(null);
      if (audioRef.current) audioRef.current.pause();
      setIsPlaying(false);
    } else if (discordUser) {
      setActivePartyId(null);
      await (window as any).electronAPI?.deleteParty(discordUser.id);
    }
  };

  const handleJoinAsGuest = async (targetHostId: string) => {
    if (onJoinParty) {
      await onJoinParty(targetHostId);
      return;
    }
    setActivePartyId(targetHostId);
    setIsGuest(true);
  };

  const resolveTargetHost = (user: any) => {
    const targetId = user.partyId || user.discordId;
    const hostObj = onlineUsers.find((u) => u.discordId === targetId) || user;
    return {
      targetId,
      hostStatus: hostObj?.status || 'online',
      hostName: hostObj?.username || user.username,
    };
  };

  const renderInvitesAndRequests = () => (
    <>
      {collabInvites.length > 0 && (
        <div
          className="join-requests-container"
          style={{
            marginBottom: '12px',
            padding: '8px',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
          }}
        >
          <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 700, marginBottom: '8px' }}>
            Collab Invites
          </div>
          {collabInvites.map((invite: any) => (
            <div
              key={invite.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                marginBottom: '8px',
                paddingBottom: '8px',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
              }}
            >
              <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>
                <strong>{invite.hostName}</strong> invited you to collaborate on{' '}
                <strong>{invite.playlistName}</strong>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={async () => {
                    await (window as any).electronAPI.respondCollabInvite(invite.id, 'accepted');
                    setCollabInvites((prev) => prev.filter((i) => i.id !== invite.id));
                    fetchPlaylists();
                    showToast(`Joined ${invite.playlistName}!`, 'success');
                  }}
                  style={{
                    flex: 1,
                    padding: '4px 0',
                    backgroundColor: '#23a559',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: 600,
                  }}
                >
                  {t('accept') || 'Accept'}
                </button>

                <button
                  onClick={async () => {
                    await (window as any).electronAPI.respondCollabInvite(invite.id, 'rejected');
                    setCollabInvites((prev) => prev.filter((i) => i.id !== invite.id));
                  }}
                  style={{
                    flex: 1,
                    padding: '4px 0',
                    backgroundColor: '#f23f43',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: 600,
                  }}
                >
                  {t('reject') || 'Reject'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {joinRequests.incoming && joinRequests.incoming.length > 0 && (
        <div
          className="join-requests-container"
          style={{
            marginBottom: '12px',
            padding: '8px',
            backgroundColor: 'rgba(240, 178, 50, 0.1)',
            border: '1px solid rgba(240, 178, 50, 0.3)',
            borderRadius: '8px',
          }}
        >
          <div style={{ fontSize: '11px', color: '#f0b232', fontWeight: 700, marginBottom: '8px' }}>
            {t('pendingRequests')}
          </div>
          {joinRequests.incoming.map((req: any) => (
            <div
              key={req.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                marginBottom: '8px',
                paddingBottom: '8px',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
              }}
            >
              <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>
                <strong>{req.guestName}</strong> {t('joinRequestReceived')}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={async () => {
                    await (window as any).electronAPI.respondJoinRequest(req.id, 'accepted');
                    if (onHostAcceptGuest) {
                      onHostAcceptGuest();
                    } else if (discordUser) {
                      setActivePartyId(discordUser.id);
                    }
                    setJoinRequests((prev: any) => ({
                      ...prev,
                      incoming: prev.incoming.filter((r: any) => r.id !== req.id),
                    }));
                  }}
                  style={{
                    flex: 1,
                    padding: '4px 0',
                    backgroundColor: '#23a559',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: 600,
                  }}
                >
                  {t('accept')}
                </button>

                <button
                  onClick={async () => {
                    await (window as any).electronAPI.respondJoinRequest(req.id, 'rejected');
                    setJoinRequests((prev: any) => ({
                      ...prev,
                      incoming: prev.incoming.filter((r: any) => r.id !== req.id),
                    }));
                  }}
                  style={{
                    flex: 1,
                    padding: '4px 0',
                    backgroundColor: '#f23f43',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: 600,
                  }}
                >
                  {t('reject')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  const renderSidebarHeader = () => (
    <div
      className="sidebar-header"
      style={{
        padding: '0 0 12px 0',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        marginBottom: '8px',
      }}
    >
      <div className="sidebar-title" style={{ fontSize: '12px' }}>
        {t('friendActivityTitle')}
      </div>
      <div className="sidebar-subtitle" style={{ fontSize: '11px' }}>
        {t('friendActivitySubtitle')}
      </div>
    </div>
  );

  if (variant === 'default') {
    const otherParties = new Map<string, any[]>();
    const standaloneFriends: any[] = [];

    otherFriends.forEach((user) => {
      const pId = user.partyId || user.discordId;
      const isParty =
        user.partyId || otherFriends.some((other) => other.partyId === user.discordId);

      if (isParty) {
        if (!otherParties.has(pId)) {
          otherParties.set(pId, []);
        }
        otherParties.get(pId)!.push(user);
      } else {
        standaloneFriends.push(user);
      }
    });

    return (
      <div className="friend-activity-section">
        <div className="friend-activity-inner">
          {renderSidebarHeader()}
          {renderInvitesAndRequests()}

          <div className="friend-list">
            {effectivePartyId && partyAvatars.length > 0 && (
              <div
                className="friend-item current-party-block"
                onClick={() =>
                  setPopupPartyId(popupPartyId === effectivePartyId ? null : effectivePartyId)
                }
                style={{
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  padding: '10px',
                  background: 'rgba(var(--accent-primary-rgb), 0.1)',
                  borderRadius: '8px',
                  border: '1px solid rgba(var(--accent-primary-rgb), 0.3)',
                  position: 'relative',
                  marginBottom: '16px',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}>
                  <div className="party-avatars" style={{ display: 'flex', marginRight: '12px' }}>
                    {partyAvatars.map((av, idx) => (
                      <img
                        key={av.id}
                        src={av.url}
                        alt={av.name}
                        title={av.name}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          border: '2px solid var(--background-secondary)',
                          marginLeft: idx === 0 ? '0' : '-12px',
                          zIndex: partyAvatars.length - idx,
                          objectFit: 'cover',
                        }}
                      />
                    ))}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        color: 'var(--accent-primary)',
                        fontWeight: 600,
                        marginBottom: '4px',
                        letterSpacing: '0.5px',
                      }}
                    >
                      {t('partyMembers')} ({partyAvatars.length})
                    </span>
                    {currentPartyMembers.length > 0 &&
                    currentPartyMembers[0].currentSong &&
                    currentPartyMembers[0].currentSong.isPlaying ? (
                      <div
                        className="friend-song"
                        style={{
                          fontSize: '13px',
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                        title={currentPartyMembers[0].currentSong.title}
                      >
                        <Music size={12} style={{ marginRight: '6px', flexShrink: 0 }} />{' '}
                        {currentPartyMembers[0].currentSong.title}
                      </div>
                    ) : currentSong && isPlaying ? (
                      <div
                        className="friend-song"
                        style={{
                          fontSize: '13px',
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                        title={currentSong.title}
                      >
                        <Music size={12} style={{ marginRight: '6px', flexShrink: 0 }} />{' '}
                        {currentSong.title}
                      </div>
                    ) : (
                      <div className="friend-song" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {t('browsing') || 'Browsing...'}
                      </div>
                    )}
                  </div>
                  {(isGuest || (discordUser && effectivePartyId === discordUser.id)) && (
                    <button
                      className="leave-party-icon-btn"
                      onClick={handleLeaveParty}
                      title={t('leaveParty')}
                      style={{ marginLeft: '8px' }}
                    >
                      <LogOut size={16} />
                    </button>
                  )}
                </div>

                <div className={`party-popup-bubble-wrapper ${popupPartyId === effectivePartyId ? 'open' : ''}`}>
                  <div className="party-popup-bubble-inner" onClick={(e) => e.stopPropagation()}>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                        marginBottom: '8px',
                        padding: '0 4px',
                        marginTop: '12px',
                      }}
                    >
                      {t('partyMembers') || 'Party Members'}
                    </div>
                    {partyAvatars.map((u) => (
                      <div
                        key={u.id}
                        className="party-popup-member hover-bg"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '6px 4px',
                          borderRadius: '4px',
                          position: 'relative',
                          cursor: 'pointer',
                        }}
                        onClick={() => navigate('profile', { profileId: u.id })}
                      >
                        <img
                          src={u.url || getDefaultDiscordAvatar(u.id, u.name)}
                          alt={u.name}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            marginRight: '8px',
                            objectFit: 'cover',
                          }}
                          onError={(e) => handleAvatarError(e, u.id, u.name)}
                        />
                        <div
                          style={{
                            flex: 1,
                            fontSize: '12px',
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {u.name}
                          {effectivePartyId === u.id && (
                            <span style={{ fontSize: '10px', color: 'var(--accent-primary)', marginLeft: '6px' }}>
                              ({t('partyHost')})
                            </span>
                          )}
                        </div>
                        {effectivePartyId === discordUser.id && u.id !== discordUser.id && (
                          <button
                            className="kick-btn"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--text-muted)',
                              cursor: 'pointer',
                              padding: '2px',
                            }}
                            title={t('kickUser') || 'Kick User'}
                            onClick={(e) => {
                              e.stopPropagation();
                              setUserToKick({ id: u.id, name: u.name });
                            }}
                          >
                            <LogOut size={14} style={{ opacity: 0.7 }} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {Array.from(otherParties.entries()).map(([pId, members]) => {
              const host = members.find((m) => m.discordId === pId) || members[0];
              const otherPartyAvatars = members.map((m) => ({
                id: m.discordId,
                url: m.avatarUrl || `https://ui-avatars.com/api/?name=${m.username}`,
                name: m.username,
              }));

              return (
                <div
                  key={`party-${pId}`}
                  className="friend-item current-party-block"
                  onClick={() => setPopupPartyId(popupPartyId === pId ? null : pId)}
                  style={{
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    padding: '10px',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: '8px',
                    position: 'relative',
                    marginBottom: '8px',
                    width: '100%',
                    boxSizing: 'border-box',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%' }}>
                    <div className="party-avatars" style={{ display: 'flex', marginRight: '12px' }}>
                      {otherPartyAvatars.map((av, idx) => (
                        <img
                          key={av.id}
                          src={av.url}
                          alt={av.name}
                          title={av.name}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            border: '2px solid var(--background-secondary)',
                            marginLeft: idx === 0 ? '0' : '-10px',
                            zIndex: otherPartyAvatars.length - idx,
                            objectFit: 'cover',
                          }}
                          onError={(e) => handleAvatarError(e, av.id, av.name)}
                        />
                      ))}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                      <span
                        style={{
                          fontSize: '10px',
                          color: 'var(--accent-primary)',
                          fontWeight: 600,
                          marginBottom: '2px',
                          letterSpacing: '0.5px',
                        }}
                      >
                        {members.length} {t('partyMembers') || 'Party Members'}
                      </span>
                      {host.currentSong && host.currentSong.isPlaying ? (
                        <div
                          className="friend-song"
                          style={{
                            fontSize: '12px',
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                          title={host.currentSong.title}
                        >
                          <Music size={10} style={{ marginRight: '4px', flexShrink: 0, opacity: 0.7 }} />{' '}
                          {host.currentSong.title}
                        </div>
                      ) : (
                        <div className="friend-song" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {t('browsing') || 'Browsing...'}
                        </div>
                      )}

                      {host.currentSong && host.currentSong.isPlaying && (
                        <div style={{ marginTop: '6px' }}>
                          {host.status !== 'dnd' ? (
                            <button
                              className="listen-along-btn"
                              style={{ padding: '4px 8px', fontSize: '10px', width: 'fit-content' }}
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (host.status === 'idle') {
                                  const success = await (window as any).electronAPI.sendJoinRequest(
                                    pId,
                                    discordUser.id,
                                    discordUser.global_name || discordUser.username
                                  );
                                  if (success) {
                                    showToast(t('joinRequestSent') || 'Request sent', 'success');
                                  }
                                } else {
                                  await handleJoinAsGuest(pId);
                                  showToast(
                                    `${t('nowListeningWith') || 'Listening with'} ${host.username}...`,
                                    'success'
                                  );
                                }
                              }}
                            >
                              <Headphones size={12} style={{ marginRight: '4px' }} />{' '}
                              {host.status === 'idle' ? t('askToJoin') : t('listenAlong')}
                            </button>
                          ) : (
                            <button
                              className="listen-along-btn"
                              disabled
                              style={{
                                padding: '4px 8px',
                                fontSize: '10px',
                                opacity: 0.5,
                                cursor: 'not-allowed',
                                width: 'fit-content',
                              }}
                            >
                              <Headphones size={12} style={{ marginRight: '4px' }} /> {t('joinDisabled')}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className={`party-popup-bubble-wrapper ${popupPartyId === pId ? 'open' : ''}`}>
                    <div className="party-popup-bubble-inner" onClick={(e) => e.stopPropagation()}>
                      <div
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          color: 'var(--text-secondary)',
                          marginBottom: '8px',
                          padding: '0 4px',
                          marginTop: '12px',
                        }}
                      >
                        {t('partyMembers') || 'Party Members'}
                      </div>
                      {otherPartyAvatars.map((u) => (
                        <div
                          key={u.id}
                          className="party-popup-member hover-bg"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '6px 4px',
                            borderRadius: '4px',
                            position: 'relative',
                            cursor: 'pointer',
                          }}
                          onClick={() => navigate('profile', { profileId: u.id })}
                        >
                          <img
                            src={u.url}
                            alt={u.name}
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              marginRight: '8px',
                              objectFit: 'cover',
                            }}
                          />
                          <div
                            style={{
                              flex: 1,
                              fontSize: '12px',
                              color: 'var(--text-primary)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {u.name}
                            {pId === u.id && (
                              <span style={{ fontSize: '10px', color: 'var(--accent-primary)', marginLeft: '6px' }}>
                                ({t('partyHost') || 'Host'})
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}

            {standaloneFriends.length === 0 && otherParties.size === 0 && !effectivePartyId ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '11px', textAlign: 'center', marginTop: '12px' }}>
                {t('noFriendsOnline')}
              </div>
            ) : (
              standaloneFriends.map((user) => (
                <div
                  key={user.discordId}
                  className="friend-item"
                  onClick={() => {
                    navigate('profile', { profileId: user.discordId });
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="friend-avatar-container" style={{ position: 'relative' }}>
                    <img
                      src={user.avatarUrl || getDefaultDiscordAvatar(user.discordId, user.username)}
                      alt={user.username}
                      className="friend-avatar"
                      onError={(e) => handleAvatarError(e, user.discordId, user.username)}
                    />
                    <div className={`status-dot-avatar status-dot ${user.status || 'online'}`}></div>
                    {user.customStatus && (
                      <>
                        <div className="friend-thought-badge" title={user.customStatus}>
                          <MessageSquare size={10} color="var(--accent-primary)" />
                        </div>
                        <div className="friend-cloud-popover">{user.customStatus}</div>
                      </>
                    )}
                  </div>
                  <div className="friend-info">
                    <div className="friend-name" style={{ display: 'flex', alignItems: 'center' }}>
                      {user.username}
                      {user.platform === 'mobile' && (
                        <span
                          title={t('playingOnMobile') || 'Playing on Mobile'}
                          style={{ display: 'inline-flex', alignItems: 'center', padding: '0 4px', cursor: 'default' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Smartphone size={12} color="var(--text-muted)" />
                        </span>
                      )}
                    </div>
                    {user.currentSong && user.currentSong.isPlaying ? (
                      <>
                        <div
                          className="friend-song"
                          title={user.currentSong.title}
                          style={{ display: 'flex', alignItems: 'center' }}
                        >
                          <Music size={10} style={{ marginRight: '4px', flexShrink: 0, opacity: 0.7 }} />{' '}
                          {user.currentSong.title}
                        </div>
                        {(() => {
                          const { targetId, hostStatus, hostName } = resolveTargetHost(user);
                          return hostStatus !== 'dnd' ? (
                            <button
                              className="listen-along-btn"
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (hostStatus === 'idle') {
                                  const success = await (window as any).electronAPI.sendJoinRequest(
                                    targetId,
                                    discordUser.id,
                                    discordUser.global_name || discordUser.username
                                  );
                                  if (success) {
                                    showToast(t('joinRequestSent'), 'success');
                                  }
                                } else {
                                  await handleJoinAsGuest(targetId);
                                  showToast(`${t('nowListeningWith')} ${hostName}...`, 'success');
                                }
                              }}
                            >
                              <Headphones size={12} style={{ marginRight: '4px' }} />{' '}
                              {hostStatus === 'idle' ? t('askToJoin') : t('listenAlong')}
                            </button>
                          ) : (
                            <button
                              className="listen-along-btn"
                              disabled
                              style={{ opacity: 0.5, cursor: 'not-allowed' }}
                            >
                              <Headphones size={12} style={{ marginRight: '4px' }} /> {t('joinDisabled')}
                            </button>
                          );
                        })()}
                      </>
                    ) : (
                      <div className="friend-song" style={{ color: 'var(--text-muted)' }}>
                        {t('browsing') || 'Browsing...'}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // Minimalist theme (Xbox widget style)
  const runWithLoading = (fn: () => Promise<void> | void) => {
    if (simulateLoading) simulateLoading(fn);
    else fn();
  };

  const groupsMap = new Map<string, any[]>();
  otherFriends.forEach((u) => {
    const gId = u.partyId || u.discordId;
    if (!groupsMap.has(gId)) groupsMap.set(gId, []);
    groupsMap.get(gId)!.push(u);
  });
  const groupedFriends = Array.from(groupsMap.values());

  return (
    <div className={`friend-activity-section xbox-widget ${isFriendsOpen ? 'expanded' : 'collapsed'}`}>
      <div
        className="xbox-widget-header"
        onClick={() => setIsFriendsOpen && setIsFriendsOpen(!isFriendsOpen)}
      >
        <div className="xbox-widget-header-info">
          <div className="xbox-widget-title">
            {t('friends')} ({onlineUsers.length})
          </div>
          {joinRequests.incoming && joinRequests.incoming.length > 0 && (
            <div className="xbox-widget-subtitle">
              {joinRequests.incoming.length} {t('pendingFriendRequest')}
            </div>
          )}
        </div>
        <div className="xbox-widget-actions">
          {isFriendsOpen ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
        </div>
      </div>
      <div className="friend-activity-inner main-scroll">
        {renderSidebarHeader()}
        {renderInvitesAndRequests()}

        <div className="friend-list">
          {effectivePartyId && partyAvatars.length > 0 && (
            <div
              className="friend-item current-party-block"
              onClick={() =>
                setPopupPartyId(popupPartyId === effectivePartyId ? null : effectivePartyId)
              }
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: '10px',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '8px',
                position: 'relative',
                marginBottom: '8px',
                width: '100%',
                boxSizing: 'border-box',
                cursor: 'pointer',
              }}
            >
              <div className="party-avatars" style={{ display: 'flex', marginRight: '12px' }}>
                {partyAvatars.map((av, idx) => (
                  <img
                    key={av.id}
                    src={av.url}
                    alt={av.name}
                    title={av.name}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      border: '2px solid var(--background-secondary)',
                      marginLeft: idx === 0 ? '0' : '-10px',
                      zIndex: partyAvatars.length - idx,
                      objectFit: 'cover',
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                <span
                  style={{
                    fontSize: '10px',
                    color: 'var(--accent-primary)',
                    fontWeight: 600,
                    marginBottom: '2px',
                    letterSpacing: '0.5px',
                  }}
                >
                  {t('listenAlong')}
                </span>
                {currentPartyMembers.length > 0 &&
                currentPartyMembers[0].currentSong &&
                currentPartyMembers[0].currentSong.isPlaying ? (
                  <div
                    className="friend-song"
                    style={{
                      fontSize: '12px',
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    title={currentPartyMembers[0].currentSong.title}
                  >
                    <Music size={10} style={{ marginRight: '4px', flexShrink: 0, opacity: 0.7 }} />{' '}
                    {currentPartyMembers[0].currentSong.title}
                  </div>
                ) : currentSong && isPlaying ? (
                  <div
                    className="friend-song"
                    style={{
                      fontSize: '12px',
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    title={currentSong.title}
                  >
                    <Music size={10} style={{ marginRight: '4px', flexShrink: 0, opacity: 0.7 }} />{' '}
                    {currentSong.title}
                  </div>
                ) : (
                  <div className="friend-song" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {t('browsing') || 'Browsing...'}
                  </div>
                )}
              </div>
              {(isGuest || (discordUser && effectivePartyId === discordUser.id)) && (
                <button
                  className="leave-party-icon-btn"
                  onClick={handleLeaveParty}
                  title={t('leaveParty')}
                  style={{ marginLeft: '8px' }}
                >
                  <LogOut size={16} />
                </button>
              )}

              {popupPartyId === effectivePartyId && (
                <div
                  className="party-popup-bubble"
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    width: '100%',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '8px',
                    zIndex: 100,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                    marginTop: '4px',
                    cursor: 'default',
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      marginBottom: '8px',
                      padding: '0 4px',
                    }}
                  >
                    {t('partyMembers') || 'Party Members'}
                  </div>
                  {partyAvatars.map((u) => (
                    <div
                      key={u.id}
                      className="party-popup-member hover-bg"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '6px 4px',
                        borderRadius: '4px',
                        position: 'relative',
                        cursor: 'pointer',
                      }}
                      onClick={() => navigate('profile', { profileId: u.id })}
                    >
                      <img
                        src={u.url}
                        alt={u.name}
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          marginRight: '8px',
                          objectFit: 'cover',
                        }}
                      />
                      <div
                        style={{
                          flex: 1,
                          fontSize: '12px',
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {u.name}
                        {effectivePartyId === u.id && (
                          <span style={{ fontSize: '10px', color: 'var(--accent-primary)', marginLeft: '6px' }}>
                            ({t('partyHost')})
                          </span>
                        )}
                      </div>
                      {effectivePartyId === discordUser.id && u.id !== discordUser.id && (
                        <button
                          className="kick-btn"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '2px',
                          }}
                          title={t('kickUser') || 'Kick User'}
                          onClick={(e) => {
                            e.stopPropagation();
                            setUserToKick({ id: u.id, name: u.name });
                          }}
                        >
                          <MinusCircle size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                  {isGuest && (
                    <button
                      style={{
                        width: '100%',
                        marginTop: '8px',
                        padding: '6px',
                        background: 'rgba(242, 63, 67, 0.1)',
                        color: '#f23f43',
                        border: '1px solid rgba(242, 63, 67, 0.3)',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onClick={(e) => handleLeaveParty(e)}
                    >
                      <LogOut size={12} style={{ marginRight: '6px' }} /> {t('leaveParty') || 'Leave Party'}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {otherFriends.length === 0 && !effectivePartyId ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '11px', textAlign: 'center', marginTop: '12px' }}>
              {t('noFriendsOnline')}
            </div>
          ) : (
            groupedFriends.map((group) => {
              if (group.length > 1) {
                const hostUser =
                  group.find((u) => u.discordId === (group[0].partyId || group[0].discordId)) || group[0];
                const targetId = hostUser.discordId;

                return (
                  <div
                    key={`party-${targetId}`}
                    className="friend-item current-party-block"
                    onClick={() => setPopupPartyId(popupPartyId === targetId ? null : targetId)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: '10px',
                      background: 'rgba(255,255,255,0.03)',
                      borderRadius: '8px',
                      position: 'relative',
                      marginBottom: '8px',
                      width: '100%',
                      boxSizing: 'border-box',
                      cursor: 'pointer',
                    }}
                  >
                    <div className="party-avatars" style={{ display: 'flex', marginRight: '12px' }}>
                      {group.map((u, idx) => (
                        <img
                          key={u.discordId}
                          src={u.avatarUrl || `https://ui-avatars.com/api/?name=${u.username}`}
                          alt={u.username}
                          title={u.username}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            border: '2px solid var(--background-secondary)',
                            marginLeft: idx === 0 ? '0' : '-10px',
                            zIndex: group.length - idx,
                            objectFit: 'cover',
                          }}
                        />
                      ))}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                      <span
                        style={{
                          fontSize: '10px',
                          color: 'var(--accent-primary)',
                          fontWeight: 600,
                          marginBottom: '2px',
                          letterSpacing: '0.5px',
                        }}
                      >
                        {t('listenAlong')}
                      </span>
                      {hostUser?.currentSong && hostUser.currentSong.isPlaying ? (
                        <div
                          className="friend-song"
                          style={{
                            fontSize: '12px',
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                          title={hostUser.currentSong.title}
                        >
                          <Music size={10} style={{ marginRight: '4px', flexShrink: 0, opacity: 0.7 }} />{' '}
                          {hostUser.currentSong.title}
                        </div>
                      ) : (
                        <div className="friend-song" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {t('browsing') || 'Browsing...'}
                        </div>
                      )}
                    </div>
                    <button
                      className="join-party-icon-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        runWithLoading(async () => {
                          if (hostUser.status === 'idle') {
                            const success = await (window as any).electronAPI.sendJoinRequest(
                              targetId,
                              discordUser.id,
                              discordUser.global_name || discordUser.username
                            );
                            if (success) showToast(t('joinRequestSent'), 'success');
                          } else if (hostUser.status !== 'dnd') {
                            await handleJoinAsGuest(targetId);
                            showToast(`${t('nowListeningWith')} party...`, 'success');
                          }
                        });
                      }}
                      title={hostUser.status === 'idle' ? t('askToJoin') : t('listenAlong')}
                      style={{ marginLeft: '8px', cursor: hostUser.status === 'dnd' ? 'not-allowed' : 'pointer' }}
                      disabled={hostUser.status === 'dnd'}
                    >
                      <Headphones size={16} style={{ opacity: hostUser.status === 'dnd' ? 0.5 : 1 }} />
                    </button>

                    {popupPartyId === targetId && (
                      <div
                        className="party-popup-bubble"
                        style={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          width: '100%',
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '8px',
                          padding: '8px',
                          zIndex: 100,
                          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                          marginTop: '4px',
                          cursor: 'default',
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div
                          style={{
                            fontSize: '11px',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                            marginBottom: '8px',
                            padding: '0 4px',
                          }}
                        >
                          {t('partyMembers') || 'Party Members'}
                        </div>
                        {group.map((u) => (
                          <div
                            key={u.discordId}
                            className="party-popup-member hover-bg"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              padding: '6px 4px',
                              borderRadius: '4px',
                              position: 'relative',
                              cursor: 'pointer',
                            }}
                            onClick={() => navigate('profile', { profileId: u.discordId })}
                          >
                            <img
                              src={u.avatarUrl || getDefaultDiscordAvatar(u.discordId, u.username)}
                              alt={u.username}
                              style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                marginRight: '8px',
                                objectFit: 'cover',
                              }}
                              onError={(e) => handleAvatarError(e, u.discordId, u.username)}
                            />
                            <div
                              style={{
                                flex: 1,
                                fontSize: '12px',
                                color: 'var(--text-primary)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {u.username}
                              {targetId === u.discordId && (
                                <span style={{ fontSize: '10px', color: 'var(--accent-primary)', marginLeft: '6px' }}>
                                  ({t('partyHost')})
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              const user = group[0];
              return (
                <div
                  key={user.discordId}
                  className="friend-item"
                  onClick={() => {
                    navigate('profile', { profileId: user.discordId });
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="friend-avatar-container" style={{ position: 'relative' }}>
                    <img
                      src={user.avatarUrl || getDefaultDiscordAvatar(user.discordId, user.username)}
                      alt={user.username}
                      className="friend-avatar"
                      onError={(e) => handleAvatarError(e, user.discordId, user.username)}
                    />
                    <div className={`status-dot-avatar status-dot ${user.status || 'online'}`}></div>
                    {user.customStatus && (
                      <>
                        <div className="friend-thought-badge" title={user.customStatus}>
                          <MessageSquare size={10} color="var(--accent-primary)" />
                        </div>
                        <div className="friend-cloud-popover">{user.customStatus}</div>
                      </>
                    )}
                  </div>
                  <div className="friend-info">
                    <div className="friend-name" style={{ display: 'flex', alignItems: 'center' }}>
                      {user.username}
                      {user.platform === 'mobile' && (
                        <div className="mobile-tooltip-container" onClick={(e) => e.stopPropagation()}>
                          <Smartphone size={12} color="var(--text-muted)" />
                          <div className="mobile-tooltip-text">{t('playingOnMobile') || 'Playing on Mobile'}</div>
                        </div>
                      )}
                    </div>
                    {user.currentSong && user.currentSong.isPlaying ? (
                      <>
                        <div
                          className="friend-song"
                          title={user.currentSong.title}
                          style={{ display: 'flex', alignItems: 'center' }}
                        >
                          <Music size={10} style={{ marginRight: '4px', flexShrink: 0, opacity: 0.7 }} />{' '}
                          {user.currentSong.title}
                        </div>
                        {(() => {
                          const { targetId, hostStatus, hostName } = resolveTargetHost(user);
                          return hostStatus !== 'dnd' ? (
                            <button
                              className="listen-along-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                runWithLoading(async () => {
                                  if (hostStatus === 'idle') {
                                    const success = await (window as any).electronAPI.sendJoinRequest(
                                      targetId,
                                      discordUser.id,
                                      discordUser.global_name || discordUser.username
                                    );
                                    if (success) {
                                      showToast(t('joinRequestSent'), 'success');
                                    }
                                  } else {
                                    await handleJoinAsGuest(targetId);
                                    showToast(`${t('nowListeningWith')} ${hostName}...`, 'success');
                                  }
                                });
                              }}
                            >
                              <Headphones size={12} style={{ marginRight: '4px' }} />{' '}
                              {hostStatus === 'idle' ? t('askToJoin') : t('listenAlong')}
                            </button>
                          ) : (
                            <button
                              className="listen-along-btn"
                              disabled
                              style={{ opacity: 0.5, cursor: 'not-allowed' }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Headphones size={12} style={{ marginRight: '4px' }} /> {t('joinDisabled')}
                            </button>
                          );
                        })()}
                      </>
                    ) : (
                      <div className="friend-song" style={{ color: 'var(--text-muted)' }}>
                        {t('browsing') || 'Browsing...'}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
