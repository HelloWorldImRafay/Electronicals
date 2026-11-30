"use client";

import { useActionState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { updateQuantity } from "@/app/shop-actions";

export function BagQuantity({
  slug,
  variant,
  guest,
  quantity,
  active,
}: {
  slug: string;
  variant: string;
  guest: boolean;
  quantity: number;
  active: boolean;
}) {
  const [state, action, pending] = useActionState(updateQuantity, {});
  return (
    <form action={action} className="bag-quantity" aria-busy={pending}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="variant" value={variant} />
      <input type="hidden" name="source" value={guest ? "guest" : "account"} />
      <div className="bag-stepper" role="group" aria-label="Quantity">
        <button
          name="quantity"
          value={quantity - 1}
          aria-label="Decrease quantity"
          disabled={pending || quantity <= 1 || !active}
        >
          <Minus size={15} />
        </button>
        <span>{quantity}</span>
        <button
          name="quantity"
          value={quantity + 1}
          aria-label="Increase quantity"
          disabled={pending || quantity >= 10 || !active}
        >
          <Plus size={15} />
        </button>
      </div>
      <button
        name="operation"
        value="remove"
        className="bag-remove"
        disabled={pending}
      >
        <Trash2 size={15} aria-hidden="true" /> Remove
      </button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
