import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, ShoppingBag, UserRound } from "lucide-react";
import { CurvedSideNav } from "@/components/curved-side-nav";
import { Wordmark } from "@/components/wordmark";
import { useCartCount } from "@/lib/cart";

type SiteHeaderProps = {
  isSolid?: boolean;
};

// Top bar (logo, account, cart, one Book button). The site menu itself is the curved glass
// side menu: always visible as a rail on wide screens, opened by the Menu button below that.
export function SiteHeader({ isSolid = false }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = useCartCount();
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const [scrolled, setScrolled] = useState(false);

  // Header shrinks a little and gains a shadow once the page scrolls.
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <header
        className={`site-header ${isSolid ? "is-solid" : ""}`.trim()}
        data-scrolled={scrolled}
      >
        <Wordmark href="/" />

        <div className="header-actions">
          <Link to="/account" className="header-cart" aria-label="My account" title="My account">
            <UserRound aria-hidden="true" />
          </Link>
          {cartCount > 0 && (
            <Link
              to="/cart"
              className="header-cart"
              aria-label={`Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`}
            >
              <ShoppingBag aria-hidden="true" />
              <span className="header-cart-count">{cartCount > 99 ? "99+" : cartCount}</span>
            </Link>
          )}

          <Link to="/book-appointment" className="wp-btn wp-btn-primary wp-btn-sm header-cta">
            <span className="full">Book appointment</span>
            <span className="short">Book</span>
            <ArrowUpRight aria-hidden="true" />
          </Link>

          <button
            type="button"
            className="sn-trigger"
            aria-label="Open menu"
            aria-controls="site-side-nav"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu aria-hidden="true" />
            <span>Menu</span>
          </button>
        </div>
      </header>
      <CurvedSideNav mobileOpen={menuOpen} onMobileClose={closeMenu} />
    </>
  );
}
