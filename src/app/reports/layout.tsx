import type { ReactNode } from "react";
import { ReportNav } from "./report-nav";

export default function ReportsLayout({ children }: { readonly children: ReactNode }) {
  return (
    <>
      <h1>Reports</h1>
      <ReportNav />
      {children}
    </>
  );
}
