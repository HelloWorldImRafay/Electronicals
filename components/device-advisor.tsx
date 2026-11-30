"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { categories, formatPrice } from "@/data/products";
import { ProductImage } from "./product-image";

const examples = [
  "A phone under Rs. 200,000 for photos",
  "A laptop for university and editing",
  "Earbuds under Rs. 30,000 for commuting",
];

type Answer =
  | { mode: "empty" }
  | {
      mode: "ai" | "catalogue";
      slug: string;
      name: string;
      price: number;
      image?: string;
      reason: string;
      signInForAI?: boolean;
    };

export function DeviceAdvisor() {
  const question = useRef<HTMLTextAreaElement>(null);
  const [answer, setAnswer] = useState<Answer>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setAnswer(undefined);
    setPending(true);
    try {
      const budget = form.get("budget");
      const response = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: form.get("question"),
          category: form.get("category"),
          budget: budget ? Number(budget) : undefined,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          response.status === 400
            ? "Enter a question, category, or valid budget."
            : (result.error ?? "Try again in a moment."),
        );
      setAnswer(result);
    } catch (error) {
      setError(
        error instanceof Error && error.name === "Error"
          ? error.message
          : "The advisor didn't respond. Try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      className="advisor-panel"
      id="advisor"
      aria-labelledby="advisor-title"
    >
      <div className="advisor-intro">
        <span className="advisor-icon">
          <Sparkles size={27} aria-hidden="true" />
        </span>
        <h2 id="advisor-title">Ask the AI device advisor</h2>
        <p>
          Describe what you need and get a recommendation from the Electronicals
          catalogue.
        </p>
        <div className="advisor-examples" aria-label="Example questions">
          {examples.map((example) => (
            <button
              type="button"
              key={example}
              onClick={() => {
                if (question.current) {
                  question.current.value = example;
                  question.current.focus();
                }
              }}
            >
              {example}
            </button>
          ))}
        </div>
      </div>
      <div>
        <form className="advisor-form" onSubmit={ask} aria-busy={pending}>
          <label>
            Your question
            <textarea
              ref={question}
              name="question"
              maxLength={400}
              rows={3}
              placeholder="What are you looking for?"
            />
          </label>
          <div className="advisor-fields">
            <label>
              Category
              <select name="category" defaultValue="any">
                <option value="any">Any category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Maximum budget (PKR)
              <input
                type="number"
                min={1}
                max={5000000}
                step={1}
                name="budget"
                placeholder="Optional"
              />
            </label>
          </div>
          <button className="button button-primary" disabled={pending}>
            <Sparkles size={17} aria-hidden="true" />
            {pending ? "Finding a device…" : "Get a recommendation"}
          </button>
        </form>
        <div aria-live="polite">
          {error && <p className="advisor-error">{error}</p>}
          {answer?.mode === "empty" && (
            <p className="advisor-message">
              No devices match your category and budget. Try a higher budget or
              a different category.
            </p>
          )}
          {answer && answer.mode !== "empty" && (
            <article className="advisor-result">
              <ProductImage
                id={answer.slug}
                src={answer.image}
                sizes="90px"
                alt=""
              />
              <div>
                <p className="advisor-source">
                  {answer.mode === "ai"
                    ? "AI recommendation"
                    : "Catalogue match"}
                </p>
                <h3>{answer.name}</h3>
                <p className="price">{formatPrice(answer.price)}</p>
                <p>{answer.reason}</p>
                <Link className="text-link" href={"/products/" + answer.slug}>
                  View device <ArrowRight size={16} aria-hidden="true" />
                </Link>
                {answer.signInForAI && (
                  <p className="advisor-message">
                    <Link href="/login?callbackUrl=%2Ffinder">Sign in</Link> for
                    the AI explanation.
                  </p>
                )}
                {answer.mode === "catalogue" && !answer.signInForAI && (
                  <p className="advisor-message">
                    AI is temporarily unavailable.
                  </p>
                )}
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
