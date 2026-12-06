import type { Language } from '../translations';

export const CURRENT_APP_VERSION = '1.4.4';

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
}

export const RELEASE_CHANGELOG: Record<Language, ChangelogContent> = {
  id: {
    features: [
      {
        title: 'Filter, Sort & Deteksi Duplikat Playlist',
        desc: 'Cari lagu real-time di Playlist & Liked Songs, urutkan dengan 7 mode sort, dan bersihkan lagu duplikat lewat modal tinjau.',
      },
      {
        title: 'Albums & Artists di Your Library',
        desc: 'Filter sidebar Library ke Playlists, Albums, atau Artists, lengkap dengan tombol Follow Artist dan Save Album.',
      },
      {
        title: 'Smart Discord Party (Listen Along)',
        desc: 'Tab History bersama dengan tombol Like & Add to Playlist, Skip instan untuk host, Vote-to-Skip untuk guest saat host AFK, serta tombol Re-sync.',
      },
      {
        title: 'Desain Modal Floating & Upload Cover',
        desc: 'Modal Add to Playlist, Create, Import YouTube Music, Share, Collab, dan Change Image tampil lebih bersih, plus upload cover lokal setelah playlist dibuat.',
      },
      {
        title: 'Kontrol Player & Pintasan Baru',
        desc: 'Go to Artist di menu klik kanan, scroll roda mouse pada volume, Fullscreen Player dengan klik artis & atribusi, serta tombol Esc global untuk semua modal.',
      },
    ],
    fixes: [
      {
        title: 'Perbaikan Teks Lirik Terpotong',
        desc: 'Menormalkan skala baris lirik aktif di Fullscreen Player dan Sidebar Kanan agar kalimat panjang tidak terpotong di sisi kanan.',
      },
      {
        title: 'Deteksi Duplikat & Tambah ke Playlist Lebih Ketat',
        desc: 'Memperbaiki normalisasi judul YouTube (mis. Artist - Judul) dan mencegah lagu berbeda salah terdeteksi atau tercentang.',
      },
      {
        title: 'Thumbnail History & Avatar Pemilik Playlist',
        desc: 'Memperbaiki URL thumbnail lagu di Party History dan fallback avatar Discord untuk playlist baru maupun yang sudah ada.',
      },
      {
        title: 'Profil Kolaborator Offline & Undangan',
        desc: 'Menampilkan nama & avatar kolaborator yang sedang offline, konfirmasi sebelum hapus kolaborator, serta undangan teman offline atau via Discord ID.',
      },
    ],
  },
  en: {
    features: [
      {
        title: 'Playlist Filter, Sort & Duplicate Cleanup',
        desc: 'Filter tracks live in Playlists and Liked Songs, sort with 7 modes, and clean up duplicate tracks with a review modal.',
      },
      {
        title: 'Albums & Artists in Your Library',
        desc: 'Switch the Library sidebar between Playlists, Albums, and Artists, with Follow Artist and Save Album support.',
      },
      {
        title: 'Smart Discord Party (Listen Along)',
        desc: 'Shared History tab with 1-click Like & Add to Playlist, instant Skip for hosts, Vote-to-Skip for guests, and manual Re-sync.',
      },
      {
        title: 'Frameless Floating Modals & Cover Upload',
        desc: 'Unified floating UI across Add to Playlist, Create, YouTube Music Import, Share, Collab, and Change Image, including local image upload.',
      },
      {
        title: 'Player Controls & Global Shortcuts',
        desc: 'Go to Artist in right-click menus, mouse-wheel volume scroll, clickable artists in Fullscreen Player, and global Esc to close any modal.',
      },
    ],
    fixes: [
      {
        title: 'Fixed Clipped Active Lyrics',
        desc: 'Normalized active lyric line scaling in both Fullscreen Player and Right Sidebar so long lines wrap without right-edge clipping.',
      },
      {
        title: 'Stricter Duplicate & Playlist Detection',
        desc: 'Fixed YouTube-style "Artist - Title" normalization and prevented false duplicate matches or checkmarks.',
      },
      {
        title: 'Party History Artwork & Owner Avatars',
        desc: 'Fixed truncated cover URLs in Party History and added Discord avatar fallbacks for playlist owners.',
      },
      {
        title: 'Offline Collaborator Profiles & Invites',
        desc: 'Resolved offline collaborator profiles, added removal confirmation, and enabled inviting offline friends or by Discord ID.',
      },
    ],
  },
  ja: {
    features: [
      {
        title: 'プレイリストの検索・並び替え・重複検出',
        desc: 'リアルタイム検索、7種類のソート、重複曲の確認・削除モーダルを追加しました。',
      },
      {
        title: 'ライブラリにアルバムとアーティストを追加',
        desc: '左サイドバーでプレイリスト・アルバム・アーティストを切り替え、アーティストフォローやアルバム保存に対応しました。',
      },
      {
        title: 'Discord Party アップグレード',
        desc: '共有履歴タブ、ホストの即時スキップ、ゲストのスキップ投票、手動再同期ボタンを追加しました。',
      },
      {
        title: 'フローティングモーダルと画像アップロード',
        desc: 'プレイリスト関連モーダルをフローティングデザインに統一し、作成後のローカル画像アップロードにも対応しました。',
      },
      {
        title: 'プレーヤー操作とショートカット改善',
        desc: '右クリックのアーティスト移動、音量ホイール操作、全画面プレーヤーのアーティストリンク、Escキーでのモーダル終了に対応しました。',
      },
    ],
    fixes: [
      {
        title: 'ハイライト歌詞の右端切れを修正',
        desc: '全画面プレーヤーと右サイドバーの歌詞拡大率を調整し、長い行が切れないようにしました。',
      },
      {
        title: '重複検出とプレイリスト判定を厳格化',
        desc: 'YouTube形式タイトルの正規化を改善し、誤検出や誤チェックを防ぎました。',
      },
      {
        title: 'Party履歴のサムネイルとオーナーアバター修正',
        desc: '履歴のカバーURL切り詰めを修正し、プレイリスト作成者のDiscordアバター表示に対応しました。',
      },
      {
        title: 'オフライン共同編集者の表示と招待に対応',
        desc: 'オフラインの共同編集者プロフィール取得、削除確認ダイアログ、オフラインフレンド招待を追加しました。',
      },
    ],
  },
  ko: {
    features: [
      {
        title: '플레이리스트 필터, 정렬 및 중복 정리',
        desc: '실시간 검색, 7가지 정렬 모드, 중복 곡 검토 및 삭제 모달을 추가했습니다.',
      },
      {
        title: '라이브러리에 앨범 및 아티스트 추가',
        desc: '사이드바에서 플레이리스트, 앨범, 아티스트를 전환하고 아티스트 팔로우 및 앨범 저장을 지원합니다.',
      },
      {
        title: '스마트 Discord 파티 (Listen Along)',
        desc: '공유 재생 기록 탭, 호스트 즉시 건너뛰기, 게스트 건너뛰기 투표, 수동 재동기화를 추가했습니다.',
      },
      {
        title: '플로팅 모달 및 이미지 업로드',
        desc: '플레이리스트 관련 모달을 플로팅 디자인으로 통일하고 생성 후 로컬 이미지 업로드를 지원합니다.',
      },
      {
        title: '플레이어 제어 및 단축키 개선',
        desc: '우클릭 아티스트 이동, 마우스 휠 볼륨 조절, 전체 화면 아티스트 링크, 전역 Esc 모달 닫기를 추가했습니다.',
      },
    ],
    fixes: [
      {
        title: '강조된 가사 오른쪽 잘림 수정',
        desc: '전체 화면 플레이어와 오른쪽 사이드바의 활성 가사 배율을 조정해 긴 줄이 잘리지 않도록 수정했습니다.',
      },
      {
        title: '중복 감지 및 플레이리스트 확인 정확도 향상',
        desc: 'YouTube 형식 제목 정규화를 개선해 잘못된 중복 판정과 체크 표시를 방지했습니다.',
      },
      {
        title: '파티 기록 썸네일 및 소유자 아바타 수정',
        desc: '파티 기록 커버 URL 잘림을 해결하고 플레이리스트 소유자 Discord 아바타 표시를 보완했습니다.',
      },
      {
        title: '오프라인 공동 작업자 표시 및 초대 지원',
        desc: '오프라인 공동 작업자 프로필 조회, 제거 확인 창, 오프라인 친구 및 Discord ID 초대를 추가했습니다.',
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
      isNewInUpdate: true,
    },
    {
      id: 'library-pills',
      selector: '[data-tour="library-pills"]',
      title: 'Playlists, Albums & Artists',
      desc: 'Gunakan pil ini untuk beralih antara Playlist, Album tersimpan, dan Artis yang kamu ikuti. Kamu juga bisa drag & drop lagu langsung ke playlist di daftar ini.',
      targetHint: 'Your Library · Filter & Drag',
      isNewInUpdate: true,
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
      id: 'player-actions',
      selector: '[data-tour="player-bar-center"]',
      title: 'Kontrol Putar, Klik Kanan & Add Queue',
      desc: 'Atur Play/Pause (Space), Shuffle (S), Repeat (R), dan Seek (←/→). Klik kanan lagu mana saja untuk Play Next, Add to Queue, Add to Playlist, atau Go to Artist.',
      targetHint: 'Kontrol Pemutaran & Klik Kanan',
    },
    {
      id: 'queue-toggle',
      selector: '[data-tour="queue-toggle"]',
      title: 'Queue (Drag & Drop), Lirik & Listen Along',
      desc: 'Buka panel kanan untuk menggeser (drag & drop) urutan lagu di Queue, membaca lirik sinkron 60fps, atau pakai History & Vote Skip saat Listen Along bareng teman.',
      targetHint: 'Sidebar Kanan · Queue & Lirik',
      isNewInUpdate: true,
    },
    {
      id: 'volume-fullscreen',
      selector: '[data-tour="volume-fullscreen"]',
      title: 'Scroll Volume, Mute & Fullscreen',
      desc: 'Scroll roda mouse di atas kontrol volume untuk ubah suara ±5%, klik ikon speaker (M) untuk mute, atau klik Fullscreen (F) untuk mode layar penuh.',
      targetHint: 'Player Bar · Volume & Layar Penuh',
      isNewInUpdate: true,
    },
    {
      id: 'topbar-tools',
      selector: '[data-tour="topbar-tools"]',
      title: 'Command Palette, Pintasan & Changelog',
      desc: 'Tekan Ctrl+K untuk Command Palette (cari lagu atau ganti tema instan), "?" untuk daftar pintasan keyboard, atau klik ikon Changelog untuk catatan pembaruan.',
      targetHint: 'Top Bar · Alat & Pintasan',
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
      isNewInUpdate: true,
    },
    {
      id: 'library-pills',
      selector: '[data-tour="library-pills"]',
      title: 'Playlists, Albums & Artists',
      desc: 'Switch your Library sidebar between Playlists, saved Albums, and followed Artists—or drag & drop tracks straight into any playlist.',
      targetHint: 'Your Library · Filter & Drag',
      isNewInUpdate: true,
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
      id: 'player-actions',
      selector: '[data-tour="player-bar-center"]',
      title: 'Playback, Right-Click & Add to Queue',
      desc: 'Use Play/Pause (Space), Shuffle (S), Repeat (R), and Seek (←/→). Right-click any track anywhere for Play Next, Add to Queue, Add to Playlist, or Go to Artist.',
      targetHint: 'Playback & Right-Click Menu',
    },
    {
      id: 'queue-toggle',
      selector: '[data-tour="queue-toggle"]',
      title: 'Queue (Drag & Drop), Lyrics & Listen Along',
      desc: 'Open the right panel to drag & drop Queue tracks, follow 60fps synced lyrics, or use History & Vote Skip in Discord Parties.',
      targetHint: 'Right Panel · Queue & Lyrics',
      isNewInUpdate: true,
    },
    {
      id: 'volume-fullscreen',
      selector: '[data-tour="volume-fullscreen"]',
      title: 'Scroll Volume, Mute & Fullscreen',
      desc: 'Scroll your mouse wheel over the volume slider (±5%), press M to mute, or open Fullscreen (F) for lyrics and 3D cover tilt.',
      targetHint: 'Player Bar · Volume & Fullscreen',
      isNewInUpdate: true,
    },
    {
      id: 'topbar-tools',
      selector: '[data-tour="topbar-tools"]',
      title: 'Command Palette, Shortcuts & Changelog',
      desc: 'Press Ctrl+K for the Command Palette (jump anywhere or switch themes), "?" for all keyboard shortcuts, or click Changelog to revisit updates.',
      targetHint: 'Top Bar · Tools & Shortcuts',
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
      isNewInUpdate: true,
    },
    {
      id: 'library-pills',
      selector: '[data-tour="library-pills"]',
      title: 'プレイリスト・アルバム・アーティスト',
      desc: 'サイドバーをプレイリスト、保存したアルバム、フォロー中のアーティストに切り替えられます。曲をドラッグ＆ドロップして追加も可能です。',
      targetHint: 'Your Library · フィルター',
      isNewInUpdate: true,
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
      id: 'player-actions',
      selector: '[data-tour="player-bar-center"]',
      title: '再生制御・右クリック・キュー追加',
      desc: '再生/停止 (Space)、シャッフル (S)、リピート (R)。曲を右クリックすると「次に再生」「キューに追加」「プレイリストに追加」「アーティストへ移動」が使えます。',
      targetHint: '再生と右クリックメニュー',
    },
    {
      id: 'queue-toggle',
      selector: '[data-tour="queue-toggle"]',
      title: 'キュー (ドラッグ並び替え)・歌詞・Listen Along',
      desc: '右パネルを開いてキューをドラッグで並び替えたり、同期歌詞やパーティー履歴・スキップ投票を使えます。',
      targetHint: '右パネル · キューと歌詞',
      isNewInUpdate: true,
    },
    {
      id: 'volume-fullscreen',
      selector: '[data-tour="volume-fullscreen"]',
      title: '音量ホイール・ミュート・全画面',
      desc: '音量上でホイール操作 (±5%)、M キーでミュート、全画面ボタン (F) で歌詞全画面モードを開けます。',
      targetHint: 'プレーヤーバー · 音量と全画面',
      isNewInUpdate: true,
    },
    {
      id: 'topbar-tools',
      selector: '[data-tour="topbar-tools"]',
      title: 'コマンドパレット・ショートカット・更新履歴',
      desc: 'Ctrl+K でコマンドパレット、? でショートカット一覧、左のアイコンからいつでも更新履歴とガイドを開けます。',
      targetHint: 'トップバー · ツール',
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
      isNewInUpdate: true,
    },
    {
      id: 'library-pills',
      selector: '[data-tour="library-pills"]',
      title: '플레이리스트, 앨범 및 아티스트',
      desc: '사이드바에서 플레이리스트, 저장한 앨범, 팔로우한 아티스트를 전환하고 곡을 드래그 앤 드롭으로 추가하세요.',
      targetHint: 'Your Library · 필터 및 드래그',
      isNewInUpdate: true,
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
      id: 'player-actions',
      selector: '[data-tour="player-bar-center"]',
      title: '재생 제어, 우클릭 & 대기열 추가',
      desc: '재생/일시정지 (Space), 셔플 (S), 반복 (R). 곡을 우클릭해 다음 재생, 대기열 추가, 플레이리스트 추가, 아티스트 이동을 사용하세요.',
      targetHint: '재생 및 우클릭 메뉴',
    },
    {
      id: 'queue-toggle',
      selector: '[data-tour="queue-toggle"]',
      title: '대기열 (드래그 정렬), 가사 & Listen Along',
      desc: '오른쪽 패널에서 드래그 앤 드롭으로 대기열을 정렬하고 동기화된 가사, 파티 기록, 건너뛰기 투표를 이용하세요.',
      targetHint: '오른쪽 패널 · 대기열과 가사',
      isNewInUpdate: true,
    },
    {
      id: 'volume-fullscreen',
      selector: '[data-tour="volume-fullscreen"]',
      title: '볼륨 휠, 음소거 & 전체 화면',
      desc: '볼륨 위에서 마우스 휠로 ±5% 조절하거나 M 키로 음소거, 전체 화면(F)으로 가사 모드를 열 수 있습니다.',
      targetHint: '플레이어 바 · 볼륨 및 전체 화면',
      isNewInUpdate: true,
    },
    {
      id: 'topbar-tools',
      selector: '[data-tour="topbar-tools"]',
      title: '명령 팔레트, 단축키 & 변경 내역',
      desc: 'Ctrl+K로 명령 팔레트, ?로 단축키 모음을 열고, 변경 내역 아이콘에서 언제든 업데이트와 가이드를 다시 확인하세요.',
      targetHint: '상단 바 · 도구',
    },
  ],
};
