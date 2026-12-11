"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, FileStack, Menu, X } from "lucide-react";

const links = [
  { label: "Product", href: "/product" },
  { label: "Features", href: "/features" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Showcase", href: "/showcase" },
  { label: "Pricing", href: "/pricing" },
  { label: "Resources", href: "/resources" },
];

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <nav
        className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between px-5 sm:px-8"
        aria-label="Main navigation"
        onKeyDown={(event) => {
          if (event.key === "Escape") closeMenu();
        }}
      >
        <Link href="/" className="flex shrink-0 items-center gap-2.5" onClick={closeMenu}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <FileStack className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[14px] font-semibold tracking-tight">UI Studio</span>
        </Link>

        <div className="hidden items-center gap-0.5 min-[1021px]:flex">
          {links.map(({ label, href }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-9 items-center rounded-lg px-2.5 text-[12px] font-medium transition-colors ${active ? "bg-secondary-background text-foreground" : "text-secondary-text hover:bg-secondary-background hover:text-foreground"}`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 min-[1021px]:flex">
          <Link href="/login" className="rounded-lg px-3 py-2 text-[13px] font-medium text-secondary-text transition-colors hover:text-foreground">
            Sign in
          </Link>
          <Link href="/register" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-[13px] font-medium text-primary-foreground transition-all hover:bg-primary-hover">
            Start Building <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg text-foreground transition-colors hover:bg-secondary-background min-[1021px]:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-menu"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="public-mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: "easeOut" }}
              className="absolute left-0 right-0 top-[67px] border-b border-border bg-background shadow-lg min-[1021px]:hidden"
            >
              <div className="space-y-1 px-5 py-4 sm:px-8">
                {links.map(({ label, href }) => {
                  const active = pathname === href || pathname.startsWith(`${href}/`);
                  return (
                    <Link
                      key={href}
                      href={href}
                      aria-current={active ? "page" : undefined}
                      onClick={closeMenu}
                      className={`block rounded-lg px-3 py-3 text-[15px] font-medium transition-colors ${active ? "bg-secondary-background text-foreground" : "text-secondary-text hover:bg-secondary-background hover:text-foreground"}`}
                    >
                      {label}
                    </Link>
                  );
                })}
                <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
                  <Link href="/login" onClick={closeMenu} className="rounded-lg border border-border px-3 py-3 text-center text-[14px] font-medium">
                    Sign in
                  </Link>
                  <Link href="/register" onClick={closeMenu} className="rounded-lg bg-primary px-3 py-3 text-center text-[14px] font-medium text-primary-foreground">
                    Start Building
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
