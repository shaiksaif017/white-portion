// Curved liquid-glass side menu.
// Desktop (>= 1100px): a slim floating rail on the left that widens into a full panel on
// hover, keyboard focus or the pin button. Phone/tablet: the same panel slides in from the
// left, opened by the menu button in the site header.
// The curved (pinched-waist) outline is an SVG path computed from the live size of the
// panel; it clips the frosted glass and draws the light rim, so the curve stays correct
// while the width animates.
import { Link } from "@tanstack/react-router";
import {
  CalendarCheck,
  ChevronDown,
  Compass,
  House,
  Leaf,
  MapPin,
  MessageCircle,
  MessageSquareQuote,
  PanelLeftClose,
  PanelLeftOpen,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { useCartCount } from "@/lib/cart";
import { SERVICES } from "@/lib/services-data";

const WHATSAPP = "https://wa.me/919000193486";

/** Rounded rectangle whose sides bow inward (deepest at the middle). */
function curvedPath(w: number, h: number, r: number, right: number, left: number) {
  const k = 1.33; // cubic control factor so the bow reaches the requested depth
  return [
    `M ${r} 0`,
    `L ${w - r} 0`,
    `Q ${w} 0 ${w} ${r}`,
    `C ${w - right * k} ${h * 0.3} ${w - right * k} ${h * 0.7} ${w} ${h - r}`,
    `Q ${w} ${h} ${w - r} ${h}`,
    `L ${r} ${h}`,
    `Q 0 ${h} 0 ${h - r}`,
    `C ${left * k} ${h * 0.7} ${left * k} ${h * 0.3} 0 ${r}`,
    `Q 0 0 ${r} 0`,
    "Z",
  ].join(" ");
}

type Props = {
  mobileOpen: boolean;
  onMobileClose: () => void;
};

export function CurvedSideNav({ mobileOpen, onMobileClose }: Props) {
  const [hover, setHover] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const cartCount = useCartCount();
  const gradId = useId().replace(/:/g, "");

  const root = useRef<HTMLElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const svgTop = useRef<SVGSVGElement>(null);
  const rim = useRef<SVGPathElement>(null);
  const shade = useRef<SVGPathElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);

  const expanded = hover || focusIn || pinned;

  // Keep the curved outline in step with the panel's live size (runs every frame while the
  // width transition plays, because ResizeObserver reports each layout change before paint).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const draw = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      const t = Math.min(1, Math.max(0, (w - 76) / (300 - 76))); // 0 rail .. 1 panel
      const d = curvedPath(w, h, 26, 5 + t * 11, 2 + t * 4);
      if (glass.current) glass.current.style.clipPath = `path('${d}')`;
      for (const sv of [svg.current, svgTop.current]) {
        sv?.setAttribute("width", String(w));
        sv?.setAttribute("height", String(h));
      }
      rim.current?.setAttribute("d", d);
      shade.current?.setAttribute("d", d);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Phone panel: Escape closes, page behind does not scroll, focus moves into the panel.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onMobileClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileOpen, onMobileClose]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  const onEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHover(true), 70);
  };
  const onLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHover(false), 260);
  };
  const go = () => {
    onMobileClose();
    setHover(false);
  };

  const item = (to: string, label: string, Icon: typeof House, exact = false) => (
    <Link
      to={to}
      onClick={go}
      className="sn-item"
      activeProps={{ className: "is-active" }}
      activeOptions={{ exact }}
      title={label}
    >
      <span className="sn-ico">
        <Icon aria-hidden="true" />
      </span>
      <span className="sn-label">{label}</span>
    </Link>
  );

  return (
    <>
      <div
        className={`sn-scrim${mobileOpen ? " is-open" : ""}`}
        onClick={onMobileClose}
        aria-hidden="true"
      />
      <nav
        ref={root}
        id="site-side-nav"
        className={`sn${mobileOpen ? " is-mobile-open" : ""}`}
        data-expanded={expanded}
        aria-label="Main navigation"
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        onFocus={() => setFocusIn(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocusIn(false);
        }}
      >
        <svg ref={svg} className="sn-svg" aria-hidden="true">
          <defs>
            <linearGradient id={`rim-${gradId}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity=".75" />
              <stop offset=".35" stopColor="#d4af5a" stopOpacity=".45" />
              <stop offset=".6" stopColor="#fff" stopOpacity=".08" />
              <stop offset="1" stopColor="#d4af5a" stopOpacity=".5" />
            </linearGradient>
            <filter id={`shade-${gradId}`} x="-30%" y="-10%" width="160%" height="130%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>
          <path
            ref={shade}
            className="sn-shade"
            filter={`url(#shade-${gradId})`}
            transform="translate(6 16)"
          />
        </svg>
        <div ref={glass} className="sn-glass" aria-hidden="true" />
        <svg ref={svgTop} className="sn-svg sn-svg-top" aria-hidden="true">
          <path ref={rim} fill="none" stroke={`url(#rim-${gradId})`} strokeWidth="1.5" />
        </svg>

        <div className="sn-inner">
          <div className="sn-top">
            <button
              type="button"
              className="sn-pin sn-desk-only"
              onClick={() => setPinned((v) => !v)}
              aria-pressed={pinned}
              aria-label={pinned ? "Collapse menu" : "Keep menu open"}
              title={pinned ? "Collapse menu" : "Keep menu open"}
            >
              {pinned ? (
                <PanelLeftClose aria-hidden="true" />
              ) : (
                <PanelLeftOpen aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="sn-pin sn-mob-only"
              onClick={onMobileClose}
              aria-label="Close menu"
            >
              <X aria-hidden="true" />
            </button>
            <div className="sn-brand sn-label">
              <strong>White Portion</strong>
              <span>Wellness · Hyderabad</span>
            </div>
          </div>

          <p className="sn-caption sn-label">Menu</p>

          <div className="sn-list">
            {item("/", "Home", House, true)}
            {item("/programs", "Wellness Programs", Sparkles)}
            {item("/about", "About Us", Leaf)}

            <div className={`sn-group${servicesOpen ? " is-open" : ""}`}>
              <button
                type="button"
                className="sn-item"
                aria-expanded={servicesOpen}
                aria-controls="sn-services"
                title="Services & Products"
                onClick={() => {
                  setServicesOpen((v) => !v);
                  if (!expanded) setPinned(true);
                }}
              >
                <span className="sn-ico">
                  <Stethoscope aria-hidden="true" />
                </span>
                <span className="sn-label">Services & Products</span>
                <ChevronDown className="sn-chev sn-label" aria-hidden="true" />
              </button>
              <div id="sn-services" className="sn-sub" hidden={!servicesOpen}>
                <Link to="/services" onClick={go} activeProps={{ className: "is-active" }}>
                  All coaching services
                </Link>
                {SERVICES.map((s) => (
                  <Link
                    key={s.slug}
                    to={s.slug}
                    onClick={go}
                    activeProps={{ className: "is-active" }}
                  >
                    {s.title}
                  </Link>
                ))}
                <Link to="/products" onClick={go} activeProps={{ className: "is-active" }}>
                  Shop products
                </Link>
              </div>
            </div>

            {item("/approach", "The Approach", Compass)}
            {item("/stories", "Client Stories", MessageSquareQuote)}
            {item("/contact", "Visit the Clinic", MapPin)}
          </div>

          <Link
            to="/book-appointment"
            onClick={go}
            className="sn-feature"
            title="Book an assessment"
          >
            <span className="sn-feature-ico">
              <CalendarCheck aria-hidden="true" />
            </span>
            <span className="sn-feature-text sn-label">
              <small>Start here</small>
              <strong>Book your assessment</strong>
              <span>Body composition scan, reports, then your plan.</span>
            </span>
          </Link>

          <div className="sn-bottom">
            {item("/account", "My Account", UserRound)}
            {cartCount > 0 && item("/cart", `Cart (${cartCount})`, ShoppingBag)}
            <a
              className="sn-item"
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              title="WhatsApp us"
            >
              <span className="sn-ico sn-ico-wa">
                <MessageCircle aria-hidden="true" />
              </span>
              <span className="sn-label">WhatsApp us</span>
            </a>
          </div>
        </div>
      </nav>
    </>
  );
}
