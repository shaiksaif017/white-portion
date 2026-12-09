import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

/**
 * Home hero: copy on the left, a 3D sculpture on the right.
 *
 * Dark emerald glass shards drift across the hero, fly together and become a
 * chrome DNA double helix wound into a knot; it turns, shatters and reassembles
 * in a seamless loop (see hero-sculpture.ts for the timeline).
 *
 * three.js is imported lazily after mount, so the copy paints immediately and the
 * page still works if WebGL is unavailable (the CSS glow stays as a backdrop).
 * Reduced motion: one still frame of the finished sculpture.
 * The loop only runs while the hero is on screen and the tab is visible.
 */

const HEAD = [<>Your Health.</>, <>Your Potential.</>, <em key="r">Redefined.</em>];

export function CinematicHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const anchor = anchorRef.current;
    if (!section || !canvas || !anchor) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let cleanup = () => {};

    import("./hero-sculpture")
      .then(({ createSculpture }) => {
        if (disposed) return;
        const lowPower = window.innerWidth < 700 || (navigator.hardwareConcurrency || 8) <= 4;
        let sculpture: ReturnType<typeof createSculpture>;
        try {
          sculpture = createSculpture(canvas, { lowPower });
        } catch {
          return; // no WebGL: keep the CSS backdrop
        }

        const layout = () => {
          const cr = canvas.getBoundingClientRect();
          const ar = anchor.getBoundingClientRect();
          sculpture.resize(cr.width, cr.height);
          sculpture.setAnchor(
            ar.left - cr.left + ar.width / 2,
            ar.top - cr.top + ar.height / 2,
            Math.min(ar.width, ar.height),
          );
        };
        layout();
        section.classList.add("is-live");

        if (reduced) {
          sculpture.frame(6);
          const ro = new ResizeObserver(() => {
            layout();
            sculpture.frame(6);
          });
          ro.observe(canvas);
          cleanup = () => {
            ro.disconnect();
            sculpture.dispose();
          };
          return;
        }

        let raf = 0;
        let visible = true;
        let start = performance.now();
        let pausedAt = 0;

        const tick = (now: number) => {
          sculpture.frame((now - start) / 1000);
          raf = requestAnimationFrame(tick);
        };
        const play = () => {
          if (!visible || document.hidden || raf) return;
          if (pausedAt) {
            start += performance.now() - pausedAt; // resume where we left off
            pausedAt = 0;
          }
          raf = requestAnimationFrame(tick);
        };
        const stop = () => {
          if (raf && !pausedAt) pausedAt = performance.now();
          cancelAnimationFrame(raf);
          raf = 0;
        };

        const ro = new ResizeObserver(layout);
        ro.observe(canvas);
        ro.observe(anchor);
        const io = new IntersectionObserver((es) => {
          visible = es[0]?.isIntersecting ?? true;
          if (visible) play();
          else stop();
        });
        io.observe(section);
        const onVis = () => (document.hidden ? stop() : play());
        document.addEventListener("visibilitychange", onVis);
        const onPointer = (e: PointerEvent) => {
          const r = section.getBoundingClientRect();
          sculpture.setPointer(
            ((e.clientX - r.left) / r.width) * 2 - 1,
            ((e.clientY - r.top) / r.height) * 2 - 1,
          );
        };
        section.addEventListener("pointermove", onPointer, { passive: true });
        play();

        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          io.disconnect();
          document.removeEventListener("visibilitychange", onVis);
          section.removeEventListener("pointermove", onPointer);
          sculpture.dispose();
        };
      })
      .catch(() => {
        /* keep the CSS backdrop */
      });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  const lineStyle = (i: number) => ({ "--i": i }) as CSSProperties;

  return (
    <section ref={sectionRef} className="ch" id="home" aria-labelledby="ch-title">
      <div className="ch-stage">
        <div className="ch-grid-bg" aria-hidden="true" />
        <div className="ch-aurora" aria-hidden="true" />
        <canvas ref={canvasRef} className="ch-canvas" aria-hidden="true" />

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

          <div className="ch-visual" aria-hidden="true">
            <div ref={anchorRef} className="ch-anchor" />
            <div className="ch-floor" />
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
