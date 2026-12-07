import { SignUp } from "@clerk/nextjs";
import AuthLayout, { authAppearance } from "@/app/components/AuthLayout";

export const metadata = { title: "Sign up", robots: { index: false, follow: false } };

export default function SignUpPage() {
  return (
    <AuthLayout title="Start with a blank page." description="Create your account to save your journal and look back on what you’ve written.">
      <SignUp appearance={authAppearance} />
    </AuthLayout>
  );
}
