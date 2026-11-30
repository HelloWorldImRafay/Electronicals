import { auth } from "@/auth";
import { db } from "@/lib/prisma";
import { catalogue } from "@/lib/shop";
import type { Metadata } from "next";
import { CompareProvider } from "@/components/compare-state";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "@fontsource-variable/inter/wght.css";

import "./globals.css";
import "./shop.css";

export const metadata: Metadata = {
  title: {
    default: "Electronicals | Browse and compare tech",
    template: "%s | Electronicals",
  },
  description:
    "Explore real phones, laptops, audio, tablets, and wearables. Compare up to three devices side by side.",
};

const links = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Device finder", href: "/finder" },
] as const;

export const dynamic = "force-dynamic";
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [products, session] = await Promise.all([catalogue(), auth()]);
  const userId = session?.user?.id;
  const bagCount = userId
    ? ((
        await db.cartItem.aggregate({
          where: { userId },
          _sum: { quantity: true },
        })
      )._sum.quantity ?? 0)
    : 0;
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <CompareProvider products={products}>
          <SiteHeader links={links} bagCount={bagCount} />
          <main id="main-content">{children}</main>
          <SiteFooter links={links} />
        </CompareProvider>
      </body>
    </html>
  );
}
