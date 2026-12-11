"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

        <div className="hidden items-center gap-0.5 xl:flex">
          {links.map(({ label, href }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-9 items-center rounded-lg px-2.5 text-[11px] font-medium transition-colors ${active ? "bg-secondary-background text-foreground" : "text-secondary-text hover:bg-secondary-background hover:text-foreground"}`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 xl:flex">
          <Link href="/login" className="rounded-lg px-3 py-2 text-[12px] font-medium text-secondary-text transition-colors hover:text-foreground">
            Sign in
          </Link>
          <Link href="/register" className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-[12px] font-medium text-primary-foreground transition-all hover:bg-primary-hover">
            Start Building <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-lg text-foreground transition-colors hover:bg-secondary-background xl:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-menu"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {mobileOpen && (
          <div
            id="public-mobile-menu"
            className="absolute left-0 right-0 top-[67px] border-b border-border bg-background shadow-lg xl:hidden"
          >
            <div className="space-y-1 px-5 py-4">
              {links.map(({ label, href }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={closeMenu}
                    className={`block rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${active ? "bg-secondary-background text-foreground" : "text-secondary-text hover:bg-secondary-background hover:text-foreground"}`}
                  >
                    {label}
                  </Link>
                );
              })}
              <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Link href="/login" onClick={closeMenu} className="rounded-lg border border-border px-3 py-2.5 text-center text-[12px] font-medium">
                  Sign in
                </Link>
                <Link href="/register" onClick={closeMenu} className="rounded-lg bg-primary px-3 py-2.5 text-center text-[12px] font-medium text-primary-foreground">
                  Start Building
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
