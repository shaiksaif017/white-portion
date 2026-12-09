import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BODY_PATH, ORGANS } from "./hero-organs";

/**
 * Home hero: copy on the left, a floating anatomy on the right.
 *
 * A gold outline of a body sits in the centre. Seven line-art organs fly out of it
 * to their places around it and keep drifting, each labelled with the conditions our
 * programs support (thyroid, heart, liver, gut, kidneys, pancreas, ovaries). A
 * highlight moves from organ to organ; on small screens only the highlighted organ's
 * label shows, in a caption under the figure.
 *
 * Pure SVG + CSS (no WebGL), so it paints with the page. The cycle runs only while
 * the hero is on screen and the tab is visible. Reduced motion: everything static,
 * all labels shown, no cycling.
 */

const HEAD = [<>Your Health.</>, <>Your Potential.</>, <em key="r">Redefined.</em>];
const CYCLE_MS = 2600;

// body figure (100 x 200) drawn into the square at this scale and offset
const BODY_SCALE = 0.46;
const BODY_X = 50 - 50 * BODY_SCALE;
const BODY_Y = 4;

export function CinematicHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.classList.add("is-live");
    if (reduced) {
      section.classList.add("is-still");
      return;
    }

    let timer = 0;
    let visible = true;
    const play = () => {
      if (timer || !visible || document.hidden) return;
      timer = window.setInterval(() => setActive((i) => (i + 1) % ORGANS.length), CYCLE_MS);
    };
    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
    };
    const io = new IntersectionObserver((es) => {
      visible = es[0]?.isIntersecting ?? true;
      if (visible) play();
      else stop();
    });
    io.observe(section);
    const onVis = () => (document.hidden ? stop() : play());
    document.addEventListener("visibilitychange", onVis);

    // gentle parallax: organs lean toward the pointer by their depth
    let raf = 0;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = section.getBoundingClientRect();
        section.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        section.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    section.addEventListener("pointermove", onPointer, { passive: true });
    play();

    return () => {
      stop();
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      section.removeEventListener("pointermove", onPointer);
    };
  }, []);

  const current = ORGANS[active] ?? ORGANS[0]!;

  const lineStyle = (i: number) => ({ "--i": i }) as CSSProperties;

  return (
    <section ref={sectionRef} className="ch" id="home" aria-labelledby="ch-title">
      <div className="ch-stage">
        <div className="ch-grid-bg" aria-hidden="true" />
        <div className="ch-aurora" aria-hidden="true" />

        <div className="wp-container ch-layout">
          <div className="ch-copy">
            <p className="ch-brand">
              <span aria-hidden="true" />
              Clinical nutrition · Hyderabad &amp; online
            </p>
            <h1 id="ch-title" className="ch-title">
              {HEAD.map((l, i) => (
                <span className="ch-line" style={lineStyle(i)} key={i}>
                  <span>{l}</span>
                </span>
              ))}
            </h1>
            <p className="ch-text">
              Science-led nutrition and personalised wellness programs, built around your body, your
              reports and the life you actually live.
            </p>
            <div className="ch-actions">
              <Link to="/book-appointment" className="wp-btn wp-btn-primary">
                Book a consultation <ArrowUpRight aria-hidden="true" />
              </Link>
              <a href="#programs" className="ch-link">
                Explore programs <ArrowRight aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="ch-visual">
            <div className="ho" aria-hidden="true">
              <svg className="ho-map" viewBox="0 0 100 100" preserveAspectRatio="none">
                <g
                  className="ho-body"
                  transform={`translate(${BODY_X} ${BODY_Y}) scale(${BODY_SCALE})`}
                >
                  <circle cx="50" cy="18" r="11" />
                  <path d={BODY_PATH} />
                </g>
                {ORGANS.map((o, i) => (
                  <g key={o.id} className={`ho-link${i === active ? " is-on" : ""}`}>
                    <line x1={o.bx} y1={o.by} x2={o.x} y2={o.y} />
                    <circle className="ho-pin" cx={o.bx} cy={o.by} r="0.9" />
                  </g>
                ))}
              </svg>

              {ORGANS.map((o, i) => (
                <div
                  key={o.id}
                  className={`ho-organ${i === active ? " is-on" : ""}`}
                  style={
                    {
                      "--x": o.x,
                      "--y": o.y,
                      "--dx": o.bx - o.x,
                      "--dy": o.by - o.y,
                      "--d": o.depth,
                      "--i": i,
                    } as CSSProperties
                  }
                >
                  <div className="ho-float">
                    <svg className="ho-art" viewBox="0 0 100 100">
                      {o.art}
                    </svg>
                    <p className="ho-label">
                      <b>{o.name}</b>
                      <span>{o.conditions}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <p className="ho-caption" aria-hidden="true" key={current.id}>
              <b>{current.name}</b> {current.conditions}
            </p>
            <p className="sr-only">
              Our programs support{" "}
              {ORGANS.map(
                (o) => `${o.name.toLowerCase()}: ${o.conditions.replace(/ · /g, ", ")}`,
              ).join("; ")}
              .
            </p>
          </div>
        </div>

        <div className="ch-cue" aria-hidden="true">
          <span>Scroll</span>
          <i />
        </div>
        <div className="hero-curve" aria-hidden="true">
          <svg viewBox="0 0 1440 90" preserveAspectRatio="none">
            <path d="M0 90 L0 40 Q720 -30 1440 40 L1440 90 Z" fill="currentColor" />
          </svg>
        </div>
      </div>
    </section>
  );
}
