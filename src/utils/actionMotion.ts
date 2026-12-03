/**
 * Lightweight, GPU-friendly action micro-animations for DonPollo Music.
 * Automatically respects `prefers-reduced-motion` and the app's `ram-no-animations` mode.
 */

export function isMotionDisabled(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  if (document.body.classList.contains('ram-no-animations')) return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * Triggers a one-shot CSS animation class on an element cleanly.
 */
export function pulseMotionClass(el: Element | null | undefined, className: string, durationMs = 420): void {
  if (!el || isMotionDisabled()) return;
  el.classList.remove(className);
  // Single frame delay guarantees restart even on rapid consecutive clicks
  requestAnimationFrame(() => {
    el.classList.add(className);
    window.setTimeout(() => {
      el.classList.remove(className);
    }, durationMs);
  });
}

function findVisibleMotionTarget(targetName: string): HTMLElement | null {
  const escaped = typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
    ? CSS.escape(targetName)
    : targetName.replace(/"/g, '\\"');
  const candidates = Array.from(document.querySelectorAll(`[data-motion-target="${escaped}"]`)) as HTMLElement[];
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    const parentSidebar = el.closest('.right-sidebar');
    if (parentSidebar && parentSidebar.classList.contains('closed')) continue;
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.opacity !== '0'
    ) {
      return el;
    }
  }
  return null;
}

/**
 * Pulses a named target element in the UI (e.g. "liked-songs", "queue-tab", "offline-vault", "playlist:<id>").
 */
export function pulseMotionTarget(targetName: string, className = 'dp-target-catch', durationMs = 560): void {
  if (isMotionDisabled()) return;
  const target = findVisibleMotionTarget(targetName);
  if (target) {
    pulseMotionClass(target, className, durationMs);
  }
}

export interface TrackArcOrigin {
  x: number;
  y: number;
}

/**
 * Launches a crisp album-art cover along a smooth curved arc from the action origin
 * toward a destination UI target (Queue tab/button, Playlist row, Liked Songs, Offline Vault),
 * leaving a subtle ghost trail and triggering a tactile catch ripple on arrival.
 */
export function spawnTrackArc(
  origin: TrackArcOrigin | Element | null | undefined,
  targetName: string,
  coverUrl?: string | null
): void {
  if (isMotionDisabled()) return;

  let targetEl = findVisibleMotionTarget(targetName);
  if (!targetEl && targetName === 'queue-tab') {
    targetEl = findVisibleMotionTarget('queue-toggle-btn');
  }
  if (!targetEl) return;

  const targetRect = targetEl.getBoundingClientRect();
  if (targetRect.width === 0 && targetRect.height === 0) {
    return;
  }

  let startX = window.innerWidth * 0.5;
  let startY = window.innerHeight * 0.5;

  if (origin && 'getBoundingClientRect' in origin) {
    const r = origin.getBoundingClientRect();
    startX = r.left + r.width / 2;
    startY = r.top + r.height / 2;
  } else if (origin && typeof origin.x === 'number' && typeof origin.y === 'number') {
    startX = origin.x;
    startY = origin.y;
  }

  const endX = targetRect.left + Math.min(28, targetRect.width / 2);
  const endY = targetRect.top + targetRect.height / 2;

  // If origin and destination are practically identical, just catch-pulse the target
  const dist = Math.hypot(endX - startX, endY - startY);
  if (dist < 40) {
    pulseMotionClass(targetEl, 'dp-target-catch', 560);
    return;
  }

  const chipSize = 44;
  const half = chipSize / 2;
  const dx = endX - startX;
  const dy = endY - startY;
  // Visible graceful arc peak above the straight line
  const arcLift = Math.min(115, Math.max(42, dist * 0.2));
  const midX = dx * 0.48;
  const midY = dy * 0.42 - arcLift;
  const tiltMid = dx >= 0 ? -7 : 7;
  const tiltEnd = dx >= 0 ? 5 : -5;

  // Deliberate, readable flight duration so the eye tracks the cover clearly into the Queue box
  const duration = Math.min(860, Math.max(600, Math.round(460 + dist * 0.25)));

  const buildChip = (isGhost: boolean) => {
    const el = document.createElement('div');
    el.className = isGhost ? 'dp-track-arc-chip dp-track-arc-ghost' : 'dp-track-arc-chip';
    if (coverUrl) {
      el.style.backgroundImage = `url("${coverUrl.replace(/"/g, '\\"')}")`;
    }
    el.style.left = `${startX - half}px`;
    el.style.top = `${startY - half}px`;
    document.body.appendChild(el);
    return el;
  };

  const chip = buildChip(false);
  const ghost = buildChip(true);

  if (typeof chip.animate === 'function') {
    const keyframes = [
      {
        transform: 'translate3d(0, 0, 0) scale(0.62) rotate(0deg)',
        opacity: 0.92,
      },
      {
        transform: `translate3d(${dx * 0.16}px, ${dy * 0.14 - arcLift * 0.55}px, 0) scale(1.16) rotate(${tiltMid * 0.7}deg)`,
        opacity: 1,
        offset: 0.22,
      },
      {
        transform: `translate3d(${midX}px, ${midY}px, 0) scale(1.12) rotate(${tiltMid}deg)`,
        opacity: 1,
        offset: 0.52,
      },
      {
        transform: `translate3d(${dx * 0.86}px, ${dy * 0.86 - arcLift * 0.12}px, 0) scale(0.76) rotate(${tiltEnd * 0.5}deg)`,
        opacity: 0.94,
        offset: 0.84,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.36) rotate(${tiltEnd}deg)`,
        opacity: 0.12,
      },
    ];

    const anim = chip.animate(keyframes, {
      duration,
      easing: 'cubic-bezier(0.32, 0.06, 0.22, 1)',
      fill: 'forwards',
    });

    const ghostAnim = ghost.animate(
      [
        {
          transform: 'translate3d(0, 0, 0) scale(0.54)',
          opacity: 0.45,
        },
        {
          transform: `translate3d(${midX}px, ${midY}px, 0) scale(0.95) rotate(${tiltMid}deg)`,
          opacity: 0.38,
          offset: 0.52,
        },
        {
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.3) rotate(${tiltEnd}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: duration + 45,
        delay: 48,
        easing: 'cubic-bezier(0.32, 0.06, 0.22, 1)',
        fill: 'forwards',
      }
    );

    anim.onfinish = () => {
      chip.remove();
      pulseMotionClass(targetEl!, 'dp-target-catch', 560);
    };
    anim.oncancel = () => {
      chip.remove();
    };
    ghostAnim.onfinish = () => {
      ghost.remove();
    };
    ghostAnim.oncancel = () => {
      ghost.remove();
    };
  } else {
    chip.remove();
    ghost.remove();
    pulseMotionClass(targetEl, 'dp-target-catch', 560);
  }
}
