import { AccountForm } from "@/components/account-form";
export default async function Register({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  return (
    <section className="shell shop-page narrow">
      <h1>Create an account</h1>
      <AccountForm register target={(await searchParams).callbackUrl} />
    </section>
  );
}
