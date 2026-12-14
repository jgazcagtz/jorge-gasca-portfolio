"use client";

import { useEffect } from "react";
import styles from "./scroll-fx.module.css";

/**
 * Scroll FX controller — drives every scroll-linked effect on the home page.
 *
 * One rAF loop, read phase then write phase, transform/opacity only. Effects
 * are opt-in through `data-fx` attributes rendered by the home page. With JS
 * disabled or `prefers-reduced-motion: reduce` the class `fx-enhanced` is
 * never added, so the page stays exactly as the static markup defines it.
 *
 * The loop parks itself once scrolling stops and the velocity skew has
 * settled; scroll/resize/layout-size listeners wake it again, so an idle tab
 * runs zero rAF work.
 */

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Smooth remap of p from range [a, b] to [0, 1]. */
const seg = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)));

type Tracked = {
  key:
    | "hero"
    | "track"
    | "scenes"
    | "meter"
    | "finale"
    | "contact"
    | "work"
    | "experience"
    | "automation";
  el: HTMLElement;
  /**
   * pin = progress across a tall sticky stage (its height minus the viewport);
   * exit = progress while the element itself scrolls out of the viewport —
   *   used for the hero, whose height tracks the viewport (its `height - vh`
   *   pin range would collapse to zero), so its real range is its own height;
   * enter = progress from entering the bottom of the viewport.
   */
  kind: "pin" | "exit" | "enter";
  p: number;
  /** Elements whose compositor layers are held only while 0 < p < 1. */
  live: boolean;
};

/* ---------------------------------------------------------------------------
 * JG monogram morph — letterforms → circuit → iris. Each part is an SVG
 * primitive moved through keyframe states; values are lerped per frame.
 * ------------------------------------------------------------------------- */

type PartName = "barJ" | "footJ" | "arcG" | "barG";

type PartState = {
  x: number;
  y: number;
  r: number;
  sx: number;
  sy: number;
  o: number;
  /** visible dash length for the G arc (others ignore it). */
  dash: number;
};

const LETTERS: Record<PartName, PartState> = {
  barJ: { x: 96, y: 120, r: 0, sx: 1, sy: 1, o: 1, dash: 0 },
  footJ: { x: 56, y: 168, r: 0, sx: 1, sy: 1, o: 1, dash: 0 },
  arcG: { x: 232, y: 120, r: 118, sx: 1, sy: 1, o: 1, dash: 318 },
  barG: { x: 232, y: 120, r: 0, sx: 1, sy: 1, o: 1, dash: 0 },
};

const CIRCUIT: Record<PartName, PartState> = {
  barJ: { x: 180, y: 58, r: 90, sx: 2.55, sy: 0.6, o: 1, dash: 0 },
  footJ: { x: 296, y: 184, r: 0, sx: 0.85, sy: 0.85, o: 1, dash: 0 },
  arcG: { x: 180, y: 132, r: 0, sx: 1, sy: 1, o: 1, dash: 402 },
  barG: { x: 180, y: 132, r: 45, sx: 0.5, sy: 0.5, o: 1, dash: 0 },
};

const IRIS: Record<PartName, PartState> = {
  barJ: { x: 180, y: 58, r: 90, sx: 2.55, sy: 0.6, o: 0.1, dash: 0 },
  footJ: { x: 296, y: 184, r: 0, sx: 0.25, sy: 0.25, o: 0, dash: 0 },
  arcG: { x: 180, y: 120, r: 0, sx: 1.4, sy: 1.4, o: 1, dash: 402 },
  barG: { x: 180, y: 132, r: 45, sx: 0.15, sy: 0.15, o: 0, dash: 0 },
};

const PART_NAMES: PartName[] = ["barJ", "footJ", "arcG", "barG"];

const ARC_CIRCUMFERENCE = 2 * Math.PI * 64;

function lerpState(a: PartState, b: PartState, t: number): PartState {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    r: lerp(a.r, b.r, t),
    sx: lerp(a.sx, b.sx, t),
    sy: lerp(a.sy, b.sy, t),
    o: lerp(a.o, b.o, t),
    dash: lerp(a.dash, b.dash, t),
  };
}

/** Monogram parts resolved once; per-frame morphing writes styles directly. */
type MorphParts = Array<{ name: PartName; el: SVGGraphicsElement }>;

function collectMorphParts(root: HTMLElement): MorphParts {
  return PART_NAMES.flatMap((name) => {
    const el = root.querySelector<SVGGraphicsElement>(`[data-part="${name}"]`);
    return el ? [{ name, el }] : [];
  });
}

function renderMorph(parts: MorphParts, pinP: number) {
  const t1 = seg(pinP, 0.16, 0.58);
  const t2 = seg(pinP, 0.58, 0.82);
  for (const { name, el } of parts) {
    const state =
      t2 > 0
        ? lerpState(CIRCUIT[name], IRIS[name], t2)
        : lerpState(LETTERS[name], CIRCUIT[name], t1);
    el.style.transform = `translate(${state.x.toFixed(2)}px, ${state.y.toFixed(
      2,
    )}px) rotate(${state.r.toFixed(2)}deg) scale(${state.sx.toFixed(3)}, ${state.sy.toFixed(3)})`;
    el.style.opacity = state.o.toFixed(3);
    if (name === "arcG") {
      el.style.strokeDasharray = `${state.dash.toFixed(1)} ${(
        ARC_CIRCUMFERENCE + 84 - state.dash
      ).toFixed(1)}`;
    }
  }
}

function meterState(p: number) {
  if (p < 0.02) return "idle";
  if (p < 0.34) return "q1";
  if (p < 0.66) return "q2";
  if (p < 0.94) return "q3";
  return "full";
}

const FINALE_VARS = [
  "--fx-fa",
  "--fx-fe",
  "--fx-wa",
  "--fx-we",
  "--fx-mi",
  "--fx-mo",
  "--fx-flood",
] as const;

export function ScrollFxController() {
  useEffect(() => {
    const root = document.documentElement;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    /** Enables the enhanced layer; returns its full teardown. */
    const startFx = () => {
        if (
          motionQuery.matches ||
          !document.querySelector("[data-fx]")
        ) {
          return () => {};
        }

        root.classList.add("fx-enhanced");

      const byKey = new Map<Tracked["key"], HTMLElement>();
      for (const el of document.querySelectorAll<HTMLElement>("[data-fx]")) {
        const key = el.dataset.fx as Tracked["key"];
        if (
          [
            "hero",
            "track",
            "scenes",
            "meter",
            "finale",
            "contact",
            "work",
            "experience",
            "automation",
          ].includes(key)
        ) {
          byKey.set(key, el);
        }
      }

      const tracked: Tracked[] = [];
      const pinKeys = ["track", "scenes", "finale"] as const;
      const exitKeys = ["hero"] as const;
      const liveKeys = ["hero", "track", "finale"] as const;
      for (const [key, el] of byKey) {
        tracked.push({
          key,
          el,
          kind: (pinKeys as readonly string[]).includes(key)
            ? "pin"
            : (exitKeys as readonly string[]).includes(key)
              ? "exit"
              : "enter",
          p: -1,
          live: false,
        });
      }

      const scenesEl = byKey.get("scenes");
      const steps = scenesEl
        ? Array.from(
            scenesEl.querySelectorAll<HTMLElement>("[data-fx-steps] > li"),
          )
        : [];
      const sceneFrames = scenesEl
        ? Array.from(
            scenesEl.querySelectorAll<HTMLElement>(
              "[data-fx-scene-stage] [data-scene]",
            ),
          )
        : [];
      const trackEl = byKey.get("track");
      const morphParts = byKey.has("finale")
        ? collectMorphParts(byKey.get("finale")!)
        : [];

      /* -------------------------------------------------------------------------
       * Keyboard focus bring-into-view. The work track is a transformed strip
       * inside an overflow: clip sticky viewport, so the browser cannot scroll
       * a tabbed card into view on its own. On focusin we read fresh geometry
       * (no caches), solve the pin progress that shows the focused card fully,
       * and jump there instantly — no smooth animation, no hijack: wheel,
       * touch, pointer, or scroll keys immediately hand control back.
       * ---------------------------------------------------------------------- */

      const workViewport = trackEl?.querySelector<HTMLElement>(
        `:scope > .${styles.workViewport}`,
      );
      const trackStrip = workViewport?.querySelector<HTMLElement>(
        `:scope > .${styles.signatureTrack}`,
      );
      const widthQuery = window.matchMedia("(min-width: 901px)");

      type FocusSession = {
        card: HTMLElement | null;
        /** The focused link itself — the lift keeps *it* in view, since the
         * card can be taller than the usable viewport on short laptops. */
        link: HTMLElement | null;
        targetY: number;
        /** Re-assert the target scroll position until it is reached. */
        enforceY: boolean;
        /** User input (wheel/touch/pointer/scroll keys) released the page. */
        liberated: boolean;
        active: boolean;
        deadline: number;
      };
      const session: FocusSession = {
        card: null,
        link: null,
        targetY: 0,
        enforceY: false,
        liberated: false,
        active: false,
        deadline: 0,
      };
      let settledFrames = 0;

      const endSession = () => {
        session.active = false;
        session.card = null;
        session.link = null;
        session.enforceY = false;
        settledFrames = 0;
        // The lift intentionally persists: it is keyed to article:focus-within
        // and must hold for as long as focus stays inside that card, or the
        // corrected position would revert right after the session settles.
      };

      /** Clears the lift once focus has left the strip entirely. */
      const clearFocusLift = () => {
        trackStrip?.style.removeProperty("--fx-focus-lift");
      };

      /** Keeps the focused link fully inside the pinned viewport with a
       * transform-only lift on its card (no layout reflow): clear of the
       * sticky header at the top, clear of the fold at the bottom. The card
       * itself can be taller than the usable viewport on short laptops — the
       * contract is that every focused link stays visible and usable.
       * Measures the un-lifted position (subtracting the applied transform)
       * so repeated calls converge instead of oscillating. */
      const updateFocusLift = () => {
        if (!trackStrip || !session.link) return;
        const headerHeight =
          Number.parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--header-height",
            ),
          ) || 0;
        const vh = window.innerHeight;
        const applied =
          Number.parseFloat(
            trackStrip.style.getPropertyValue("--fx-focus-lift"),
          ) || 0;
        const rect = session.link.getBoundingClientRect();
        const top = rect.top - applied;
        const bottom = rect.bottom - applied;
        const headerClearance = headerHeight + 24;
        // The lift must land within [min, max] for the link to clear both
        // edges; pick the bound closest to the current lift (minimal move).
        const min = headerClearance - top;
        const max = vh - bottom;
        const lift = min > max ? min : Math.min(max, Math.max(min, applied));
        if (lift !== applied) {
          trackStrip.style.setProperty("--fx-focus-lift", `${lift.toFixed(1)}px`);
        }
      };

      /** Instant page scroll that bypasses the CSS `scroll-behavior: smooth`
       * for this operation only. Keyboard correction must land at once. */
      const instantScrollTo = (y: number) => {
        const html = document.documentElement;
        const previous = html.style.scrollBehavior;
        html.style.scrollBehavior = "auto";
        window.scrollTo(0, y);
        html.style.scrollBehavior = previous;
      };

      /** Undo the horizontal drift the browser's own focus scrolling induces
       * on html/body (overflow-x: hidden scroll containers); the clipped
       * viewport itself is never a scroll container but is reset defensively. */
      const resetHorizontalDrift = () => {
        const html = document.documentElement;
        const body = document.body;
        if (html.scrollLeft !== 0) html.scrollLeft = 0;
        if (body && body.scrollLeft !== 0) body.scrollLeft = 0;
        if (workViewport && workViewport.scrollLeft !== 0) {
          workViewport.scrollLeft = 0;
        }
      };

      /** The work track pins below the sticky site header, so its sticky range
       * starts at the header's height rather than at the viewport top. */
      const trackPin = (stageRect: DOMRect) => {
        const offset =
          Number.parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--header-height",
            ),
          ) || 0;
        return {
          offset,
          range: Math.max(1, stageRect.height - window.innerHeight + offset),
        };
      };

      /** Reads fresh rects and returns the document scroll position that shows
       * the focused card fully inside the pinned viewport — or null when it is
       * already visible. Geometry is computed per call; nothing is cached. */
      const computeTargetY = (card: HTMLElement): number | null => {
        if (!trackEl || !workViewport || !trackStrip) return null;
        const vh = window.innerHeight;
        const stageRect = trackEl.getBoundingClientRect();
        const { offset: pinOffset, range: pinRange } = trackPin(stageRect);
        const y = window.scrollY;
        const p = clamp((pinOffset - stageRect.top) / pinRange);
        const trackRect = trackStrip.getBoundingClientRect();
        const viewportRect = workViewport.getBoundingClientRect();
        const shift = workViewport.clientWidth - trackRect.width;
        if (shift >= -1) return null; // track fits; nothing to correct
        const trackLeft0 = trackRect.left - p * shift;
        const cardRect = card.getBoundingClientRect();
        // The visible band, in client coordinates: the pinned viewport's box
        // minus the track's own horizontal padding (read, not assumed).
        const trackStyle = getComputedStyle(trackStrip);
        const leftBound =
          viewportRect.left + (Number.parseFloat(trackStyle.paddingLeft) || 0);
        const rightBound =
          viewportRect.right - (Number.parseFloat(trackStyle.paddingRight) || 0);
        if (
          cardRect.left >= leftBound - 1 &&
          cardRect.right <= rightBound + 1 &&
          cardRect.top >= pinOffset - 1 &&
          cardRect.bottom <= vh + 1
        ) {
          return null; // already fully visible
        }
        const anchor = trackLeft0 + (cardRect.left - trackRect.left);
        const cardWidth = cardRect.width;
        // cardScreenLeft(p) = anchor + p * shift, decreasing in p (shift < 0).
        const pMin = (rightBound - cardWidth - anchor) / shift;
        const pMax = (leftBound - anchor) / shift;
        let pTarget: number;
        if (pMin <= pMax) {
          // Minimal movement: clamp current progress into the visible band.
          pTarget = clamp(p, pMin, pMax);
        } else {
          // Card wider than the visible span: center it instead of clipping.
          pTarget =
            (leftBound + (rightBound - leftBound - cardWidth) / 2 - anchor) /
            shift;
        }
        return stageRect.top - pinOffset + y + clamp(pTarget) * pinRange;
      };

      /** Per-frame correction while a focus session is live. Returns true
       * while the parked loop must stay awake. */
      const runFocusCorrection = (): boolean => {
        if (!session.active) return false;
        if (!widthQuery.matches || !session.card?.isConnected) {
          endSession();
          return false;
        }
        resetHorizontalDrift();
        const now = performance.now();
        const freshTarget = computeTargetY(session.card);
        if (freshTarget !== null) {
          // Dynamic resize or layout shifts mid-focus: retarget from fresh
          // geometry unless the user has taken over.
          if (!session.liberated && now <= session.deadline) {
            session.targetY = freshTarget;
            session.enforceY = true;
          }
        }
        const settled =
          !session.enforceY ||
          Math.abs(window.scrollY - session.targetY) < 1.5;
        if (freshTarget === null && settled) {
          settledFrames += 1;
        } else {
          settledFrames = 0;
        }
        if (session.enforceY && !settled && now <= session.deadline) {
          instantScrollTo(session.targetY);
        }
        updateFocusLift();
        if (now > session.deadline) session.enforceY = false;
        if (settledFrames >= 2 || now > session.deadline + 250) {
          endSession();
          return false;
        }
        return true;
      };

      let lastY = window.scrollY;
      let vel = 0;
      let lastProgress = -1;
      let lastVeln = 0;
      let lastStep = -1;
      let lastMeterState = "";
      let raf = 0;
      let running = false;

      let previousFrame: number | undefined;
      const write = (now: number) => {
        /* ---- read phase ---- */
        const vh = window.innerHeight;
        const maxScroll = Math.max(1, root.scrollHeight - vh);
        const y = window.scrollY;
        const progress = clamp(y / maxScroll);
        const dy = y - lastY;
        lastY = y;
        // Measure velocity in 60 Hz frame units; decay in elapsed time so a
        // slow frame rate cannot leave the pinned row skewed for seconds.
        const framesElapsed = previousFrame === undefined ? 1 : Math.max(0.01, (now - previousFrame) * 0.06);
        previousFrame = now;
        vel += (dy / framesElapsed - vel) * (1 - 0.86 ** framesElapsed);

        const frames = tracked.map((t) => ({
          t,
          rect: t.el.getBoundingClientRect(),
        }));

        /* ---- write phase ---- */
        let dirty = dy !== 0;

        if (Math.abs(progress - lastProgress) > 0.0004) {
          lastProgress = progress;
          dirty = true;
          root.style.setProperty("--fx-progress", progress.toFixed(4));
        }

        // Velocity skew decays on its own cadence, independent of whether the
        // track's progress is still moving (a clamped pin must not freeze skew).
        // Below ~0.2% the skew is imperceptible — snap to zero so it fully settles.
        const veln = Math.abs(vel / 46) < 0.002 ? 0 : clamp(vel / 46, -1, 1);
        if (trackEl && Math.abs(veln - lastVeln) > 0.0004) {
          lastVeln = veln;
          dirty = true;
          trackEl.style.setProperty("--fx-veln", veln.toFixed(4));
        }

        for (const { t, rect } of frames) {
          // The track pins below the sticky header; the other pinned stages
          // pin at the viewport top.
          const pinOffset =
            t.kind === "pin" && t.key === "track" ? trackPin(rect).offset : 0;
          const range =
            t.kind === "pin"
              ? Math.max(1, rect.height - vh + pinOffset)
              : t.kind === "exit"
                ? Math.max(1, rect.height)
                : Math.max(1, vh * 0.9 + rect.height);
          const p =
            t.kind === "enter"
              ? clamp((vh - rect.top) / range)
              : clamp((pinOffset - rect.top) / range);
          if (Math.abs(p - t.p) < 0.0006) continue;
          t.p = p;
          dirty = true;
          t.el.style.setProperty("--fx-p", p.toFixed(4));

          // Hold compositor layers only while the choreography is mid-flight;
          // past either end the element releases them (data-fx-live in CSS).
          if ((liveKeys as readonly string[]).includes(t.key)) {
            const live = p > 0 && p < 1;
            if (live !== t.live) {
              t.live = live;
              t.el.toggleAttribute("data-fx-live", live);
            }
          }

          if (t.key === "scenes" && steps.length > 0) {
            const step = Math.min(
              steps.length,
              Math.max(1, Math.floor(p * steps.length) + 1),
            );
            if (step !== lastStep) {
              lastStep = step;
              t.el.setAttribute("data-fx-step", String(step));
              steps.forEach((li, index) =>
                li.toggleAttribute("data-active", index === step - 1),
              );
              sceneFrames.forEach((scene) =>
                scene.toggleAttribute(
                  "data-active",
                  Number(scene.dataset.scene) === step,
                ),
              );
            }
          }

          if (t.key === "meter") {
            const fill = seg(p, 0.08, 0.62);
            t.el.style.setProperty("--fx-meter", fill.toFixed(4));
            const state = meterState(fill);
            if (state !== lastMeterState) {
              lastMeterState = state;
              t.el.setAttribute("data-fx-state", state);
            }
          }

          if (t.key === "finale") {
            const set = (name: string, value: number) =>
              t.el.style.setProperty(name, value.toFixed(4));
            set("--fx-fa", seg(p, 0.02, 0.3));
            set("--fx-fe", seg(p, 0.38, 0.82));
            set("--fx-wa", seg(p, 0.12, 0.55));
            set("--fx-we", seg(p, 0.6, 0.88));
            set("--fx-mi", seg(p, 0.16, 0.5));
            set("--fx-mo", seg(p, 0.78, 0.98));
            set("--fx-flood", seg(p, 0.86, 1));
            if (morphParts.length > 0 && rect.bottom > -vh && rect.top < vh * 2) {
              renderMorph(morphParts, p);
            }
          }
        }

        // Keyboard focus correction rides the same parked loop; it may keep
        // the loop awake briefly to absorb the browser's own focus scrolling.
        if (runFocusCorrection()) dirty = true;

        // Park the loop once every input has settled; listeners wake it.
        if (dirty || Math.abs(vel) >= 0.092) {
          raf = requestAnimationFrame(write);
        } else {
          running = false;
        }
      };

      const wake = () => {
        if (running) return;
        running = true;
        previousFrame = undefined;
        raf = requestAnimationFrame(write);
      };

      wake();

      // Body-height changes (images, accordions, deferred sections) can move
      // tracked elements without a scroll event — watch the layout too.
      const layoutObserver = new ResizeObserver(wake);
      layoutObserver.observe(document.body);

      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("resize", wake);
      window.addEventListener("pageshow", wake);

      const onFocusIn = (event: FocusEvent) => {
        if (!widthQuery.matches) return;
        const target = event.target;
        if (!(target instanceof HTMLElement) || !trackStrip) return;
        const card = target.closest<HTMLElement>("article");
        if (!card || !trackStrip.contains(target)) return;
        session.card = card;
        session.link = target;
        session.liberated = false;
        session.active = true;
        session.deadline = performance.now() + 1600;
        settledFrames = 0;
        resetHorizontalDrift();
        const targetY = computeTargetY(card);
        if (targetY !== null) {
          session.targetY = targetY;
          session.enforceY = true;
          // Land immediately, synchronously with the focus event; the session
          // then absorbs the browser's own post-focus smooth scrolling.
          instantScrollTo(targetY);
        } else {
          // No correction needed; hold briefly to reset any horizontal drift
          // the browser's focus pass may still induce.
          session.targetY = window.scrollY;
          session.enforceY = false;
          session.deadline = performance.now() + 400;
        }
        updateFocusLift();
        wake();
      };

      const onFocusOut = (event: FocusEvent) => {
        const next = event.relatedTarget;
        if (next instanceof Node && trackStrip?.contains(next)) return;
        // Focus left the track: release control and clear the card lift so
        // the browser's native return to before/after the stage happens
        // untouched.
        endSession();
        clearFocusLift();
      };

      /** A resize mid-focus restarts the correction with fresh geometry —
       * no focusin fires when only the viewport changes. */
      const onViewportResize = () => {
        if (!widthQuery.matches || !trackStrip) return;
        const active = document.activeElement;
        if (!(active instanceof HTMLElement) || !trackStrip.contains(active)) {
          return;
        }
        const card = active.closest<HTMLElement>("article");
        if (!card) return;
        session.card = card;
        session.link = active;
        session.liberated = false;
        session.active = true;
        session.deadline = performance.now() + 1200;
        settledFrames = 0;
        resetHorizontalDrift();
        const targetY = computeTargetY(card);
        if (targetY !== null) {
          session.targetY = targetY;
          session.enforceY = true;
          instantScrollTo(targetY);
        } else {
          session.targetY = window.scrollY;
          session.enforceY = false;
        }
        updateFocusLift();
        wake();
      };

      const liberateSession = () => {
        if (!session.active) return;
        session.liberated = true;
        session.enforceY = false;
        session.deadline = Math.min(session.deadline, performance.now());
      };

      const onScrollKeys = (event: KeyboardEvent) => {
        if (
          event.key !== "Tab" &&
          [
            "PageUp",
            "PageDown",
            "Home",
            "End",
            "ArrowUp",
            "ArrowDown",
            "ArrowLeft",
            "ArrowRight",
            " ",
          ].includes(event.key)
        ) {
          liberateSession();
        }
      };

      if (trackStrip && workViewport) {
        trackStrip.addEventListener("focusin", onFocusIn);
        trackStrip.addEventListener("focusout", onFocusOut);
        window.addEventListener("resize", onViewportResize);
        window.addEventListener("wheel", liberateSession, { passive: true });
        window.addEventListener("touchstart", liberateSession, {
          passive: true,
        });
        window.addEventListener("pointerdown", liberateSession);
        window.addEventListener("keydown", onScrollKeys);
      }

      return () => {
        cancelAnimationFrame(raf);
        layoutObserver.disconnect();
        window.removeEventListener("scroll", wake);
        window.removeEventListener("resize", onViewportResize);
        window.removeEventListener("resize", wake);
        window.removeEventListener("pageshow", wake);
        if (trackStrip && workViewport) {
          trackStrip.removeEventListener("focusin", onFocusIn);
          trackStrip.removeEventListener("focusout", onFocusOut);
          window.removeEventListener("wheel", liberateSession);
          window.removeEventListener("touchstart", liberateSession);
          window.removeEventListener("pointerdown", liberateSession);
          window.removeEventListener("keydown", onScrollKeys);
        }
        clearFocusLift();
        endSession();
        root.classList.remove("fx-enhanced");
        root.style.removeProperty("--fx-progress");
        // Drop every trace of the enhanced layer so toggling reduced motion
        // never leaves half-driven vars or attributes behind.
        for (const t of tracked) {
          t.el.style.removeProperty("--fx-p");
          t.el.removeAttribute("data-fx-live");
          t.el.removeAttribute("data-fx-step");
          t.el.removeAttribute("data-fx-state");
          t.el.style.removeProperty("--fx-meter");
          if (t.key === "track") t.el.style.removeProperty("--fx-veln");
          if (t.key === "finale") {
            for (const name of FINALE_VARS) t.el.style.removeProperty(name);
          }
        }
        steps.forEach((li) => li.removeAttribute("data-active"));
        sceneFrames.forEach((scene) => scene.removeAttribute("data-active"));
      };
    };

    // Reduced-motion can change mid-session: stop (and fully reset) or
    // restart the enhanced layer to match. Cleanups are idempotent.
    let stopFx = startFx();
    const onMotionChange = (event: MediaQueryListEvent) => {
      stopFx();
      stopFx = event.matches ? () => {} : startFx();
    };
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      stopFx();
    };
  }, []);

  return (
    <div className={styles.progressRail} aria-hidden="true">
      <span className={styles.progressFill} />
    </div>
  );
}
