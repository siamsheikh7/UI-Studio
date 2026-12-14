"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Sparkles,
  MousePointer2,
  LayoutGrid,
  Code2,
  Check,
  ArrowRight,
  ArrowDown,
  PanelLeft,
  PanelRight,
  RotateCcw,
  RotateCw,
  Monitor,
  Smartphone,
  Tablet,
  Palette,
  Type,
  SlidersHorizontal,
  ChevronDown,
  Bell,
  BellRing,
  Loader2,
  Layers3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const featureItems = [
  { icon: Sparkles, label: "AI-Powered Generation" },
  { icon: MousePointer2, label: "Visual Editing" },
  { icon: LayoutGrid, label: "Responsive Design" },
  { icon: Code2, label: "Export Code" },
] as const;

const deviceSizes = [
  { label: "Desktop", width: "100%", icon: Monitor },
  { label: "Tablet", width: "768px", icon: Tablet },
  { label: "Mobile", width: "390px", icon: Smartphone },
] as const;

export function HeroSection() {
  return (
    <section
      className="relative mx-auto grid max-w-[1320px] items-center gap-10 px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:pt-28"
      aria-labelledby="hero-heading"
    >
      {/* Left Side - Content */}
      <div className="relative z-10 animate-in">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-[10px] font-medium tracking-wide text-secondary-text"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
          </span>
          AI-Powered Website Builder
        </motion.div>

        <motion.h1
          id="hero-heading"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
          className="mt-7 max-w-[680px] text-[clamp(3rem,7vw,6.1rem)] font-medium leading-[.99] tracking-[-.075em]"
        >
          Transform your ideas into{" "}
          <span className="font-serif italic font-normal">beautiful websites</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mt-6 max-w-[540px] text-[14px] leading-7 text-secondary-text sm:text-[15px]"
        >
          Turn a clear creative brief into a validated website design foundation. Shape the direction,
          generate structured design data, and keep each project organized in one workspace.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-8 flex flex-wrap items-center gap-3"
        >
          <Link href="/register">
            <Button className="h-11 gap-2 rounded-lg px-5 text-[12px] font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20">
              Start Building
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/product">
            <Button variant="secondary" className="h-11 gap-2 rounded-lg border border-border bg-white px-4 text-[12px] font-medium transition-colors hover:bg-secondary-background">
              Explore the Product
              <ArrowDown className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[10px] text-secondary-text"
        >
          {featureItems.map((item, index) => (
            <motion.span
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1, duration: 0.4 }}
              className="inline-flex items-center gap-1.5"
            >
              <item.icon className="h-3.5 w-3.5 text-foreground" strokeWidth={2.5} />
              <span>{item.label}</span>
            </motion.span>
          ))}
        </motion.div>
      </div>

      {/* Right Side - Editor Mockup */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
        className="relative"
      >
        <EditorMockup />
      </motion.div>
    </section>
  );
}

function EditorMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[570px]">
      {/* Background glow */}
      <div aria-hidden="true" className="absolute -inset-8 rounded-[40%] bg-zinc-100/80 blur-3xl" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,9,11,0.02)_0%,transparent_100%)]" />
      <div aria-hidden="true" className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTkuOTk5OSAxOGg1LjU1MWUtMDUiIHN0cm9rZT0iI0U0RTNFNyIgc3Ryb2tlLXdpZHRoPSIuNSIvPjwvc3ZnPg==')] opacity-[0.3]" />

      <div className="relative overflow-hidden rounded-[22px] border border-zinc-300/70 bg-white shadow-[0_32px_100px_rgba(9,9,11,.12)]">
        {/* Browser chrome / top bar */}
        <div className="flex h-12 items-center justify-between border-b border-zinc-200/80 bg-zinc-50/80 px-4">
          {/* Window controls */}
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-zinc-200" />
            <span className="h-2 w-2 rounded-full bg-zinc-200" />
            <span className="h-2 w-2 rounded-full bg-zinc-200" />
          </div>

          {/* Address bar / project name */}
          <div className="flex-1 flex items-center justify-center">
            <span className="rounded-md bg-white/80 px-3 py-1 text-[9px] text-secondary-text font-mono">
              my-project.ui-studio.com
            </span>
          </div>

          {/* Top-right actions */}
          <div className="flex items-center gap-2">
            <button className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-200/50 transition-colors" aria-label="Notifications">
              <Bell className="h-4 w-4" strokeWidth={2} />
            </button>
            <button className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-200/50 transition-colors" aria-label="Preview">
              <Monitor className="h-4 w-4" strokeWidth={2} />
            </button>
            <Button size="sm" className="h-8 gap-1.5 px-3">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">Publish</span>
            </Button>
          </div>
        </div>

        {/* Editor toolbar */}
        <div className="flex h-11 items-center justify-between border-b border-zinc-100 bg-white px-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1.5 rounded-lg border border-zinc-200 bg-white">
              <button className="p-1.5 rounded text-zinc-500 hover:text-zinc-700 hover:bg-zinc-100 transition-colors" aria-label="Undo">
                <RotateCcw className="h-4 w-4" strokeWidth={2} />
              </button>
              <button className="p-1.5 rounded text-zinc-500 hover:text-zinc-700 hover:bg-zinc-100 transition-colors" aria-label="Redo">
                <RotateCw className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            <div className="flex items-center gap-1 p-1.5 rounded-lg border border-zinc-200 bg-white">
              <button className="p-1.5 rounded text-zinc-500 hover:text-zinc-700 hover:bg-zinc-100 transition-colors" aria-label="Desktop view">
                <Monitor className="h-4 w-4" strokeWidth={2} />
              </button>
              <button className="p-1.5 rounded text-zinc-500 hover:text-zinc-700 hover:bg-zinc-100 transition-colors" aria-label="Tablet view">
                <Tablet className="h-4 w-4" strokeWidth={2} />
              </button>
              <button className="p-1.5 rounded text-zinc-500 hover:text-zinc-700 hover:bg-zinc-100 transition-colors" aria-label="Mobile view">
                <Smartphone className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[9px] font-medium uppercase tracking-widest text-zinc-400">UI Studio</span>
            <div className="flex items-center gap-1 p-1.5 rounded-lg border border-zinc-200 bg-white">
              <button className="p-1.5 rounded text-zinc-500 hover:text-zinc-700 hover:bg-zinc-100 transition-colors" aria-label="AI Assistant">
                <Sparkles className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>

        {/* Main editor area */}
        <div className="grid min-h-[580px] grid-cols-[96px_1fr_96px] sm:grid-cols-[128px_1fr_128px]">
          {/* Left Sidebar - Components/Elements/Templates/Settings */}
          <aside className="relative border-r border-zinc-200 bg-zinc-50/80 p-2 sm:p-4 overflow-y-auto">
            <div className="mb-6 flex items-center gap-2">
              <span className="h-5 w-5 rounded-md bg-zinc-900" />
              <span className="hidden h-1.5 w-12 rounded bg-zinc-300 sm:block" />
            </div>
            <p className="mb-3 text-[7px] font-semibold uppercase tracking-widest text-zinc-400 sm:text-[8px]">Components</p>

            <nav className="space-y-1" role="navigation" aria-label="Component categories">
              <button className="w-full flex items-center gap-2 rounded-md px-2 py-2 text-[8px] sm:text-[9px] font-medium bg-zinc-900 text-white" aria-current="true">
                <PanelLeft className="h-3.5 w-3.5" strokeWidth={2} />
                Elements
              </button>
              <button className="w-full flex items-center gap-2 rounded-md px-2 py-2 text-[8px] sm:text-[9px] text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors">
                <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2} />
                Templates
              </button>
              <button className="w-full flex items-center gap-2 rounded-md px-2 py-2 text-[8px] sm:text-[9px] text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors">
                <Palette className="h-3.5 w-3.5" strokeWidth={2} />
                Styles
              </button>
              <button className="w-full flex items-center gap-2 rounded-md px-2 py-2 text-[8px] sm:text-[9px] text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors">
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
                Settings
              </button>
            </nav>

            {/* Element list */}
            <div className="mt-8">
              <p className="mb-3 text-[7px] font-semibold uppercase tracking-widest text-zinc-400">Elements</p>
              <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                {[
                  { icon: Type, label: "Heading" },
                  { icon: Type, label: "Text" },
                  { icon: LayoutGrid, label: "Container" },
                  { icon: LayoutGrid, label: "Grid" },
                  { icon: Palette, label: "Image" },
                  { icon: Sparkles, label: "Button" },
                  { icon: Code2, label: "Code" },
                  { icon: SlidersHorizontal, label: "Form" }, 
                ].map((item) => (
                  <button
                    key={item.label}
                    className="w-full flex items-center gap-2 rounded-md px-2 py-2 text-[8px] text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
                  >
                    <item.icon className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Center - Website Preview */}
          <div className="relative flex min-h-0 flex-col">
            {/* Preview header */}
            <div className="flex items-center justify-between border-b border-zinc-100 bg-white p-3 sm:p-4">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <span className="text-[7px] text-zinc-400">my-project.ui-studio.com</span>
                <div className="flex items-center gap-2">
                  <span className="h-1 w-6 rounded bg-zinc-200" />
                  <span className="h-1 w-6 rounded bg-zinc-200" />
                  <span className="h-3 w-9 rounded bg-zinc-900" />
                </div>
              </div>

              <div className="relative mt-3 min-h-[480px] sm:min-h-[520px] overflow-hidden rounded-md bg-[#F0EFEC] p-5 sm:p-8">
                {/* Background decorative elements */}
                <div className="absolute right-0 top-0 h-full w-[48%] bg-[linear-gradient(135deg,#d9d7d1,#b7b5af_45%,#e9e8e4)]" aria-hidden="true" />
                <div className="absolute right-[9%] top-[17%] h-[68%] w-[33%] rotate-[7deg] rounded-t-[48%] bg-zinc-800 shadow-[0_18px_32px_rgba(0,0,0,.12)]" aria-hidden="true" />
                <div className="absolute right-[15%] top-[25%] h-[58%] w-[21%] rotate-[7deg] rounded-t-[48%] bg-zinc-500" aria-hidden="true" />

                {/* Website content preview */}
                <div className="relative z-10 max-w-[58%]">
                  {/* Selected element indicator */}
                  <div className="absolute -left-3 -top-3 flex items-center gap-1.5 rounded-t bg-zinc-900 px-2 py-1 text-[7px] text-white sm:-left-px sm:-top-6">
                    Hero section · selected
                    <div className="absolute -left-1 -top-1 h-2 w-2 rounded-sm border border-white bg-zinc-900" />
                    <div className="absolute -right-1 -top-1 h-2 w-2 rounded-sm border border-white bg-zinc-900" />
                    <div className="absolute -bottom-1 -left-1 h-2 w-2 rounded-sm border border-white bg-zinc-900" />
                    <div className="absolute -bottom-1 -right-1 h-2 w-2 rounded-sm border border-white bg-zinc-900" />
                  </div>

                  <span className="text-[7px] font-medium uppercase tracking-[.2em] text-zinc-500">UI Studio</span>
                  <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                    className="mt-5 text-[clamp(1.35rem,3vw,2.7rem)] font-medium leading-[1.02] tracking-[-.06em]"
                  >
                    Transform your ideas into{" "}
                    <span className="font-serif italic font-normal">beautiful websites</span>
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                    className="mt-3 max-w-[180px] text-[8px] leading-4 text-zinc-500 sm:text-[10px]"
                  >
                    Turn a clear creative brief into a validated website design foundation.
                  </motion.p>
                  <motion.span
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7, duration: 0.5 }}
                    className="mt-5 inline-flex w-fit items-center gap-1.5 rounded bg-zinc-900 px-2.5 py-1.5 text-[7px] text-white"
                  >
                    Start Building <ArrowRight className="h-2.5 w-2.5" />
                  </motion.span>

                  <div className="mt-auto flex items-center justify-between border-t border-zinc-400/30 pt-2 text-[7px] text-zinc-500">
                    <span>Independent by nature</span>
                    <span>Visual concept</span>
                  </div>
                </div>
              </div>

              {/* Floating text formatting toolbar */}
              <div className="absolute bottom-[120px] left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 rounded-lg border border-zinc-300 bg-white p-1.5 shadow-lg" aria-hidden="true">
                <button className="p-1.5 rounded text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors" aria-label="Bold">
                  <Type className="h-3.5 w-3.5 font-bold" strokeWidth={2} />
                </button>
                <button className="p-1.5 rounded text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors" aria-label="Italic">
                  <Type className="h-3.5 w-3.5 italic" strokeWidth={2} />
                </button>
                <div className="w-px h-5 bg-zinc-200 mx-1" />
                <button className="p-1.5 rounded text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors" aria-label="Link">
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
                <button className="p-1.5 rounded text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors" aria-label="Color">
                  <Palette className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </div>

              {/* Device selector */}
              <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1 rounded-lg border border-zinc-300 bg-white p-1 shadow-lg" aria-hidden="true">
                {deviceSizes.map((device, index) => (
                  <button
                    key={device.label}
                    className={`p-1.5 rounded text-[7px] font-medium transition-colors ${
                      index === 0
                        ? "bg-zinc-900 text-white"
                        : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
                    }`}
                    aria-label={device.label}
                  >
                    {device.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar - Properties Panel */}
          <aside className="relative border-l border-zinc-200 bg-zinc-50/70 p-3 sm:p-4 overflow-y-auto">
            <div className="flex items-center gap-1.5 border-b border-zinc-200 pb-2">
              <PanelRight className="h-3 w-3 text-zinc-500" strokeWidth={2} />
              <span className="text-[8px] font-semibold">Properties</span>
            </div>

            {/* Tabs */}
            <div className="mt-3 flex gap-1 bg-zinc-100 rounded-lg p-1" role="tablist">
              <button
                role="tab"
                aria-selected="true"
                className="flex-1 rounded-md bg-white px-2 py-1.5 text-[7px] font-medium text-zinc-900 shadow-sm"
              >
                Design
              </button>
              <button
                role="tab"
                aria-selected="false"
                className="flex-1 rounded-md px-2 py-1.5 text-[7px] font-medium text-zinc-500 hover:text-zinc-700"
              >
                Advanced
              </button>
            </div>

            {/* Properties content */}
            <div className="mt-4 space-y-4">
              {/* Typography */}
              <div>
                <p className="mb-2 text-[7px] font-medium uppercase tracking-widest text-zinc-400">Typography</p>
                <div className="space-y-2">
                  <div>
                    <label className="block text-[7px] font-medium text-zinc-500 mb-1">Font Family</label>
                    <select className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[8px] text-zinc-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                      <option>Inter</option>
                      <option>Geist</option>
                      <option>System UI</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[7px] font-medium text-zinc-500 mb-1">Font Size</label>
                    <select className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[8px] text-zinc-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                      <option>14px</option>
                      <option>16px</option>
                      <option selected>18px</option>
                      <option>20px</option>
                      <option>24px</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[7px] font-medium text-zinc-500 mb-1">Font Weight</label>
                    <select className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[8px] text-zinc-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                      <option>400</option>
                      <option>500</option>
                      <option selected>600</option>
                      <option>700</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Color */}
              <div>
                <p className="mb-2 text-[7px] font-medium uppercase tracking-widest text-zinc-400">Color</p>
                <div className="flex gap-2">
                  <button className="flex-1 h-10 rounded-md border-2 border-zinc-900 bg-zinc-900" aria-label="Text color: black" />
                  <button className="flex-1 h-10 rounded-md border-2 border-zinc-300 bg-white" aria-label="Text color: white" />
                  <button className="flex-1 h-10 rounded-md border-2 border-zinc-300 bg-zinc-600" aria-label="Text color: gray" />
                </div>
              </div>

              {/* Spacing */}
              <div>
                <p className="mb-2 text-[7px] font-medium uppercase tracking-widest text-zinc-400">Spacing</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[7px] font-medium text-zinc-500 mb-1">Padding</label>
                    <input type="number" value="32" className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[8px] text-zinc-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
                  </div>
                  <div>
                    <label className="block text-[7px] font-medium text-zinc-500 mb-1">Margin</label>
                    <input type="number" value="0" className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[8px] text-zinc-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
                  </div>
                </div>
              </div>

              {/* Background */}
              <div>
                <p className="mb-2 text-[7px] font-medium uppercase tracking-widest text-zinc-400">Background</p>
                <div className="flex gap-2">
                  <button className="flex-1 h-10 rounded-md border-2 border-zinc-300 bg-white" aria-label="Background: white" />
                  <button className="flex-1 h-10 rounded-md border-2 border-zinc-300 bg-zinc-50" aria-label="Background: light gray" />
                  <button className="flex-1 h-10 rounded-md border-2 border-zinc-300 bg-zinc-900" aria-label="Background: dark" />
                </div>
              </div>
            </div>

            {/* Selected element indicator */}
            <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-3">
              <div className="flex items-center gap-1.5 border-b border-zinc-200 pb-2">
                <PanelRight className="h-3 w-3 text-zinc-500" strokeWidth={2} />
                <span className="text-[8px] font-semibold">Selected element</span>
              </div>
              <p className="mt-3 text-[7px] font-medium">Hero section</p>
              <div className="mt-2 flex gap-1">
                {["bg-zinc-900", "bg-zinc-300", "bg-zinc-100", "bg-white"].map((color) => (
                  <span key={color} className={`h-4 w-4 rounded border border-zinc-200 ${color}`} />
                ))}
              </div>
              <div className="mt-3 space-y-1.5">
                <div className="h-1.5 w-full rounded bg-zinc-200" />
                <div className="h-1.5 w-3/4 rounded bg-zinc-200" />
                <div className="h-1.5 w-5/6 rounded bg-zinc-200" />
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom status bar */}
        <div className="flex items-center justify-between border-t border-zinc-200 bg-white px-3 py-2 text-[8px] text-secondary-text sm:px-4">
          <span className="inline-flex items-center gap-1.5">
            <Layers3 className="h-3 w-3" strokeWidth={2} />
            Generation foundation
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-3 w-3" strokeWidth={2} />
            Illustrative product concept
          </span>
        </div>

        {/* AI Generation floating card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.5 }}
          className="absolute bottom-4 right-4 z-30 w-80 rounded-xl border border-zinc-200 bg-white p-4 shadow-xl"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <p className="font-medium text-foreground">AI Generation</p>
              <p className="text-[10px] text-secondary-text">Ready to generate</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 text-primary animate-spin" strokeWidth={2} />
            <span className="text-[11px] text-secondary-text">Analyzing brief…</span>
          </div>
          <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 p-2 text-[10px] text-zinc-500">
            Your brief will be validated against the shared Design schema before saving.
          </div>
        </motion.div>

        {/* Success notification */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.8, duration: 0.5 }}
          className="absolute bottom-4 left-4 z-30 w-72 rounded-xl border border-zinc-200 bg-white p-4 shadow-xl"
        >
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-success/10 text-success">
              <Check className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <div>
              <p className="font-medium text-foreground">Your website is ready!</p>
              <p className="text-[10px] text-secondary-text">Generation completed successfully</p>
            </div>
          </div>
          <button className="mt-3 w-full text-sm font-medium text-primary hover:underline">
            View in editor
          </button>
        </motion.div>

        {/* Responsive preview indicator */}
        <div className="absolute bottom-3 right-3 z-20 hidden items-center gap-1 rounded-full border border-white/60 bg-white/70 px-2.5 py-1 text-[8px] text-zinc-600 backdrop-blur sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-800" />
          <span>Device preview is not implemented</span>
        </div>
      </div>
    </div>
  );
}