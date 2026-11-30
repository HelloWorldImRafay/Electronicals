import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";
export async function proxy(req: NextRequest) {
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    secureCookie: req.nextUrl.protocol === "https:",
  });
  const path = req.nextUrl.pathname;
  if (["/login", "/register"].includes(path))
    return token
      ? NextResponse.redirect(new URL("/dashboard", req.url))
      : NextResponse.next();
  if (!token) {
    const url = new URL("/login", req.url);
    url.searchParams.set("callbackUrl", path + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
  if (
    (path.startsWith("/admin") && token.role !== "ADMIN") ||
    (path.startsWith("/staff") &&
      !["ADMIN", "STAFF"].includes(String(token.role)))
  )
    return new NextResponse("Forbidden", { status: 403 });
  return NextResponse.next();
}
export const config = {
  matcher: [
    "/admin/:path*",
    "/staff/:path*",
    "/dashboard/:path*",
    "/checkout",
    "/cart",
    "/login",
    "/register",
  ],
};
