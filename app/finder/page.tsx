import type { Metadata } from "next";
import { DeviceFinder } from "@/components/device-finder";

export const metadata: Metadata = {
  title: "Device finder",
  description: "Find electronics by category and budget in PKR.",
};

import { catalogue } from "@/lib/shop";
import { DeviceAdvisor } from "@/components/device-advisor";
export default async function FinderPage() {
  return (
    <div className="shell inner-page finder-page">
      <h1>Device finder</h1>
      <DeviceAdvisor />
      <h2 className="advisor-filter-heading">Filter by category and budget</h2>
      <DeviceFinder products={await catalogue()} />
    </div>
  );
}
