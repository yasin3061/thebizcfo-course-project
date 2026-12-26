"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SCREENS = [
  { href: "/", label: "Dashboard" },
  { href: "/customers", label: "Customers" },
  { href: "/invoices", label: "Invoices" },
  { href: "/expenses", label: "Expenses" },
  { href: "/ledger", label: "Ledger" },
  { href: "/reports", label: "Reports" },
];

/** A screen's pages all start with its address, except that every address starts with "/". */
const isOn = (href: string, pathname: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);

export function MainNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main">
      {SCREENS.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={isOn(href, pathname) ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
