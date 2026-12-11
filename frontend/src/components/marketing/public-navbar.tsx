"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, FileStack, Menu, X } from "lucide-react";

type MenuName = "product" | "features" | "resources";

const menuContent: Record<MenuName, { label: string; href: string; detail: string }[]> = {
  product: [
    { label: "AI generation", href: "#showcase", detail: "A first draft from your brief" },
    { label: "Project workspace", href: "#workspace", detail: "Your projects, together" },
    { label: "Product roadmap", href: "#roadmap", detail: "What is live and in progress" },
  ],
  features: [
    { label: "Generation foundation", href: "#features", detail: "Available now" },
    { label: "Design system", href: "#design-system", detail: "Structured design data" },
    { label: "Visual editor", href: "#roadmap", detail: "In development" },
  ],
  resources: [
    { label: "How it works", href: "#approach", detail: "A short product tour" },
    { label: "Frequently asked questions", href: "#faq", detail: "Current capabilities" },
    { label: "Account settings", href: "/settings", detail: "For signed-in users" },
  ],
};

const menuLabels: Record<MenuName, string> = {
  product: "Product",
  features: "Features",
  resources: "Resources",
};

export function PublicNavbar() {
  const [openMenu, setOpenMenu] = useState<MenuName | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenus = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <nav
        className="relative mx-auto flex h-[68px] max-w-[1320px] items-center justify-between px-5 sm:px-8"
        aria-label="Main navigation"
        onKeyDown={(event) => {
          if (event.key === "Escape") closeMenus();
        }}
      >
        <Link href="/" className="flex shrink-0 items-center gap-2.5" onClick={closeMenus}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <FileStack className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[14px] font-semibold tracking-tight">UI Studio</span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {(["product", "features", "resources"] as const).map((name) => {
            const expanded = openMenu === name;
            return (
              <button
                key={name}
                type="button"
                aria-haspopup="menu"
                aria-expanded={expanded}
                onClick={() => setOpenMenu(expanded ? null : name)}
                className={`inline-flex h-9 items-center gap-1 rounded-lg px-3 text-[12px] font-medium transition-colors ${expanded ? "bg-secondary-background text-foreground" : "text-secondary-text hover:bg-secondary-background hover:text-foreground"}`}
              >
                {menuLabels[name]}
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-180" : ""}`} />
              </button>
            );
          })}
          <a href="#approach" className="inline-flex h-9 items-center rounded-lg px-3 text-[12px] font-medium text-secondary-text transition-colors hover:bg-secondary-background hover:text-foreground">
            How it works
          </a>
          <a href="#showcase" className="inline-flex h-9 items-center rounded-lg px-3 text-[12px] font-medium text-secondary-text transition-colors hover:bg-secondary-background hover:text-foreground">
            Showcase
          </a>
          <a href="#pricing" className="inline-flex h-9 items-center rounded-lg px-3 text-[12px] font-medium text-secondary-text transition-colors hover:bg-secondary-background hover:text-foreground">
            Pricing
          </a>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <Link href="/login" className="rounded-lg px-3 py-2 text-[12px] font-medium text-secondary-text transition-colors hover:text-foreground">
            Sign in
          </Link>
          <Link href="/register" className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-[12px] font-medium text-primary-foreground transition-all hover:bg-primary-hover">
            Get started <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-lg text-foreground transition-colors hover:bg-secondary-background sm:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <AnimatePresence>
          {openMenu && (
            <motion.div
              role="menu"
              initial={{ opacity: 0, y: 7, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="absolute left-1/2 top-[58px] hidden w-[330px] -translate-x-1/2 rounded-xl border border-border bg-background p-2 shadow-xl lg:block"
            >
              {menuContent[openMenu].map((item) => (
                <a
                  key={item.label}
                  role="menuitem"
                  href={item.href}
                  onClick={closeMenus}
                  className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-secondary-background"
                >
                  <span className="block text-[12px] font-semibold">{item.label}</span>
                  <span className="mt-1 block text-[10px] text-secondary-text">{item.detail}</span>
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 right-0 top-[67px] overflow-hidden border-b border-border bg-background shadow-lg sm:hidden"
            >
              <div className="space-y-1 px-5 py-4">
                {[
                  ["Product", "#workspace"],
                  ["Features", "#features"],
                  ["How it works", "#approach"],
                  ["Showcase", "#showcase"],
                  ["Pricing", "#pricing"],
                  ["Resources & FAQ", "#faq"],
                ].map(([label, href]) => (
                  <a
                    key={label}
                    href={href}
                    onClick={closeMenus}
                    className="block rounded-lg px-3 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary-background"
                  >
                    {label}
                  </a>
                ))}
                <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
                  <Link href="/login" onClick={closeMenus} className="rounded-lg border border-border px-3 py-2.5 text-center text-[12px] font-medium">
                    Sign in
                  </Link>
                  <Link href="/register" onClick={closeMenus} className="rounded-lg bg-primary px-3 py-2.5 text-center text-[12px] font-medium text-primary-foreground">
                    Get started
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
