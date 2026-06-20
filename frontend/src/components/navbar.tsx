"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, FileText, LayoutDashboard, UserCheck, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Jobs Search", href: "/jobs", icon: Briefcase },
    { name: "Resume Center", href: "/resume", icon: FileText },
    { name: "Applications Tracker", href: "/applications", icon: UserCheck },
    { name: "AI Career Coach", href: "/career-coach", icon: GraduationCap },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 font-heading text-xl font-bold tracking-tight text-primary">
          <GraduationCap className="size-6 text-primary animate-pulse" />
          <span>JobHunter <span className="text-muted-foreground font-light">AI</span></span>
        </Link>
        <nav className="flex items-center gap-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary",
                  isActive ? "text-primary border-b-2 border-primary pb-1 pt-1" : "text-muted-foreground"
                )}
              >
                <Icon className="size-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
