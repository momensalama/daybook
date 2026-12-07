"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "./Brand";

const links = [
  { href: "/journal", label: "Journal" },
  { href: "/history", label: "Mood history" },
];

export default function WorkspaceHeader() {
  const path = usePathname();

  return (
    <header className="workspace-header">
      <div className="site-width workspace-bar">
        <Brand />
        <nav aria-label="Workspace" className="workspace-nav">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={path === href || path.startsWith(href + "/") ? "location" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="account-button"><UserButton /></div>
      </div>
    </header>
  );
}
