import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Instagram, Mail, MapPin, MessageCircle } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { brand } from "@/lib/brand";
import { PROGRAMS } from "@/lib/programs-data";
import { whatsappUrl, WHATSAPP_DEFAULT_MESSAGE, WHATSAPP_DISPLAY } from "@/lib/whatsapp";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Wordmark className="footer-wordmark" variant="stacked" />
          <p>
            A wellness and clinical nutrition clinic in Hyderabad. Every plan starts with an
            assessment and is built around your body, your reports and your routine.
          </p>
          <div className="footer-social">
            <a
              href={brand.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Instagram aria-hidden="true" />
            </a>
            <a
              href={whatsappUrl(WHATSAPP_DEFAULT_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
            >
              <MessageCircle aria-hidden="true" />
            </a>
            <a href={`mailto:${brand.email}`} aria-label="Email">
              <Mail aria-hidden="true" />
            </a>
          </div>
        </div>

        <nav aria-label="Wellness programs">
          <span className="footer-col-title">Wellness Programs</span>
          <ul className="footer-links">
            {PROGRAMS.map((p) => (
              <li key={p.slug}>
                <Link to="/programs">{p.name}</Link>
              </li>
            ))}
            <li>
              <Link to="/services">Coaching services</Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="The clinic">
          <span className="footer-col-title">The Clinic</span>
          <ul className="footer-links">
            <li>
              <Link to="/about">About us</Link>
            </li>
            <li>
              <Link to="/approach">Our approach</Link>
            </li>
            <li>
              <Link to="/stories">Client stories</Link>
            </li>
            <li>
              <Link to="/products">Shop</Link>
            </li>
            <li>
              <Link to="/account">My account</Link>
            </li>
          </ul>
        </nav>

        <div>
          <span className="footer-col-title">Visit &amp; Contact</span>
          <ul className="footer-links">
            <li>
              <span>
                <MapPin aria-hidden="true" />
                {brand.address}
              </span>
            </li>
            <li>
              <a
                href={whatsappUrl(WHATSAPP_DEFAULT_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle aria-hidden="true" />
                WhatsApp {WHATSAPP_DISPLAY}
              </a>
            </li>
            <li>
              <a href={`mailto:${brand.email}`}>
                <Mail aria-hidden="true" />
                {brand.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-cta-row">
        <p>
          Your plan starts with <em>one assessment.</em>
        </p>
        <Link to="/book-appointment" className="wp-btn wp-btn-primary">
          Book consultation <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {brand.nameUpper}. All rights reserved.
        </span>
        <span>Nutrition guidance supports, and does not replace, care from your doctor.</span>
      </div>

      <div className="footer-display" aria-hidden="true">
        White Portion
      </div>
    </footer>
  );
}
