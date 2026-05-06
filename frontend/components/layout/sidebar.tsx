"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, LayoutDashboard, Settings, Menu } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <aside className="border-r border-border/60 bg-card/60 backdrop-blur-xl">
      <div className="flex items-center justify-between px-4 h-14 border-b border-border/60 lg:hidden">
        <div className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-primary" />
          <span className="font-semibold text-sm">LinkedIn Jobs</span>
        </div>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Toggle navigation"
          onClick={() => setOpen((v) => !v)}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>
      <div
        className={cn(
          "lg:block",
          open ? "block" : "hidden"
        )}
      >
        <div className="hidden lg:flex items-center gap-2 px-4 h-14 border-b border-border/60">
          <Briefcase className="h-6 w-6 text-primary" />
          <div>
            <p className="font-semibold text-sm">LinkedIn Jobs Scraper</p>
            <p className="text-xs text-muted-foreground">Personal analytics dashboard</p>
          </div>
        </div>
        <nav className="px-3 py-3 space-y-1 w-64">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
                onClick={() => setOpen(false)}
              >
                <Icon className="h-4 w-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

