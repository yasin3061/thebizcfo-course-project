import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { MainNav } from "@/app/_components/main-nav";
import { business } from "@/domain/business";
import "./styles/tokens.css";
import "./styles/global.css";

export const metadata: Metadata = {
  title: { default: business.name, template: `%s | ${business.name}` },
  // `start.bat` and `check.bat` look for this name to tell our app from another one on the same port.
  // To change it, change it in `scripts/start-local.mjs` and `scripts/check.ps1` too.
  applicationName: "finance-tracker",
};

// Every screen shows live data from the database, so none may be built ahead of time.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <header className="site-header">
          <Link href="/" className="business-name">
            {business.name}
          </Link>
          <MainNav />
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
