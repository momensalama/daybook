"use client";

import { SignIn, useSignIn } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authAppearance } from "./AuthLayout";
import Icon from "./Icon";

export default function DemoSignIn({ email, password }: { email: string; password: string }) {
  const [showClerk, setShowClerk] = useState(false);
  const [error, setError] = useState("");
  const [verifyDemo, setVerifyDemo] = useState(false);
  const { signIn, fetchStatus } = useSignIn();
  const router = useRouter();
  const pathname = usePathname();

  async function finishSignIn() {
    const finalized = await signIn.finalize({
      navigate: ({ decorateUrl }) => {
        const destination = decorateUrl("/journal");
        if (destination.startsWith("http")) window.location.assign(destination);
        else router.push(destination);
      },
    });
    if (finalized.error) setError(finalized.error.message || "Couldn’t finish signing in. Please try again.");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      const submittedEmail = String(form.get("email") || "");
      const result = await signIn.password({
        emailAddress: submittedEmail,
        password: String(form.get("password") || ""),
      });
      if (result.error) {
        setError(result.error.message || "Couldn’t sign in. Please try again.");
        return;
      }
      if (signIn.status === "needs_client_trust" && submittedEmail === email) {
        const sent = await signIn.mfa.sendEmailCode();
        if (sent.error) setError(sent.error.message || "Couldn’t start verification. Please try again.");
        else setVerifyDemo(true);
        return;
      }
      if (signIn.status !== "complete") {
        setError("This account requires another verification step. Use the other sign-in option to continue.");
        return;
      }
      await finishSignIn();
    } catch {
      setError("Couldn’t sign in. Please try again.");
    }
  }

  async function handleVerification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const verified = await signIn.mfa.verifyEmailCode({ code: String(form.get("code") || "") });
      if (verified.error) {
        setError(verified.error.message || "Couldn’t verify the code. Please try again.");
        return;
      }
      await finishSignIn();
    } catch {
      setError("Couldn’t verify the code. Please try again.");
    }
  }

  if (showClerk || pathname !== "/sign-in") {
    return <SignIn appearance={authAppearance} />;
  }

  return (
    <div className="demo-signin">
      <p className="eyebrow">Explore Daybook</p>
      <h2>Try the journal</h2>
      <p className="demo-intro">Sign in with the shared demo account to explore entries and reflections.</p>
      {verifyDemo ? (
        <form className="demo-form" method="post" onSubmit={handleVerification}>
          <label htmlFor="demo-code">Verification code</label>
          <input id="demo-code" name="code" inputMode="numeric" autoComplete="one-time-code" defaultValue="424242" required />
          <p className="demo-shared-note">Clerk’s development test code is already filled in.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={fetchStatus === "fetching"}>
            {fetchStatus === "fetching" ? "Verifying…" : "Verify and continue"} <Icon name="arrow" size={17} />
          </button>
        </form>
      ) : <form className="demo-form" method="post" onSubmit={handleSubmit}>
        <label htmlFor="demo-email">Email address</label>
        <input id="demo-email" name="email" type="email" autoComplete="username" defaultValue={email} required />
        <label htmlFor="demo-password">Password</label>
        <input id="demo-password" name="password" type="password" autoComplete="current-password" defaultValue={password} required />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" type="submit" disabled={fetchStatus === "fetching"}>
          {fetchStatus === "fetching" ? "Signing in…" : "Enter the journal"} <Icon name="arrow" size={17} />
        </button>
      </form>}
      <p className="demo-shared-note">This journal is shared with other visitors. Use sample entries.</p>
      <button className="demo-other-signin" type="button" onClick={() => setShowClerk(true)}>
        Sign in with another account
      </button>
    </div>
  );
}
