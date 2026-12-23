import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MessageSquare,
  Send,
  ChevronDown,
  SkipForward,
  History,
  RefreshCw,
  Heart,
  FolderPlus,
  Radio,
  Music,
} from 'lucide-react';
import { getCleanThumbnail, getHighResImage } from '../utils/mediaHelpers';

interface PartyMessage {
  id: number;
  partyId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string | null;
  type: 'chat' | 'reaction' | 'vote_skip' | 'track_log' | 'system' | 'party_event';
  content: string;
  createdAt: number;
}

interface PartyHistoryItem {
  id: string;
  title: string;
  artist: string;
  cover?: string;
  duration?: number;
  addedBy?: string;
  addedByAvatar?: string;
  loggedAt: number;
}

interface FloatingReaction {
  uid: string;
  emoji: string;
  senderName: string;
  rightOffset: number;
}

interface PartyChatOverlayProps {
  partyId: string | null;
  currentUser: { id: string; name: string; avatar?: string | null } | null;
  currentSong?: any;
  isHost?: boolean;
  partyMemberCount?: number;
  syncStatus?: 'synced' | 'syncing';
  onVoteSkipReached?: () => void;
  onManualResync?: () => void;
  onPartyEvent?: (event: { event: string; userId?: string; name?: string; avatar?: string; senderId?: string }) => void;
  isLiked?: (songOrId?: any) => boolean;
  onToggleLike?: (song: any) => void;
  onAddToPlaylist?: (song: any) => void;
  t: (key: any, params?: Record<string, string>) => string;
}

const QUICK_EMOJIS = ['🔥', '❤️', '😭', '🕺', '🎧', '✨'];

export const PartyChatOverlay: React.FC<PartyChatOverlayProps> = ({
  partyId,
  currentUser,
  currentSong,
  isHost = false,
  partyMemberCount = 1,
  syncStatus = 'synced',
  onVoteSkipReached,
  onManualResync,
  onPartyEvent,
  isLiked,
  onToggleLike,
  onAddToPlaylist,
  t,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'history'>('chat');
  const [messages, setMessages] = useState<PartyMessage[]>([]);
  const [partyHistory, setPartyHistory] = useState<PartyHistoryItem[]>([]);
  const [votesBySong, setVotesBySong] = useState<Record<string, string[]>>({});
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
  const [inputText, setInputText] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [isResyncing, setIsResyncing] = useState(false);

  const lastIdRef = useRef<number>(0);
  const sentReactionIdsRef = useRef<Set<number>>(new Set());
  const sentPartyEventIdsRef = useRef<Set<number>>(new Set());
  const onPartyEventRef = useRef(onPartyEvent);
  onPartyEventRef.current = onPartyEvent;
  const skippedSongIdRef = useRef<string | null>(null);
  const loggedSongIdRef = useRef<string | null>(null);
  const feedRef = useRef<HTMLDivElement | null>(null);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  const spawnFloatingEmoji = (emoji: string, senderName: string) => {
    const uid = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const rightOffset = 20 + Math.floor(Math.random() * 80);
    setFloatingReactions(prev => [...prev.slice(-14), { uid, emoji, senderName, rightOffset }]);
    setTimeout(() => {
      setFloatingReactions(prev => prev.filter(r => r.uid !== uid));
    }, 2600);
  };

  // Reset when leaving or switching party
  useEffect(() => {
    setMessages([]);
    setPartyHistory([]);
    setVotesBySong({});
    setUnreadCount(0);
    setActiveTab('chat');
    lastIdRef.current = 0;
    skippedSongIdRef.current = null;
    loggedSongIdRef.current = null;
    sentReactionIdsRef.current.clear();
    sentPartyEventIdsRef.current.clear();
  }, [partyId]);

  const sendMessage = async (type: PartyMessage['type'], content: string) => {
    if (!partyId || !currentUser || !content.trim()) return;
    const api = (window as any).electronAPI;
    if (!api?.sendPartyMessage) return;

    try {
      const msg = await api.sendPartyMessage({
        partyId,
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar || null,
        type,
        content: content.trim(),
      });
      if (msg) {
        // Do NOT advance lastIdRef here — doing so can skip messages sent by other users
        // with an id < msg.id before our next poll finishes. Deduplication handles our own echo.
        if (type === 'chat' || type === 'system') {
          setMessages(prev => (prev.some(m => m.id === msg.id) ? prev : [...prev.slice(-80), msg]));
        } else if (type === 'reaction') {
          sentReactionIdsRef.current.add(msg.id);
          spawnFloatingEmoji(content.trim(), currentUser.name);
        } else if (type === 'party_event') {
          sentPartyEventIdsRef.current.add(msg.id);
        }
      }
    } catch { }
  };

  // Host logs each newly played track into party_messages so late-joining guests get shared history
  useEffect(() => {
    if (!partyId || !currentUser || !isHost || !currentSong?.id) return;
    const songId = String(currentSong.id);
    if (loggedSongIdRef.current === songId) return;
    loggedSongIdRef.current = songId;

    const rawCover = String(currentSong.thumbnail || currentSong.cover || '');
    const ytMatch = rawCover.match(/i\.ytimg\.com\/vi\/([a-zA-Z0-9_-]{11})/);
    const compactCover = ytMatch
      ? `https://i.ytimg.com/vi/${ytMatch[1]}/hqdefault.jpg`
      : rawCover.length <= 185
        ? rawCover
        : /^[a-zA-Z0-9_-]{11}$/.test(songId)
          ? `https://i.ytimg.com/vi/${songId}/hqdefault.jpg`
          : '';

    const payloadObj = {
      id: songId,
      title: String(currentSong.title || '').slice(0, 48),
      artist: String(currentSong.artist || '').slice(0, 32),
      cover: compactCover,
      duration: Number(currentSong.duration) || 0,
      addedBy: String(currentSong.addedBy?.name || currentUser.name || '').slice(0, 20),
    };
    const serialized = JSON.stringify(payloadObj);
    void sendMessage('track_log', serialized.length <= 298 ? serialized : JSON.stringify({ ...payloadObj, cover: '' }));
    setPartyHistory(prev => {
      if (prev.length > 0 && prev[0].id === songId) return prev;
      return [{
        ...payloadObj,
        cover: rawCover || compactCover,
        addedByAvatar: currentSong.addedBy?.avatarUrl || currentSong.addedBy?.avatar || currentUser.avatar,
        loggedAt: Date.now(),
      }, ...prev].slice(0, 40);
    });
  }, [partyId, isHost, currentSong?.id]);

  // Poll party messages every 1.8s while in a party
  useEffect(() => {
    if (!partyId) return;
    const api = (window as any).electronAPI;
    if (!api?.pollPartyMessages) return;

    let cancelled = false;
    let isFirstLoad = true;

    const poll = async () => {
      try {
        const rows: PartyMessage[] = await api.pollPartyMessages(partyId, lastIdRef.current);
        if (cancelled || !Array.isArray(rows) || rows.length === 0) {
          isFirstLoad = false;
          return;
        }

        const maxId = rows[rows.length - 1].id;
        if (maxId > lastIdRef.current) {
          lastIdRef.current = maxId;
        }

        const chatMsgs = rows.filter(r => r.type === 'chat' || r.type === 'system');
        const reactionMsgs = rows.filter(r => r.type === 'reaction');
        const voteMsgs = rows.filter(r => r.type === 'vote_skip');
        const trackLogMsgs = rows.filter(r => r.type === 'track_log');
        const partyEventMsgs = rows.filter(r => r.type === 'party_event');

        if (chatMsgs.length > 0) {
          setMessages(prev => {
            const existingIds = new Set(prev.map(m => m.id));
            const fresh = chatMsgs.filter(m => !existingIds.has(m.id));
            if (fresh.length === 0) return prev;
            if (!isOpenRef.current && !isFirstLoad) {
              const incomingChatCount = fresh.filter(m => m.senderId !== currentUser?.id).length;
              if (incomingChatCount > 0) {
                setUnreadCount(u => u + incomingChatCount);
              }
            }
            return [...prev, ...fresh].slice(-80);
          });
        }

        if (voteMsgs.length > 0) {
          setVotesBySong(prev => {
            const next = { ...prev };
            for (const vm of voteMsgs) {
              try {
                const parsed = JSON.parse(vm.content);
                const sid = String(parsed?.songId || '');
                if (!sid) continue;
                const existing = next[sid] || [];
                if (!existing.includes(vm.senderId)) {
                  next[sid] = [...existing, vm.senderId];
                }
              } catch { }
            }
            return next;
          });
        }

        if (trackLogMsgs.length > 0) {
          setPartyHistory(prev => {
            const next = [...prev];
            for (const tm of trackLogMsgs) {
              try {
                const parsed = JSON.parse(tm.content);
                const sid = String(parsed?.id || '');
                if (!sid) continue;
                if (next.length === 0 || next[0].id !== sid) {
                  const filtered = next.filter(item => item.id !== sid);
                  next.splice(0, next.length, {
                    id: sid,
                    title: parsed.title || 'Unknown Track',
                    artist: parsed.artist || '',
                    cover: parsed.cover || '',
                    duration: parsed.duration || 0,
                    addedBy: parsed.addedBy || tm.senderName,
                    addedByAvatar: tm.senderAvatar || undefined,
                    loggedAt: tm.createdAt || Date.now(),
                  }, ...filtered);
                }
              } catch { }
            }
            return next.slice(0, 40);
          });
        }

        if (!isFirstLoad) {
          for (const rm of reactionMsgs) {
            if (sentReactionIdsRef.current.has(rm.id)) continue;
            sentReactionIdsRef.current.add(rm.id);
            spawnFloatingEmoji(rm.content, rm.senderName);
          }
          for (const pm of partyEventMsgs) {
            if (sentPartyEventIdsRef.current.has(pm.id)) continue;
            sentPartyEventIdsRef.current.add(pm.id);
            try {
              const parsed = JSON.parse(pm.content);
              if (parsed && typeof parsed.event === 'string') {
                onPartyEventRef.current?.({ ...parsed, senderId: pm.senderId });
              }
            } catch { }
          }
        } else {
          for (const rm of reactionMsgs) {
            sentReactionIdsRef.current.add(rm.id);
          }
          for (const pm of partyEventMsgs) {
            sentPartyEventIdsRef.current.add(pm.id);
          }
        }

        isFirstLoad = false;
      } catch { }
    };

    poll();
    const timer = setInterval(poll, 1800);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [partyId, currentUser?.id]);

  // Auto-scroll chat feed when new messages arrive
  useEffect(() => {
    if (isOpen && activeTab === 'chat' && feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages, isOpen, activeTab]);

  // Vote-to-Skip calculation & host auto-skip trigger
  const currentSongId = currentSong?.id ? String(currentSong.id) : '';
  const currentVotes = useMemo(
    () => (currentSongId ? votesBySong[currentSongId] || [] : []),
    [votesBySong, currentSongId]
  );
  const guestCount = Math.max(1, partyMemberCount - 1);
  const voteThreshold = guestCount === 1 ? 1 : Math.floor(guestCount / 2) + 1;
  const hasVotedCurrent = Boolean(currentUser?.id && currentVotes.includes(currentUser.id));

  useEffect(() => {
    if (!isHost || !currentSongId || !onVoteSkipReached) return;
    if (partyMemberCount < 2) return;
    if (currentVotes.length >= voteThreshold && skippedSongIdRef.current !== currentSongId) {
      skippedSongIdRef.current = currentSongId;
      void sendMessage('system', t('partySkippedByVote', { title: currentSong?.title || '' }));
      onVoteSkipReached();
    }
  }, [isHost, currentSongId, currentVotes.length, voteThreshold, partyMemberCount, onVoteSkipReached]);

  const handleVoteSkip = () => {
    if (!currentSongId || !currentUser?.id || hasVotedCurrent) return;
    setVotesBySong(prev => {
      const existing = prev[currentSongId] || [];
      if (existing.includes(currentUser.id)) return prev;
      return { ...prev, [currentSongId]: [...existing, currentUser.id] };
    });
    void sendMessage('vote_skip', JSON.stringify({ songId: currentSongId }));
  };

  const handleResyncClick = async () => {
    if (!onManualResync || isResyncing) return;
    setIsResyncing(true);
    try {
      await onManualResync();
    } finally {
      setTimeout(() => setIsResyncing(false), 600);
    }
  };

  if (!partyId || !currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage('chat', inputText);
    setInputText('');
  };

  return (
    <>
      <style>{`
        @keyframes partyFloatUp {
          0% { transform: translateY(0) scale(0.7); opacity: 0; }
          15% { transform: translateY(-24px) scale(1.15); opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(-190px) scale(0.95); opacity: 0; }
        }
      `}</style>

      {/* Floating Reactions Layer */}
      <div
        style={{
          position: 'fixed',
          bottom: '150px',
          right: '24px',
          width: '180px',
          height: '220px',
          pointerEvents: 'none',
          zIndex: 9998,
        }}
      >
        {floatingReactions.map(r => (
          <div
            key={r.uid}
            style={{
              position: 'absolute',
              bottom: 0,
              right: `${r.rightOffset}px`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              animation: 'partyFloatUp 2.5s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          >
            <span style={{ fontSize: '28px', filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.45))' }}>
              {r.emoji}
            </span>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 600,
                color: '#fff',
                background: 'rgba(0,0,0,0.65)',
                padding: '1px 6px',
                borderRadius: '6px',
                marginTop: '2px',
                whiteSpace: 'nowrap',
              }}
            >
              {r.senderName}
            </span>
          </div>
        ))}
      </div>

      {/* Chat & Smart Party Drawer */}
      <div style={{ position: 'fixed', bottom: '96px', right: '20px', zIndex: 9999 }}>
        {isOpen ? (
          <div className="dp-party-drawer">
            {/* Header with quiet tabs & sync status */}
            <div className="dp-party-header">
              <div className="dp-party-tabs">
                <button
                  type="button"
                  className={`dp-party-tab ${activeTab === 'chat' ? 'active' : ''}`}
                  onClick={() => setActiveTab('chat')}
                >
                  <MessageSquare size={14} strokeWidth={1.6} />
                  <span>{t('partyChatTitle')}</span>
                </button>
                <button
                  type="button"
                  className={`dp-party-tab ${activeTab === 'history' ? 'active' : ''}`}
                  onClick={() => setActiveTab('history')}
                >
                  <History size={14} strokeWidth={1.6} />
                  <span>{t('partyHistoryTab')}</span>
                  {partyHistory.length > 0 && (
                    <span className="dp-party-tab-count">{partyHistory.length}</span>
                  )}
                </button>
              </div>

              <div className="dp-party-header-actions">
                {!isHost && onManualResync && (
                  <button
                    type="button"
                    className={`dp-party-sync-btn ${syncStatus === 'syncing' ? 'is-syncing' : ''}`}
                    onClick={handleResyncClick}
                    title={syncStatus === 'syncing' ? t('partySyncing') : t('partySynced')}
                  >
                    <span className={`dp-party-sync-dot ${syncStatus}`} />
                    <RefreshCw size={12} strokeWidth={1.75} className={isResyncing ? 'spinner' : undefined} />
                  </button>
                )}
                {isHost && (
                  <span className="dp-party-host-badge" title="Host">
                    <Radio size={12} strokeWidth={1.75} />
                    <span>{partyMemberCount}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="dp-party-collapse-btn"
                  aria-label={t('closeModal')}
                >
                  <ChevronDown size={16} strokeWidth={1.6} />
                </button>
              </div>
            </div>

            {/* Body */}
            {activeTab === 'chat' ? (
              <div ref={feedRef} className="dp-party-feed">
                {messages.length === 0 ? (
                  <div className="dp-party-empty">{t('partyChatEmpty')}</div>
                ) : (
                  messages.map(m => {
                    if (m.type === 'system') {
                      return (
                        <div key={m.id} className="dp-party-system-msg">
                          {m.content}
                        </div>
                      );
                    }
                    const isMe = m.senderId === currentUser.id;
                    return (
                      <div
                        key={m.id}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: isMe ? 'flex-end' : 'flex-start',
                          gap: '2px',
                        }}
                      >
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 500 }}>
                          {m.senderName}
                        </span>
                        <div
                          style={{
                            maxWidth: '85%',
                            padding: '6px 10px',
                            borderRadius: '10px',
                            fontSize: '12.5px',
                            lineHeight: 1.35,
                            wordBreak: 'break-word',
                            background: isMe ? 'var(--accent-primary)' : 'var(--bg-card)',
                            color: isMe ? 'var(--accent-text, #fff)' : 'var(--text-primary)',
                            border: isMe ? 'none' : '1px solid var(--border-color)',
                          }}
                        >
                          {m.content}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="dp-party-feed">
                {partyHistory.length === 0 ? (
                  <div className="dp-party-empty">{t('partyHistoryEmpty')}</div>
                ) : (
                  partyHistory.map((item) => {
                    const liked = isLiked ? isLiked(item.id) : false;
                    const ytFallback = /^[a-zA-Z0-9_-]{11}$/.test(String(item.id || ''))
                      ? `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`
                      : '';
                    const thumbSrc = getCleanThumbnail(item.cover) || getHighResImage(item.cover) || ytFallback;
                    return (
                      <div key={`${item.id}-${item.loggedAt}`} className="dp-party-history-row">
                        <div className="dp-party-history-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                          {thumbSrc ? (
                            <img
                              src={thumbSrc}
                              alt=""
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                              onError={(e) => {
                                const img = e.currentTarget;
                                if (ytFallback && img.src !== ytFallback) {
                                  img.src = ytFallback;
                                } else {
                                  img.style.display = 'none';
                                }
                              }}
                            />
                          ) : (
                            <Music size={15} color="var(--text-muted)" />
                          )}
                        </div>
                        <div className="dp-party-history-meta">
                          <div className="dp-party-history-title" title={item.title}>{item.title}</div>
                          <div className="dp-party-history-artist" title={item.artist}>{item.artist || '-'}</div>
                          {item.addedBy && (
                            <div className="dp-party-history-by">
                              {item.addedByAvatar && (
                                <img src={item.addedByAvatar} alt="" className="dp-party-history-by-avatar" />
                              )}
                              <span className="dp-party-history-by-name">by {item.addedBy}</span>
                            </div>
                          )}
                        </div>
                        <div className="dp-party-history-actions">
                          {onToggleLike && (
                            <button
                              type="button"
                              className={`dp-party-icon-btn ${liked ? 'liked' : ''}`}
                              onClick={() => onToggleLike(item)}
                              title={liked ? t('btnUnlike') : t('btnLike')}
                            >
                              <Heart size={13} strokeWidth={1.75} fill={liked ? 'currentColor' : 'none'} />
                            </button>
                          )}
                          {onAddToPlaylist && (
                            <button
                              type="button"
                              className="dp-party-icon-btn"
                              onClick={() => onAddToPlaylist(item)}
                              title={t('addToPlaylist')}
                            >
                              <FolderPlus size={13} strokeWidth={1.75} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Host Skip / Guest Vote-to-Skip Strip */}
            {currentSong?.id && (isHost || partyMemberCount >= 2) && (
              <div className="dp-party-vote-bar">
                <span className="dp-party-vote-track" title={currentSong.title}>
                  {currentSong.title}
                </span>
                {isHost ? (
                  <button
                    type="button"
                    className="dp-party-vote-btn"
                    onClick={() => {
                      if (onVoteSkipReached) {
                        skippedSongIdRef.current = currentSongId;
                        onVoteSkipReached();
                      }
                    }}
                  >
                    <SkipForward size={12} strokeWidth={1.8} />
                    <span>{t('btnNext') || 'Skip'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`dp-party-vote-btn ${hasVotedCurrent ? 'voted' : ''}`}
                    onClick={handleVoteSkip}
                    disabled={hasVotedCurrent}
                  >
                    <SkipForward size={12} strokeWidth={1.8} />
                    <span>
                      {t('partyVoteSkip')} ({currentVotes.length}/{voteThreshold})
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Chat Input */}
            <form
              onSubmit={handleSubmit}
              style={{
                padding: '8px 10px',
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                gap: '6px',
                alignItems: 'center',
              }}
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={t('partyChatPlaceholder')}
                maxLength={250}
                style={{
                  flex: 1,
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '6px 10px',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'var(--accent-primary)',
                  color: 'var(--accent-text, #fff)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <Send size={13} strokeWidth={1.75} />
              </button>
            </form>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {!isHost && onManualResync && (
              <button
                type="button"
                className={`dp-party-sync-pill ${syncStatus === 'syncing' ? 'is-syncing' : ''}`}
                onClick={handleResyncClick}
                title={syncStatus === 'syncing' ? t('partySyncing') : t('partySynced')}
              >
                <span className={`dp-party-sync-dot ${syncStatus}`} />
                <RefreshCw size={12} strokeWidth={1.75} className={isResyncing ? 'spinner' : undefined} />
              </button>
            )}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '999px',
              padding: '4px 8px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            }}>
              {QUICK_EMOJIS.slice(0, 4).map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => sendMessage('reaction', emoji)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '15px',
                    cursor: 'pointer',
                    padding: '2px 4px',
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => { setIsOpen(true); setUnreadCount(0); }}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '999px',
                padding: '8px 14px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
              }}
            >
              <MessageSquare size={14} strokeWidth={1.75} color="var(--accent-primary)" />
              <span>{t('partyChatTitle')}</span>
              {unreadCount > 0 && (
                <span style={{
                  background: 'var(--accent-primary)',
                  color: 'var(--accent-text, #fff)',
                  fontSize: '10px',
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  borderRadius: '999px',
                  padding: '1px 6px',
                }}>
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        )}
      </div>
    </>
  );
};
