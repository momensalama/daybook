import type { Metadata } from "next";
import WorkspaceHeader from "../components/WorkspaceHeader";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#workspace-content">Skip to content</a>
      <WorkspaceHeader />
      <main id="workspace-content" className="workspace site-width" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
