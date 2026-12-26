"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const REPORTS = [
  { href: "/reports/pnl", label: "Profit & Loss" },
  { href: "/reports/balances", label: "Account balances" },
];

export function ReportNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Reports" className="filter">
      {REPORTS.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
