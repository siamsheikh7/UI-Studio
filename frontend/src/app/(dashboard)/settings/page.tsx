"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LockKeyhole, Moon, Sun, UserRound } from "lucide-react";
import { apiFetch, readApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    let active = true;
    const savedTheme = window.localStorage.getItem("ui-studio-theme") === "dark" ? "dark" : "light";
    setTheme(savedTheme);
    apiFetch("/api/auth/me")
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error(await readApiError(response));
        const payload = await response.json();
        const currentUser = payload?.data?.user as User | undefined;
        if (active && currentUser) {
          setUser(currentUser);
          setName(currentUser.name);
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load your account.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingProfile(true);
    setError("");
    setNotice("");
    try {
      const response = await apiFetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      const payload = await response.json();
      setUser(payload?.data?.user ?? user);
      setNotice("Your profile has been updated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save your profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (newPassword.length < 12) {
      setError("Choose a new password with at least 12 characters.");
      return;
    }
    setSavingPassword(true);
    try {
      const response = await apiFetch("/api/auth/change-password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      setNotice("Password changed. Please sign in again with your new password.");
      router.replace("/login");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not change your password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const changeTheme = (nextTheme: "light" | "dark") => {
    setTheme(nextTheme);
    window.localStorage.setItem("ui-studio-theme", nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  };

  if (loading) {
    return <div className="mx-auto max-w-3xl animate-pulse space-y-4"><div className="h-8 w-48 rounded bg-secondary-background" /><div className="h-56 rounded-2xl bg-secondary-background" /></div>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.17em] text-secondary-text">Your account</p>
        <h1 className="text-[clamp(2rem,4vw,2.7rem)] font-semibold leading-none tracking-[-0.055em]">Settings</h1>
        <p className="mt-3 text-[13px] text-secondary-text">Manage the details and access for your workspace.</p>
      </motion.header>

      {(error || notice) && (
        <div role={error ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-[12px] ${error ? "border-red-200 bg-red-50 text-red-800" : "border-zinc-200 bg-zinc-50 text-zinc-700"}`}>
          {error || notice}
        </div>
      )}

      <section className="rounded-2xl border border-border bg-surface-elevated">
        <div className="flex items-start gap-3 border-b border-border px-5 py-5 sm:px-7">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-secondary-background"><UserRound className="h-4 w-4" /></span>
          <div>
            <h2 className="text-[14px] font-semibold">Profile details</h2>
            <p className="mt-1 text-[11px] text-secondary-text">This information is associated with your account.</p>
          </div>
        </div>
        <form onSubmit={saveProfile} className="space-y-5 p-5 sm:p-7">
          <div className="space-y-2">
            <Label htmlFor="account-name">Display name</Label>
            <Input id="account-name" value={name} onChange={(event) => setName(event.target.value)} minLength={1} maxLength={120} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="account-email">Email address</Label>
            <Input id="account-email" type="email" value={user?.email ?? ""} readOnly className="bg-secondary-background text-secondary-text" />
            <p className="text-[10px] text-secondary-text">Email changes aren’t available in this version.</p>
          </div>
          <div className="flex justify-end border-t border-border pt-5">
            <Button type="submit" loading={savingProfile} disabled={savingProfile || !user || name.trim() === user.name}>
              Save profile
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-border bg-surface-elevated">
        <div className="flex items-start gap-3 border-b border-border px-5 py-5 sm:px-7">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-secondary-background"><LockKeyhole className="h-4 w-4" /></span>
          <div>
            <h2 className="text-[14px] font-semibold">Password and security</h2>
            <p className="mt-1 text-[11px] text-secondary-text">Changing your password ends the current refresh session.</p>
          </div>
        </div>
        <form onSubmit={changePassword} className="space-y-5 p-5 sm:p-7">
          <div className="space-y-2">
            <Label htmlFor="current-password">Current password</Label>
            <Input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required maxLength={72} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required minLength={12} maxLength={72} />
            <p className="text-[10px] text-secondary-text">Use at least 12 characters.</p>
          </div>
          <div className="flex justify-end border-t border-border pt-5">
            <Button type="submit" variant="outline" loading={savingPassword} disabled={savingPassword || !currentPassword || !newPassword}>
              Change password
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-border bg-surface-elevated p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-secondary-background">{theme === "light" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</span>
          <div>
            <h2 className="text-[14px] font-semibold">Appearance</h2>
            <p className="mt-1 text-[11px] text-secondary-text">Choose a workspace theme for this browser.</p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {(["light", "dark"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={theme === option}
              onClick={() => changeTheme(option)}
              className={`rounded-xl border px-4 py-3 text-left text-[12px] font-medium capitalize transition-colors ${theme === option ? "border-zinc-900 bg-zinc-50" : "border-border hover:bg-secondary-background"}`}
            >
              {option} mode
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
