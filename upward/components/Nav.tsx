"use client";
// components/Nav.tsx
// Top navigation bar shared across authenticated pages.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/dashboard", label: "Today" },
  { href: "/mind", label: "Mind" },
  { href: "/history", label: "History" },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <nav className="border-b border-stone-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-lg mx-auto px-4 flex items-center justify-between h-14">
        {/* Logo */}
        <span className="font-semibold text-stone-900 tracking-tight">
          Upward
        </span>

        {/* Links */}
        <div className="flex items-center gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                pathname === link.href
                  ? "bg-stone-100 text-stone-900"
                  : "text-stone-500 hover:text-stone-800 hover:bg-stone-50"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="text-xs text-stone-400 hover:text-stone-600"
        >
          Out
        </button>
      </div>
    </nav>
  );
}
