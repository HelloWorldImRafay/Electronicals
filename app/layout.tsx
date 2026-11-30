import { auth } from "@/auth";
import { db } from "@/lib/prisma";
import { catalogue } from "@/lib/shop";
import { guestBagCount, guestBagId } from "@/lib/guest-bag";
import type { Metadata } from "next";
import { CompareProvider } from "@/components/compare-state";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "@fontsource-variable/inter/wght.css";

import "./globals.css";
import "./shop.css";
import "./appearance.css";
import "./operations.css";
import "./advisor.css";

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
  { label: "AI Finder", href: "/finder" },
] as const;

const initializeTheme = `try {
  const saved = localStorage.getItem("electronicals:theme");
  document.documentElement.dataset.theme = saved === "light" || saved === "dark"
    ? saved : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
} catch {
  document.documentElement.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}`;

export const dynamic = "force-dynamic";
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [products, session, guest] = await Promise.all([
    catalogue(),
    auth(),
    guestBagId(),
  ]);
  const userId = session?.user?.id;
  const [accountCount, visitorCount] = await Promise.all([
    userId
      ? db.cartItem.aggregate({ where: { userId }, _sum: { quantity: true } })
      : null,
    guest ? guestBagCount(guest) : 0,
  ]);
  const bagCount = (accountCount?._sum.quantity ?? 0) + visitorCount;
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeTheme }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <CompareProvider products={products}>
          <SiteHeader links={links} bagCount={bagCount} />
          <main id="main-content">{children}</main>
          <SiteFooter />
        </CompareProvider>
      </body>
    </html>
  );
}
