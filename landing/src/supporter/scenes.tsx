/* The pinned, scroll scrubbed scenes of the Supporter page. Each scene reads its
   own scroll progress (0 → 1) and maps it onto transform and opacity only.
   Under reduced motion every scene renders its finished state, unpinned. */
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  cubicBezier,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  CalendarDots,
  Code,
  DownloadSimple,
  FileArrowDown,
  HandHeart,
  Infinity as InfinityIcon,
  Moon,
  Play,
  Robot,
  Sun,
  TextAlignLeft,
  WebhooksLogo,
  type Icon,
} from "@phosphor-icons/react";

export const EASE = [0.22, 1, 0.36, 1] as const;
export const ease = cubicBezier(...EASE);

/** Scroll progress of a section from its top hitting the viewport top to its bottom hitting the viewport bottom. */
function usePinned<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return [ref, scrollYProgress] as const;
}

/** Fades and lifts something in over [from, to] of a progress value. */
function useRise(p: MotionValue<number>, from: number, to: number, distance = 32) {
  return {
    opacity: useTransform(p, [from, to], [0, 1], { ease }),
    y: useTransform(p, [from, to], [distance, 0], { ease }),
  };
}

const accent = (name: string) => ({ "--node-accent": `var(--node-accent-${name})` }) as CSSProperties;

/* ------------------------------------------------------------------ */
/* 1. Pinned scrub story: a night with a supporter licence             */
/* ------------------------------------------------------------------ */

const NIGHT = [
  { at: "23:40", text: "You leave Alfred in the menu bar and go to bed." },
  { at: "02:00", text: "The schedule fires on time. Nobody presses run." },
  { at: "02:03", text: "Claude Code works through the new issues while the house is quiet." },
  { at: "07:00", text: "The summary is waiting before your coffee is." },
];

// geometry: deterministic star field, percent positions inside the canvas
const STARS = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  top: (i * 53) % 100,
  size: i % 3 === 0 ? 3 : 2,
}));

const pad = (n: number) => String(n).padStart(2, "0");

export function NightStory() {
  const reduce = useReducedMotion();
  const [ref, p] = usePinned<HTMLElement>();
  const [step, setStep] = useState(reduce ? 3 : 0);
  useMotionValueEvent(p, "change", (v) => setStep(Math.min(3, Math.floor(v * 4))));

  // The clock runs from 23:00 to 07:00 across the scene.
  const clock = useTransform(p, (v) => {
    const m = (23 * 60 + Math.round(v * 480)) % 1440;
    return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  });
  const hourHand = useTransform(p, [0, 1], [330, 570]);
  const minuteHand = useTransform(p, [0, 1], [0, 2880]);
  const tilt = useTransform(p, [0, 0.2], [40, 0], { ease });
  const sway = useTransform(p, [0, 1], [-10, 10]);
  const night = useTransform(p, [0, 0.12, 0.8, 0.95], [0, 1, 1, 0]);
  const moonY = useTransform(p, [0, 0.85], [0, 120]);
  const sunY = useTransform(p, [0.8, 1], [120, 0], { ease });
  const sunOpacity = useTransform(p, [0.8, 1], [0, 1]);
  const wire1 = useTransform(p, [0.25, 0.35], [0, 1], { ease });
  const wire2 = useTransform(p, [0.7, 0.8], [0, 1], { ease });
  const n1 = useRise(p, 0.02, 0.1, 64);
  const n2 = useRise(p, 0.07, 0.15, 64);
  const n3 = useRise(p, 0.12, 0.2, 64);

  const agentState = step >= 3 ? "done" : step === 2 ? "running" : undefined;
  const agentStatus = step >= 3 ? "Done in 4m 12s" : step === 2 ? "Running" : step === 1 ? "Starting" : "Waiting";

  return (
    <section ref={ref} className={`sp-night ${reduce ? "is-static" : ""}`} aria-labelledby="night-title">
      <div className="sp-sticky">
        <div className="container sp-night-grid">
          <div className="sp-night-copy">
            <p className="caption-1 muted">A night with a supporter licence</p>
            <h2 id="night-title" className="heading-2">Alfred works the night shift</h2>
            <div className="sp-clock" aria-hidden="true">
              <svg className="sp-dial" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="46" />
                {Array.from({ length: 12 }, (_, i) => (
                  <line key={i} x1="50" y1="8" x2="50" y2={i % 3 ? "12" : "16"} transform={`rotate(${i * 30} 50 50)`} />
                ))}
                <motion.line className="sp-hand-h" x1="50" y1="50" x2="50" y2="26" style={{ rotate: reduce ? 210 : hourHand, originX: 0.5, originY: 1 }} />
                <motion.line className="sp-hand-m" x1="50" y1="50" x2="50" y2="16" style={{ rotate: reduce ? 0 : minuteHand, originX: 0.5, originY: 1 }} />
              </svg>
              <motion.span className="sp-clock-time">{reduce ? "07:00" : clock}</motion.span>
            </div>
            <ol className="sp-captions">
              {NIGHT.map((c, i) => (
                <NightCaption key={c.at} p={p} index={i} reduce={!!reduce} {...c} />
              ))}
            </ol>
          </div>

          <motion.div className="sp-canvas" style={reduce ? undefined : { rotateX: tilt, rotateY: sway }}>
            <motion.div className="sp-sky" style={reduce ? undefined : { opacity: night }} aria-hidden="true">
              {STARS.map((s, i) => (
                <i key={i} style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${(i % 7) * 300}ms` }} />
              ))}
            </motion.div>
            <motion.span className="sp-moon" style={reduce ? { opacity: 0 } : { y: moonY, opacity: night }} aria-hidden="true">
              <Moon size={28} weight="fill" />
            </motion.span>
            <motion.span className="sp-sun" style={reduce ? undefined : { y: sunY, opacity: sunOpacity }} aria-hidden="true">
              <Sun size={28} weight="fill" />
            </motion.span>

            <div className="sp-flow">
              <FlowNode
                style={reduce ? undefined : n1}
                accentName="input"
                icon={CalendarDots}
                title="Schedule"
                body="Every night at 02:00"
                status={step >= 1 ? "Fired at 02:00" : "Next run 02:00"}
                state={step >= 1 ? "done" : undefined}
                handles="out"
              />
              <Wire progress={reduce ? 1 : wire1} />
              <FlowNode
                style={reduce ? undefined : n2}
                accentName="agent"
                icon={Robot}
                title="Claude Code"
                body="Triage new GitHub issues"
                status={agentStatus}
                state={agentState}
                handles="both"
              />
              <Wire progress={reduce ? 1 : wire2} />
              <FlowNode
                style={reduce ? undefined : n3}
                accentName="output"
                icon={TextAlignLeft}
                title="Output"
                body="Morning summary"
                status={step >= 3 ? "Ready, 6 issues sorted" : "Waiting"}
                state={step >= 3 ? "done" : undefined}
                handles="in"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function NightCaption({ p, index, at, text, reduce }: { p: MotionValue<number>; index: number; at: string; text: string; reduce: boolean }) {
  const start = index / 4;
  const end = (index + 1) / 4;
  const last = index === NIGHT.length - 1;
  const opacity = useTransform(p, last ? [start, start + 0.06] : [start, start + 0.06, end - 0.06, end], last ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(p, last ? [start, start + 0.06] : [start, start + 0.06, end - 0.06, end], last ? [40, 0] : [40, 0, 0, -40], { ease });
  return (
    <motion.li className="sp-caption" style={reduce ? undefined : { opacity, y }}>
      <span className="title-4 sp-caption-time">{at}</span>
      <span className="heading-5">{text}</span>
    </motion.li>
  );
}

type FlowNodeProps = {
  style?: Record<string, MotionValue<number>>;
  accentName: string;
  icon: Icon;
  title: string;
  body: string;
  status: string;
  state?: "running" | "done";
  handles: "in" | "out" | "both";
};

function FlowNode({ style, accentName, icon: NodeIcon, title, body, status, state, handles }: FlowNodeProps) {
  return (
    <motion.div className={`sp-node ${state ? `is-${state}` : ""}`} style={style}>
      <div className="wf-node" style={accent(accentName)}>
        {handles !== "out" && <i className="wf-handle in" />}
        {handles !== "in" && <i className="wf-handle out" />}
        <div className="wf-node-header">
          <span className="wf-node-title-icon">
            <NodeIcon size={16} weight="bold" />
          </span>
          <span className="wf-node-title">{title}</span>
        </div>
        <div className="sp-node-content">
          <p className="wf-node-body">{body}</p>
          <p className="wf-node-status" aria-live="polite">{status}</p>
        </div>
      </div>
    </motion.div>
  );
}

function Wire({ progress }: { progress: MotionValue<number> | number }) {
  return (
    <span className="sp-wire" aria-hidden="true">
      <motion.i style={{ "--p": progress } as unknown as CSSProperties} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Tagline reveal: words light up one at a time in reading order    */
/* ------------------------------------------------------------------ */

const TAGLINE = [
  ["Alfred", "stays", "free", "for", "everyone"],
  ["because", "supporters", "pay", "once."],
];
const TAGLINE_COUNT = TAGLINE.flat().length;

export function Tagline() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.85", "end 0.4"] });
  let index = 0;
  return (
    <section ref={ref} className="tagline container sp-tagline" aria-label="Why the licence exists">
      <p className="tagline-text">
        {TAGLINE.map((line, l) => (
          <span key={l}>
            {line.map((word) => {
              const i = index++;
              return (
                <Word key={i} p={p} from={i / TAGLINE_COUNT} to={(i + 1) / TAGLINE_COUNT} reduce={!!reduce}>
                  {word}
                </Word>
              );
            })}
          </span>
        ))}
      </p>
    </section>
  );
}

function Word({ p, from, to, reduce, children }: { p: MotionValue<number>; from: number; to: number; reduce: boolean; children: string }) {
  const opacity = useTransform(p, [from, to], [0.3, 1], { ease });
  const y = useTransform(p, [from, to], [24, 0], { ease });
  const scale = useTransform(p, [from, to], [0.92, 1], { ease });
  return (
    <>
      <motion.span className="sp-word" style={reduce ? undefined : { opacity, y, scale }}>
        {children}
      </motion.span>{" "}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Horizontal track: what the licence turns on                      */
/* ------------------------------------------------------------------ */

const PERKS: { icon: Icon; accentName: string; title: string; body: string; code: string }[] = [
  {
    icon: CalendarDots,
    accentName: "input",
    title: "Schedules",
    body: "Run a workflow every weekday at 07:00, every hour, or on any cron expression. If Alfred was closed when a run was due, that schedule catches up on open, skips it, or asks you.",
    code: "0 7 * * 1-5",
  },
  {
    icon: FileArrowDown,
    accentName: "file-inject",
    title: "File triggers",
    body: "Point a workflow at a folder. When a file in it changes, the workflow starts on its own.",
    code: "~/Inbox/invoices",
  },
  {
    icon: WebhooksLogo,
    accentName: "http",
    title: "Webhooks",
    body: "Start a workflow with a POST from a script, a build or another tool on your machine. The listener binds to 127.0.0.1 only and rejects a missing or wrong token.",
    code: "POST 127.0.0.1:8787/hooks/<id>",
  },
  {
    icon: InfinityIcon,
    accentName: "memory",
    title: "Never expires",
    body: "You pay once. The licence key carries no expiry date, so schedules and triggers stay on for good.",
    code: "expires: never",
  },
  {
    icon: HandHeart,
    accentName: "notify",
    title: "Keeps Alfred free",
    body: "Official installers stay free and public for everyone. Your payment funds the time that keeps new versions coming.",
    code: "GPL 3.0 or later",
  },
];

export function PerksTrack() {
  const reduce = useReducedMotion();
  const [ref, p] = usePinned<HTMLElement>();
  const trackRef = useRef<HTMLDivElement>(null);
  const distance = useMotionValue(0);
  const [height, setHeight] = useState<string>();

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || reduce) return;
    const measure = () => {
      const d = Math.max(0, track.scrollWidth - track.clientWidth);
      distance.set(d);
      setHeight(`calc(100vh + ${Math.round(d * 1.2)}px)`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [distance, reduce]);

  const x = useTransform(() => -p.get() * distance.get());
  const bar = useTransform(p, [0, 1], [0, 1]);

  return (
    <section ref={ref} id="perks" className={`sp-perks ${reduce ? "is-static" : ""}`} style={{ height: reduce ? undefined : height }} aria-labelledby="perks-title">
      <div className="sp-sticky">
        <div className="container sp-perks-head">
          <h2 id="perks-title" className="heading-2">What the licence turns on</h2>
          <p className="body-3 muted">Three ways for a workflow to start without you, in every official build, for good.</p>
          <span className="sp-bar" aria-hidden="true">
            <motion.i style={{ scaleX: reduce ? 1 : bar }} />
          </span>
        </div>
        <motion.div ref={trackRef} className="sp-track" style={reduce ? undefined : { x }}>
          {PERKS.map((perk, i) => (
            <PerkPanel key={perk.title} p={p} center={i / (PERKS.length - 1)} reduce={!!reduce} index={i} {...perk} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function PerkPanel({
  p,
  center,
  reduce,
  index,
  icon: PerkIcon,
  accentName,
  title,
  body,
  code,
}: (typeof PERKS)[number] & { p: MotionValue<number>; center: number; reduce: boolean; index: number }) {
  // Keyframe offsets must stay inside 0 to 1 (Motion hands these to the browser's
  // scroll timeline), so the window is clipped at the ends and its values follow.
  const range = [...new Set([Math.max(0, center - 0.4), center, Math.min(1, center + 0.4)])];
  const d = range.map((x) => (x - center) / 0.4);
  const rotateY = useTransform(p, range, d.map((v) => -32 * v));
  const scale = useTransform(p, range, d.map((v) => 1 - 0.14 * Math.abs(v)));
  const opacity = useTransform(p, range, d.map((v) => 1 - 0.55 * Math.abs(v)));
  const iconRotate = useTransform(p, range, d.map((v) => 90 * v));
  return (
    <motion.article className="sp-panel" style={reduce ? accent(accentName) : { ...accent(accentName), rotateY, scale, opacity }}>
      <span className="sp-panel-index caption-4 muted">
        {pad(index + 1)} / {pad(PERKS.length)}
      </span>
      <motion.span className="sp-panel-icon" style={reduce ? undefined : { rotate: iconRotate }}>
        <PerkIcon size={32} weight="duotone" />
      </motion.span>
      <h3 className="heading-3">{title}</h3>
      <p className="body-3 muted">{body}</p>
      <code className="sp-panel-code">{code}</code>
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Depth: what stays free flies in from far away                    */
/* ------------------------------------------------------------------ */

const FREE: { icon: Icon; title: string; body: string }[] = [
  { icon: DownloadSimple, title: "Downloads", body: "Official installers for macOS, Windows and Linux stay free and public." },
  { icon: Play, title: "Manual runs", body: "Build any workflow and run it by hand in every build, licence or not." },
  { icon: Code, title: "Source builds", body: "Compile Alfred yourself and schedules and triggers are on from the start." },
];

export function FreeDepth() {
  const reduce = useReducedMotion();
  const [ref, p] = usePinned<HTMLElement>();
  const headScale = useTransform(p, [0, 0.25], [1.6, 1], { ease });
  const headOpacity = useTransform(p, [0, 0.12], [0, 1]);
  const note = useRise(p, 0.85, 0.95);
  return (
    <section ref={ref} className={`sp-free ${reduce ? "is-static" : ""}`} aria-labelledby="free-title">
      <div className="sp-sticky">
        <div className="container sp-free-inner">
          <motion.h2 id="free-title" className="heading-2 sp-free-title" style={reduce ? undefined : { scale: headScale, opacity: headOpacity }}>
            Nobody is ever
            <br />
            required to pay
          </motion.h2>
          <div className="sp-free-stage">
            {FREE.map((item, i) => (
              <DepthCard key={item.title} p={p} index={i} reduce={!!reduce} {...item} />
            ))}
          </div>
          <motion.p className="body-3 muted sp-free-note" style={reduce ? undefined : note}>
            The licence adds schedules and triggers to official builds. Everything else is the same app for everyone.
          </motion.p>
        </div>
      </div>
    </section>
  );
}

function DepthCard({ p, index, reduce, icon: CardIcon, title, body }: (typeof FREE)[number] & { p: MotionValue<number>; index: number; reduce: boolean }) {
  const from = 0.15 + index * 0.2;
  const to = from + 0.25;
  const z = useTransform(p, [from, to], [-1400, 0], { ease });
  const rotateX = useTransform(p, [from, to], [70, 0], { ease });
  const rotateZ = useTransform(p, [from, to], [(index - 1) * 24, 0], { ease });
  const opacity = useTransform(p, [from, from + 0.08], [0, 1]);
  return (
    <motion.article className="card sp-depth-card" style={reduce ? undefined : { z, rotateX, rotateZ, opacity }}>
      <span className="sp-depth-icon">
        <CardIcon size={24} weight="bold" />
      </span>
      <h3 className="heading-5">{title}</h3>
      <p className="body-6 muted">{body}</p>
    </motion.article>
  );
}
