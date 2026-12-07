import { SignIn } from "@clerk/nextjs";
import AuthLayout, { authAppearance } from "@/app/components/AuthLayout";
import DemoSignIn from "@/app/components/DemoSignIn";

export const metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function SignInPage() {
  const email = process.env.DAYBOOK_DEMO_EMAIL;
  const password = process.env.DAYBOOK_DEMO_PASSWORD;

  return (
    <AuthLayout title="Welcome back." description="Sign in to pick up where you left off.">
      {email && password && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith("pk_test_") ? <DemoSignIn email={email} password={password} /> : <SignIn appearance={authAppearance} />}
    </AuthLayout>
  );
}
