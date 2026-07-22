"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Laptop } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-8 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-lg animate-pulse" />
    );
  }

  return (
    <div className="flex items-center p-0.5 bg-zinc-200/80 dark:bg-zinc-800/80 rounded-md border border-zinc-300/60 dark:border-zinc-700/60">
      <button
        type="button"
        onClick={() => setTheme("light")}
        className={`p-1.5 rounded-md text-xs font-medium transition-all duration-150 cursor-pointer ${
          theme === "light"
            ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-700 dark:text-white"
            : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
        title="Light Mode"
        aria-label="Switch to light mode"
      >
        <Sun className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => setTheme("dark")}
        className={`p-1.5 rounded-md text-xs font-medium transition-all duration-150 cursor-pointer ${
          theme === "dark"
            ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-700 dark:text-white"
            : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
        title="Dark Mode"
        aria-label="Switch to dark mode"
      >
        <Moon className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => setTheme("system")}
        className={`p-1.5 rounded-md text-xs font-medium transition-all duration-150 cursor-pointer ${
          theme === "system"
            ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-700 dark:text-white"
            : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
        title="System Preference"
        aria-label="Switch to system theme"
      >
        <Laptop className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
