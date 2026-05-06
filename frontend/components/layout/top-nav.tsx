"use client";

import { Sun, Moon, RefreshCw } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

interface TopNavProps {
  onTriggerScrape?: () => void;
  scraping?: boolean;
}

export function TopNav({ onTriggerScrape, scraping }: TopNavProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = useMemo(() => {
    if (!mounted) return false;
    return (resolvedTheme ?? theme) === "dark";
  }, [mounted, resolvedTheme, theme]);

  return (
    <header className="flex items-center justify-between h-14 px-4 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div>
        <h1 className="text-sm font-semibold">LinkedIn Jobs Scraper</h1>
        <p className="text-xs text-muted-foreground">
          Monitor scraped jobs, search, and trigger new scrapes.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={onTriggerScrape}
          disabled={scraping}
        >
          <RefreshCw className="h-4 w-4 mr-1" />
          {scraping ? "Scraping..." : "Scrape Now"}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Toggle theme"
          onClick={() => setTheme(isDark ? "light" : "dark")}
        >
          {/* Avoid SSR hydration mismatch: render icon only after mount */}
          {mounted ? (
            isDark ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )
          ) : (
            <Moon className="h-5 w-5 opacity-0" />
          )}
        </Button>
      </div>
    </header>
  );
}

