"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, GraduationCap, Menu, Moon, Search, Sun, X } from "lucide-react";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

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

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="TechOrbit home">
          <span className="brand-mark">T<span>O</span></span>
          <span>TechOrbit<small>LEARN · BUILD · GROW</small></span>
        </Link>
        <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
          <Link href="/courses" data-active={coursesActive} aria-current={coursesActive ? "page" : undefined}>
            <GraduationCap size={16} /> Courses
          </Link>
          <Link href="/notes" data-active={notesActive} aria-current={notesActive ? "page" : undefined}>
            <BookOpen size={16} /> Notes
          </Link>
          <Link href="/membership" data-active={membershipActive} aria-current={membershipActive ? "page" : undefined}>
            Membership
          </Link>
          {menuOpen && <Link className="mobile-nav-link" href="/dashboard">My learning <ArrowRight size={15} /></Link>}
        </nav>
        <div className="header-actions">
          <Link className="header-search" href="/notes" aria-label="Search courses and notes">
            <Search size={18} />
          </Link>
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            aria-pressed={theme === "light"}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link className="button button-header" href={signedIn ? "/dashboard" : "/login"}>
            {signedIn ? "My learning" : "Sign in"} <ArrowRight size={15} />
          </Link>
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
