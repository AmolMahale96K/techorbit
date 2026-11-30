"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, GraduationCap, Home, Menu, Moon, Search, ShoppingCart, Sun, UserRound, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("techorbit-theme");
    const nextTheme = savedTheme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
    fetch("/api/auth/me")
      .then((response) => response.ok ? response.json() : null)
      .then((data) => setSignedIn(Boolean(data?.user)))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("techorbit-theme", nextTheme);
    setTheme(nextTheme);
  }

  const coursesActive = pathname.startsWith("/courses");
  const notesActive = pathname.startsWith("/notes");
  const membershipActive = pathname === "/membership";
  const homeActive = pathname === "/";

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="TechOrbit home">
          <span className="brand-mark">T<span>O</span></span>
          <span>TechOrbit<small>WHERE TECHNOLOGY MEETS UNDERSTANDING</small></span>
        </Link>
        <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
          <Link href="/" data-active={homeActive} aria-current={homeActive ? "page" : undefined}>
            <Home size={16} /> Home
          </Link>
          <Link href="/courses" data-active={coursesActive} aria-current={coursesActive ? "page" : undefined}>
            <GraduationCap size={16} /> Courses
          </Link>
          <Link href="/notes" data-active={notesActive} aria-current={notesActive ? "page" : undefined}>
            <BookOpen size={16} /> Notes
          </Link>
          <Link href="/membership" data-active={membershipActive} aria-current={membershipActive ? "page" : undefined}>
            Membership
          </Link>
          {menuOpen && <Link className="mobile-nav-link" href="/courses"><Search size={15} /> Search courses</Link>}
          {menuOpen && <Link className="mobile-nav-link" href="/cart"><ShoppingCart size={15} /> Your cart</Link>}
          {menuOpen && <Link className="mobile-nav-link" href="/my-learning">My learning <ArrowRight size={15} /></Link>}
        </nav>
        <div className="header-actions">
          <Link className="header-search" href="/courses" aria-label="Search courses and notes">
            <Search size={18} />
          </Link>
          <Link className="header-search header-cart" href="/cart" aria-label="Shopping cart">
            <ShoppingCart size={17} />
          </Link>
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            aria-pressed={theme === "light"}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            <motion.span
              key={theme}
              className="theme-icon-motion"
              initial={reduceMotion ? false : { opacity: 0, rotate: -35, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.18 }}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </motion.span>
          </button>
          <Link className="button button-header" href={signedIn ? "/my-learning" : "/login"}>
            {signedIn ? "My learning" : "Sign in"} <ArrowRight size={15} />
          </Link>
          {signedIn && <Link className="header-search header-account" href="/my-account" aria-label="My account"><UserRound size={17} /></Link>}
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  );
}
