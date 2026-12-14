import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowRight, CalendarDots, FileArrowDown, Key, Lightning, Plus, ShoppingBag, WebhooksLogo, type Icon } from "@phosphor-icons/react";
import { EASE, ease, FreeDepth, NightStory, PerksTrack, Tagline } from "./scenes";

/* Facts nobody has approved yet stay as marked placeholders (docs/release-todo.md).
   Fill these two in and every button on the page goes live. */
const PRICE = "{{price}}";
const CHECKOUT_URL = "{{checkout_url}}";
const checkoutReady = !CHECKOUT_URL.startsWith("{{");

const TIE = "/assets/brand/alfred-bow-tie.svg";
const accent = (name: string) => ({ "--node-accent": `var(--node-accent-${name})` }) as CSSProperties;

export function SupporterPage() {
  return (
    <>
      <ScrollProgress />
      <a className="skip-link button-sm" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <NightStory />
        <Tagline />
        <PerksTrack />
        <FreeDepth />
        <How />
        <Faq />
        <Final />
      </main>
      <Footer />
    </>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return <motion.div className="sp-progress" style={{ scaleX }} aria-hidden="true" />;
}

function CheckoutButton() {
  if (!checkoutReady) {
    return (
      <span className="btn btn-primary button-md sp-cta" aria-disabled="true" title="The checkout link is not set yet">
        Become a supporter
      </span>
    );
  }
  return (
    <a className="btn btn-primary button-md sp-cta" href={CHECKOUT_URL}>
      Become a supporter
      <ArrowRight size={18} weight="bold" />
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

const LINKS = [
  ["#perks", "What it unlocks"],
  ["#how", "How it works"],
  ["#faq", "FAQ"],
] as const;

function Nav() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      root.style.colorScheme = next;
      try {
        localStorage.setItem("alfred:theme", next);
      } catch {
        /* private mode: the choice lasts for this visit only */
      }
    };
    if (document.startViewTransition && !reduce) document.startViewTransition(apply);
    else apply();
  };

  return (
    <>
      <header className="nav-wrap">
        <nav className="nav" aria-label="Main">
          <a className="brand" href="/" aria-label="Alfred home page">
            <img className="brand-tie" src={TIE} alt="" width="28" height="12" draggable="false" />
            <span className="title-3">Alfred</span>
          </a>
          <div className="nav-links">
            <a className="nav-link title-4" href="#top" aria-current="page">
              Supporter
            </a>
            {LINKS.map(([href, label]) => (
              <a key={href} className="nav-link title-4" href={href}>
                {label}
              </a>
            ))}
          </div>
          <button className="icon-btn theme-btn" type="button" aria-label="Switch colour theme" title="Switch colour theme" onClick={toggleTheme}>
            <svg className="theme-sun" width="18" height="18" viewBox="0 0 256 256" aria-hidden="true">
              <path fill="currentColor" d="M120 40V16a8 8 0 0 1 16 0v24a8 8 0 0 1-16 0Zm72 88a64 64 0 1 1-64-64 64.07 64.07 0 0 1 64 64Zm-16 0a48 48 0 1 0-48 48 48.05 48.05 0 0 0 48-48ZM58.34 69.66a8 8 0 0 0 11.32-11.32l-16-16a8 8 0 0 0-11.32 11.32Zm0 116.68-16 16a8 8 0 0 0 11.32 11.32l16-16a8 8 0 0 0-11.32-11.32ZM192 72a8 8 0 0 0 5.66-2.34l16-16a8 8 0 0 0-11.32-11.32l-16 16A8 8 0 0 0 192 72Zm5.66 114.34a8 8 0 0 0-11.32 11.32l16 16a8 8 0 0 0 11.32-11.32ZM48 128a8 8 0 0 0-8-8H16a8 8 0 0 0 0 16h24a8 8 0 0 0 8-8Zm80 80a8 8 0 0 0-8 8v24a8 8 0 0 0 16 0v-24a8 8 0 0 0-8-8Zm112-88h-24a8 8 0 0 0 0 16h24a8 8 0 0 0 0-16Z" />
            </svg>
            <svg className="theme-moon" width="18" height="18" viewBox="0 0 256 256" aria-hidden="true">
              <path fill="currentColor" d="M233.54 142.23a8 8 0 0 0-8-2 88.08 88.08 0 0 1-109.8-109.8 8 8 0 0 0-10-10 104.84 104.84 0 0 0-52.91 37A104 104 0 0 0 136 224a103.09 103.09 0 0 0 62.52-20.88 104.84 104.84 0 0 0 37-52.91 8 8 0 0 0-1.98-7.98Zm-44.64 48.11A88 88 0 0 1 65.66 67.11a89 89 0 0 1 31.4-26A106 106 0 0 0 96 56a104.11 104.11 0 0 0 104 104 106 106 0 0 0 14.92-1.06 89 89 0 0 1-26.02 31.4Z" />
            </svg>
          </button>
          {checkoutReady && (
            <a className="btn btn-primary btn-small button-sm" href={CHECKOUT_URL}>
              Become a supporter
            </a>
          )}
          <button
            className="icon-btn menu-btn"
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="menu-lines" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </nav>
      </header>
      {open && (
        <div id="mobile-menu" className="mobile-menu">
          <a className="heading-4" href="/">
            Home
          </a>
          {LINKS.map(([href, label]) => (
            <a key={href} className="heading-4" href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Hero: split headline flies apart, a 3D stack of triggers fans out   */
/* ------------------------------------------------------------------ */

const TRIGGERS: { icon: Icon; accentName: string; title: string; body: string; status: string }[] = [
  { icon: CalendarDots, accentName: "input", title: "Schedule", body: "Weekdays at 07:00", status: "Next run tomorrow 07:00" },
  { icon: FileArrowDown, accentName: "file-inject", title: "File change", body: "~/Inbox/invoices", status: "Watching the folder" },
  { icon: WebhooksLogo, accentName: "http", title: "Webhook", body: "POST /hooks/release", status: "Listening on 127.0.0.1" },
];

function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const leftX = useTransform(p, [0, 1], ["0%", "-40%"]);
  const rightX = useTransform(p, [0, 1], ["0%", "40%"]);
  const lift = useTransform(p, [0, 1], [0, -120]);
  const fade = useTransform(p, [0, 0.6], [1, 0]);

  // Pointer tilt on the trigger stack, eased through springs.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const tiltX = useSpring(useTransform(py, [-0.5, 0.5], [14, -14]), { stiffness: 120, damping: 18 });
  const tiltY = useSpring(useTransform(px, [-0.5, 0.5], [-18, 18]), { stiffness: 120, damping: 18 });
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onPointerLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <section id="top" ref={ref} className="container sp-hero">
      <motion.div className="sp-hero-copy" style={reduce ? undefined : { y: lift, opacity: fade }}>
        <h1 className="hero-title">
          <motion.span className="sp-hero-line" style={reduce ? undefined : { x: leftX }}>
            <span className="hero-line">Let Alfred start the work.</span>
          </motion.span>
          <motion.span className="sp-hero-line" style={reduce ? undefined : { x: rightX }}>
            <span className="hero-line">Keep it free for everyone.</span>
          </motion.span>
        </h1>
        <p className="body-3 hero-sub">
          The Alfred Supporter licence turns on schedules, file triggers and webhooks in the official builds. You pay once, it never expires, and it funds
          the open source app everyone downloads for free.
        </p>
        <div className="hero-cta">
          <CheckoutButton />
          <p className="caption-2 muted">{PRICE}, paid once. Checkout and receipts by Polar.</p>
        </div>
        <ul className="sp-chips" aria-label="Licence terms">
          {["Paid once", "No expiry", "macOS, Windows and Linux"].map((chip, i) => (
            <motion.li
              key={chip}
              className="caption-4"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.45 + i * 0.06 }}
            >
              {chip}
            </motion.li>
          ))}
        </ul>
      </motion.div>

      <div className="sp-stage" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} aria-hidden="true">
        <motion.div className="sp-stack" style={reduce ? undefined : { rotateX: tiltX, rotateY: tiltY }}>
          {TRIGGERS.map((t, i) => (
            <StackCard key={t.title} p={p} index={i} reduce={!!reduce} {...t} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function StackCard({
  p,
  index,
  reduce,
  icon: CardIcon,
  accentName,
  title,
  body,
  status,
}: (typeof TRIGGERS)[number] & { p: MotionValue<number>; index: number; reduce: boolean }) {
  const offset = index - 1;
  const x = useTransform(p, [0, 0.8], [offset * 28, offset * 260], { ease });
  const y = useTransform(p, [0, 0.8], [offset * 96, offset * 40], { ease });
  const z = useTransform(p, [0, 0.8], [-index * 60, 200 - index * 120], { ease });
  const rotateZ = useTransform(p, [0, 0.8], [offset * -4, offset * 18], { ease });
  const opacity = useTransform(p, [0.45, 0.85], [1, 0]);
  return (
    <motion.div className={`sp-stack-card ${index === 0 ? "is-running" : ""}`} style={reduce ? { y: offset * 96 } : { x, y, z, rotateZ, opacity }}>
      <motion.div
        className="wf-node"
        style={accent(accentName)}
        initial={reduce ? false : { opacity: 0, rotateX: 60, scale: 0.8 }}
        animate={{ opacity: 1, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.2 + index * 0.12 }}
      >
        <div className="wf-node-header">
          <span className="wf-node-title-icon">
            <CardIcon size={16} weight="bold" />
          </span>
          <span className="wf-node-title">{title}</span>
        </div>
        <div className="sp-node-content">
          <p className="wf-node-body">{body}</p>
          <p className="wf-node-status">{status}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* How it works                                                        */
/* ------------------------------------------------------------------ */

const STEPS: { icon: Icon; accentName: string; title: string; body: string }[] = [
  { icon: ShoppingBag, accentName: "input", title: "Buy the licence", body: `Checkout runs on Polar. Pay ${PRICE} once and you get a licence key.` },
  { icon: Key, accentName: "agent", title: "Paste the key into Alfred", body: "Open the licence settings, paste the key and activate it. Alfred checks it with Polar." },
  {
    icon: Lightning,
    accentName: "output",
    title: "Add a schedule or trigger",
    body: "Open any workflow and add a schedule, a watched folder or a webhook. It runs while Alfred is open, even from the tray or menu bar.",
  },
];

function How() {
  const [inView, setInView] = useState(false);
  const reduce = useReducedMotion();
  return (
    <section id="how" className="section container" aria-labelledby="how-title">
      <motion.h2
        id="how-title"
        className="heading-2 section-title"
        initial={reduce ? false : { opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        Running in three steps
      </motion.h2>
      <motion.ol className="steps" onViewportEnter={() => setInView(true)} viewport={{ once: true, amount: 0.3 }}>
        {STEPS.map(({ icon: StepIcon, accentName, title, body }, i) => (
          <motion.li
            key={title}
            className={`step wf-node ${inView ? "is-in" : ""}`}
            style={accent(accentName)}
            initial={reduce ? false : { opacity: 0, y: 48, rotateX: 25 }}
            animate={inView ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
            transition={{ duration: 0.7, ease: EASE, delay: i * 0.15 }}
          >
            {i > 0 && <i className="wf-handle in" />}
            {i < STEPS.length - 1 && <i className="wf-handle out" />}
            <div className="wf-node-header">
              <span className="wf-node-title-icon">
                <StepIcon size={16} weight="bold" />
              </span>
              <span className="wf-node-title">Step {i + 1}</span>
            </div>
            <div className="step-body">
              <h3 className="heading-6">{title}</h3>
              <p className="body-6 muted">{body}</p>
            </div>
          </motion.li>
        ))}
      </motion.ol>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

const FAQ = [
  ["Do I have to buy this to use Alfred?", "No. Official builds and source builds are free, and nobody is ever required to pay. Manual runs work in every build."],
  ["What exactly does the licence turn on?", "Schedules, file triggers and webhooks in official builds. Everything else in Alfred is the same with or without it."],
  ["Does it expire?", "No. You pay once, the key has no expiry date, and the perks are permanent."],
  [
    "Do schedules run while Alfred is closed?",
    "No. Schedules, file triggers and webhooks run while Alfred is open, including in the tray or menu bar. For a run that was due while it was closed, each schedule follows its own choice: catch up on open, skip the run, or ask you.",
  ],
  ["I build Alfred from source. Do I need it?", "No. A build you compile yourself has every feature on, permanently. Buying a licence anyway is a direct way to fund the project."],
  ["Can I move my licence to a new computer?", "Yes. Deactivate it on the old machine from Alfred's licence settings, then activate the same key on the new one."],
  ["Who handles the payment?", "Polar runs the checkout and sends your receipt. You can manage billing and find your key in the Polar customer portal."],
  ["Does it cover my AI provider costs?", "No. Alfred launches the CLIs you already use. What Claude, OpenAI or another provider charges stays between you and them."],
] as const;

function Faq() {
  const reduce = useReducedMotion();
  return (
    <section id="faq" className="section container faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="heading-2 section-title">
        Questions you may have
      </h2>
      <motion.div
        className="faq-list"
        initial={reduce ? false : { opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {FAQ.map(([q, a]) => (
          <details key={q}>
            <summary className="title-3">
              {q}
              <Plus size={16} weight="bold" aria-hidden="true" />
            </summary>
            <p className="body-6 muted">{a}</p>
          </details>
        ))}
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Final call to action: the bow tie spins in, words drop into place   */
/* ------------------------------------------------------------------ */

const FINAL_LINES = [
  ["Alfred", "is", "free."],
  ["You", "can", "help", "keep", "it", "that", "way."],
];
const FINAL_COUNT = FINAL_LINES.flat().length;

function Final() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const tieScale = useTransform(p, [0, 0.45], [0.15, 1], { ease });
  const tieRotate = useTransform(p, [0, 0.45], [-720, 0], { ease });
  const tieOpacity = useTransform(p, [0, 0.1], [0, 1]);
  const ctaOpacity = useTransform(p, [0.75, 0.88], [0, 1]);
  const ctaY = useTransform(p, [0.75, 0.88], [32, 0], { ease });
  let index = 0;

  return (
    <section ref={ref} className={`sp-final ${reduce ? "is-static" : ""}`} aria-labelledby="final-title">
      <div className="sp-sticky">
        <div className="container sp-final-inner">
          <motion.img
            className="sp-final-tie"
            src={TIE}
            alt=""
            draggable="false"
            style={reduce ? undefined : { scale: tieScale, rotate: tieRotate, opacity: tieOpacity }}
          />
          <h2 id="final-title" className="heading-1 sp-final-title">
            {FINAL_LINES.map((line, l) => (
              <span key={l} className="sp-final-line">
                {line.map((word) => {
                  const i = index++;
                  return (
                    <DropWord key={i} p={p} from={0.4 + (i / FINAL_COUNT) * 0.32} reduce={!!reduce}>
                      {word}
                    </DropWord>
                  );
                })}
              </span>
            ))}
          </h2>
          <motion.div className="sp-final-cta" style={reduce ? undefined : { opacity: ctaOpacity, y: ctaY }}>
            <CheckoutButton />
            <p className="caption-2 muted">{PRICE}, paid once. No expiry. Nobody is ever required to pay.</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function DropWord({ p, from, reduce, children }: { p: MotionValue<number>; from: number; reduce: boolean; children: string }) {
  const y = useTransform(p, [from, from + 0.08], ["110%", "0%"], { ease });
  const rotate = useTransform(p, [from, from + 0.08], [12, 0], { ease });
  return (
    <>
      <span className="sp-mask">
        <motion.span className="sp-drop" style={reduce ? undefined : { y, rotate }}>
          {children}
        </motion.span>
      </span>{" "}
    </>
  );
}

function Footer() {
  return (
    <footer className="footer container">
      <div className="footer-brand">
        <img src={TIE} alt="" width="28" height="12" />
        <span className="caption-2 muted">Copyright 2026 nirzhuk. GPL 3.0 or later. Provider fees are separate.</span>
      </div>
      <nav className="footer-links" aria-label="Footer">
        <a className="caption-2" href="/">
          Home
        </a>
        <a className="caption-2" href="https://github.com/Nirzhuk/alfred">
          Source
        </a>
        <a className="caption-2" href="https://github.com/Nirzhuk/alfred/releases">
          Releases
        </a>
        <a className="caption-2" href="https://github.com/Nirzhuk/alfred/blob/main/docs/install.md">
          Docs
        </a>
        <a className="caption-2" href="https://github.com/Nirzhuk/alfred/blob/main/LICENSE">
          Licence
        </a>
        <a className="caption-2" href="https://github.com/Nirzhuk/alfred/blob/main/SECURITY.md">
          Security
        </a>
      </nav>
    </footer>
  );
}
