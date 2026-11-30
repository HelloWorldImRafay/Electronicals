"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authenticator } from "otplib";
import { auth, signIn, signOut } from "@/auth";
import { db } from "@/lib/prisma";
import { member, throttle, changeCart } from "@/lib/shop";
import { seal, open } from "@/lib/totp";
import { challenge, Problem } from "@/lib/security";
import { AuthError } from "next-auth";
import { compare } from "bcryptjs";
import QRCode from "qrcode";
import {
  checkPassword,
  credentialTicket,
  loginCookie,
} from "@/lib/password-login";

const secureCookie = Boolean(
  process.env.VERCEL || process.env.AUTH_URL?.startsWith("https:"),
);
export async function loginAction(
  f: FormData,
): Promise<{ error?: string; secondFactor?: boolean; restart?: boolean }> {
  const target = String(f.get("callbackUrl") ?? "");
  const redirectTo = /^\/(?![\/\\])[a-zA-Z0-9/_?=&-]*$/.test(target)
    ? target
    : "/dashboard";
  const jar = await cookies();
  try {
    if (f.get("provider") === "google") {
      await throttle("google-start", 12);
      if (!(await challenge(f.get("cf-turnstile-response"))))
        return { error: "Complete the security check." };
      await signIn("google", { redirectTo });
      return {};
    }
    if (f.get("step") === "authenticator") {
      const ticket = jar.get(loginCookie)?.value;
      if (!ticket)
        return {
          error: "Sign-in expired. Enter your password again.",
          restart: true,
        };
      const url = await signIn("credentials", {
        ticket,
        code: f.get("code"),
        redirect: false,
        redirectTo,
      });
      jar.delete(loginCookie);
      redirect(url);
    }
    await throttle("login", 12);
    if (!(await challenge(f.get("cf-turnstile-response"))))
      return { error: "Complete the security check." };
    const user = await checkPassword(f.get("email"), f.get("password"));
    if (!user) return { error: "The email or password is incorrect." };
    const ticket = credentialTicket(user.id, Boolean(user.totp));
    if (!user.totp) {
      await signIn("credentials", { ticket, redirectTo });
      return {};
    }
    jar.set(loginCookie, ticket, {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "strict",
      path: "/",
      maxAge: 300,
    });
    return { secondFactor: true };
  } catch (error) {
    if (error instanceof AuthError)
      return {
        error:
          f.get("step") === "authenticator"
            ? "That code didn't work. Try a new code or start over."
            : "Sign-in failed. Please try again.",
      };
    if (error instanceof Problem) return { error: error.message };
    throw error;
  }
}
export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
export async function addAction(
  slug: string,
  _state: { message?: string; error?: boolean },
  form: FormData,
): Promise<{message?:string;error?:boolean}> {
  if (!(await auth())?.user)
    redirect("/login?callbackUrl=/products/" + encodeURIComponent(slug));
  try {
    const u = await member();
    await throttle("cart-write", 45);
    await changeCart(u.id, {
      product: slug,
      quantity: 1,
      add: true,
      options: Object.fromEntries(
        ["chip", "memory", "storage", "finish"]
          .filter((k) => form.has(k))
          .map((k) => [k, form.get(k)]),
      ),
    });
    revalidatePath("/cart");
    revalidatePath("/", "layout");
    return { message: "Added to your bag." };
  } catch (error) {
    return {
      error: true,
      message:
        error instanceof Problem
          ? error.message
          : "Could not add this device. Please try again.",
    };
  }
}
export async function setupAction(
  _state: { qr?: string; key?: string; error?: string; done?: boolean },
  f: FormData,
): Promise<{qr?:string;key?:string;error?:string;done?:boolean}> {
  const u = await member();
  await throttle("totp", 8);
  const user = await db.user.findUniqueOrThrow({
    where: { id: u.id },
    select: { password: true, totp: true },
  });
  if (!user.password || user.totp)
    return { error: "Authenticator setup is unavailable for this account." };
  const jar = await cookies();
  const cookie = "electronicals-setup";
  if (f.get("step") !== "verify") {
    const password = f.get("password");
    if (
      typeof password !== "string" ||
      Buffer.byteLength(password) > 72 ||
      !(await compare(password, user.password))
    )
      return { error: "Check your current password." };
    const secret = authenticator.generateSecret(20);
    jar.set(
      cookie,
      seal(
        JSON.stringify({
          purpose: "enroll",
          id: u.id,
          secret,
          until: Date.now() + 300000,
        }),
      ),
      {
        httpOnly: true,
        sameSite: "strict",
        secure: secureCookie,
        path: "/",
        maxAge: 300,
      },
    );
    return enrollment(u.email, secret);
  }
  const encrypted = jar.get(cookie)?.value;
  if (!encrypted)
    return { error: "Setup expired. Enter your password to start again." };
  const pending = JSON.parse(open(encrypted));
  if (
    pending.purpose !== "enroll" ||
    pending.id !== u.id ||
    pending.until < Date.now()
  )
    return { error: "Setup expired. Enter your password to start again." };
  const code = f.get("code");
  if (
    typeof code !== "string" ||
    !/^\d{6}$/.test(code) ||
    !authenticator.check(code, pending.secret)
  )
    return {
      ...(await enrollment(u.email, pending.secret)),
      error: "That code didn't match. Try the next code shown in your app.",
    };
  await db.user.updateMany({
    where: { id: u.id, OR: [{ totp: null }, { totp: { isSet: false } }] },
    data: { totp: seal(pending.secret) },
  });
  jar.delete(cookie);
  revalidatePath("/dashboard");
  return { done: true };
}
async function enrollment(email: string, secret: string) {
  return {
    key: secret,
    qr: await QRCode.toDataURL(
      authenticator.keyuri(email, "Electronicals", secret),
      { width: 220, margin: 3 },
    ),
  };
}
export async function updateQuantity(f: FormData) {
  const u = await member();
  await throttle("cart-write", 45);
  await changeCart(u.id, {
    product: f.get("slug"),
    variant: f.get("variant"),
    quantity: Number(f.get("quantity")),
  });
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}
export async function removeLine(f: FormData) {
  const u = await member();
  await throttle("cart-write", 45);
  await changeCart(u.id, {
    product: f.get("slug"),
    variant: f.get("variant"),
    quantity: 0,
  });
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}
