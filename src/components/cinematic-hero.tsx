import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import figuresLarge from "@/assets/hero-figures-1200.webp";
import figuresSmall from "@/assets/hero-figures-720.webp";

/**
 * Cinematic, scroll-scrubbed home hero.
 *
 * The section is taller than the screen and its stage is sticky, so scrolling
 * "plays" the scene forwards and backwards (like the reference):
 *
 *   load      light streaks fall, two DNA helices drop in and spin
 *   p 0→.30   the helices unravel into fibres that fan out into a crown
 *   p .18→.42 the crown closes into a full ring (iris-like)
 *   p .42→.62 a radial light burst; the ring contracts into the man and woman
 *             (every particle lands on a point sampled from the photo)
 *   p .58→.74 the photo resolves over the particles; a gold dial appears
 *
 * Type follows the same progress: headline A exits upwards line by line,
 * headline B (the real h1) rises in. Progress is smoothed (lerp) so the motion
 * glides even with a notchy mouse wheel. CSS reads it from `--p`.
 *
 * Reduced motion: no pinning, final state, nothing animates.
 * The loop only runs while the hero is on screen and the tab is visible.
 */

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const c01 = (x: number) => Math.min(1, Math.max(0, x));

type Target = { u: number; v: number; c: string };

/** Sample skin, rim-light and silhouette-edge pixels from the photo. */
async function sampleFigures(src: string, max: number): Promise<Target[]> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const W = 180;
  const H = Math.round((W * img.naturalHeight) / img.naturalWidth);
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  const px = (i: number) => d[i] ?? 0;
  const lum = (x: number, y: number) => {
    const i = (y * W + x) * 4;
    return (0.2126 * px(i) + 0.7152 * px(i + 1) + 0.0722 * px(i + 2)) / 255;
  };
  const pts: (Target & { w: number })[] = [];
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const l = lum(x, y);
      const edge = Math.hypot(lum(x + 1, y) - lum(x - 1, y), lum(x, y + 1) - lum(x, y - 1));
      const w = Math.max(0, l - 0.2) * 1.6 + Math.max(0, edge - 0.05) * 4;
      if (w <= 0.04) continue;
      const i = (y * W + x) * 4;
      const k = 1.35;
      pts.push({
        u: (x + 0.5) / W,
        v: (y + 0.5) / H,
        w,
        c: `${Math.min(255, px(i) * k + 30) | 0},${Math.min(255, px(i + 1) * k + 40) | 0},${Math.min(255, px(i + 2) * k + 30) | 0}`,
      });
    }
  }
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const keyed = pts.map((p) => ({ p, k: Math.pow(rnd(), 1 / p.w) }));
  keyed.sort((a, b) => b.k - a.k);
  return keyed.slice(0, max).map((e) => e.p);
}

const HEAD_A = [
  <>
    Where <em>science</em>
  </>,
  <>Meets your</>,
  <>Wellbeing.</>,
];
const HEAD_B = [<>Your Health.</>, <>Your Potential.</>, <em key="r">Redefined.</em>];
const STEPS = ["Your biology", "Our science", "Your plan"];

export function CinematicHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const figuresRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const figures = figuresRef.current;
    if (!section || !canvas || !figures) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      section.style.setProperty("--p", "1");
      section.classList.add("is-static");
      return;
    }

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let disposed = false;
    let start = 0;
    let pTarget = 0;
    let p = 0;
    let lastP = -1;
    let fx = 0;
    let fy = 0;
    let fw = 0;
    let fh = 0;

    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

    type Dust = {
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      a: number;
      gold: boolean;
      tw: number;
    };
    type Streak = { x: number; y: number; len: number; v: number; a: number; gold: boolean };
    type Ray = { ang: number; len: number; a: number };
    type Part = {
      helix: number;
      strand: number;
      s: number;
      rung: number;
      fibre: number;
      k: number;
      tu: number;
      tv: number;
      c: string;
      size: number;
      jit: number;
    };
    let dust: Dust[] = [];
    let streaks: Streak[] = [];
    let rays: Ray[] = [];
    let parts: Part[] = [];

    const measure = () => {
      const cr = canvas.getBoundingClientRect();
      const r = figures.getBoundingClientRect();
      fx = r.left - cr.left;
      fy = r.top - cr.top;
      fw = r.width;
      fh = r.height;
    };

    const readScroll = () => {
      const r = section.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      pTarget = span > 0 ? c01(-r.top / span) : 0;
    };

    const buildScene = () => {
      seed = 7;
      const n = Math.round(Math.min(90, (w * h) / 13000));
      dust = Array.from({ length: n }, () => ({
        x: rnd() * w,
        y: rnd() * h,
        r: 0.6 + rnd() * 1.6,
        vx: (rnd() - 0.5) * 0.1,
        vy: -0.04 - rnd() * 0.14,
        a: 0.2 + rnd() * 0.5,
        gold: rnd() < 0.2,
        tw: rnd() * Math.PI * 2,
      }));
      streaks = Array.from({ length: w < 700 ? 14 : 26 }, () => ({
        x: rnd() * w,
        y: rnd() * h,
        len: 60 + rnd() * 170,
        v: 2.2 + rnd() * 4,
        a: 0.25 + rnd() * 0.5,
        gold: rnd() < 0.25,
      }));
      rays = Array.from({ length: 150 }, () => ({
        ang: rnd() * Math.PI * 2,
        len: 0.3 + rnd() * 0.7,
        a: 0.3 + rnd() * 0.7,
      }));
    };

    const buildParts = (targets: Target[]) => {
      seed = 3;
      // Order by angle around the figures' centre so the ring contracts radially into them.
      const withAng = targets.map((t) => ({ t, ang: Math.atan2(t.v - 0.45, t.u - 0.5) }));
      withAng.sort((a, b) => a.ang - b.ang);
      const n = withAng.length;
      parts = withAng.map(({ t }, i) => {
        const roll = rnd();
        return {
          helix: t.u < 0.5 ? 0 : 1,
          strand: roll < 0.16 ? 2 : roll < 0.58 ? 0 : 1,
          s: t.v,
          rung: rnd(),
          fibre: Math.floor((i / n) * 120) / 120,
          k: rnd(),
          tu: t.u,
          tv: t.v,
          c: t.c,
          size: 0.9 + rnd() * 1.1,
          jit: rnd(),
        };
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measure();
      buildScene();
    };

    const frame = (now: number) => {
      const t = (now - start) / 1000;
      p += (pTarget - p) * 0.09;
      if (Math.abs(pTarget - p) < 0.0004) p = pTarget;
      if (Math.abs(p - lastP) > 0.0004) {
        section.style.setProperty("--p", p.toFixed(4));
        const step = p < 0.3 ? "0" : p < 0.6 ? "1" : "2";
        if (section.dataset["step"] !== step) section.dataset["step"] = step;
        lastP = p;
      }

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const intro = c01(t / 0.5);
      const cx = fx + fw / 2;
      const cy = fy + fh * 0.45;
      const R = Math.min(fw, fh) * 0.38;

      for (const d of dust) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -8) d.y = h + 8;
        if (d.x < -8) d.x = w + 8;
        if (d.x > w + 8) d.x = -8;
        const a = d.a * (0.65 + 0.35 * Math.sin(t * 1.3 + d.tw)) * intro;
        ctx.fillStyle = d.gold ? `rgba(216,189,131,${a})` : `rgba(110,231,183,${a * 0.7})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Falling light streaks: strongest at the start, gone once the ring forms.
      const rain = intro * (1 - c01(p / 0.3));
      if (rain > 0.01) {
        ctx.lineWidth = 1;
        for (const s of streaks) {
          s.y += s.v;
          if (s.y - s.len > h) {
            s.y = -10;
            s.x = rnd() * w;
          }
          const col = s.gold ? "216,189,131" : "110,231,183";
          const g = ctx.createLinearGradient(s.x, s.y - s.len, s.x, s.y);
          g.addColorStop(0, `rgba(${col},0)`);
          g.addColorStop(1, `rgba(${col},${s.a * rain})`);
          ctx.strokeStyle = g;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y - s.len);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
          ctx.fillStyle = `rgba(${col},${0.9 * rain})`;
          ctx.fillRect(s.x - 1, s.y - 1, 2, 2);
        }
      }

      // Radial light burst as the ring closes.
      const burst = Math.max(0, 1 - Math.abs(p - 0.47) / 0.1);
      if (burst > 0.01) {
        ctx.lineWidth = 1;
        for (const r of rays) {
          const r0 = R * 1.02;
          const r1 = r0 + r.len * Math.max(w, h) * 0.45 * ease(burst);
          const cos = Math.cos(r.ang);
          const sin = Math.sin(r.ang);
          const g = ctx.createLinearGradient(
            cx + cos * r0,
            cy + sin * r0,
            cx + cos * r1,
            cy + sin * r1,
          );
          g.addColorStop(0, `rgba(245,240,220,${0.55 * r.a * burst})`);
          g.addColorStop(1, "rgba(52,211,153,0)");
          ctx.strokeStyle = g;
          ctx.beginPath();
          ctx.moveTo(cx + cos * r0, cy + sin * r0);
          ctx.lineTo(cx + cos * r1, cy + sin * r1);
          ctx.stroke();
        }
      }

      // DNA → fibre crown → ring → figures.
      const partsFade = 1 - c01((p - 0.64) / 0.12);
      if (parts.length && partsFade > 0.01) {
        const drop = (1 - easeOut(c01((t - 0.15) / 1.5))) * -(fy + fh + 80);
        const spin = t * 1.1 + p * 9;
        const radius = fw * 0.13;
        const top = fy + fh * 0.04;
        const span = fh * 0.9;
        const closeRing = ease(c01((p - 0.18) / 0.24));
        const arc = Math.PI * (1.05 + 0.95 * closeRing);
        const ringSpin = p * 1.6;
        const appear = c01((t - 0.15) / 0.4);

        for (const q of parts) {
          // 1 · helix
          const hcx = fx + fw * (q.helix ? 0.67 : 0.33);
          const ang = q.s * 3.2 * Math.PI * 2 + spin + (q.helix ? 1.3 : 0);
          let hx: number;
          let depth: number;
          if (q.strand === 2) {
            hx = hcx + Math.sin(ang) * radius * (q.rung * 2 - 1);
            depth = 0.5;
          } else {
            const off = q.strand ? Math.PI : 0;
            hx = hcx + Math.sin(ang + off) * radius;
            depth = (Math.cos(ang + off) + 1) / 2;
          }
          const hy = top + q.s * span + drop;

          // 2 · fibre crown → ring
          const phi = -Math.PI / 2 + (q.fibre - 0.5) * arc + ringSpin;
          const rr = R * (0.6 + q.k * 0.45) + Math.sin(t * 2 + q.fibre * 40) * 3;
          const rx = cx + Math.cos(phi) * rr;
          const ry = cy + Math.sin(phi) * rr * 0.98;

          // 3 · figure
          const tx = fx + q.tu * fw;
          const ty = fy + q.tv * fh;

          const a = ease(c01((p - 0.02 - (1 - q.s) * 0.1) / 0.24));
          const b = ease(c01((p - 0.42 - q.jit * 0.07) / 0.16));
          let x = hx + (rx - hx) * a;
          let y = hy + (ry - hy) * a;
          x += (tx - x) * b;
          y += (ty - y) * b;
          if (y < -10 || y > h + 10) continue;

          const helixCol = q.strand === 2 ? "216,189,131" : "52,211,153";
          const ringCol = q.k > 0.72 ? "232,214,170" : "120,230,190";
          const col = b > 0.5 ? q.c : a > 0.5 ? ringCol : helixCol;
          const alpha =
            ((0.35 + depth * 0.65) * (1 - a) + (0.4 + q.k * 0.5) * a * (1 - b) + 0.9 * b) *
            partsFade *
            appear;
          if (alpha <= 0.01) continue;
          ctx.fillStyle = `rgba(${col},${alpha})`;
          const sz = q.size * (0.7 + depth * 0.6 * (1 - a)) + b * 0.5;
          ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
        }
      }
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(frame);
    };

    const play = () => {
      if (visible && !document.hidden && !raf && start) raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const ro = new ResizeObserver(() => {
      resize();
      readScroll();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver((es) => {
      visible = es[0]?.isIntersecting ?? true;
      if (visible) play();
      else stop();
    });
    io.observe(section);
    const onVis = () => (document.hidden ? stop() : play());
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("scroll", readScroll, { passive: true });
    resize();
    readScroll();
    p = pTarget;

    sampleFigures(figuresSmall, w < 700 ? 1000 : 1800)
      .then((pts) => {
        if (!disposed) buildParts(pts);
      })
      .catch(() => {
        /* the photo still resolves via CSS */
      })
      .finally(() => {
        if (disposed) return;
        start = performance.now();
        section.classList.add("is-live");
        play();
      });

    return () => {
      disposed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("scroll", readScroll);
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
              White Portion Wellness
            </p>
            <div className="ch-heads">
              <p className="ch-title ch-a" aria-hidden="true">
                {HEAD_A.map((l, i) => (
                  <span className="ch-line" style={lineStyle(i)} key={i}>
                    <span>{l}</span>
                  </span>
                ))}
              </p>
              <h1 id="ch-title" className="ch-title ch-b">
                {HEAD_B.map((l, i) => (
                  <span className="ch-line" style={lineStyle(i)} key={i}>
                    <span>{l}</span>
                  </span>
                ))}
              </h1>
            </div>
            <p className="ch-text">
              Science-led nutrition and personalized wellness programs designed to help you build a
              healthier, stronger life.
            </p>
            <div className="ch-actions">
              <a href="#programs" className="wp-btn wp-btn-primary">
                Explore programs <ArrowUpRight aria-hidden="true" />
              </a>
              <Link to="/book-appointment" className="wp-btn wp-btn-light">
                Book a consultation
              </Link>
            </div>
          </div>

          <div className="ch-visual">
            <svg className="ch-dial" viewBox="0 0 200 200" aria-hidden="true">
              {Array.from({ length: 72 }, (_, i) => (
                <line
                  key={i}
                  x1="100"
                  y1="4"
                  x2="100"
                  y2={i % 6 === 0 ? 14 : 10}
                  transform={`rotate(${i * 5} 100 100)`}
                />
              ))}
              <circle cx="100" cy="100" r="88" />
            </svg>
            <div ref={figuresRef} className="ch-figures">
              <img
                src={figuresLarge}
                srcSet={`${figuresSmall} 720w, ${figuresLarge} 1200w`}
                sizes="(max-width: 900px) 80vw, 44vw"
                alt="A healthy man and woman standing together in athletic wear"
                width={1200}
                height={1500}
                fetchPriority="high"
                decoding="async"
              />
              <span
                className="ch-sweep"
                aria-hidden="true"
                style={{
                  maskImage: `url(${figuresSmall})`,
                  WebkitMaskImage: `url(${figuresSmall})`,
                }}
              />
            </div>
            <ul className="ch-tags" aria-label="How we work">
              <li>Body composition</li>
              <li>Clinical nutrition</li>
              <li>Personal plan</li>
            </ul>
          </div>
        </div>

        <ol className="ch-steps" aria-hidden="true">
          {STEPS.map((s, i) => (
            <li key={s} style={lineStyle(i)}>
              <span>0{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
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
