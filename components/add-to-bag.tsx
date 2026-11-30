"use client";
import { useActionState } from "react";
import { ShoppingBag } from "lucide-react";
import { addAction } from "@/app/shop-actions";

export function AddToBag({ slug }: { slug: string }) {
  const [result, action, pending] = useActionState(
    addAction.bind(null, slug),
    {},
  );
  return (
    <form id={"bag-" + slug} action={action} className="bag-form">
      <button className="button button-primary" disabled={pending}>
        <ShoppingBag size={18} aria-hidden="true" />
        {pending ? "Adding…" : "Add to bag"}
      </button>
      {result.message && (
        <p role={result.error ? "alert" : "status"}>{result.message}</p>
      )}
    </form>
  );
}
