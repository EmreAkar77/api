"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CheckSquare, CloudSun, Code2, Layers3 } from "lucide-react";

const navigation = [
  { href: "/", label: "Görev defteri", icon: CheckSquare },
  { href: "/konsol", label: "API test konsolu", icon: Code2 },
  { href: "/hava", label: "Hava durumu", icon: CloudSun },
  { href: "/nasil-calisir", label: "Nasıl çalışır?", icon: BookOpen },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
      <div className="flex items-center gap-3 px-5 py-5 lg:px-7 lg:py-8">
        <div className="flex size-10 items-center justify-center rounded-xl bg-blue-700 text-white">
          <Layers3 aria-hidden="true" size={21} />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-950">Görev Defteri</p>
          <p className="text-xs text-slate-500">API çalışma alanı</p>
        </div>
      </div>

      <nav
        aria-label="Ana navigasyon"
        className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:px-4"
      >
        {navigation.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-800"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              }`}
            >
              <Icon aria-hidden="true" size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mx-5 mb-6 mt-8 hidden rounded-2xl bg-slate-50 p-4 lg:block">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          BTÖ-303
        </p>
        <p className="mt-1 text-sm font-medium text-slate-800">
          Web Tabanlı Programlama
        </p>
      </div>
    </aside>
  );
}
