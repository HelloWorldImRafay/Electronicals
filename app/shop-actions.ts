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

export async function loginAction(_: string, f: FormData) {
  const target = String(f.get("callbackUrl") ?? "");
  const redirectTo = /^\/(?![\/\\])[a-zA-Z0-9/_?=&-]*$/.test(target)
    ? target
    : "/dashboard";
  try {
    if (f.get("provider") === "google") {
      await throttle("google-start", 12);
      if (!(await challenge(f.get("cf-turnstile-response"))))
        return "Complete the security check.";
      await signIn("google", { redirectTo });
    } else
      await signIn("credentials", {
        email: f.get("email"),
        password: f.get("password"),
        code: f.get("code"),
        token: f.get("cf-turnstile-response"),
        redirectTo,
      });
  } catch (e) {
    if (e instanceof AuthError || e instanceof Problem)
      return "Sign-in failed. Check your details and repeat the security check.";
    throw e;
  }
  return "";
}
export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
export async function addAction(slug: string, form: FormData) {
  if (!(await auth())?.user)
    redirect("/login?callbackUrl=/products/" + encodeURIComponent(slug));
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
  redirect("/cart");
}
export async function setupAction(_: string, f: FormData) {
  const u = await member();
  await throttle("totp", 8);
  const user = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  if (!user.password || user.totp)
    return "Authenticator setup is unavailable for this account.";
  const jar = await cookies(),
    cookie = "electronicals-setup";
  if (!f.get("code")) {
    if (!(await compare(String(f.get("password") ?? ""), user.password)))
      return "Check your password.";
    const secret = authenticator.generateSecret();
    jar.set(
      cookie,
      seal(JSON.stringify({ id: u.id, secret, until: Date.now() + 300000 })),
      {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        path: "/dashboard",
        maxAge: 300,
      },
    );
    return "Setup key: " + secret;
  }
  const encrypted = jar.get(cookie)?.value;
  if (!encrypted) return "Setup expired. Enter your password to begin again.";
  const pending = JSON.parse(open(encrypted));
  if (
    pending.id !== u.id ||
    pending.until < Date.now() ||
    !authenticator.check(String(f.get("code")), pending.secret)
  )
    return "Invalid or expired code.";
  await db.user.update({
    where: { id: u.id },
    data: { totp: seal(pending.secret) },
  });
  jar.delete(cookie);
  revalidatePath("/dashboard");
  return "Authenticator enabled.";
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
}
