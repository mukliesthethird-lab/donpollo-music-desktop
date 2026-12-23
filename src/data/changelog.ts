import type { Language } from '../translations';

export const CURRENT_APP_VERSION = '1.4.5';

export interface ChangelogContent {
  features: { title: string; desc: string }[];
  fixes: { title: string; desc: string }[];
}

export interface FeatureTipItem {
  id: string;
  selector: string;
  title: string;
  desc: string;
  targetHint: string;
  isNewInUpdate?: boolean;
  navigateTo?: string;
}

export const RELEASE_CHANGELOG: Record<Language, ChangelogContent> = {
  id: {
    features: [
      {
        title: 'DonPollo Island (Overlay Desktop)',
        desc: 'Pil melayang opsional ala Dynamic Island yang mengikuti tema (termasuk Xmas topi Santa & progress candy cane), font app, warna aksen, dan default Auto-Hide ke tepi atas.',
      },
      {
        title: 'Spotlight Search, Artist & Vinyl Playlists',
        desc: 'Cari lagu & artis (slideshow) dengan auto-hide 4 detik saat idle, tampilan artis minimalis (Popular/Latest), rak playlist piringan hitam, dan navigasi Mouse 4/5.',
      },
      {
        title: 'Queue Interaktif & Avatar Pengirim',
        desc: 'Drag & drop urutan queue, tombol Like inline, menu klik kanan ringkas, marquee judul/artis yang halus, serta avatar siapa yang request lagu saat Listen Along.',
      },
      {
        title: 'Notif Party 2 Arah & Kick yang Jelas',
        desc: 'Host dan Guest sama-sama mendapat notif di DonPollo Island & toast saat join, keluar, tambah/hapus/clear queue, request masuk, dan kick (guest lain melihat "<nama> dikick dari party oleh host").',
      },
      {
        title: 'Sapaan Pembuka & Translasi 4 Bahasa',
        desc: 'Sapaan Selamat Pagi/Siang/Sore/Malam dengan animasi kedip saat app dibuka, serta seluruh teks DonPollo Island & Admin/QA tersedia dalam id, en, ja, dan ko.',
      },
    ],
    fixes: [
      {
        title: 'Chat, Emoji & Event Party Kini Terkirim',
        desc: 'Memperbaiki bug serialisasi Decimal pada GET /api/desktop/party/{id}/messages yang membuat pesan hilang diam-diam, serta mencegah lastIdRef melewati pesan user lain.',
      },
      {
        title: 'Perbaikan Loop Join/Leave & Party Ended Instan',
        desc: 'Menambahkan guard cancelled/generation di syncPresence, memproses kicked/ended sebelum accepted, dan membersihkan row ended lama sebelum join ulang.',
      },
      {
        title: 'Crossfade & Auto-Sync Listen Along',
        desc: 'Guest kini benar-benar menjalankan crossfade milik Host tanpa menimpa localStorage, bug interval fade terpotong diperbaiki, dan auto-sync dibuat lebih santai (≤1.8 detik dibiarkan).',
      },
      {
        title: 'Lagu Langsung Putar Saat Join & Perbaikan Queue',
        desc: 'Memperbaiki gagal putar diam-diam saat audio.src belum termuat, menjaga originalQueue saat Shuffle aktif, auth header QA, dan untracked __pycache__.',
      },
    ],
  },
  en: {
    features: [
      {
        title: 'DonPollo Island (Desktop Overlay)',
        desc: 'Optional floating Dynamic Island pill synced with your theme (including Xmas Santa hat & candy-cane progress bar), font, accent color, and Auto-Hide by default.',
      },
      {
        title: 'Spotlight Search, Artist & Vinyl Playlists',
        desc: 'Search songs & artists (slideshow) with 4-second idle auto-hide, minimalist Artist view (Popular/Latest), grooved vinyl playlist shelf, and Mouse 4/5 navigation.',
      },
      {
        title: 'Interactive Queue & Requester Avatars',
        desc: 'Pointer drag-and-drop reordering, inline Like button, streamlined context menu, smooth marquee titles/artists, and requester avatars during Listen Along.',
      },
      {
        title: 'Two-Way Party Notifications & Clear Kicks',
        desc: 'Both Host and Guests receive alerts for joins, leaves, queue adds/removals/clears, requests, and kicks (peers see "<name> was kicked from party by the host").',
      },
      {
        title: 'Welcome Greeting & 4-Language Support',
        desc: 'Time-aware welcome greeting with a winking animation on launch, plus full id, en, ja, and ko translations for DonPollo Island and Admin/QA.',
      },
    ],
    fixes: [
      {
        title: 'Fixed Party Chat, Emoji & Event Delivery',
        desc: 'Fixed the Decimal JSON serialization error in GET /api/desktop/party/{id}/messages that silently returned empty lists, and stopped sendMessage from skipping peer messages.',
      },
      {
        title: 'Fixed Join/Leave Loops & Instant Party Ended',
        desc: 'Added cancelled/generation guards to syncPresence, prioritized kicked/ended over stale accepted rows, and cleared leftover ended rows before joining.',
      },
      {
        title: 'Guest Crossfade & Relaxed Auto-Sync',
        desc: 'Guests now run the Host\'s crossfade without overwriting localStorage, fixed fade intervals cancelling mid-fade, and relaxed auto-sync (untouched within 1.8s).',
      },
      {
        title: 'Join Playback & Queue Stability Fixes',
        desc: 'Fixed silent playback failures when audio.src was empty on join, preserved originalQueue during Shuffle, added QA auth headers, and untracked __pycache__.',
      },
    ],
  },
  ja: {
    features: [
      {
        title: 'DonPollo Island（デスクトップオーバーレイ）',
        desc: 'テーマ（Xmasのサンタ帽・キャンディバー対応）、フォント、アクセント色に連動するフローティングピルを追加。デフォルトで上端へ自動収納されます。',
      },
      {
        title: 'スポットライト検索・アーティスト・レコード棚',
        desc: '4秒自動収納の検索、アーティストスライドショー、シンプルアーティスト画面（人気/最新）、レコード風プレイリスト棚、マウス4/5戻る進むに対応。',
      },
      {
        title: 'インタラクティブキュー＆リクエスト者表示',
        desc: 'ドラッグ並び替え、インラインいいね、シンプルな右クリックメニュー、長い曲名のマーキー表示、Listen Along時のリクエスト者アバターに対応。',
      },
      {
        title: '双方向パーティー通知＆キック識別',
        desc: '参加・退出・キュー追加/削除/クリア・リクエスト・キックをホストとゲスト双方に通知。他のゲストにもキックか自主退出かが表示されます。',
      },
      {
        title: '起動時の挨拶＆4言語対応',
        desc: '時間帯に応じた挨拶（ウィンクアニメ付き）を追加し、DonPollo IslandとAdmin/QAを4言語（id/en/ja/ko）に対応させました。',
      },
    ],
    fixes: [
      {
        title: 'パーティーチャット・絵文字・イベント配信修正',
        desc: 'GET /api/desktop/party/{id}/messages の Decimal シリアライズエラーを修正し、sendMessage によるメッセージ取りこぼしを防止しました。',
      },
      {
        title: '参加/退出ループと即終了バグを修正',
        desc: 'syncPresence にキャンセル/世代ガードを追加し、再参加前に古い ended レコードをクリーンアップするようにしました。',
      },
      {
        title: 'ゲストのクロスフェードと自動同期を調整',
        desc: 'ゲストがホストのクロスフェード設定を反映するようにし、フェード途中キャンセルを修正。自動同期も1.8秒以内は介入しないよう緩和しました。',
      },
      {
        title: '参加直後の無音とキュー不具合を修正',
        desc: 'audio.src 未読込時のサイレント失敗を修正し、シャッフル中の originalQueue 保持、QA認証ヘッダー追加、__pycache__ 追跡解除を行いました。',
      },
    ],
  },
  ko: {
    features: [
      {
        title: 'DonPollo Island (데스크톱 오버레이)',
        desc: '테마(Xmas 산타 모자·캔디 진행 바 포함), 폰트, 강조 색상을 따르는 플로팅 필을 추가했으며 기본값은 상단 자동 숨김입니다.',
      },
      {
        title: '스포트라이트 검색, 아티스트 및 바이닐 보관함',
        desc: '4초 유휴 자동 숨김 검색, 아티스트 슬라이드, 미니멀 아티스트 화면(인기/최신), 바이닐 플레이리스트 선반, 마우스 4/5 뒤로/앞으로 이동을 지원합니다.',
      },
      {
        title: '인터랙티브 대기열 및 요청자 아바타',
        desc: '드래그 순서 변경, 인라인 좋아요, 간결한 우클릭 메뉴, 긴 제목 마키 슬라이드, Listen Along 요청자 아바타 표시를 추가했습니다.',
      },
      {
        title: '양방향 파티 알림 및 강퇴 구분',
        desc: '참여·퇴장·대기열 추가/삭제/비우기·요청·강퇴 알림을 호스트와 게스트 모두에게 표시하며, 다른 게스트도 강퇴 여부를 구분해 볼 수 있습니다.',
      },
      {
        title: '시작 인사 및 4개 언어 지원',
        desc: '시간대별 환영 인사(윙크 애니메이션 포함)와 DonPollo Island·Admin/QA의 id/en/ja/ko 번역을 완료했습니다.',
      },
    ],
    fixes: [
      {
        title: '파티 채팅, 이모지 및 이벤트 전송 수정',
        desc: 'GET /api/desktop/party/{id}/messages 의 Decimal 직렬화 오류를 수정하고 sendMessage 로 인한 메시지 누락을 방지했습니다.',
      },
      {
        title: '참여/퇴장 반복 및 즉시 종료 오류 수정',
        desc: 'syncPresence 에 취소/세대 가드를 추가하고 재참여 전 남은 ended 행을 정리하도록 수정했습니다.',
      },
      {
        title: '게스트 크로스페이드 및 자동 동기화 완화',
        desc: '게스트가 호스트의 크로스페이드를 실제로 적용하도록 수정하고 페이드 중간 취소 버그를 해결했으며, 1.8초 이내 오차는 그대로 두도록 완화했습니다.',
      },
      {
        title: '참여 시 미재생 및 대기열 안정성 수정',
        desc: 'audio.src 누락 시 조용히 실패하던 문제를 수정하고 셔플 중 originalQueue 보존, QA 인증 헤더 추가, __pycache__ 추적 해제를 적용했습니다.',
      },
    ],
  },
};

export const FEATURE_TIPS: Record<Language, FeatureTipItem[]> = {
  id: [
    {
      id: 'search-bar',
      selector: '[data-tour="search-bar"]',
      title: 'Cari Lagu, Artis & Podcast',
      desc: 'Ketik judul lagu, artis, atau podcast di sini. Klik hasil artis untuk membuka halaman diskografi lengkap, atau tekan "/" kapan saja untuk langsung fokus ke pencarian.',
      targetHint: 'Pencarian Global',
    },
    {
      id: 'create-playlist',
      selector: '[data-tour="create-playlist"]',
      title: 'Buat Playlist Baru',
      desc: 'Klik ikon "+" untuk membuat playlist baru, atur nama, dan upload cover gambar langsung dari perangkat atau tempel URL gambar.',
      targetHint: 'Your Library · Buat Playlist',
    },
    {
      id: 'import-playlist',
      selector: '[data-tour="import-playlist"]',
      title: 'Impor Playlist YouTube Music',
      desc: 'Klik tombol ini untuk mengimpor playlist dari link YouTube Music (music.youtube.com) atau memasukkan kode share DP-XXXXXX dari teman.',
      targetHint: 'Your Library · Impor Playlist',
    },
    {
      id: 'library-pills',
      selector: '[data-tour="library-pills"]',
      title: 'Playlists, Albums & Artists',
      desc: 'Gunakan pil ini untuk beralih antara Playlist, Album tersimpan, dan Artis yang kamu ikuti. Kamu juga bisa drag & drop lagu langsung ke playlist di daftar ini.',
      targetHint: 'Your Library · Filter & Drag',
    },
    {
      id: 'liked-songs',
      selector: '[data-motion-target="liked-songs"]',
      title: 'Liked Songs & Filter Koleksi',
      desc: 'Semua lagu yang kamu klik ikon hati (atau tekan L) tersimpan di sini—lengkap dengan filter pencarian, 7 mode sort, dan deteksi duplikat.',
      targetHint: 'Your Library · Liked Songs',
    },
    {
      id: 'offline-vault',
      selector: '[data-motion-target="offline-vault"]',
      title: 'Offline Vault & Unduhan',
      desc: 'Klik kanan lagu lalu pilih Download (atau drag ke sini) untuk menyimpan audio secara lokal agar tetap bisa diputar saat offline.',
      targetHint: 'Your Library · Offline Vault',
    },
    {
      id: 'player-like-artist',
      selector: '[data-tour="player-like-artist"]',
      title: 'Sukai Lagu & Buka Halaman Artis',
      desc: 'Klik ikon hati di player bar untuk menyukai lagu yang sedang diputar, atau klik nama artisnya untuk langsung membuka halaman artis (Follow & Save Album).',
      targetHint: 'Player Bar · Info & Like',
    },
    {
      id: 'dynamic-island-setting',
      selector: '[data-tour="dynamic-island-setting"]',
      title: 'DonPollo Island (Aktif / Nonaktifkan)',
      desc: 'Nyalakan atau matikan DonPollo Island di sini! Setelah aktif, kamu bisa pilih perilaku Auto-Hide (default), Hide When Paused, atau Always Visible — lengkap dengan tema, Spotlight Search (Ctrl+Shift+Space), Vinyl Playlists & navigasi Mouse 4/5.',
      targetHint: 'Settings · DonPollo Island',
      isNewInUpdate: true,
      navigateTo: 'settings',
    },
    {
      id: 'player-actions',
      selector: '[data-tour="player-bar-center"]',
      title: 'Kontrol Putar, Crossfade & Sync Party',
      desc: 'Atur Play/Pause (Space), Shuffle (S), Repeat (R), dan Seek (←/→). Di v1.4.5, Guest otomatis ikut Crossfade Host tanpa menimpa setting pribadi & auto-sync lebih santai.',
      targetHint: 'Pemutaran · Crossfade & Sync',
      isNewInUpdate: true,
    },
    {
      id: 'queue-toggle',
      selector: '[data-tour="queue-toggle"]',
      title: 'Queue 2 Arah, Avatar & Party Chat',
      desc: 'Lihat siapa yang request lagu, terima notif 2 arah (Host ↔ Guest, termasuk status kick), dan gunakan Party Chat, Emoji, serta Re-sync manual di pojok kanan bawah.',
      targetHint: 'Queue & Listen Along Baru',
      isNewInUpdate: true,
    },
    {
      id: 'volume-fullscreen',
      selector: '[data-tour="volume-fullscreen"]',
      title: 'Scroll Volume, Mute & Fullscreen',
      desc: 'Scroll roda mouse di atas kontrol volume untuk ubah suara ±5%, klik ikon speaker (M) untuk mute, atau klik Fullscreen (F) untuk mode layar penuh.',
      targetHint: 'Player Bar · Volume & Layar Penuh',
    },
    {
      id: 'topbar-tools',
      selector: '[data-tour="topbar-tools"]',
      title: 'Command Palette, Changelog & DonPollo Island',
      desc: 'Tekan Ctrl+K untuk Command Palette, "?" untuk pintasan, atau ikon Changelog. Aktifkan DonPollo Island (default Auto-Hide) lewat Settings!',
      targetHint: 'Top Bar · Alat & Island',
      isNewInUpdate: true,
    },
  ],
  en: [
    {
      id: 'search-bar',
      selector: '[data-tour="search-bar"]',
      title: 'Search Songs, Artists & Podcasts',
      desc: 'Search any track, artist, or podcast here. Click an artist suggestion to view their full discography, or press "/" anytime to focus search.',
      targetHint: 'Global Search',
    },
    {
      id: 'create-playlist',
      selector: '[data-tour="create-playlist"]',
      title: 'Create a New Playlist',
      desc: 'Click "+" to create a playlist with a custom name and upload a local cover image or paste an image URL.',
      targetHint: 'Your Library · Create Playlist',
    },
    {
      id: 'import-playlist',
      selector: '[data-tour="import-playlist"]',
      title: 'Import YouTube Music Playlist',
      desc: 'Click here to import any YouTube Music playlist link (music.youtube.com) or enter a DP-XXXXXX share code.',
      targetHint: 'Your Library · Import Playlist',
    },
    {
      id: 'library-pills',
      selector: '[data-tour="library-pills"]',
      title: 'Playlists, Albums & Artists',
      desc: 'Switch your Library sidebar between Playlists, saved Albums, and followed Artists—or drag & drop tracks straight into any playlist.',
      targetHint: 'Your Library · Filter & Drag',
    },
    {
      id: 'liked-songs',
      selector: '[data-motion-target="liked-songs"]',
      title: 'Liked Songs & Collection Tools',
      desc: 'Every track you heart (or press L) is saved here—complete with live filtering, 7 sort modes, and duplicate cleanup.',
      targetHint: 'Your Library · Liked Songs',
    },
    {
      id: 'offline-vault',
      selector: '[data-motion-target="offline-vault"]',
      title: 'Offline Vault & Local Cache',
      desc: 'Right-click any song and choose Download (or drag it here) to cache audio locally for uninterrupted offline playback.',
      targetHint: 'Your Library · Offline Vault',
    },
    {
      id: 'player-like-artist',
      selector: '[data-tour="player-like-artist"]',
      title: 'Like Track & Open Artist Page',
      desc: 'Click the Heart icon to favorite the playing track, or click the artist name to open their Artist Page (Follow & Save Album).',
      targetHint: 'Player Bar · Info & Like',
    },
    {
      id: 'dynamic-island-setting',
      selector: '[data-tour="dynamic-island-setting"]',
      title: 'DonPollo Island (Enable / Disable)',
      desc: 'Toggle DonPollo Island ON or OFF right here! Once enabled, pick Auto-Hide (default), Hide When Paused, or Always Visible — with live theme sync, Spotlight Search (Ctrl+Shift+Space), Vinyl Playlists & Mouse 4/5 navigation.',
      targetHint: 'Settings · DonPollo Island',
      isNewInUpdate: true,
      navigateTo: 'settings',
    },
    {
      id: 'player-actions',
      selector: '[data-tour="player-bar-center"]',
      title: 'Playback, Crossfade & Party Sync',
      desc: 'Use Play/Pause (Space), Shuffle (S), Repeat (R), and Seek (←/→). In v1.4.5, Guests mirror the Host\'s crossfade without overwriting local settings & auto-sync is calmer.',
      targetHint: 'Playback · Crossfade & Sync',
      isNewInUpdate: true,
    },
    {
      id: 'queue-toggle',
      selector: '[data-tour="queue-toggle"]',
      title: '2-Way Queue, Avatars & Party Chat',
      desc: 'See who requested each track, receive 2-way alerts (Host ↔ Guest, including distinct kicks), and use Party Chat, Emojis & manual Re-sync at the bottom right.',
      targetHint: 'New Queue & Listen Along',
      isNewInUpdate: true,
    },
    {
      id: 'volume-fullscreen',
      selector: '[data-tour="volume-fullscreen"]',
      title: 'Scroll Volume, Mute & Fullscreen',
      desc: 'Scroll your mouse wheel over the volume slider (±5%), press M to mute, or open Fullscreen (F) for lyrics and 3D cover tilt.',
      targetHint: 'Player Bar · Volume & Fullscreen',
    },
    {
      id: 'topbar-tools',
      selector: '[data-tour="topbar-tools"]',
      title: 'Command Palette, Changelog & DonPollo Island',
      desc: 'Press Ctrl+K for Command Palette, "?" for shortcuts, or open Changelog anytime. Turn on DonPollo Island (Auto-Hide by default) inside Settings!',
      targetHint: 'Top Bar · Tools & Island',
      isNewInUpdate: true,
    },
  ],
  ja: [
    {
      id: 'search-bar',
      selector: '[data-tour="search-bar"]',
      title: '曲・アーティスト・ポッドキャスト検索',
      desc: '曲名やアーティストを検索できます。アーティスト候補をクリックして作品一覧を開いたり、"/" キーで即座に検索へ移動できます。',
      targetHint: 'グローバル検索',
    },
    {
      id: 'create-playlist',
      selector: '[data-tour="create-playlist"]',
      title: '新しいプレイリストを作成',
      desc: '"+" をクリックして、名前やローカル画像/URLのカバー付きプレイリストを作成できます。',
      targetHint: 'Your Library · 作成',
    },
    {
      id: 'import-playlist',
      selector: '[data-tour="import-playlist"]',
      title: 'YouTube Musicプレイリストをインポート',
      desc: 'YouTube Music (music.youtube.com) のリンクまたは DP-XXXXXX 共有コードからインポートできます。',
      targetHint: 'Your Library · インポート',
    },
    {
      id: 'library-pills',
      selector: '[data-tour="library-pills"]',
      title: 'プレイリスト・アルバム・アーティスト',
      desc: 'サイドバーをプレイリスト、保存したアルバム、フォロー中のアーティストに切り替えられます。曲をドラッグ＆ドロップして追加も可能です。',
      targetHint: 'Your Library · フィルター',
    },
    {
      id: 'liked-songs',
      selector: '[data-motion-target="liked-songs"]',
      title: 'お気に入り曲 & 整理ツール',
      desc: 'ハートアイコン（または L キー）で保存した曲が並び、リアルタイム検索・7種ソート・重複整理が使えます。',
      targetHint: 'Your Library · お気に入り',
    },
    {
      id: 'offline-vault',
      selector: '[data-motion-target="offline-vault"]',
      title: 'Offline Vault & キャッシュ',
      desc: '曲を右クリックしてダウンロードすると、オフラインでも再生できるローカルキャッシュに保存されます。',
      targetHint: 'Your Library · オフライン',
    },
    {
      id: 'player-like-artist',
      selector: '[data-tour="player-like-artist"]',
      title: 'いいね & アーティストページ移動',
      desc: 'ハートで再生中の曲をいいねしたり、アーティスト名をクリックしてアーティストページ（フォロー・アルバム保存）を開けます。',
      targetHint: 'プレーヤーバー · 曲情報',
    },
    {
      id: 'dynamic-island-setting',
      selector: '[data-tour="dynamic-island-setting"]',
      title: 'DonPollo Island（オン / オフ）',
      desc: 'ここで DonPollo Island をいつでも有効・無効にできます。Auto-Hide（デフォルト）・一時停止時非表示・常に表示を選べ、テーマ連動・スポットライト検索（Ctrl+Shift+Space）・レコード棚・マウス4/5にも対応。',
      targetHint: '設定 · DonPollo Island',
      isNewInUpdate: true,
      navigateTo: 'settings',
    },
    {
      id: 'player-actions',
      selector: '[data-tour="player-bar-center"]',
      title: '再生・クロスフェード・パーティー同期',
      desc: 'v1.4.5ではゲストも個人設定を上書きせずホストのクロスフェードを再現。自動同期も1.8秒以内は介入しない快適な調整になりました。',
      targetHint: '再生 · クロスフェード＆同期',
      isNewInUpdate: true,
    },
    {
      id: 'queue-toggle',
      selector: '[data-tour="queue-toggle"]',
      title: '双方向キュー・アバター・チャット',
      desc: 'リクエスト者アバター表示、双方向通知（キック識別対応）、右下のパーティーチャット・絵文字・手動再同期を利用できます。',
      targetHint: 'キュー＆Listen Along強化',
      isNewInUpdate: true,
    },
    {
      id: 'volume-fullscreen',
      selector: '[data-tour="volume-fullscreen"]',
      title: '音量ホイール・ミュート・全画面',
      desc: '音量上でホイール操作 (±5%)、M キーでミュート、全画面ボタン (F) で歌詞全画面モードを開けます。',
      targetHint: 'プレーヤーバー · 音量と全画面',
    },
    {
      id: 'topbar-tools',
      selector: '[data-tour="topbar-tools"]',
      title: 'コマンドパレット・更新履歴・Island',
      desc: 'Ctrl+K でコマンドパレット、? でショートカット一覧。設定から DonPollo Island（デフォルト自動収納）を有効にできます。',
      targetHint: 'トップバー · ツール & Island',
      isNewInUpdate: true,
    },
  ],
  ko: [
    {
      id: 'search-bar',
      selector: '[data-tour="search-bar"]',
      title: '곡, 아티스트 및 팟캐스트 검색',
      desc: '노래나 아티스트를 검색하세요. 아티스트를 클릭해 디스코그래피를 보거나 "/" 키로 언제든 검색창에 포커스할 수 있습니다.',
      targetHint: '전체 검색',
    },
    {
      id: 'create-playlist',
      selector: '[data-tour="create-playlist"]',
      title: '새 플레이리스트 만들기',
      desc: '"+" 버튼을 눌러 이름과 로컬/URL 커버 이미지가 포함된 새 플레이리스트를 만들 수 있습니다.',
      targetHint: 'Your Library · 만들기',
    },
    {
      id: 'import-playlist',
      selector: '[data-tour="import-playlist"]',
      title: 'YouTube Music 재생목록 가져오기',
      desc: 'YouTube Music (music.youtube.com) 링크나 DP-XXXXXX 공유 코드로 재생목록을 가져올 수 있습니다.',
      targetHint: 'Your Library · 가져오기',
    },
    {
      id: 'library-pills',
      selector: '[data-tour="library-pills"]',
      title: '플레이리스트, 앨범 및 아티스트',
      desc: '사이드바에서 플레이리스트, 저장한 앨범, 팔로우한 아티스트를 전환하고 곡을 드래그 앤 드롭으로 추가하세요.',
      targetHint: 'Your Library · 필터 및 드래그',
    },
    {
      id: 'liked-songs',
      selector: '[data-motion-target="liked-songs"]',
      title: '좋아요 표시한 곡 & 정리 도구',
      desc: '하트 아이콘(또는 L 키)으로 저장한 곡이 모이며, 실시간 필터·7가지 정렬·중복 정리를 지원합니다.',
      targetHint: 'Your Library · 좋아요',
    },
    {
      id: 'offline-vault',
      selector: '[data-motion-target="offline-vault"]',
      title: '오프라인 보관함',
      desc: '곡을 우클릭해 다운로드를 선택하면 오프라인에서도 끊김 없이 재생할 수 있도록 로컬에 저장됩니다.',
      targetHint: 'Your Library · 오프라인',
    },
    {
      id: 'player-like-artist',
      selector: '[data-tour="player-like-artist"]',
      title: '곡 좋아요 & 아티스트 페이지 이동',
      desc: '하트 아이콘으로 재생 중인 곡을 좋아요 표시하거나 아티스트 이름을 클릭해 아티스트 페이지(팔로우·앨범 저장)로 이동하세요.',
      targetHint: '플레이어 바 · 정보 및 좋아요',
    },
    {
      id: 'dynamic-island-setting',
      selector: '[data-tour="dynamic-island-setting"]',
      title: 'DonPollo Island (켜기 / 끄기)',
      desc: '여기에서 DonPollo Island를 언제든 켜고 끌 수 있습니다. Auto-Hide(기본)·일시정지 시 숨김·항상 표시 모드를 선택할 수 있으며 테마 동기화, 스포트라이트 검색(Ctrl+Shift+Space), 바이닐 재생목록, 마우스 4/5 이동을 지원합니다.',
      targetHint: '설정 · DonPollo Island',
      isNewInUpdate: true,
      navigateTo: 'settings',
    },
    {
      id: 'player-actions',
      selector: '[data-tour="player-bar-center"]',
      title: '재생, 크로스페이드 & 파티 동기화',
      desc: 'v1.4.5에서는 게스트도 개인 설정을 덮어쓰지 않고 호스트의 크로스페이드를 따라가며, 자동 동기화도 1.8초 이내에는 개입하지 않아 더 자연스럽습니다.',
      targetHint: '재생 · 크로스페이드 및 동기화',
      isNewInUpdate: true,
    },
    {
      id: 'queue-toggle',
      selector: '[data-tour="queue-toggle"]',
      title: '양방향 대기열, 아바타 & 파티 채팅',
      desc: '요청자 아바타 표시, 양방향 알림(강퇴 구분 포함), 우측 하단 파티 채팅·이모지·수동 재동기화를 사용하세요.',
      targetHint: '대기열 & Listen Along 업데이트',
      isNewInUpdate: true,
    },
    {
      id: 'volume-fullscreen',
      selector: '[data-tour="volume-fullscreen"]',
      title: '볼륨 휠, 음소거 & 전체 화면',
      desc: '볼륨 위에서 마우스 휠로 ±5% 조절하거나 M 키로 음소거, 전체 화면(F)으로 가사 모드를 열 수 있습니다.',
      targetHint: '플레이어 바 · 볼륨 및 전체 화면',
    },
    {
      id: 'topbar-tools',
      selector: '[data-tour="topbar-tools"]',
      title: '명령 팔레트, 변경 내역 & Island',
      desc: 'Ctrl+K로 명령 팔레트, ?로 단축키를 열고 설정에서 DonPollo Island(기본 상단 자동 숨김)를 켜 보세요.',
      targetHint: '상단 바 · 도구 & Island',
      isNewInUpdate: true,
    },
  ],
};
