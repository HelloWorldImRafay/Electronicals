import { AccountForm } from "@/components/account-form";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  return (
    <section className="shell shop-page narrow">
      <h1>Sign in</h1>
      <AccountForm
        target={(await searchParams).callbackUrl}
        google={Boolean(
          process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
        )}
      />
    </section>
  );
}
