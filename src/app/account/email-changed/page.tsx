import Link from "next/link";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { EmailChangedSuccessEffects } from "@/components/auth/EmailChangedSuccessEffects";
import { PrototypeConsentModal } from "@/components/prototype/PrototypeConsentModal";

export const metadata = {
  title: "Email updated · INRCLIQ",
};

export default async function EmailChangedPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email: maskedEmail } = await searchParams;
  const signInHint = maskedEmail
    ? `Sign in with your new address: ${maskedEmail}.`
    : "Sign in with your new email address.";

  return (
    <>
      <AuthSplitLayout
        title="Email updated"
        subtitle="Your sign-in email change is complete."
      >
        <EmailChangedSuccessEffects />
        <div className="mt-6" role="status" aria-live="polite">
          <p className="subtitle">
            Your account now uses the new address you confirmed. For your security, every active
            session was signed out, including this browser.
          </p>
          <p className="subtitle mt-4">{signInHint}</p>
          <Link href="/" className="btn btn--primary mt-8">
            Sign in
          </Link>
        </div>
      </AuthSplitLayout>
      <PrototypeConsentModal />
    </>
  );
}