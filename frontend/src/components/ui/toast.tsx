import { Toaster as Sonner } from "sonner";

interface ToasterProps {
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "bottom-center";
}

export function Toaster({ position = "top-right" }: ToasterProps) {
  return (
    <Sonner
      theme="system"
      className="toaster group"
      position={position}
      toastOptions={{
        classNames: {
          toast: "group toast group-[.toaster]:bg-surface-elevated group-[.toaster]:border group-[.toaster]:border-border group-[.toaster]:shadow-lg group-[.toaster]:text-foreground group-[.toaster]:rounded-xl group-[.toaster]:px-4 group-[.toaster]:py-3",
          description: "group-[.toast]:text-secondary-text group-[.toast]:text-sm",
          actionButton: "group-[.toast]:bg-secondary-background group-[.toast]:text-foreground group-[.toast]:hover:bg-accent-hover",
          cancelButton: "group-[.toast]:text-secondary-text group-[.toast]:hover:text-foreground",
          loader: "group-[.toast]:bg-secondary-text/50",
          closeButton: "group-[.toast]:text-secondary-text group-[.toast]:hover:text-foreground",
        },
      }}
    />
  );
}