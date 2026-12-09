// "Our Wellness Programs" gliding carousel: liquid-glass cards that drift sideways in an
// endless loop. Smoothness rules:
//  - only transform is animated (GPU compositing), driven by one requestAnimationFrame loop;
//  - speed eases in and out (hover / focus / pause never stops it abruptly);
//  - drag or swipe with momentum (pointer events; vertical page scroll stays native);
//  - stops when off-screen or the tab is hidden; a pause button satisfies WCAG 2.2.2;
//  - prefers-reduced-motion: no auto-movement, a plain swipeable row instead.
import {
  Activity,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Flower2,
  HeartPulse,
  Pause,
  Play,
  Scale,
  Sprout,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  DURATIONS,
  MODE_FEATURES,
  PROGRAMS,
  formatINR,
  type ConsultMode,
  type Months,
  type Program,
} from "@/lib/programs-data";

const BASE_SPEED = 34; // px per second while gliding
const EASE = 2.4; // how fast speed eases toward its target (per second)

interface GlideState {
  x: number;
  v: number;
  hover: boolean;
  focus: boolean;
  drag: boolean;
  visible: boolean;
  paused: boolean;
  nudge: number;
  lastPX: number;
  lastPT: number;
  dragV: number;
  moved: number;
}

export function ProgramGlide({ id = "programs" }: { id?: string }) {
  const [mode, setMode] = useState<ConsultMode>("online");
  const [months, setMonths] = useState<Months>(3);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLDivElement>(null);
  const s = useRef<GlideState>({
    x: 0,
    v: -BASE_SPEED,
    hover: false,
    focus: false,
    drag: false,
    visible: true,
    paused: false,
    nudge: 0,
    lastPX: 0,
    lastPT: 0,
    dragV: 0,
    moved: 0,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    s.current.paused = paused;
  }, [paused]);

  // Main loop
  useEffect(() => {
    if (reduced) return;
    const vp = viewport.current,
      tr = track.current,
      set = firstSet.current;
    if (!vp || !tr || !set) return;

    let setWidth = 0,
      vpWidth = 0;
    let cards: { el: HTMLElement; center: number }[] = [];
    const measure = () => {
      const gap = parseFloat(getComputedStyle(tr).columnGap || "0") || 0;
      setWidth = set.offsetWidth + gap;
      vpWidth = vp.clientWidth;
      // .pg-track is the offsetParent of every .pg-slot (see CSS), so offsetLeft is track-relative
      cards = Array.from(tr.querySelectorAll<HTMLElement>("[data-pg-float]")).map((el) => {
        const slot = el.parentElement as HTMLElement;
        return { el, center: slot.offsetLeft + slot.offsetWidth / 2 };
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(vp);
    ro.observe(set);

    let raf = 0;
    let prev = performance.now();
    let onScreen = true;
    // Run the loop only while the carousel is on screen and the tab is visible.
    const sync = () => {
      const run = onScreen && document.visibilityState === "visible";
      s.current.visible = run;
      if (run && !raf) {
        prev = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const io = new IntersectionObserver(
      (es) => {
        onScreen = es[0]?.isIntersecting ?? true;
        sync();
      },
      { threshold: 0.05 },
    );
    const onVis = () => sync();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const st = s.current;
      if (!st.drag) {
        if (st.nudge !== 0) {
          const step = st.nudge * Math.min(1, dt * 7);
          st.x += step;
          st.nudge -= step;
          if (Math.abs(st.nudge) < 0.4) {
            st.x += st.nudge;
            st.nudge = 0;
          }
        }
        const target = st.hover || st.focus || st.paused || !st.visible ? 0 : -BASE_SPEED;
        st.v += (target - st.v) * Math.min(1, dt * EASE);
        st.x += st.v * dt;
      }
      if (setWidth > 0) {
        while (st.x <= -setWidth) st.x += setWidth;
        while (st.x > 0) st.x -= setWidth;
      }
      tr.style.transform = `translate3d(${st.x.toFixed(2)}px,0,0)`;

      // liquid wave: cards bob gently and swell a touch near the centre
      if (vpWidth > 0) {
        const t = now / 1000;
        for (const c of cards) {
          const cx = c.center + st.x;
          const d = (cx - vpWidth / 2) / vpWidth; // -0.5 .. 0.5 on screen
          if (cx < -400 || cx > vpWidth + 400) continue;
          const y = Math.sin((cx / vpWidth) * Math.PI * 1.6 + t * 0.9) * 7;
          const sc = 1.03 - Math.min(0.07, Math.abs(d) * 0.1);
          const ry = Math.max(-6, Math.min(6, d * -9));
          c.el.style.transform = `translate3d(0,${y.toFixed(2)}px,0) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    io.observe(vp);
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduced]);

  // Pointer: hover eases to a stop, drag scrubs with momentum
  const onPointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") s.current.hover = true;
  };
  const onPointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") s.current.hover = false;
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (reduced || e.button !== 0) return;
    const st = s.current;
    st.drag = true;
    st.moved = 0;
    st.dragV = 0;
    st.nudge = 0;
    st.lastPX = e.clientX;
    st.lastPT = performance.now();
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const st = s.current;
    if (!st.drag) return;
    const now = performance.now();
    const dx = e.clientX - st.lastPX;
    const dt = Math.max(1, now - st.lastPT) / 1000;
    st.x += dx;
    st.moved += Math.abs(dx);
    st.dragV = st.dragV * 0.6 + (dx / dt) * 0.4;
    st.lastPX = e.clientX;
    st.lastPT = now;
    if (st.moved > 6 && !viewport.current?.hasPointerCapture(e.pointerId)) {
      viewport.current?.setPointerCapture(e.pointerId);
    }
  };
  const endDrag = () => {
    const st = s.current;
    if (!st.drag) return;
    st.drag = false;
    st.v = Math.max(-1400, Math.min(1400, st.dragV));
  };
  // a drag must not count as a click on a card link
  const onClickCapture = (e: React.MouseEvent) => {
    if (s.current.moved > 6) {
      e.preventDefault();
      e.stopPropagation();
      s.current.moved = 0;
    }
  };

  const nudge = useCallback(
    (dir: 1 | -1) => {
      const card = track.current?.querySelector<HTMLElement>(".pg-card");
      const gap = track.current
        ? parseFloat(getComputedStyle(track.current).columnGap || "0") || 0
        : 0;
      const step = (card?.offsetWidth ?? 320) + gap;
      if (reduced) {
        viewport.current?.scrollBy({ left: dir * step, behavior: "smooth" });
        return;
      }
      s.current.nudge += -dir * step;
    },
    [reduced],
  );

  return (
    <section className="pg-section" id={id} aria-labelledby={`${id}-title`}>
      <div className="pg-blobs" aria-hidden="true">
        <span className="pg-blob pg-blob-1" />
        <span className="pg-blob pg-blob-2" />
        <span className="pg-blob pg-blob-3" />
      </div>

      <div className="pg-head">
        <p className="pg-eyebrow">Our wellness programs</p>
        <h2 id={`${id}-title`} className="pg-title">
          Five programs. <em>One plan made for you.</em>
        </h2>
        <p className="pg-lede">
          Choose how you want to meet us and for how long. Every program starts with an assessment
          and a plan built around your body, reports and routine.
        </p>

        <div className="pg-controls">
          <div className="pg-seg" role="radiogroup" aria-label="Consultation mode">
            <span
              className="pg-seg-thumb"
              style={{ transform: `translateX(${mode === "online" ? 0 : 100}%)` }}
              aria-hidden="true"
            />
            {(["online", "clinic"] as ConsultMode[]).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                className="pg-seg-btn"
                onClick={() => setMode(m)}
              >
                {MODE_FEATURES[m].label}
              </button>
            ))}
          </div>
          <div className="pg-seg pg-seg-3" role="radiogroup" aria-label="Program duration">
            <span
              className="pg-seg-thumb"
              style={{ transform: `translateX(${DURATIONS.indexOf(months) * 100}%)` }}
              aria-hidden="true"
            />
            {DURATIONS.map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={months === d}
                className="pg-seg-btn"
                onClick={() => setMonths(d)}
              >
                {d} {d === 1 ? "month" : "months"}
              </button>
            ))}
          </div>
        </div>
        <ul className="pg-mode-points" aria-label={`${MODE_FEATURES[mode].label} includes`}>
          {MODE_FEATURES[mode].points.map((p) => (
            <li key={p}>
              <Check aria-hidden="true" /> {p}
            </li>
          ))}
        </ul>
      </div>

      <div
        ref={viewport}
        className={`pg-viewport${reduced ? " is-static" : ""}`}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onFocus={() => {
          s.current.focus = true;
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) s.current.focus = false;
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Wellness programs"
      >
        <div ref={track} className="pg-track">
          <div ref={firstSet} className="pg-set">
            {PROGRAMS.map((p) => (
              <ProgramCard key={p.slug} p={p} mode={mode} months={months} />
            ))}
          </div>
          {!reduced && (
            <div className="pg-set" aria-hidden="true" inert>
              {PROGRAMS.map((p) => (
                <ProgramCard key={p.slug} p={p} mode={mode} months={months} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="pg-nav">
        <button
          type="button"
          className="pg-icon-btn"
          onClick={() => nudge(-1)}
          aria-label="Previous program"
        >
          <ChevronLeft />
        </button>
        {!reduced && (
          <button
            type="button"
            className="pg-icon-btn"
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? "Play carousel" : "Pause carousel"}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        )}
        <button
          type="button"
          className="pg-icon-btn"
          onClick={() => nudge(1)}
          aria-label="Next program"
        >
          <ChevronRight />
        </button>
      </div>
      <p className="pg-note">
        Prices shown for {MODE_FEATURES[mode].label.toLowerCase()} consultation. Taxes, if
        applicable, are shown at checkout.
      </p>
    </section>
  );
}

const ICONS: Record<string, typeof Sprout> = {
  "wellness-starter": Sprout,
  "weight-management": Scale,
  "womens-wellness": Flower2,
  "body-transformation": Activity,
  "clinical-wellness": HeartPulse,
};
const RECOMMENDED = "weight-management";

function ProgramCard({ p, mode, months }: { p: Program; mode: ConsultMode; months: Months }) {
  const price = p.prices[mode][months];
  const Icon = ICONS[p.slug] ?? Sprout;
  const shown = p.inclusions.slice(0, 4);
  const more = p.inclusions.length - shown.length;
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <div className="pg-slot">
      <article
        className={`pg-card${p.slug === RECOMMENDED ? " is-featured" : ""}`}
        data-pg-float
        onPointerMove={onMove}
      >
        <div className="pg-card-top">
          <span className="pg-icon">
            <Icon aria-hidden="true" />
          </span>
          {p.slug === RECOMMENDED ? (
            <span className="pg-badge">Recommended</span>
          ) : (
            <span className="pg-num">{p.number}</span>
          )}
        </div>
        <h3 className="pg-name">{p.name}</h3>
        <p className="pg-focus">{p.focus}</p>
        <p className="pg-tag">{p.tagline}</p>
        <div className="pg-price">
          <span className="pg-amount">{formatINR(price)}</span>
          <span className="pg-per">
            for {months} {months === 1 ? "month" : "months"}
            {months > 1 && <> · ≈ {formatINR(Math.round(price / months))}/month</>}
          </span>
        </div>
        <ul className="pg-list">
          {shown.map((i) => (
            <li key={i}>
              <Check aria-hidden="true" /> {i}
            </li>
          ))}
          {more > 0 && <li className="pg-more">+ {more} more included</li>}
        </ul>
        <a
          className={`wp-btn ${p.slug === RECOMMENDED ? "wp-btn-primary" : "wp-btn-secondary"} wp-btn-block pg-cta`}
          href="/book-appointment"
          draggable={false}
        >
          Start this program <ArrowUpRight aria-hidden="true" />
        </a>
      </article>
    </div>
  );
}
