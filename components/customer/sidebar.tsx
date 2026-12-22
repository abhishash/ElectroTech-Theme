"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Headset,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Settings2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { BRAND_NAME, imageBaseUrl } from "@/lib/constants";

const navItems = [
  { href: "/customer", label: "Overview", icon: LayoutDashboard },
  { href: "/customer/profile", label: "Profile", icon: Settings2 },
  { href: "/customer/orders", label: "My orders", icon: Package },
  { href: "/customer/addresses", label: "Addresses", icon: MapPin },
  { href: "/customer/support", label: "Support", icon: Headset },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const name = session?.user?.name?.trim() || "Customer";
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0].toUpperCase()).join("");
  const imageUrl = session?.user?.image ? `${imageBaseUrl}${session.user.image}` : null;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      await signOut({ callbackUrl: "/login" });
      setIsLoggingOut(false);
    }
  };

  return (
    <aside className="w-full">
      <div className="hidden overflow-hidden rounded-[28px] border max-h-[86dvh] border-slate-200 bg-white shadow-sm lg:block">
        <div className="relative isolate overflow-hidden bg-gradient-to-br from-primary-500 to-primary-900 px-5 pb-2 pt-4 text-white">
          <div className="pointer-events-none absolute -right-12 -top-16 -z-10 h-40 w-40 rounded-full border-[24px] border-white/10" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">Your account</span>
            <Sparkles className="h-4 w-4 text-white/80" />
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/30 bg-white/15 text-lg font-bold text-white shadow-sm">
              {imageUrl ? (
                <Image src={imageUrl} alt={`${name} profile`} fill sizes="56px" unoptimized className="object-cover" />
              ) : initials}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{name}</p>
              <p className="mt-0.5 truncate text-xs text-white/70">{session?.user?.email || session?.user?.phone || "Welcome to your account"}</p>
            </div>
          </div>
          <Link href="/customer/profile" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 transition hover:text-white">
            Manage profile <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <nav aria-label="Customer navigation" className="space-y-1.5 p-3">
          <p className="px-3 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Account menu</p>
          {navItems.map((item) => (
            <NavItem key={item.href} href={item.href} label={item.label} icon={<item.icon className="h-[18px] w-[18px]" />} active={isActivePath(pathname, item.href)} />
          ))}
        </nav>

        <div className="mx-3 border-t border-slate-100" />
        <div className="p-3">
          <div className="mb-3 flex items-center gap-2 rounded-2xl bg-primary-500/[0.06] px-3 py-3 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary-500" />
            <span>Your account details are kept secure.</span>
          </div>
          <Button variant="ghost" onClick={handleLogout} disabled={isLoggingOut} className="h-10 w-full justify-start gap-3 rounded-xl px-3 text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-700">
            <LogOut className="h-[18px] w-[18px]" />
            {isLoggingOut ? "Signing out…" : "Sign out"}
          </Button>
          <p className="mt-3 text-center text-[11px] font-medium tracking-wide text-slate-400">{BRAND_NAME}</p>
        </div>
      </div>

      <nav aria-label="Customer navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-12px_32px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-stretch justify-between gap-1">
          {navItems.map((item) => (
            <MobileNavItem key={item.href} href={item.href} label={item.label === "Overview" ? "Home" : item.label} icon={<item.icon className="h-[19px] w-[19px]" />} active={isActivePath(pathname, item.href)} />
          ))}
        </div>
      </nav>
    </aside>
  );
}

function isActivePath(pathname: string, href: string) {
  return pathname === href || (href !== "/customer" && pathname.startsWith(`${href}/`));
}

function NavItem({ icon, label, href, active }: { icon: ReactNode; label: string; href: string; active: boolean }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-primary-500 text-white shadow-md shadow-primary-500/20" : "text-slate-600 hover:bg-primary-500/[0.06] hover:text-primary-900"}`}>
      <span className={active ? "text-white" : "text-slate-400 transition group-hover:text-primary-500"}>{icon}</span>
      <span className="flex-1">{label}</span>
      {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
    </Link>
  );
}

function MobileNavItem({ icon, label, href, active }: { icon: ReactNode; label: string; href: string; active: boolean }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold transition sm:text-[11px] ${active ? "bg-primary-500/10 text-primary-900" : "text-slate-500 hover:bg-slate-50"}`}>
      <span className={`flex h-7 w-8 items-center justify-center rounded-lg ${active ? "bg-primary-500 text-white shadow-sm" : "text-slate-500"}`}>{icon}</span>
      <span className="max-w-full truncate">{label}</span>
    </Link>
  );
}
