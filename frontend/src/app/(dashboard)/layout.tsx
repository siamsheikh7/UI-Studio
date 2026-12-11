"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  ChevronDown,
  CircleHelp,
  FileStack,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface User {
  name: string;
  email: string;
  avatar: string | null;
}

const navigation = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("ui-studio-theme");
    const nextTheme = savedTheme === "dark" ? "dark" : "light";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");

    let active = true;
    apiFetch("/api/auth/me")
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) return;
        const result = await response.json();
        if (active && result?.data?.user) setUser(result.data.user);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [router]);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    window.localStorage.setItem("ui-studio-theme", nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  };

  const signOut = async () => {
    setSigningOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  const title =
    pathname === "/dashboard"
      ? "Overview"
      : pathname.startsWith("/projects/new")
        ? "Create a website"
        : pathname.startsWith("/projects/")
          ? "Project"
          : pathname === "/projects"
            ? "Projects"
            : "Settings";
  const initials = user?.name
    ?.split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "U";

  const sidebar = (
    <>
      <div className={`flex h-[76px] items-center border-b border-border ${sidebarCollapsed ? "justify-center px-2 lg:px-0" : "justify-between px-6"}`}>
        <Link href="/dashboard" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <FileStack className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <span className={`font-semibold tracking-tight text-[15px] ${sidebarCollapsed ? "lg:hidden" : ""}`}>UI Studio</span>
        </Link>
        <button
          type="button"
          className="rounded-lg p-2 text-secondary-text hover:bg-secondary-background lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-4 py-7" aria-label="Main navigation">
        <p className={`px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-secondary-text ${sidebarCollapsed ? "lg:hidden" : ""}`}>
          Workspace
        </p>
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors",
                sidebarCollapsed ? "lg:justify-center lg:px-0" : "",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-secondary-text hover:bg-secondary-background hover:text-foreground"
              )}
            >
              <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} />
              <span className={sidebarCollapsed ? "lg:hidden" : ""}>{label}</span>
              {active && <ArrowUpRight className={`ml-auto h-3.5 w-3.5 opacity-60 ${sidebarCollapsed ? "lg:hidden" : ""}`} />}
            </Link>
          );
        })}
        <div className="mt-7 border-t border-border pt-6">
          <p className={`px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-secondary-text ${sidebarCollapsed ? "lg:hidden" : ""}`}>
            Studio
          </p>
          <span
            aria-disabled="true"
            title="Templates are coming soon"
            className={`flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-secondary-text/60 ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""}`}
          >
            <FileStack className="h-[17px] w-[17px]" strokeWidth={1.8} />
            <span className={sidebarCollapsed ? "lg:hidden" : ""}>Templates</span>
            <span className={`ml-auto text-[10px] uppercase tracking-wider ${sidebarCollapsed ? "lg:hidden" : ""}`}>Soon</span>
          </span>
        </div>
      </nav>

      <div className="border-t border-border p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-secondary-background ${sidebarCollapsed ? "lg:justify-center" : ""}`}>
              <Avatar className="h-9 w-9">
                {user?.avatar && <AvatarImage src={user.avatar} alt="" />}
                <AvatarFallback className="bg-primary text-xs font-medium text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className={`min-w-0 flex-1 ${sidebarCollapsed ? "lg:hidden" : ""}`}>
                <span className="block truncate text-[13px] font-medium">{user?.name ?? "Your account"}</span>
                <span className="mt-0.5 block truncate text-[11px] text-secondary-text">{user?.email ?? ""}</span>
              </span>
              <ChevronDown className={`h-4 w-4 text-secondary-text ${sidebarCollapsed ? "lg:hidden" : ""}`} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-60" align="end">
            <DropdownMenuItem onSelect={() => router.push("/#faq")}>
              <CircleHelp className="mr-2 h-4 w-4" />
              Help & FAQ
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push("/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              Account settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled={signingOut} onSelect={() => void signOut()}>
              <LogOut className="mr-2 h-4 w-4" />
              {signingOut ? "Signing out…" : "Sign out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-surface-elevated transition-[width] duration-200 lg:flex ${sidebarCollapsed ? "w-[76px]" : "w-[252px]"}`}>
        {sidebar}
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-border bg-surface-elevated lg:hidden"
            >
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className={`min-h-screen transition-[padding] duration-200 ${sidebarCollapsed ? "lg:pl-[76px]" : "lg:pl-[252px]"}`}>
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 text-secondary-text hover:bg-secondary-background lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
              className="hidden rounded-lg p-2 text-secondary-text transition-colors hover:bg-secondary-background hover:text-foreground lg:inline-flex"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-pressed={sidebarCollapsed}
            >
              {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
            <span className="text-[13px] font-medium text-secondary-text">{title}</span>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className="hidden h-9 items-center gap-2 rounded-lg border border-border px-3 text-[11px] font-medium transition-colors hover:bg-secondary-background xl:inline-flex">
                  <span className="grid h-5 w-5 place-items-center rounded bg-primary text-[9px] text-primary-foreground">P</span>
                  Personal workspace <ChevronDown className="h-3.5 w-3.5 text-secondary-text" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-secondary-text">Workspace</DropdownMenuLabel>
                <DropdownMenuItem disabled className="text-xs">
                  <span className="mr-2 grid h-5 w-5 place-items-center rounded bg-primary text-[9px] text-primary-foreground">P</span>
                  Personal workspace · Current
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <form
              role="search"
              className="relative hidden w-[210px] md:block xl:w-[250px]"
              onSubmit={(event) => {
                event.preventDefault();
                const formData = new FormData(event.currentTarget);
                const query = String(formData.get("workspace-search") ?? "").trim();
                router.push(query ? `/projects?search=${encodeURIComponent(query)}` : "/projects");
              }}
            >
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-secondary-text" />
              <input
                name="workspace-search"
                type="search"
                placeholder="Search projects…"
                aria-label="Search projects"
                maxLength={100}
                className="h-9 w-full rounded-lg border border-border bg-surface-elevated pl-9 pr-3 text-[11px] outline-none transition-colors placeholder:text-secondary-text/70 focus-visible:border-zinc-400 focus-visible:ring-2 focus-visible:ring-ring"
              />
            </form>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className="rounded-lg p-2.5 text-secondary-text transition-colors hover:bg-secondary-background hover:text-foreground" aria-label="Notifications">
                  <Bell className="h-[17px] w-[17px]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[270px] p-3">
                <p className="text-[11px] font-semibold text-foreground">Notifications</p>
                <p className="mt-2 text-[10px] leading-5 text-secondary-text">
                  In-app notifications are not available yet. Check your project list for current generation and project statuses.
                </p>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className="hidden rounded-lg p-2.5 text-secondary-text transition-colors hover:bg-secondary-background hover:text-foreground sm:inline-flex" aria-label="Help and resources">
                  <CircleHelp className="h-[17px] w-[17px]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-secondary-text">Help & resources</DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => router.push("/projects/new")}>Create a website</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => router.push("/settings")}>Account settings</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => router.push("/#faq")}>Product FAQ</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg p-2.5 text-secondary-text transition-colors hover:bg-secondary-background hover:text-foreground"
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            >
              {theme === "light" ? <Moon className="h-[17px] w-[17px]" /> : <Sun className="h-[17px] w-[17px]" />}
            </button>
            <Link
              href="/projects/new"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover sm:px-4"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New website</span>
              <span className="sm:hidden">New</span>
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
