"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { MessageSquare, Plus, Users, Moon, Sun, Monitor } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

type Theme = "light" | "dark" | "system";

export function Navigation() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("theme") as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
      applyTheme(savedTheme);
    } else {
      // Default to dark theme
      applyTheme("dark");
    }
  }, []);

  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement;
    
    if (newTheme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.className = systemTheme;
    } else {
      root.className = newTheme;
    }
  };

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    applyTheme(newTheme);
  };

  const links = [
    { href: "/", label: "Chat", icon: MessageSquare },
    { href: "/profile", label: "Profile", icon: Plus },
    { href: "/creators", label: "Creators", icon: Users },
  ];

  if (!mounted) return null;

  return (
    <nav className="fixed left-0 top-0 h-screen w-24 flex flex-col items-center">
      <div className="p-6 flex flex-col justify-between h-full">
        <Link href="/" className="hover:opacity-80 mb-8">
          <Image src="/logo.png" alt="Tidbit" width={72} height={48} />
        </Link>
        <div className="space-y-2 flex-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`w-16 h-16 aspect-square w-full flex justify-center items-center rounded-2xl transition-all duration-300 ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon size={24} />
              </Link>
            );
          })}
        </div>

        {/* Theme Toggle Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="w-16 h-16 rounded-2xl hover:bg-primary/10 text-foreground"
            >
              {theme === "light" ? (
                <Sun size={24} />
              ) : theme === "dark" ? (
                <Moon size={24} />
              ) : (
                <Monitor size={24} />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent side="right" align="end" className="w-48 p-2 ml-2">
            <div className="space-y-1">
              <Button
                variant={theme === "light" ? "secondary" : "ghost"}
                className="w-full justify-start text-foreground hover:text-foreground"
                onClick={() => handleThemeChange("light")}
              >
                <Sun size={16} className="mr-2" />
                Light
              </Button>
              <Button
                variant={theme === "dark" ? "secondary" : "ghost"}
                className="w-full justify-start text-foreground hover:text-foreground"
                onClick={() => handleThemeChange("dark")}
              >
                <Moon size={16} className="mr-2" />
                Dark
              </Button>
              <Button
                variant={theme === "system" ? "secondary" : "ghost"}
                className="w-full justify-start text-foreground hover:text-foreground"
                onClick={() => handleThemeChange("system")}
              >
                <Monitor size={16} className="mr-2" />
                System
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </nav>
  );
}

