"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Building2, Heart, LayoutDashboard, LogIn } from "lucide-react";
import { useAuthStore } from "@/lib/store/authStore";
import { useFavoritesStore } from "@/lib/store/favoritesStore";

const subscribe = () => () => {};

export default function MobileBottomNav() {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const { isAuthenticated, user } = useAuthStore();
  const { ids } = useFavoritesStore();

  const authenticated = mounted && isAuthenticated;
  const savedCount = mounted ? ids.length : 0;
  const dashboardHref = `/dashboard/${user?.role?.toLowerCase() || "tenant"}`;

  const items = [
    { name: "Home", href: "/", icon: House, active: pathname === "/" },
    {
      name: "Explore",
      href: "/properties",
      icon: Building2,
      active: pathname.startsWith("/properties"),
    },
    {
      name: "Saved",
      href: authenticated ? "/dashboard/tenant/favorites" : "/properties?saved=true",
      icon: Heart,
      active: pathname.includes("/favorites"),
      badge: savedCount > 0 ? savedCount : undefined,
    },
    authenticated
      ? {
          name: "Dashboard",
          href: dashboardHref,
          icon: LayoutDashboard,
          active: pathname.startsWith("/dashboard") && !pathname.includes("/favorites"),
        }
      : {
          name: "Log in",
          href: "/login",
          icon: LogIn,
          active: pathname === "/login" || pathname === "/register",
        },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
    >
      <div className="grid grid-cols-4 h-16 max-w-md mx-auto px-2">
        {items.map(({ name, href, icon: Icon, active, badge }) => (
          <Link
            key={name}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-xl text-[11px] font-semibold transition-colors ${
              active
                ? "text-teal-700 dark:text-teal-400"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            }`}
          >
            <span className="relative">
              <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              {badge !== undefined && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-teal-600 text-white text-[10px] leading-4 text-center font-bold">
                  {badge > 9 ? "9+" : badge}
                </span>
              )}
            </span>
            <span>{name}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
