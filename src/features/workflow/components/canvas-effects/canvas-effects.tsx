import { useEffect, useRef } from "react";
import { useStoreApi } from "@xyflow/react";
import { useWorkflowStore } from "../../store";
import { useCanvasEffectsStore } from "../../../settings/canvas-effects";
import "./canvas-effects.css";

// Must match the two <Background> dot layers in flow-editor.tsx.
const GAP_X = 24;
const GAP_Y = 26;
const DOT = 1.5;
const LAYER_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [6, 6],
  [18, 19],
];

// Same motion as the landing page (landing.js DotField): screen px and ms.
const LIFE_MS = 1300;
const SPEED = 0.34;
const BAND = 44;
const LEAN_RADIUS = 120;
const LEAN_PUSH = 8;
const GLOW_REACH = 72;
const GLOW_PERIOD_MS = 2400;

/** How lit a dot is: 0 outside the ring, up to 1 on the fresh crest. */
export function rippleStrength(distance: number, age: number): number {
  if (age >= LIFE_MS) return 0;
  const band = 1 - Math.abs(distance - age * SPEED) / BAND;
  return band > 0 ? band * (1 - age / LIFE_MS) : 0;
}

/** Glow around a step: full at its edge, gone GLOW_REACH px out. */
export function glowStrength(distanceToEdge: number): number {
  return Math.max(0, 1 - distanceToEdge / GLOW_REACH);
}

type Tone = "accent" | "danger";
type Ripple = { x: number; y: number; t: number; tone: Tone };
type Lit = { x: number; y: number; k: number; tone: Tone; inLean: boolean };

/**
 * Background motion for the workflow canvas: waves when steps finish or fail,
 * a glow around running steps, and dots that lean away from the pointer. Each
 * effect follows its toggle in Settings → General → Canvas effects.
 */
export function CanvasEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flow = useStoreApi();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const host = flow.getState().domNode;
    if (!canvas || !ctx || !host) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const enabled = () => useCanvasEffectsStore.getState().effects;
    let ripples: Ripple[] = [];
    let pointer: { x: number; y: number } | null = null;
    let raf = 0;

    const runningRects = () => {
      if (!enabled().runningGlow) return [];
      // A failed or cancelled run can leave a step marked running.
      if (useWorkflowStore.getState().activeRun?.status !== "running") return [];
      const { nodeLookup } = flow.getState();
      return Object.entries(useWorkflowStore.getState().stepStatuses)
        .filter(([, status]) => status === "running")
        .flatMap(([id]) => {
          const node = nodeLookup.get(id);
          if (!node) return [];
          const { x, y } = node.internals.positionAbsolute;
          return [{ x, y, w: node.measured.width ?? 0, h: node.measured.height ?? 0 }];
        });
    };

    const frame = (now: number) => {
      raf = 0;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ripples = ripples.filter((r) => now - r.t < LIFE_MS);

      const [tx, ty, zoom] = flow.getState().transform;
      const gx = GAP_X * zoom;
      const gy = GAP_Y * zoom;
      const lit = new Map<string, Lit>();

      // Calls back for every grid dot inside a screen-space box.
      const eachDot = (
        left: number,
        top: number,
        right: number,
        bottom: number,
        visit: (key: string, x: number, y: number) => void,
      ) => {
        LAYER_OFFSETS.forEach(([ox, oy], layer) => {
          const x0 = (DOT / 2 - ox) * zoom + tx;
          const y0 = (DOT / 2 - oy) * zoom + ty;
          const i0 = Math.ceil((Math.max(left, 0) - x0) / gx);
          const j0 = Math.ceil((Math.max(top, 0) - y0) / gy);
          for (let j = j0; y0 + j * gy <= Math.min(bottom, h); j++) {
            for (let i = i0; x0 + i * gx <= Math.min(right, w); i++) {
              visit(`${layer}:${i}:${j}`, x0 + i * gx, y0 + j * gy);
            }
          }
        });
      };
      const light = (key: string, x: number, y: number, k: number, tone: Tone) => {
        const prev = lit.get(key);
        if (!prev) lit.set(key, { x, y, k, tone, inLean: false });
        else if (k > prev.k) Object.assign(prev, { k, tone });
      };

      for (const r of ripples) {
        const age = now - r.t;
        const cx = r.x * zoom + tx;
        const cy = r.y * zoom + ty;
        const reach = age * SPEED + BAND;
        eachDot(cx - reach, cy - reach, cx + reach, cy + reach, (key, x, y) => {
          const k = rippleStrength(Math.hypot(x - cx, y - cy), age);
          if (k > 0.02) light(key, x, y, k, r.tone);
        });
      }

      const running = runningRects();
      const breath = 0.45 + 0.2 * Math.sin((now / GLOW_PERIOD_MS) * Math.PI * 2);
      for (const n of running) {
        const left = n.x * zoom + tx;
        const top = n.y * zoom + ty;
        const right = left + n.w * zoom;
        const bottom = top + n.h * zoom;
        eachDot(left - GLOW_REACH, top - GLOW_REACH, right + GLOW_REACH, bottom + GLOW_REACH, (key, x, y) => {
          const dx = Math.max(left - x, 0, x - right);
          const dy = Math.max(top - y, 0, y - bottom);
          const k = glowStrength(Math.hypot(dx, dy)) * breath;
          if (k > 0.02) light(key, x, y, k, "accent");
        });
      }

      // The real dots under the pointer are masked out (canvas-effects.css),
      // so every dot in the circle is redrawn here, pushed outward.
      if (pointer && enabled().pointerLean) {
        const { x: px, y: py } = pointer;
        eachDot(px - LEAN_RADIUS, py - LEAN_RADIUS, px + LEAN_RADIUS, py + LEAN_RADIUS, (key, x, y) => {
          const d = Math.hypot(x - px, y - py);
          if (d >= LEAN_RADIUS) return;
          const k = 1 - d / LEAN_RADIUS;
          const push = (k * LEAN_PUSH) / (d || 1);
          const dot = lit.get(key);
          const moved = { x: x + (x - px) * push, y: y + (y - py) * push };
          if (dot) Object.assign(dot, moved, { inLean: true, k: Math.max(dot.k, k) });
          else lit.set(key, { ...moved, k, tone: "accent", inLean: true });
        });
      }

      const css = getComputedStyle(canvas);
      const colors: Record<Tone | "dot", string> = {
        accent: css.getPropertyValue("--accent"),
        danger: css.getPropertyValue("--danger"),
        dot: css.getPropertyValue("--canvas-dot"),
      };
      const base = (DOT / 2) * zoom;
      for (const dot of lit.values()) {
        const hot = dot.k > 0.02;
        ctx.globalAlpha = hot ? 0.25 + dot.k * 0.75 : 1;
        ctx.fillStyle = hot ? colors[dot.tone] : colors.dot;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, hot ? base + dot.k * 1.5 : base, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // ponytail: keeps redrawing every frame while a step runs (for the
      // glow's breathing); cheap since it only touches dots near running steps.
      if (ripples.length || running.length) schedule();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const ripple = (nodeId: string, tone: Tone) => {
      const node = flow.getState().nodeLookup.get(nodeId);
      if (!node) return;
      const { x, y } = node.internals.positionAbsolute;
      ripples.push({
        x: x + (node.measured.width ?? 0) / 2,
        y: y + (node.measured.height ?? 0) / 2,
        t: performance.now(),
        tone,
      });
      schedule();
    };

    const setLeanMask = () => {
      const on = Boolean(pointer) && enabled().pointerLean;
      host.classList.toggle("has-dot-lean", on);
      if (on && pointer) {
        host.style.setProperty("--dot-lean-x", `${pointer.x}px`);
        host.style.setProperty("--dot-lean-y", `${pointer.y}px`);
        host.style.setProperty("--dot-lean-radius", `${LEAN_RADIUS}px`);
      }
    };
    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      setLeanMask();
      schedule();
    };
    const onPointerLeave = () => {
      pointer = null;
      setLeanMask();
      schedule();
    };
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);

    let prev = useWorkflowStore.getState();
    const unsubscribeRuns = useWorkflowStore.subscribe((state) => {
      const before = prev;
      prev = state;
      // Switching workflows swaps in finished statuses; nothing just finished.
      if (state.activeWorkflowId !== before.activeWorkflowId) return schedule();
      if (state.stepStatuses === before.stepStatuses) return;
      const { stepWave, failWave } = enabled();
      for (const [id, status] of Object.entries(state.stepStatuses)) {
        if (status === before.stepStatuses[id]) continue;
        if (status === "completed" && stepWave) ripple(id, "accent");
        if (status === "failed" && failWave) ripple(id, "danger");
      }
      schedule();
    });
    // Panning or zooming moves the grid under the pointer and the glow.
    const unsubscribeFlow = flow.subscribe((state, before) => {
      if (state.transform !== before.transform) schedule();
    });
    const unsubscribeSettings = useCanvasEffectsStore.subscribe(() => {
      setLeanMask();
      schedule();
    });
    schedule();

    return () => {
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.classList.remove("has-dot-lean");
      unsubscribeRuns();
      unsubscribeFlow();
      unsubscribeSettings();
      cancelAnimationFrame(raf);
    };
  }, [flow]);

  return (
    <canvas
      ref={canvasRef}
      className="canvas-effects react-flow__background react-flow__container"
      aria-hidden="true"
    />
  );
}
