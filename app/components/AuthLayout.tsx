import type { ReactNode } from "react";
import Brand from "./Brand";

export const authAppearance = {
  variables: {
    colorPrimary: "var(--button)",
    colorPrimaryForeground: "var(--button-ink)",
    colorBackground: "var(--surface)",
    colorForeground: "var(--ink)",
    colorMutedForeground: "var(--muted)",
    colorInput: "var(--paper)",
    colorInputForeground: "var(--ink)",
    colorDanger: "var(--danger)",
    fontFamily: "var(--sans)",
    borderRadius: "0.55rem",
  },
  elements: {
    rootBox: { width: "100%", maxWidth: "26rem" },
    cardBox: { width: "100%", maxWidth: "100%", boxShadow: "none" },
    card: { border: "1px solid var(--line)", boxShadow: "none" },
    headerTitle: { fontFamily: "var(--serif)", fontSize: "2.25rem", fontWeight: "400" },
    formButtonPrimary: { boxShadow: "none" },
  },
};

export default function AuthLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <>
      <header className="site-header site-width"><Brand /></header>
      <main className="auth-grid site-width">
        <div className="auth-copy"><h1>{title}</h1><p>{description}</p></div>
        <div className="auth-form">{children}</div>
      </main>
    </>
  );
}
