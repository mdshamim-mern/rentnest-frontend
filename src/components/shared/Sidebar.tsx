"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building,
  FileText,
  PlusCircle,
  CreditCard,
  User as UserIcon,
  MessageSquare,
  Search,
  CalendarDays,
  Heart,
  LifeBuoy,
  ArrowUpRight,
} from "lucide-react";
import { useAuthStore } from "@/lib/store/authStore";

interface SidebarProps {
  onNavigate?: () => void;
}

export default function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);

  const photoUrl = ((user as { profile?: { photo?: string } } | null)?.profile?.photo || "").trim();
  const showPhoto = Boolean(photoUrl) && failedPhoto !== photoUrl;

  const adminLinks = [
    { name: "Overview", href: "/dashboard/admin", icon: <LayoutDashboard className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Saved Searches", href: "/dashboard/admin/saved-searches", icon: <Search className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Users", href: "/dashboard/admin/users", icon: <Users className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Properties", href: "/dashboard/admin/properties", icon: <Building className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "All Requests", href: "/dashboard/admin/requests", icon: <FileText className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Messages", href: "/dashboard/admin/messages", icon: <MessageSquare className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Profile Settings", href: "/dashboard/admin/profile", icon: <UserIcon className="w-5 h-5 mr-3 shrink-0" /> },
  ];

  const landlordLinks = [
    { name: "Overview", href: "/dashboard/landlord", icon: <LayoutDashboard className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Saved Searches", href: "/dashboard/landlord/saved-searches", icon: <Search className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "My Properties", href: "/dashboard/landlord/properties", icon: <Building className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Add Property", href: "/dashboard/landlord/properties/new", icon: <PlusCircle className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Tour Requests", href: "/dashboard/landlord/tours", icon: <CalendarDays className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Rental Requests", href: "/dashboard/landlord/requests", icon: <FileText className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Profile Settings", href: "/dashboard/landlord/profile", icon: <UserIcon className="w-5 h-5 mr-3 shrink-0" /> },
  ];

  const tenantLinks = [
    { name: "Overview", href: "/dashboard/tenant", icon: <LayoutDashboard className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Saved Homes", href: "/dashboard/tenant/favorites", icon: <Heart className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Saved Searches", href: "/dashboard/tenant/saved-searches", icon: <Search className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "My Requests", href: "/dashboard/tenant/requests", icon: <FileText className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Payment History", href: "/dashboard/tenant/payments", icon: <CreditCard className="w-5 h-5 mr-3 shrink-0" /> },
    { name: "Profile Settings", href: "/dashboard/tenant/profile", icon: <UserIcon className="w-5 h-5 mr-3 shrink-0" /> },
  ];

  let links = tenantLinks;
  if (user?.role === "ADMIN") links = adminLinks;
  if (user?.role === "LANDLORD") links = landlordLinks;

  return (
    <div className="workspace-sidebar flex flex-col h-full bg-white/75 dark:bg-slate-900/80 backdrop-blur-2xl border-r border-slate-200/70 dark:border-slate-800 shadow-[4px_0_24px_-12px_rgba(15,23,42,0.08)] w-64 md:w-72 shrink-0 z-40">
      <div className="sidebar-links flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
          <span className="sidebar-workspace-label">RentNest workspace</span>
          <span className="sidebar-workspace-role">
            {user?.role === "ADMIN"
              ? "Platform management"
              : user?.role === "LANDLORD"
              ? "Property management"
              : "Your rental journey"}
          </span>
        </h2>
        <nav className="space-y-2 pb-6">
          {links.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href === "/dashboard/landlord/properties" &&
                pathname.startsWith("/dashboard/landlord/properties/edit"));
            return (
              <Link
                key={link.name}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                onClick={onNavigate}
                className={`flex items-center px-4 py-3.5 rounded-2xl transition-all duration-200 font-medium ${
                  isActive
                    ? "bg-teal-700 text-white shadow-md shadow-teal-900/20"
                    : "text-slate-600 dark:text-slate-300 hover:bg-teal-50/70 dark:hover:bg-teal-950/50 hover:text-teal-700 dark:hover:text-teal-300"
                }`}
              >
                {link.icon}
                {link.name}
              </Link>
            );
          })}
        </nav>
        <Link href="/properties" onClick={onNavigate} className="sidebar-explore">
          <Building size={19} />
          Explore properties
          <ArrowUpRight size={17} />
        </Link>
        <Link href="/help" onClick={onNavigate} className="sidebar-help">
          <LifeBuoy size={18} />
          Help &amp; support
        </Link>
      </div>

      <div className="sidebar-account p-5 border-t border-slate-200/70 dark:border-slate-800 mt-auto bg-slate-50/60 dark:bg-slate-900/70 shrink-0">
        <div className="flex items-center bg-white/80 dark:bg-slate-800/70 backdrop-blur-sm p-3.5 rounded-2xl border border-slate-200/70 dark:border-slate-700/80 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-600 to-teal-800 flex items-center justify-center text-white font-bold text-base shrink-0 overflow-hidden shadow-inner">
            {showPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt={user?.name || "User"}
                onError={() => setFailedPhoto(photoUrl)}
                className="w-full h-full object-cover"
              />
            ) : (
              user?.name?.charAt(0)?.toUpperCase() || "U"
            )}
          </div>
          <div className="ml-3 overflow-hidden">
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {user?.name}
            </p>
            <p className="text-xs font-semibold text-teal-800 dark:text-teal-300 capitalize bg-teal-50 dark:bg-teal-950/80 border border-teal-200/60 dark:border-teal-800/80 px-2 py-0.5 rounded-full inline-block mt-1">
              {user?.role?.toLowerCase()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
