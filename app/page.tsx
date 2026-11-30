import { BrandDirectory } from "@/components/brand-directory";
import { Shelf } from "@/components/shelf";
import type { Metadata } from "next";
import { catalogue, best } from "@/lib/shop";
import { Ranking } from "@/components/commerce";

import { DeviceShowcase } from "@/components/device-showcase";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: { absolute: "Electronicals | Find your next upgrade" },
  description:
    "Browse real electronics and compare phones, laptops, audio, tablets, and wearables side by side.",
};

const featured = [
  "galaxy-s24-plus",
  "xiaomi-pad-6",
  "airpods-pro-2",
  "galaxy-book4-pro",
  "xiaomi-watch-s3",
  "ipad-mini",
];

export default async function Home() {
  const products = await catalogue();
  const pick = (ids: string[]) =>
    ids.flatMap((id) => products.filter((p) => p.id === id));
  const heroes = pick(["galaxy-s24", "xiaomi-14", "iphone-16"]);
  return (
    <>
      {heroes.length > 0 && <DeviceShowcase devices={heroes} />}
      <section
        className="shell advisor-callout"
        aria-labelledby="advisor-callout-title"
      >
        <span className="advisor-icon">
          <Sparkles size={25} aria-hidden="true" />
        </span>
        <div>
          <h2 id="advisor-callout-title">Find the right device with AI</h2>
          <p>Tell us your budget and what matters to you.</p>
        </div>
        <Link className="button button-primary" href="/finder#advisor">
          Ask the AI advisor <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
      <BrandDirectory />
      <Shelf items={pick(featured)} />
      <Ranking initial={await best("week")} />
    </>
  );
}
