"use client";
import { useRouter } from "next/navigation";
import Script from "next/script";
import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction, setupAction } from "@/app/shop-actions";
export function AccountForm({
  register = false,
  target = "/dashboard",
  google = false,
}: {
  register?: boolean;
  target?: string;
  google?: boolean;
}) {
  const router = useRouter();
  const [error, action, pending] = useActionState(
    async (prev: string, f: FormData) => {
      if (!register) {
        const result = await loginAction(prev, f);
        window.turnstile?.reset();
        return result;
      }
      try {
        const r = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: f.get("email"),
            password: f.get("password"),
            token: f.get("cf-turnstile-response"),
          }),
        });
        if (r.ok) {
          router.replace("/login");
          return "";
        }
        window.turnstile?.reset();
        return (await r.json()).error;
      } catch {
        return "Connection failed. Try again.";
      }
    },
    "",
  );
  const [loaded, setLoaded] = useState(false);
  return (
    <form action={action} className="shop-form">
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          required
          minLength={register ? 12 : 1}
          autoComplete={register ? "new-password" : "current-password"}
        />
      </label>
      {!register && (
        <label>
          Authenticator code (if enabled)
          <input
            name="code"
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
          />
        </label>
      )}
      <input type="hidden" name="callbackUrl" value={target} />
      <div
        ref={(el) => {
          if (el && loaded && !el.hasChildNodes())
            window.turnstile?.render(el, {
              sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
            });
        }}
      />
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setLoaded(true)}
      />
      <p role="alert">{error}</p>
      <button className="button button-primary" disabled={pending}>
        {register ? "Create account" : "Sign in"}
      </button>
      {!register && google && (
        <button
          formNoValidate
          name="provider"
          value="google"
          className="button button-outline"
          disabled={pending}
        >
          Continue with Google
        </button>
      )}
      <Link href={register ? "/login" : "/register"}>
        {register ? "Already registered? Sign in" : "Create an account"}
      </Link>
    </form>
  );
}
declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: { sitekey: string }) => string;
      reset: () => void;
    };
  }
}
export function AuthenticatorForm() {
  const [msg, action, pending] = useActionState(setupAction, "");
  return (
    <form action={action} className="shop-form">
      <h2>Google Authenticator</h2>
      <label>
        Current password
        <input
          type="password"
          autoComplete="current-password"
          name="password"
        />
      </label>
      <p>
        Request a setup key, add it to your authenticator as a time-based key,
        then confirm its six-digit code.
      </p>
      <label>
        Confirmation code
        <input name="code" inputMode="numeric" maxLength={6} />
      </label>
      <button className="button button-outline" disabled={pending}>
        Set up authenticator
      </button>
      <output>{msg}</output>
    </form>
  );
}
