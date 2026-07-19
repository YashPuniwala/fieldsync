import { auth } from "@/auth";
import { NextResponse } from "next/server";

// Route protection matrix
const PROTECTED_ROUTES: Array<{ prefix: string; roles: string[] }> = [
  { prefix: "/admin", roles: ["ADMIN", "DISPATCHER", "SUPER_ADMIN"] },
  { prefix: "/tech", roles: ["TECHNICIAN", "SUPER_ADMIN"] },
  { prefix: "/customer", roles: ["CUSTOMER", "SUPER_ADMIN"] },
  { prefix: "/superadmin", roles: ["SUPER_ADMIN"] },
];

const PUBLIC_ROUTES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/onboarding",
  "/api/auth",
  "/api/health",
  "/api/socket",
  "/pricing",
  "/_next",
  "/favicon",
  "/manifest.json",
  "/sw.js",
  "/workbox-",
  "/offline",
];

const GUEST_ONLY_ROUTES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // Redirect authenticated users away from guest-only pages
  const isGuestOnly = GUEST_ONLY_ROUTES.some((p) => pathname.startsWith(p));
  if (session?.user && isGuestOnly) {
    const role = session.user.role;
    const roleRedirect: Record<string, string> = {
      ADMIN: "/admin/dashboard",
      DISPATCHER: "/admin/dashboard",
      TECHNICIAN: "/tech/jobs",
      CUSTOMER: "/customer/dashboard",
      SUPER_ADMIN: "/superadmin/companies",
    };
    return NextResponse.redirect(new URL(roleRedirect[role] ?? "/admin/dashboard", req.url));
  }

  // Allow public routes through
  if (PUBLIC_ROUTES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Allow public storefront (company slug pages)
  if (pathname === "/" || (pathname.match(/^\/[a-z0-9-]+\/?$/) && !pathname.startsWith("/api"))) {
    return NextResponse.next();
  }

  // Check if this route needs protection
  const protection = PROTECTED_ROUTES.find((r) => pathname.startsWith(r.prefix));
  if (!protection) return NextResponse.next();

  if (!session?.user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  let role = session.user.role;
  let companyId = session.user.companyId;

  // If Super Admin is impersonating a company, override role and companyId
  const impersonateId = req.cookies.get("impersonate_company_id")?.value;
  if (session.user.role === "SUPER_ADMIN" && impersonateId) {
    role = "ADMIN";
    companyId = impersonateId;
  }

  // Check role (SUPER_ADMIN can bypass all)
  if (!protection.roles.includes(role) && session.user.role !== "SUPER_ADMIN") {
    // Redirect to appropriate dashboard (no dead ends)
    const roleRedirect: Record<string, string> = {
      ADMIN: "/admin/dashboard",
      DISPATCHER: "/admin/dashboard",
      TECHNICIAN: "/tech/jobs",
      CUSTOMER: "/customer/dashboard",
      SUPER_ADMIN: "/superadmin/companies",
    };
    return NextResponse.redirect(new URL(roleRedirect[role] ?? "/login", req.url));
  }

  // Pass user info in headers for server components
  const response = NextResponse.next();
  response.headers.set("x-user-id", session.user.id);
  response.headers.set("x-user-role", role);
  response.headers.set("x-company-id", companyId ?? "");
  return response;
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
