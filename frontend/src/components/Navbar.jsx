import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

const LINKS = [
  { label: "Theory", href: "#theory" },
  { label: "Linear", href: "#linear" },
  { label: "Circular", href: "#circular" },
  { label: "Compare", href: "#compare" },
  { label: "Priority", href: "#priority" },
  { label: "Deque (not in syllabus)", href: "#deque" },
  { label: "Live Compiler", href: "#playground" },
];

const SECTION_IDS = LINKS.map((l) => l.href.slice(1));

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  const syncFromScroll = useCallback(() => {
    setScrolled(window.scrollY > 40);
    const offset = 120; // account for fixed navbar
    let current = "";
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const top = el.getBoundingClientRect().top;
      if (top - offset <= 0) current = id;
    }
    // Near top of page — no section highlighted
    if (window.scrollY < 80) current = "";
    setActive(current);
  }, []);

  useEffect(() => {
    syncFromScroll();
    window.addEventListener("scroll", syncFromScroll, { passive: true });
    window.addEventListener("hashchange", syncFromScroll);
    return () => {
      window.removeEventListener("scroll", syncFromScroll);
      window.removeEventListener("hashchange", syncFromScroll);
    };
  }, [syncFromScroll]);

  const onNavClick = (href) => {
    const id = href.slice(1);
    setActive(id);
    setOpen(false);
  };

  const linkClass = (href) => {
    const id = href.slice(1);
    const isActive = active === id;
    return `font-mono text-xs uppercase tracking-[0.2em] transition-colors ${
      isActive
        ? "text-electric font-bold underline decoration-2 underline-offset-8"
        : "text-ink hover:text-electric"
    }`;
  };

  return (
    <header
      data-testid="navbar"
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        scrolled ? "bg-white/90 backdrop-blur-md border-b border-ink/10" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4 md:px-10">
        <a href="#top" data-testid="nav-logo" className="flex items-center gap-2" onClick={() => setActive("")}>
          <span className="grid h-8 w-8 place-items-center bg-ink text-paper font-mono text-sm font-bold">Q</span>
          <span className="font-heading text-lg font-extrabold tracking-tight">Queue Notes</span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              data-testid={`nav-${l.label.toLowerCase()}`}
              onClick={() => onNavClick(l.href)}
              className={linkClass(l.href)}
              aria-current={active === l.href.slice(1) ? "true" : undefined}
            >
              {l.label}
            </a>
          ))}
        </div>

        <button
          className="md:hidden"
          onClick={() => setOpen((v) => !v)}
          data-testid="nav-toggle"
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-ink/10 bg-white md:hidden"
          >
            <div className="flex flex-col px-6 py-4">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => onNavClick(l.href)}
                  className={`border-b border-ink/5 py-3 font-mono text-sm uppercase tracking-[0.15em] ${
                    active === l.href.slice(1) ? "text-electric font-bold" : "text-ink"
                  }`}
                >
                  {l.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
