"use client";

import { useRouter } from "next/navigation";
import Script from "next/script";
import Link from "next/link";
import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { loginAction, setupAction } from "@/app/shop-actions";

type LoginState = { secondFactor?: boolean; error?: string };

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
  const [scriptReady, setScriptReady] = useState(false);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string>(null);
  const [state, action, pending] = useActionState(
    async (previous: LoginState, form: FormData): Promise<LoginState> => {
      if (!register) {
        const result = await loginAction(form);
        if (widgetId.current) window.turnstile?.reset(widgetId.current);
        return {
          secondFactor:
            !result.restart && (result.secondFactor || previous.secondFactor),
          error: result.error,
        };
      }
      try {
        const response = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: form.get("email"),
            password: form.get("password"),
            token: form.get("cf-turnstile-response"),
          }),
        });
        if (response.ok) {
          router.replace("/login?callbackUrl=" + encodeURIComponent(target));
          return {};
        }
        if (widgetId.current) window.turnstile?.reset(widgetId.current);
        return { error: (await response.json()).error };
      } catch {
        return { error: "Connection failed. Try again." };
      }
    },
    {},
  );
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  useEffect(() => {
    if (!scriptReady || !widget.current || !sitekey || state.secondFactor)
      return;
    const id = window.turnstile?.render(widget.current, { sitekey });
    widgetId.current = id ?? null;
    return () => {
      if (id) window.turnstile?.remove(id);
      widgetId.current = null;
    };
  }, [scriptReady, sitekey, state.secondFactor]);

  return (
    <form action={action} className="shop-form">
      <input type="hidden" name="callbackUrl" value={target} />
      {state.secondFactor ? (
        <>
          <h2>Verify it’s you</h2>
          <p>
            Open your authenticator app and enter the six-digit code for
            Electronicals.
          </p>
          <input type="hidden" name="step" value="authenticator" />
          <CodeField focus />
        </>
      ) : (
        <>
          <label>
            Email
            <input
              name="email"
              type="email"
              maxLength={254}
              required
              autoComplete="email"
            />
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
          {sitekey ? (
            <div ref={widget} />
          ) : (
            <p>
              Account sign-in is waiting for the site’s security check to be
              configured.
            </p>
          )}
        </>
      )}
      {sitekey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => setScriptReady(true)}
        />
      )}
      {state.error && <p role="alert">{state.error}</p>}
      <button
        className="button button-primary"
        disabled={pending || (!sitekey && !state.secondFactor)}
      >
        {pending
          ? "Please wait…"
          : state.secondFactor
            ? "Verify and sign in"
            : register
              ? "Create account"
              : "Sign in"}
      </button>
      {!register && google && !state.secondFactor && (
        <button
          formNoValidate
          name="provider"
          value="google"
          className="button button-outline"
          disabled={pending || !sitekey}
        >
          Continue with Google
        </button>
      )}
      {state.secondFactor ? (
        <a
          className="text-link"
          href={"/login?callbackUrl=" + encodeURIComponent(target)}
        >
          Start over
        </a>
      ) : (
        <Link
          href={
            (register ? "/login" : "/register") +
            "?callbackUrl=" +
            encodeURIComponent(target)
          }
        >
          {register ? "Already registered? Sign in" : "Create an account"}
        </Link>
      )}
    </form>
  );
}

function CodeField({ focus = false }: { focus?: boolean }) {
  const code = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focus) code.current?.focus();
  }, [focus]);
  return (
    <label>
      Six-digit code
      <input
        ref={code}
        name="code"
        inputMode="numeric"
        pattern="[0-9]{6}"
        maxLength={6}
        autoComplete="one-time-code"
        required
      />
    </label>
  );
}
declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: { sitekey: string }) => string;
      reset: (id: string) => void;
      remove: (id: string) => void;
    };
  }
}
export function AuthenticatorForm() {
  const [open, show] = useState(false);
  return (
    <section className="shop-panel security-panel">
      <h2>
        <ShieldCheck aria-hidden="true" size={24} /> Account security
      </h2>
      <p>
        Use Google Authenticator or another authenticator app to add a second
        check when you sign in.
      </p>
      {open ? (
        <SetupSteps />
      ) : (
        <button className="button button-outline" onClick={() => show(true)}>
          Set up two-step verification
        </button>
      )}
    </section>
  );
}
function SetupSteps() {
  const [state, action, pending] = useActionState(setupAction, {});
  if (state.done) return <p role="status">Two-step verification is on.</p>;
  return (
    <form action={action} className="shop-form">
      {state.qr ? (
        <>
          <input type="hidden" name="step" value="verify" />
          <p>
            Open your authenticator app, choose <strong>Scan a QR code</strong>,
            and scan this code.
          </p>
          <Image
            src={state.qr}
            unoptimized
            width={220}
            height={220}
            className="auth-qr"
            alt="Authenticator setup QR code"
          />
          <details>
            <summary>Enter a setup key manually</summary>
            <p>Choose a time-based account and use this key.</p>
            <code>{state.key}</code>
          </details>
          <CodeField focus />
        </>
      ) : (
        <label>
          Confirm your current password
          <input
            type="password"
            autoComplete="current-password"
            name="password"
            required
          />
        </label>
      )}
      {state.error && <p role="alert">{state.error}</p>}
      <button className="button button-primary" disabled={pending}>
        {state.qr ? "Turn on two-step verification" : "Show setup QR code"}
      </button>
    </form>
  );
}
