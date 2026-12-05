import React, { useEffect, useRef } from 'react';

interface XmasDecorationsProps {
  disableAnimations?: boolean;
  reducedGpu?: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  vy: number;
  vx: number;
  phase: number;
  swaySpeed: number;
  swayAmp: number;
  spriteIdx: number;
}

/**
 * Create tiny pre-rendered offscreen snowflake sprites once so the animation loop
 * only does ultra-fast integer drawImage calls (no per-frame path stroking or blur).
 */
function buildSnowSprites(): HTMLCanvasElement[] {
  const sprites: HTMLCanvasElement[] = [];

  const dotSpecs = [
    { size: 6, r: 1.5, alpha: 0.36 },
    { size: 8, r: 2.2, alpha: 0.55 },
    { size: 10, r: 3.1, alpha: 0.68 },
  ];
  for (const spec of dotSpecs) {
    const c = document.createElement('canvas');
    c.width = spec.size;
    c.height = spec.size;
    const g = c.getContext('2d');
    if (g) {
      g.fillStyle = `rgba(232, 245, 255, ${spec.alpha})`;
      g.beginPath();
      g.arc(spec.size / 2, spec.size / 2, spec.r, 0, Math.PI * 2);
      g.fill();
    }
    sprites.push(c);
  }

  // 3: crisp 6-pointed branched crystal snowflake
  const crystal = document.createElement('canvas');
  crystal.width = 16;
  crystal.height = 16;
  const cg = crystal.getContext('2d');
  if (cg) {
    cg.translate(8, 8);
    cg.strokeStyle = 'rgba(224, 242, 254, 0.72)';
    cg.lineWidth = 1;
    cg.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      cg.beginPath();
      cg.moveTo(0, 0);
      cg.lineTo(6.5, 0);
      cg.moveTo(4, 0);
      cg.lineTo(5.6, 1.5);
      cg.moveTo(4, 0);
      cg.lineTo(5.6, -1.5);
      cg.stroke();
      cg.rotate(Math.PI / 3);
    }
  }
  sprites.push(crystal);

  // 4: soft warm holiday gold 4-point sparkle
  const gold = document.createElement('canvas');
  gold.width = 12;
  gold.height = 12;
  const gg = gold.getContext('2d');
  if (gg) {
    gg.translate(6, 6);
    gg.fillStyle = 'rgba(255, 224, 130, 0.62)';
    gg.beginPath();
    gg.moveTo(0, -4.5);
    gg.quadraticCurveTo(0, 0, 4.5, 0);
    gg.quadraticCurveTo(0, 0, 0, 4.5);
    gg.quadraticCurveTo(0, 0, -4.5, 0);
    gg.quadraticCurveTo(0, 0, 0, -4.5);
    gg.fill();
  }
  sprites.push(gold);

  return sprites;
}

/**
 * Ultra-lightweight 24 FPS winter snowfall canvas using cached offscreen sprites.
 */
const XmasSnowCanvas: React.FC<{ disableAnimations?: boolean; reducedGpu?: boolean }> = ({
  disableAnimations,
  reducedGpu,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (disableAnimations) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const sprites = buildSnowSprites();
    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const count = reducedGpu ? 20 : 42;
    const flakes: Snowflake[] = Array.from({ length: count }, (_, i) => {
      const layer = i % 3;
      let spriteIdx = layer;
      if (layer === 2 && i % 4 === 0) spriteIdx = 3;
      else if (i % 10 === 0) spriteIdx = 4;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vy:
          spriteIdx === 4
            ? 0.45 + Math.random() * 0.4
            : layer === 0
              ? 0.65 + Math.random() * 0.5
              : layer === 1
                ? 1.05 + Math.random() * 0.75
                : 1.45 + Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        swaySpeed: 0.02 + Math.random() * 0.028,
        swayAmp: 0.35 + Math.random() * 0.65,
        spriteIdx,
      };
    });

    const FRAME_INTERVAL_MS = 1000 / 24;
    let lastFrameTime = 0;

    const tick = (now: number) => {
      animId = requestAnimationFrame(tick);
      if (document.hidden) return;
      if (now - lastFrameTime < FRAME_INTERVAL_MS) return;
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += f.swaySpeed;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * f.swayAmp;

        if (f.y > height + 14) {
          f.y = -14;
          f.x = Math.random() * width;
        }
        if (f.x > width + 14) f.x = -14;
        else if (f.x < -14) f.x = width + 14;

        ctx.drawImage(sprites[f.spriteIdx], f.x | 0, f.y | 0);
      }
    };

    window.addEventListener('resize', resize);
    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [disableAnimations, reducedGpu]);

  if (disableAnimations) return null;

  return <canvas ref={canvasRef} className="xmas-snow-canvas" aria-hidden="true" />;
};

const FAIRY_BULBS: Array<{ x: number; y: number; color: string; glow: string }> = [
  { x: 34, y: 12, color: '#ffd166', glow: 'rgba(255, 209, 102, 0.85)' },
  { x: 92, y: 19, color: '#ff5263', glow: 'rgba(255, 82, 99, 0.8)' },
  { x: 152, y: 19, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.8)' },
  { x: 214, y: 12, color: '#34d399', glow: 'rgba(52, 211, 153, 0.78)' },
  { x: 274, y: 14, color: '#ffd166', glow: 'rgba(255, 209, 102, 0.85)' },
  { x: 336, y: 20, color: '#ff5263', glow: 'rgba(255, 82, 99, 0.8)' },
  { x: 398, y: 18, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.8)' },
  { x: 460, y: 11, color: '#ffd166', glow: 'rgba(255, 209, 102, 0.85)' },
  { x: 522, y: 16, color: '#34d399', glow: 'rgba(52, 211, 153, 0.78)' },
  { x: 584, y: 21, color: '#ff5263', glow: 'rgba(255, 82, 99, 0.8)' },
  { x: 646, y: 17, color: '#ffd166', glow: 'rgba(255, 209, 102, 0.85)' },
  { x: 708, y: 10, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.8)' },
  { x: 770, y: 16, color: '#ff5263', glow: 'rgba(255, 82, 99, 0.8)' },
  { x: 832, y: 21, color: '#ffd166', glow: 'rgba(255, 209, 102, 0.85)' },
  { x: 894, y: 17, color: '#34d399', glow: 'rgba(52, 211, 153, 0.78)' },
  { x: 956, y: 11, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.8)' },
  { x: 1018, y: 17, color: '#ff5263', glow: 'rgba(255, 82, 99, 0.8)' },
  { x: 1080, y: 21, color: '#ffd166', glow: 'rgba(255, 209, 102, 0.85)' },
  { x: 1142, y: 16, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.8)' },
  { x: 1204, y: 11, color: '#34d399', glow: 'rgba(52, 211, 153, 0.78)' },
  { x: 1266, y: 18, color: '#ffd166', glow: 'rgba(255, 209, 102, 0.85)' },
  { x: 1328, y: 20, color: '#ff5263', glow: 'rgba(255, 82, 99, 0.8)' },
  { x: 1390, y: 14, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.8)' },
];

const GARLAND_BOW_POINTS = [240, 480, 720, 960, 1200];

/**
 * Full-app Christmas & Winter decorative layer (strictly pointer-events: none).
 */
export const XmasDecorations: React.FC<XmasDecorationsProps> = ({
  disableAnimations,
  reducedGpu,
}) => {
  return (
    <div className="xmas-decor-root" aria-hidden="true">
      {/* 1. Gentle Winter Snowfall + Golden Holiday Sparkles */}
      <XmasSnowCanvas disableAnimations={disableAnimations} reducedGpu={reducedGpu} />

      {/* 2. Top-Edge Lush Pine Garland + Twinkling Christmas Fairy Lights + Mini Ribbon Bows */}
      <div className="xmas-garland-strip">
        <svg
          className="xmas-garland-svg"
          viewBox="0 0 1440 38"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0,4 Q120,27 240,9 Q360,27 480,9 Q600,27 720,9 Q840,27 960,9 Q1080,27 1200,9 Q1320,27 1440,6"
            stroke="#0e3126"
            strokeWidth="6.5"
            strokeLinecap="round"
            opacity="0.88"
          />
          <path
            d="M0,4 Q120,26 240,8 Q360,26 480,8 Q600,26 720,8 Q840,26 960,8 Q1080,26 1200,8 Q1320,26 1440,6"
            stroke="#1b5e43"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path
            d="M0,3 Q120,24 240,7 Q360,24 480,7 Q600,24 720,7 Q840,24 960,7 Q1080,24 1200,7 Q1320,24 1440,5"
            stroke="#e0f2fe"
            strokeWidth="1.2"
            strokeDasharray="3 6"
            opacity="0.65"
          />
          {GARLAND_BOW_POINTS.map((bx) => (
            <g key={bx} opacity="0.95">
              <path d={`M${bx},8 C${bx - 9},2 ${bx - 12},12 ${bx - 2},11 Z`} fill="#d93848" />
              <path d={`M${bx},8 C${bx + 9},2 ${bx + 12},12 ${bx + 2},11 Z`} fill="#ef4b5b" />
              <path d={`M${bx - 2},11 L${bx - 5},19 L${bx - 1},17 Z`} fill="#a81d2c" />
              <path d={`M${bx + 2},11 L${bx + 5},19 L${bx + 1},17 Z`} fill="#c92638" />
              <circle cx={bx} cy={9.5} r="2.2" fill="#f5c451" />
            </g>
          ))}
          <g className="xmas-fairy-bulb">
            {FAIRY_BULBS.filter((_, idx) => idx % 2 === 0).map((b, idx) => (
              <g key={`a-${idx}`}>
                <rect x={b.x - 2} y={b.y - 3.5} width="4" height="3.2" rx="0.8" fill="#1b3a2e" />
                <circle cx={b.x} cy={b.y + 3.2} r="8" fill={b.glow} opacity="0.34" />
                <ellipse cx={b.x} cy={b.y + 3.2} rx="3.1" ry="4.3" fill={b.color} />
                <circle cx={b.x - 0.9} cy={b.y + 1.8} r="0.95" fill="#ffffff" opacity="0.9" />
              </g>
            ))}
          </g>
          <g className="xmas-fairy-bulb" style={{ animationDelay: '1.6s' }}>
            {FAIRY_BULBS.filter((_, idx) => idx % 2 === 1).map((b, idx) => (
              <g key={`b-${idx}`}>
                <rect x={b.x - 2} y={b.y - 3.5} width="4" height="3.2" rx="0.8" fill="#1b3a2e" />
                <circle cx={b.x} cy={b.y + 3.2} r="8" fill={b.glow} opacity="0.34" />
                <ellipse cx={b.x} cy={b.y + 3.2} rx="3.1" ry="4.3" fill={b.color} />
                <circle cx={b.x - 0.9} cy={b.y + 1.8} r="0.95" fill="#ffffff" opacity="0.9" />
              </g>
            ))}
          </g>
        </svg>
      </div>

      {/* 3. Winter Village, Snow-Capped Pines, Cozy Cabin & Snowman Horizon */}
      <div className="xmas-winter-horizon">
        <svg viewBox="0 0 1440 110" preserveAspectRatio="none" fill="none">
          <path
            d="M0,110 L0,82 Q210,56 440,80 Q720,104 1020,76 Q1240,54 1440,76 L1440,110 Z"
            fill="rgba(186, 230, 253, 0.045)"
          />
          <path
            d="M0,110 L0,90 Q170,74 360,92 Q640,108 920,90 Q1180,72 1440,88 L1440,110 Z"
            fill="rgba(224, 242, 254, 0.065)"
          />
          <g opacity="0.88">
            <g fill="rgba(21, 69, 52, 0.34)">
              <polygon points="22,110 42,56 62,110" />
              <polygon points="52,110 76,38 100,110" />
              <polygon points="88,110 106,62 124,110" />
              <polygon points="184,110 204,58 224,110" />
            </g>
            <g fill="rgba(224, 242, 254, 0.2)">
              <polygon points="42,56 35,73 49,73" />
              <polygon points="76,38 68,58 84,58" />
            </g>
            <rect x="130" y="74" width="44" height="28" rx="1.5" fill="rgba(30, 44, 58, 0.55)" />
            <polygon points="124,76 152,55 180,76" fill="rgba(224, 242, 254, 0.3)" />
            <rect x="162" y="57" width="6" height="12" fill="rgba(45, 62, 78, 0.55)" />
            <rect x="138" y="81" width="9" height="9" rx="1" fill="#f5c451" opacity="0.58" />
            <rect x="156" y="81" width="9" height="9" rx="1" fill="#f5c451" opacity="0.58" />
          </g>
          <g opacity="0.88">
            <g fill="rgba(21, 69, 52, 0.34)">
              <polygon points="1264,110 1284,60 1304,110" />
              <polygon points="1340,110 1364,36 1388,110" />
              <polygon points="1380,110 1402,52 1424,110" />
            </g>
            <g fill="rgba(224, 242, 254, 0.2)">
              <polygon points="1364,36 1356,56 1372,56" />
              <polygon points="1402,52 1395,68 1409,68" />
            </g>
            <circle cx="1318" cy="96" r="10" fill="rgba(232, 246, 255, 0.34)" />
            <circle cx="1318" cy="82" r="7.2" fill="rgba(232, 246, 255, 0.38)" />
            <rect x="1312" y="86.5" width="12" height="2.8" rx="1.4" fill="rgba(217, 56, 72, 0.65)" />
            <path d="M1321,88 L1325,95 L1322,95.5 L1319,88.5 Z" fill="rgba(217, 56, 72, 0.6)" />
            <rect x="1312" y="74.5" width="12" height="2" rx="1" fill="rgba(20, 32, 44, 0.65)" />
            <rect x="1314" y="68" width="8" height="6.8" rx="1" fill="rgba(20, 32, 44, 0.65)" />
            <polygon points="1320,81.5 1326,82.5 1320,83.5" fill="rgba(249, 115, 22, 0.68)" />
          </g>
        </svg>
      </div>
    </div>
  );
};

/**
 * Symmetric Top-Left (Pine + Twin Golden Jingle Bells + Candy Cane) &
 * Top-Right (Pine + Holly + Emerald/Crystal/Crimson/Star Baubles) ornaments inside `.main-area`,
 * plus subtle crystalline snowflake watermark backdrop.
 */
export const XmasMainCornerOrnaments: React.FC = () => (
  <>
    <div className="xmas-main-snowflake-watermark" aria-hidden="true">
      <svg viewBox="0 0 220 220" width="210" height="210" fill="none">
        <g stroke="rgba(186, 230, 253, 0.065)" strokeWidth="2.4" strokeLinecap="round">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 110 110)`}>
              <line x1="110" y1="110" x2="110" y2="18" />
              <line x1="110" y1="42" x2="94" y2="28" />
              <line x1="110" y1="42" x2="126" y2="28" />
              <line x1="110" y1="68" x2="90" y2="52" />
              <line x1="110" y1="68" x2="130" y2="52" />
              <line x1="110" y1="90" x2="98" y2="80" />
              <line x1="110" y1="90" x2="122" y2="80" />
            </g>
          ))}
          <circle cx="110" cy="110" r="14" />
        </g>
      </svg>
    </div>

    <div className="xmas-corner-left-bells" aria-hidden="true">
      <svg viewBox="0 0 150 120" width="136" height="108" fill="none">
        <defs>
          <radialGradient id="xmasBellGold" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#fff4bd" />
            <stop offset="48%" stopColor="#f5c451" />
            <stop offset="100%" stopColor="#9c670c" />
          </radialGradient>
        </defs>

        <g opacity="0.92">
          <path d="M0,0 C28,6 54,18 82,14 C62,25 36,24 2,14 Z" fill="#175940" />
          <path d="M0,4 C22,16 40,32 62,34 C40,38 18,30 0,20 Z" fill="#1f7a53" />
          <path d="M0,12 C14,24 22,40 30,52 C16,44 6,34 0,24 Z" fill="#134833" />
          <path d="M16,14 Q36,20 56,16" stroke="#e0f2fe" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
        </g>

        <g>
          <line x1="64" y1="14" x2="64" y2="34" stroke="#bae6fd" strokeWidth="1" opacity="0.75" />
          <g transform="translate(55, 32) rotate(12)">
            <path d="M6,34 L6,10 C6,3 17,3 17,10" stroke="#ffffff" strokeWidth="4.6" strokeLinecap="round" fill="none" />
            <path d="M6,34 L6,10 C6,3 17,3 17,10" stroke="#d93848" strokeWidth="4.6" strokeLinecap="butt" strokeDasharray="4 4" fill="none" />
          </g>
        </g>

        <g>
          <g transform="rotate(-14 26 42)">
            <path d="M17,48 C17,37 22,30 27,30 C32,30 37,37 37,48 L39,52 L15,52 Z" fill="url(#xmasBellGold)" stroke="#fff4cc" strokeWidth="0.7" />
            <circle cx="27" cy="54" r="3" fill="#b47a14" />
          </g>
          <g transform="rotate(14 38 44)">
            <path d="M28,50 C28,39 33,32 38,32 C43,32 48,39 48,50 L50,54 L26,54 Z" fill="url(#xmasBellGold)" stroke="#fff4cc" strokeWidth="0.7" />
            <circle cx="38" cy="56" r="3" fill="#b47a14" />
          </g>
          <path d="M31,26 C22,19 16,28 26,31 Z" fill="#d93848" />
          <path d="M31,26 C40,19 46,28 36,31 Z" fill="#ef4b5b" />
          <path d="M29,30 L24,41 L28,39 Z" fill="#a81d2c" />
          <path d="M33,30 L38,41 L34,39 Z" fill="#c92638" />
          <circle cx="31" cy="28" r="3" fill="#f5c451" />
        </g>
      </svg>
    </div>

    <div className="xmas-corner-baubles" aria-hidden="true">
      <svg viewBox="0 0 210 165" width="194" height="152" fill="none">
        <defs>
          <radialGradient id="xmasBaubleRed" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ff7b89" />
            <stop offset="42%" stopColor="#d93848" />
            <stop offset="100%" stopColor="#7a1421" />
          </radialGradient>
          <radialGradient id="xmasBaubleGold" cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#fff3b0" />
            <stop offset="45%" stopColor="#f5c451" />
            <stop offset="100%" stopColor="#9d6b10" />
          </radialGradient>
          <radialGradient id="xmasBaubleIce" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="48%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </radialGradient>
          <radialGradient id="xmasBaubleGreen" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="48%" stopColor="#1f7a53" />
            <stop offset="100%" stopColor="#0b3826" />
          </radialGradient>
        </defs>

        <g opacity="0.94">
          <path d="M210,0 C172,8 140,22 104,17 C130,28 162,26 208,16 Z" fill="#175940" />
          <path d="M210,4 C178,18 156,36 126,38 C156,42 182,34 210,22 Z" fill="#1f7a53" />
          <path d="M210,14 C188,28 174,48 160,64 C180,54 196,38 210,28 Z" fill="#144d37" />
          <path d="M118,18 Q140,22 158,16" stroke="#e0f2fe" strokeWidth="1.2" strokeLinecap="round" opacity="0.72" />
          <path d="M138,37 Q162,35 184,26" stroke="#e0f2fe" strokeWidth="1.2" strokeLinecap="round" opacity="0.68" />
        </g>

        <circle cx="168" cy="21" r="4.4" fill="#e63946" />
        <circle cx="177" cy="25" r="3.9" fill="#c1121f" />
        <circle cx="170" cy="29" r="3.7" fill="#ef476f" />
        <circle cx="167" cy="19.6" r="1.2" fill="#ffd6dc" opacity="0.92" />
        <circle cx="176" cy="23.8" r="0.95" fill="#ffd6dc" opacity="0.86" />

        <g>
          <line x1="62" y1="6" x2="62" y2="38" stroke="#f5c451" strokeWidth="0.95" opacity="0.72" />
          <rect x="59" y="37" width="6" height="3.2" rx="1" fill="#f5c451" />
          <circle cx="62" cy="48" r="8.5" fill="url(#xmasBaubleGreen)" stroke="rgba(167,243,208,0.45)" strokeWidth="0.8" />
          <ellipse cx="59.2" cy="45" rx="1.8" ry="2.8" transform="rotate(-20 59.2 45)" fill="#ffffff" opacity="0.4" />
        </g>

        <g>
          <line x1="100" y1="8" x2="100" y2="48" stroke="#bae6fd" strokeWidth="1.05" opacity="0.75" />
          <rect x="96" y="47" width="8" height="4" rx="1.2" fill="#e0f2fe" />
          <circle cx="100" cy="62" r="11.5" fill="url(#xmasBaubleIce)" stroke="rgba(224,242,254,0.52)" strokeWidth="0.85" />
          <path d="M100,56 L100,68 M95,59 L105,65 M105,59 L95,65" stroke="#ffffff" strokeWidth="0.9" opacity="0.6" />
          <ellipse cx="96" cy="57.5" rx="2.3" ry="3.8" transform="rotate(-20 96 57.5)" fill="#ffffff" opacity="0.42" />
        </g>

        <g>
          <line x1="140" y1="20" x2="140" y2="66" stroke="#f5c451" strokeWidth="1.25" opacity="0.9" />
          <rect x="135" y="64" width="10" height="5" rx="1.5" fill="#f5c451" />
          <circle cx="140" cy="85" r="17" fill="url(#xmasBaubleRed)" stroke="rgba(255,220,224,0.4)" strokeWidth="0.95" />
          <path d="M124,84 Q140,91 156,84" stroke="#f5c451" strokeWidth="1.7" fill="none" opacity="0.9" />
          <path d="M125,89 Q140,95 155,89" stroke="#ffe599" strokeWidth="0.95" strokeDasharray="2 3" fill="none" opacity="0.85" />
          <ellipse cx="133.5" cy="77.5" rx="3.5" ry="5.8" transform="rotate(-22 133.5 77.5)" fill="#ffffff" opacity="0.35" />
        </g>

        <g>
          <line x1="180" y1="28" x2="180" y2="96" stroke="#f5c451" strokeWidth="1.15" opacity="0.85" />
          <path
            d="M180,94 L184,102.8 L193.5,104 L186.4,110.5 L188.3,120 L180,115.2 L171.7,120 L173.6,110.5 L166.5,104 L176,102.8 Z"
            fill="url(#xmasBaubleGold)"
            stroke="#fff4cc"
            strokeWidth="0.85"
          />
          <circle cx="180" cy="107.5" r="2.3" fill="#fffbeb" opacity="0.9" />
        </g>
      </svg>
    </div>
  </>
);

/**
 * Crisp miniature Santa hat perched on the sidebar Don Pollo avatar logo.
 */
export const XmasLogoSantaHat: React.FC = () => (
  <svg
    className="xmas-logo-santa-hat"
    viewBox="0 0 38 30"
    width="26"
    height="21"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M5,20 C7,8 17,2 28,6 C31,7 33,10 34,13 C28,11 24,13 24,18 L5,20 Z"
      fill="#d93848"
      stroke="#8f1826"
      strokeWidth="0.9"
    />
    <path d="M10,16 C12,9 19,6 25,8" stroke="#ff8fa3" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
    <rect x="3" y="17.5" width="23.5" height="6.2" rx="3.1" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.7" />
    <circle cx="33.5" cy="14.5" r="3.6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.7" />
  </svg>
);

/**
 * Frosted snow-cap & mini icicles resting cleanly on the top edge of sidebar panels.
 */
export const XmasPanelSnowTrim: React.FC = () => (
  <div className="xmas-panel-snow-trim" aria-hidden="true">
    <svg viewBox="0 0 260 16" preserveAspectRatio="none" fill="none">
      <path
        d="M6,2 C28,0 52,5 76,3 C104,0 132,6 164,3 C196,0 226,5 254,2 C238,8 220,10 202,7 C184,5 170,11 154,7 C136,4 122,12 108,7 C90,4 74,10 56,7 C38,4 22,9 6,6 Z"
        fill="rgba(232, 246, 255, 0.72)"
      />
      <path d="M44,7 L46,14 L48,7 Z" fill="rgba(186, 230, 253, 0.65)" />
      <path d="M114,7 L116,15 L118,7 Z" fill="rgba(186, 230, 253, 0.6)" />
      <path d="M196,7 L198,13.5 L200,7 Z" fill="rgba(186, 230, 253, 0.62)" />
    </svg>
  </div>
);

/**
 * Large translucent Christmas Tree + Wrapped Gift Boxes backdrop rising gently
 * behind the Left Sidebar playlist container (borderless, pointer-events: none).
 */
export const XmasSidebarTree: React.FC = () => (
  <div className="xmas-sidebar-tree-diorama" aria-hidden="true">
    <svg
      viewBox="0 -14 240 169"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMax meet"
      style={{ overflow: 'visible' }}
      fill="none"
    >
      <defs>
        <radialGradient id="xmasTreeGlow" cx="50%" cy="62%" r="54%">
          <stop offset="0%" stopColor="rgba(245, 196, 81, 0.32)" />
          <stop offset="52%" stopColor="rgba(46, 163, 111, 0.16)" />
          <stop offset="100%" stopColor="rgba(46, 163, 111, 0)" />
        </radialGradient>
      </defs>

      {/* Soft ambient glow */}
      <ellipse cx="120" cy="100" rx="108" ry="62" fill="url(#xmasTreeGlow)" />

      {/* Seamless wide snowdrifts extending past viewBox so sides never clip at any sidebar width */}
      <path d="M-120,155 Q30,118 124,132 Q216,144 360,116 L360,155 Z" fill="rgba(224, 242, 254, 0.22)" />
      <path d="M-120,155 Q55,132 144,140 Q230,146 360,128 L360,155 Z" fill="rgba(240, 249, 255, 0.32)" />

      {/* Tree Trunk */}
      <rect x="112" y="120" width="16" height="22" rx="2.5" fill="#6b3e26" />

      {/* Tall 4-tier Evergreen Tree rising upward */}
      <polygon points="120,24 88,60 152,60" fill="#175940" />
      <polygon points="120,44 76,84 164,84" fill="#1b6b4c" />
      <polygon points="120,66 64,108 176,108" fill="#1f7a53" />
      <polygon points="120,88 52,130 188,130" fill="#196947" />

      {/* Snow tips on branches */}
      <path
        d="M91,59 L101,57 M139,57 L149,59 M79,83 L92,81 M148,81 L161,83 M68,107 L82,105 M158,105 L172,107 M56,129 L72,127 M168,127 L184,129"
        stroke="#e0f2fe"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Curved Gold & Ice Tinsel Garlands */}
      <path d="M97,50 Q120,60 143,50" stroke="#f5c451" strokeWidth="1.6" strokeDasharray="3 3" fill="none" opacity="0.9" />
      <path d="M86,73 Q120,86 154,73" stroke="#f5c451" strokeWidth="1.6" strokeDasharray="3 3" fill="none" opacity="0.9" />
      <path d="M75,97 Q120,111 165,97" stroke="#bae6fd" strokeWidth="1.5" strokeDasharray="3 3.2" fill="none" opacity="0.85" />
      <path d="M64,120 Q120,134 176,120" stroke="#f5c451" strokeWidth="1.5" strokeDasharray="3 3.2" fill="none" opacity="0.88" />

      {/* Twinkling Tree Ornaments (2 alternating groups for low CPU) */}
      <g className="xmas-tree-bulb">
        <circle cx="111" cy="48" r="3.4" fill="#ff5263" />
        <circle cx="98" cy="74" r="3.6" fill="#7dd3fc" />
        <circle cx="141" cy="76" r="3.4" fill="#ffd166" />
        <circle cx="88" cy="100" r="3.8" fill="#ffd166" />
        <circle cx="132" cy="102" r="3.6" fill="#7dd3fc" />
        <circle cx="164" cy="121" r="3.4" fill="#34d399" />
        <circle cx="104" cy="123" r="3.6" fill="#ff5263" />
      </g>
      <g className="xmas-tree-bulb" style={{ animationDelay: '1.1s' }}>
        <circle cx="130" cy="52" r="3.2" fill="#ffd166" />
        <circle cx="120" cy="76" r="3.8" fill="#ff5263" />
        <circle cx="110" cy="99" r="3.5" fill="#ff5263" />
        <circle cx="152" cy="99" r="3.5" fill="#ff5263" />
        <circle cx="76" cy="121" r="3.6" fill="#7dd3fc" />
        <circle cx="138" cy="124" r="3.6" fill="#ffd166" />
      </g>

      {/* Golden Star Topper */}
      <g className="xmas-star-pulse">
        <path
          d="M120,4 L124.2,13.4 L134.5,14.5 L126.8,21.2 L129,31.2 L120,26 L111,31.2 L113.2,21.2 L105.5,14.5 L115.8,13.4 Z"
          fill="#f5c451"
          stroke="#fff8db"
          strokeWidth="1"
        />
      </g>

      {/* Left Wrapped Gift Box (Crimson + Gold Ribbon) */}
      <g transform="translate(42, 114)">
        <rect x="0" y="6" width="28" height="22" rx="3" fill="#d93848" stroke="#991b29" strokeWidth="1" />
        <rect x="11.5" y="6" width="5" height="22" fill="#f5c451" />
        <rect x="0" y="14.5" width="28" height="4.5" fill="#f5c451" />
        <path d="M14,6 C8,0 5,6 11,6.8 Z" fill="#f5c451" />
        <path d="M14,6 C20,0 23,6 17,6.8 Z" fill="#ffd166" />
      </g>

      {/* Mini Gold Gift beside Left Gift */}
      <g transform="translate(75, 125)">
        <rect x="0" y="3" width="17" height="14" rx="2" fill="#f5c451" stroke="#b47a14" strokeWidth="0.9" />
        <rect x="7" y="3" width="3" height="14" fill="#d93848" />
        <rect x="0" y="8.5" width="17" height="3" fill="#d93848" />
      </g>

      {/* Right Wrapped Gift Box (Frost Blue + Crimson Ribbon) */}
      <g transform="translate(168, 117)">
        <rect x="0" y="5" width="25" height="19" rx="2.8" fill="#0284c7" stroke="#0369a1" strokeWidth="1" />
        <rect x="10.5" y="5" width="4" height="19" fill="#ef4b5b" />
        <rect x="0" y="12.5" width="25" height="3.8" fill="#ef4b5b" />
        <path d="M12.5,5 C7,0 4.5,5 10,5.8 Z" fill="#ef4b5b" />
        <path d="M12.5,5 C18,0 20.5,5 15,5.8 Z" fill="#ff7583" />
      </g>

      {/* Subtle twinkling stars around the tree */}
      <circle cx="28" cy="48" r="2" fill="#e0f2fe" opacity="0.7" />
      <circle cx="52" cy="28" r="1.6" fill="#f5c451" opacity="0.75" />
      <circle cx="192" cy="34" r="2.2" fill="#f5c451" opacity="0.78" />
      <circle cx="214" cy="58" r="1.7" fill="#e0f2fe" opacity="0.65" />
    </svg>
  </div>
);

/**
 * Draped snowdrift + miniature Christmas Stockings & crystal snowflake
 * along the top edge of the Right Sidebar (Queue / Lyrics).
 */
export const XmasRightSidebarOrnaments: React.FC = () => (
  <div className="xmas-right-sidebar-ornaments" aria-hidden="true">
    <svg viewBox="0 0 320 46" width="100%" height="46" preserveAspectRatio="xMidYMin slice" fill="none">
      <path
        d="M0,2 C38,0 74,6 112,3 C150,0 186,6 226,3 C264,0 294,5 320,2 L320,7 C292,10 264,6 238,9 C208,12 182,7 154,10 C124,13 96,7 68,10 C40,13 18,8 0,7 Z"
        fill="rgba(232, 246, 255, 0.72)"
      />
      <path d="M0,2 C26,10 52,16 78,12 C56,19 28,18 0,12 Z" fill="#1b6b4c" opacity="0.88" />

      <g>
        <line x1="36" y1="6" x2="36" y2="14" stroke="#f5c451" strokeWidth="1" />
        <g transform="translate(27, 13)">
          <rect x="2" y="0" width="13" height="4.8" rx="2.2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
          <path d="M4,4.5 L13,4.5 L13,15 C13,18 17,19 17,22 C17,25 13,26 9,26 C5,26 3,23 3,19 L4,4.5 Z" fill="#d93848" stroke="#991b29" strokeWidth="0.7" />
          <circle cx="14.2" cy="22.2" r="2.2" fill="#f5c451" opacity="0.85" />
          <path d="M4.5,10 L12.5,10" stroke="#f5c451" strokeWidth="1" strokeDasharray="2 1.8" />
        </g>
      </g>

      <g>
        <line x1="60" y1="8" x2="60" y2="17" stroke="#bae6fd" strokeWidth="1" />
        <g transform="translate(52, 16) scale(0.86)">
          <rect x="2" y="0" width="13" height="4.8" rx="2.2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
          <path d="M4,4.5 L13,4.5 L13,15 C13,18 17,19 17,22 C17,25 13,26 9,26 C5,26 3,23 3,19 L4,4.5 Z" fill="#1f7a53" stroke="#114d33" strokeWidth="0.7" />
          <circle cx="14.2" cy="22.2" r="2.2" fill="#ef4b5b" opacity="0.9" />
        </g>
      </g>

      <g>
        <line x1="204" y1="5" x2="204" y2="20" stroke="#bae6fd" strokeWidth="0.9" opacity="0.75" />
        <g transform="translate(204, 28)" stroke="#bae6fd" strokeWidth="1.25" strokeLinecap="round" opacity="0.85">
          <line x1="0" y1="-8" x2="0" y2="8" />
          <line x1="-7" y1="-4" x2="7" y2="4" />
          <line x1="7" y1="-4" x2="-7" y2="4" />
          <circle cx="0" cy="0" r="1.8" fill="#ffffff" stroke="none" />
        </g>
      </g>
    </svg>
  </div>
);

/**
 * Miniature Christmas Wreath + Velvet Ribbon Bow displayed beside the Home Greeting.
 */
export const XmasGreetingWreath: React.FC = () => (
  <svg
    className="xmas-greeting-wreath"
    viewBox="0 0 40 40"
    width="34"
    height="34"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="20" cy="21" r="12.5" stroke="#175940" strokeWidth="6.2" />
    <circle cx="20" cy="21" r="12.5" stroke="#2ea36f" strokeWidth="3.2" strokeDasharray="5 3.5" />
    <circle cx="20" cy="21" r="12.5" stroke="#e0f2fe" strokeWidth="1" strokeDasharray="2 7" opacity="0.65" />
    <circle cx="10" cy="18" r="2" fill="#f5c451" />
    <circle cx="30" cy="18" r="2" fill="#f5c451" />
    <circle cx="13" cy="30" r="2" fill="#ff5263" />
    <circle cx="27" cy="30" r="2" fill="#ff5263" />
    <circle cx="20" cy="33.5" r="2.1" fill="#f5c451" />
    <path d="M20,9 C13,3 9,10 17,12 Z" fill="#d93848" />
    <path d="M20,9 C27,3 31,10 23,12 Z" fill="#ef4b5b" />
    <path d="M18.5,11.5 L15,19 L18,17.5 Z" fill="#a81d2c" />
    <path d="M21.5,11.5 L25,19 L22,17.5 Z" fill="#c92638" />
    <circle cx="20" cy="10.2" r="2.3" fill="#f5c451" />
  </svg>
);

/**
 * Tiny holly leaf & crimson berry charm perched on the spinning album cover in BottomPlayerBar.
 */
export const XmasCoverHolly: React.FC = () => (
  <svg
    className="xmas-cover-holly"
    viewBox="0 0 26 20"
    width="24"
    height="18"
    fill="none"
    aria-hidden="true"
  >
    <path d="M12,10 C6,4 1,6 1,12 C6,14 10,13 12,10 Z" fill="#1f7a53" stroke="#0d3d29" strokeWidth="0.6" />
    <path d="M14,10 C20,3 25,6 25,12 C20,14 16,13 14,10 Z" fill="#2ea36f" stroke="#0d3d29" strokeWidth="0.6" />
    <circle cx="13" cy="10.5" r="3" fill="#e63946" />
    <circle cx="16.2" cy="12.2" r="2.4" fill="#c1121f" />
    <circle cx="10.2" cy="12.4" r="2.3" fill="#ff4d5e" />
    <circle cx="12.2" cy="9.6" r="0.85" fill="#ffdde1" />
  </svg>
);

/**
 * Frosted snowdrifts, icicles, golden jingle bell, holly cluster,
 * miniature candy cane & twinkling micro-lights along the top of BottomPlayerBar.
 */
export const XmasPlayerOrnaments: React.FC = () => (
  <div className="xmas-player-ornaments" aria-hidden="true">
    <svg className="xmas-player-snow-left" viewBox="0 0 215 28" width="215" height="28" fill="none">
      <path
        d="M8,7 C24,1 48,2 68,7 C86,11 104,4 128,7 C148,9 168,14 196,7 C174,12 156,16 136,13 C120,10 108,18 96,13 C82,8 68,17 56,12 C40,7 24,14 10,11 Z"
        fill="rgba(236, 248, 255, 0.9)"
      />
      <path d="M48,12 L50,22 L52,12 Z" fill="rgba(186, 230, 253, 0.78)" />
      <path d="M94,13 L96,24 L98,13 Z" fill="rgba(186, 230, 253, 0.72)" />
      <path d="M138,13 L140,21 L142,13 Z" fill="rgba(186, 230, 253, 0.66)" />
      <path d="M174,11 L175.5,18 L177,11 Z" fill="rgba(186, 230, 253, 0.6)" />

      <path d="M19,10 C11,4 6,7 5,13 C11,14 16,13 19,10 Z" fill="#1f7a53" />
      <path d="M23,10 C30,3 37,6 39,11 C33,13 27,13 23,10 Z" fill="#2ea36f" />
      <path d="M17,13 L25,13 L27,20 L15,20 Z" fill="#f5c451" stroke="#b47a14" strokeWidth="0.6" />
      <circle cx="21" cy="21" r="1.7" fill="#b47a14" />
      <circle cx="21" cy="10.2" r="2.9" fill="#e63946" />
      <circle cx="24.5" cy="11.8" r="2.4" fill="#c1121f" />
      <circle cx="18.2" cy="12" r="2.3" fill="#ff4d5a" />
      <circle cx="20.2" cy="9.4" r="0.8" fill="#ffdde1" />
    </svg>

    <div className="xmas-player-micro-lights">
      <span className="xmas-micro-dot" style={{ background: '#ffd166' }} />
      <span className="xmas-micro-dot xmas-micro-b" style={{ background: '#ff5263' }} />
      <span className="xmas-micro-dot" style={{ background: '#7dd3fc' }} />
      <span className="xmas-micro-dot xmas-micro-b" style={{ background: '#34d399' }} />
      <span className="xmas-micro-dot" style={{ background: '#ffd166' }} />
      <span className="xmas-micro-dot xmas-micro-b" style={{ background: '#ff5263' }} />
    </div>

    <svg className="xmas-player-snow-right" viewBox="0 0 215 28" width="215" height="28" fill="none">
      <path
        d="M207,7 C191,1 167,2 147,7 C129,11 111,4 87,7 C67,9 47,14 19,7 C41,12 59,16 79,13 C95,10 107,18 119,13 C133,8 147,17 159,12 C175,7 191,14 205,11 Z"
        fill="rgba(236, 248, 255, 0.9)"
      />
      <path d="M163,12 L165,22 L167,12 Z" fill="rgba(186, 230, 253, 0.78)" />
      <path d="M117,13 L119,24 L121,13 Z" fill="rgba(186, 230, 253, 0.72)" />
      <path d="M73,13 L75,20 L77,13 Z" fill="rgba(186, 230, 253, 0.64)" />

      <g transform="translate(174, 2) rotate(18)">
        <path d="M4,18 L4,6 C4,2 10,2 10,6" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M4,18 L4,6 C4,2 10,2 10,6" stroke="#d93848" strokeWidth="2.8" strokeDasharray="2.5 2.5" fill="none" />
      </g>

      <path
        d="M193,2.5 L195.2,7.2 L200.4,7.7 L196.4,11.1 L197.6,16.2 L193,13.5 L188.4,16.2 L189.6,11.1 L185.6,7.7 L190.8,7.2 Z"
        fill="#f5c451"
        stroke="#fff6d6"
        strokeWidth="0.5"
      />
    </svg>
  </div>
);

/**
 * Fullscreen Player Christmas & Winter atmosphere layer (pointer-events: none, low-CPU):
 * - 24 FPS sprite-cached snowfall
 * - Top pine garland + red bows + 2-group twinkling fairy lights
 * - Symmetric top-left jingle bells/candy-cane & top-right hanging baubles/gold star
 * - Soft translucent winter village horizon + glowing cabin + snowman along bottom
 */
export const XmasFullscreenDecorations: React.FC<XmasDecorationsProps> = ({
  disableAnimations,
  reducedGpu,
}) => (
  <div className="xmas-fs-decor-root" aria-hidden="true">
    {/* Subtle alpine frost vignette */}
    <div className="xmas-fs-frost-vignette" />

    {/* 24 FPS sprite-cached snowfall */}
    <XmasSnowCanvas disableAnimations={disableAnimations} reducedGpu={reducedGpu} />

    {/* Top Pine Garland + Bows + Twinkling Fairy Lights */}
    <div className="xmas-fs-garland">
      <svg className="xmas-garland-svg" viewBox="0 0 1440 38" preserveAspectRatio="none" fill="none">
        <path
          d="M0,4 Q120,27 240,9 Q360,27 480,9 Q600,27 720,9 Q840,27 960,9 Q1080,27 1200,9 Q1320,27 1440,6"
          stroke="#0e3126"
          strokeWidth="6.5"
          strokeLinecap="round"
          opacity="0.88"
        />
        <path
          d="M0,4 Q120,26 240,8 Q360,26 480,8 Q600,26 720,8 Q840,26 960,8 Q1080,26 1200,8 Q1320,26 1440,6"
          stroke="#1b5e43"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M0,3 Q120,24 240,7 Q360,24 480,7 Q600,24 720,7 Q840,24 960,7 Q1080,24 1200,7 Q1320,24 1440,5"
          stroke="#e0f2fe"
          strokeWidth="1.2"
          strokeDasharray="3 6"
          opacity="0.65"
        />
        {GARLAND_BOW_POINTS.map((bx) => (
          <g key={`fs-bow-${bx}`} opacity="0.95">
            <path d={`M${bx},8 C${bx - 9},2 ${bx - 12},12 ${bx - 2},11 Z`} fill="#d93848" />
            <path d={`M${bx},8 C${bx + 9},2 ${bx + 12},12 ${bx + 2},11 Z`} fill="#ef4b5b" />
            <path d={`M${bx - 2},11 L${bx - 5},19 L${bx - 1},17 Z`} fill="#a81d2c" />
            <path d={`M${bx + 2},11 L${bx + 5},19 L${bx + 1},17 Z`} fill="#c92638" />
            <circle cx={bx} cy={9.5} r="2.2" fill="#f5c451" />
          </g>
        ))}
        <g className="xmas-fairy-bulb">
          {FAIRY_BULBS.filter((_, idx) => idx % 2 === 0).map((b, idx) => (
            <g key={`fs-a-${idx}`}>
              <rect x={b.x - 2} y={b.y - 3.5} width="4" height="3.2" rx="0.8" fill="#1b3a2e" />
              <circle cx={b.x} cy={b.y + 3.2} r="8" fill={b.glow} opacity="0.34" />
              <ellipse cx={b.x} cy={b.y + 3.2} rx="3.1" ry="4.3" fill={b.color} />
              <circle cx={b.x - 0.9} cy={b.y + 1.8} r="0.95" fill="#ffffff" opacity="0.9" />
            </g>
          ))}
        </g>
        <g className="xmas-fairy-bulb" style={{ animationDelay: '1.6s' }}>
          {FAIRY_BULBS.filter((_, idx) => idx % 2 === 1).map((b, idx) => (
            <g key={`fs-b-${idx}`}>
              <rect x={b.x - 2} y={b.y - 3.5} width="4" height="3.2" rx="0.8" fill="#1b3a2e" />
              <circle cx={b.x} cy={b.y + 3.2} r="8" fill={b.glow} opacity="0.34" />
              <ellipse cx={b.x} cy={b.y + 3.2} rx="3.1" ry="4.3" fill={b.color} />
              <circle cx={b.x - 0.9} cy={b.y + 1.8} r="0.95" fill="#ffffff" opacity="0.9" />
            </g>
          ))}
        </g>
      </svg>
    </div>

    {/* Symmetric Top-Left Bells & Top-Right Hanging Baubles */}
    <div className="xmas-fs-corner-left">
      <svg viewBox="0 0 150 120" width="150" height="120" fill="none">
        <defs>
          <radialGradient id="xmasFsBellGold" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#fff4bd" />
            <stop offset="48%" stopColor="#f5c451" />
            <stop offset="100%" stopColor="#9c670c" />
          </radialGradient>
        </defs>
        <g opacity="0.92">
          <path d="M0,0 C28,6 54,18 82,14 C62,25 36,24 2,14 Z" fill="#175940" />
          <path d="M0,4 C22,16 40,32 62,34 C40,38 18,30 0,20 Z" fill="#1f7a53" />
          <path d="M0,12 C14,24 22,40 30,52 C16,44 6,34 0,24 Z" fill="#134833" />
          <path d="M16,14 Q36,20 56,16" stroke="#e0f2fe" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
        </g>
        <g>
          <line x1="64" y1="14" x2="64" y2="34" stroke="#bae6fd" strokeWidth="1" opacity="0.75" />
          <g transform="translate(55, 32) rotate(12)">
            <path d="M6,34 L6,10 C6,3 17,3 17,10" stroke="#ffffff" strokeWidth="4.6" strokeLinecap="round" fill="none" />
            <path d="M6,34 L6,10 C6,3 17,3 17,10" stroke="#d93848" strokeWidth="4.6" strokeLinecap="butt" strokeDasharray="4 4" fill="none" />
          </g>
        </g>
        <g>
          <g transform="rotate(-14 26 42)">
            <path d="M17,48 C17,37 22,30 27,30 C32,30 37,37 37,48 L39,52 L15,52 Z" fill="url(#xmasFsBellGold)" stroke="#fff4cc" strokeWidth="0.7" />
            <circle cx="27" cy="54" r="3" fill="#b47a14" />
          </g>
          <g transform="rotate(14 38 44)">
            <path d="M28,50 C28,39 33,32 38,32 C43,32 48,39 48,50 L50,54 L26,54 Z" fill="url(#xmasFsBellGold)" stroke="#fff4cc" strokeWidth="0.7" />
            <circle cx="38" cy="56" r="3" fill="#b47a14" />
          </g>
          <path d="M31,26 C22,19 16,28 26,31 Z" fill="#d93848" />
          <path d="M31,26 C40,19 46,28 36,31 Z" fill="#ef4b5b" />
          <path d="M29,30 L24,41 L28,39 Z" fill="#a81d2c" />
          <path d="M33,30 L38,41 L34,39 Z" fill="#c92638" />
          <circle cx="31" cy="28" r="3" fill="#f5c451" />
        </g>
      </svg>
    </div>

    <div className="xmas-fs-corner-right">
      <svg viewBox="0 0 210 165" width="210" height="165" fill="none">
        <defs>
          <radialGradient id="xmasFsBaubleRed" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ff7b89" />
            <stop offset="42%" stopColor="#d93848" />
            <stop offset="100%" stopColor="#7a1421" />
          </radialGradient>
          <radialGradient id="xmasFsBaubleGold" cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#fff3b0" />
            <stop offset="45%" stopColor="#f5c451" />
            <stop offset="100%" stopColor="#9d6b10" />
          </radialGradient>
          <radialGradient id="xmasFsBaubleIce" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="48%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </radialGradient>
          <radialGradient id="xmasFsBaubleGreen" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="48%" stopColor="#1f7a53" />
            <stop offset="100%" stopColor="#0b3826" />
          </radialGradient>
        </defs>
        <g opacity="0.94">
          <path d="M210,0 C172,8 140,22 104,17 C130,28 162,26 208,16 Z" fill="#175940" />
          <path d="M210,4 C178,18 156,36 126,38 C156,42 182,34 210,22 Z" fill="#1f7a53" />
          <path d="M210,14 C188,28 174,48 160,64 C180,54 196,38 210,28 Z" fill="#144d37" />
          <path d="M118,18 Q140,22 158,16" stroke="#e0f2fe" strokeWidth="1.2" strokeLinecap="round" opacity="0.72" />
          <path d="M138,37 Q162,35 184,26" stroke="#e0f2fe" strokeWidth="1.2" strokeLinecap="round" opacity="0.68" />
        </g>
        <circle cx="168" cy="21" r="4.4" fill="#e63946" />
        <circle cx="177" cy="25" r="3.9" fill="#c1121f" />
        <circle cx="170" cy="29" r="3.7" fill="#ef476f" />
        <circle cx="167" cy="19.6" r="1.2" fill="#ffd6dc" opacity="0.92" />
        <g>
          <line x1="62" y1="6" x2="62" y2="38" stroke="#f5c451" strokeWidth="0.95" opacity="0.72" />
          <rect x="59" y="37" width="6" height="3.2" rx="1" fill="#f5c451" />
          <circle cx="62" cy="48" r="8.5" fill="url(#xmasFsBaubleGreen)" stroke="rgba(167,243,208,0.45)" strokeWidth="0.8" />
        </g>
        <g>
          <line x1="100" y1="8" x2="100" y2="48" stroke="#bae6fd" strokeWidth="1.05" opacity="0.75" />
          <rect x="96" y="47" width="8" height="4" rx="1.2" fill="#e0f2fe" />
          <circle cx="100" cy="62" r="11.5" fill="url(#xmasFsBaubleIce)" stroke="rgba(224,242,254,0.52)" strokeWidth="0.85" />
          <path d="M100,56 L100,68 M95,59 L105,65 M105,59 L95,65" stroke="#ffffff" strokeWidth="0.9" opacity="0.6" />
        </g>
        <g>
          <line x1="140" y1="20" x2="140" y2="66" stroke="#f5c451" strokeWidth="1.25" opacity="0.9" />
          <rect x="135" y="64" width="10" height="5" rx="1.5" fill="#f5c451" />
          <circle cx="140" cy="85" r="17" fill="url(#xmasFsBaubleRed)" stroke="rgba(255,220,224,0.4)" strokeWidth="0.95" />
          <path d="M124,84 Q140,91 156,84" stroke="#f5c451" strokeWidth="1.7" fill="none" opacity="0.9" />
          <path d="M125,89 Q140,95 155,89" stroke="#ffe599" strokeWidth="0.95" strokeDasharray="2 3" fill="none" opacity="0.85" />
          <ellipse cx="133.5" cy="77.5" rx="3.5" ry="5.8" transform="rotate(-22 133.5 77.5)" fill="#ffffff" opacity="0.35" />
        </g>
        <g>
          <line x1="180" y1="28" x2="180" y2="96" stroke="#f5c451" strokeWidth="1.15" opacity="0.85" />
          <path
            d="M180,94 L184,102.8 L193.5,104 L186.4,110.5 L188.3,120 L180,115.2 L171.7,120 L173.6,110.5 L166.5,104 L176,102.8 Z"
            fill="url(#xmasFsBaubleGold)"
            stroke="#fff4cc"
            strokeWidth="0.85"
          />
          <circle cx="180" cy="107.5" r="2.3" fill="#fffbeb" opacity="0.9" />
        </g>
      </svg>
    </div>

    {/* Soft Winter Village Horizon + Cabin + Snowman across Bottom */}
    <div className="xmas-fs-horizon">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" fill="none">
        <path
          d="M0,120 L0,88 Q210,58 440,86 Q720,112 1020,82 Q1240,56 1440,82 L1440,120 Z"
          fill="rgba(186, 230, 253, 0.08)"
        />
        <path
          d="M0,120 L0,98 Q170,80 360,98 Q640,116 920,96 Q1180,78 1440,94 L1440,120 Z"
          fill="rgba(224, 242, 254, 0.11)"
        />
        {/* Left Forest + Glowing Alpine Cabin */}
        <g opacity="0.82">
          <g fill="rgba(21, 69, 52, 0.42)">
            <polygon points="22,120 44,58 66,120" />
            <polygon points="54,120 80,38 106,120" />
            <polygon points="94,120 112,66 130,120" />
            <polygon points="194,120 214,62 234,120" />
          </g>
          <g fill="rgba(224, 242, 254, 0.28)">
            <polygon points="44,58 37,76 51,76" />
            <polygon points="80,38 71,60 89,60" />
          </g>
          <rect x="138" y="80" width="46" height="30" rx="1.5" fill="rgba(24, 38, 52, 0.68)" />
          <polygon points="131,82 161,59 191,82" fill="rgba(224, 242, 254, 0.4)" />
          <rect x="172" y="61" width="6.5" height="13" fill="rgba(38, 54, 70, 0.65)" />
          <rect x="147" y="88" width="9.5" height="9.5" rx="1" fill="#f5c451" opacity="0.78" />
          <rect x="166" y="88" width="9.5" height="9.5" rx="1" fill="#f5c451" opacity="0.78" />
        </g>
        {/* Right Forest + Cheerful Snowman */}
        <g opacity="0.82">
          <g fill="rgba(21, 69, 52, 0.42)">
            <polygon points="1256,120 1278,64 1300,120" />
            <polygon points="1338,120 1364,38 1390,120" />
            <polygon points="1380,120 1404,54 1428,120" />
          </g>
          <g fill="rgba(224, 242, 254, 0.28)">
            <polygon points="1364,38 1355,60 1373,60" />
            <polygon points="1404,54 1396,72 1412,72" />
          </g>
          <circle cx="1316" cy="103" r="11" fill="rgba(236, 248, 255, 0.48)" />
          <circle cx="1316" cy="87" r="7.8" fill="rgba(240, 249, 255, 0.54)" />
          <rect x="1309" y="92" width="14" height="3" rx="1.5" fill="rgba(217, 56, 72, 0.85)" />
          <path d="M1319,94 L1323,102 L1320,102.5 L1317,94.5 Z" fill="rgba(217, 56, 72, 0.8)" />
          <rect x="1309" y="79" width="14" height="2.2" rx="1.1" fill="rgba(18, 30, 42, 0.78)" />
          <rect x="1311.5" y="72" width="9" height="7.5" rx="1" fill="rgba(18, 30, 42, 0.78)" />
          <polygon points="1318,86.5 1325,87.5 1318,88.5" fill="rgba(249, 115, 22, 0.85)" />
        </g>
      </svg>
    </div>
  </div>
);

/**
 * Frosted snowdrift, sparkling icicles, holly & mini star accent resting cleanly
 * along the top edge of the Fullscreen Album Art (tilts in 3D with the cover!).
 */
export const XmasFullscreenArtOrnaments: React.FC = () => (
  <div className="xmas-fs-art-ornaments" aria-hidden="true">
    <svg viewBox="0 0 460 34" width="100%" height="34" preserveAspectRatio="none" fill="none">
      {/* Continuous snowdrift cap across the top of the album art */}
      <path
        d="M0,0 L460,0 L460,11 C432,16 408,7 382,13 C352,19 324,8 292,14 C260,20 232,9 198,14 C166,19 138,8 106,14 C74,20 42,8 0,13 Z"
        fill="rgba(240, 249, 255, 0.88)"
      />
      {/* Sparkling icicle drops */}
      <path d="M58,13 L61,27 L64,13 Z" fill="rgba(186, 230, 253, 0.78)" />
      <path d="M128,12 L130.5,24 L133,12 Z" fill="rgba(186, 230, 253, 0.7)" />
      <path d="M236,13 L239,29 L242,13 Z" fill="rgba(186, 230, 253, 0.75)" />
      <path d="M342,12 L344.5,23 L347,12 Z" fill="rgba(186, 230, 253, 0.68)" />
      <path d="M406,12 L409,26 L412,12 Z" fill="rgba(186, 230, 253, 0.76)" />

      {/* Top-Left Holly & Gold Bell Cluster */}
      <path d="M26,11 C15,4 7,8 6,16 C14,17 21,16 26,11 Z" fill="#1f7a53" />
      <path d="M31,11 C40,3 49,7 51,14 C43,16 36,16 31,11 Z" fill="#2ea36f" />
      <path d="M24,15 L33,15 L35,23 L22,23 Z" fill="#f5c451" stroke="#b47a14" strokeWidth="0.7" />
      <circle cx="28.5" cy="24.2" r="2" fill="#b47a14" />
      <circle cx="28.5" cy="11.5" r="3.4" fill="#e63946" />
      <circle cx="32.6" cy="13.5" r="2.8" fill="#c1121f" />
      <circle cx="25" cy="13.8" r="2.7" fill="#ff4d5a" />
      <circle cx="27.6" cy="10.4" r="1" fill="#ffdde1" />

      {/* Top-Right Candy Cane & Gold Star */}
      <g transform="translate(414, 3) rotate(18)">
        <path d="M4,20 L4,7 C4,2.5 11,2.5 11,7" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M4,20 L4,7 C4,2.5 11,2.5 11,7" stroke="#d93848" strokeWidth="3.2" strokeDasharray="3 3" fill="none" />
      </g>
      <path
        d="M438,4 L440.6,9.8 L447,10.4 L442.2,14.6 L443.6,20.8 L438,17.5 L432.4,20.8 L433.8,14.6 L429,10.4 L435.4,9.8 Z"
        fill="#f5c451"
        stroke="#fff6d6"
        strokeWidth="0.6"
      />
    </svg>
  </div>
);
