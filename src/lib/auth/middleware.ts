import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

export interface JwtPayload {
  id: string;
  sub: string; // for backwards compatibility
  email: string;
  role: string;
  companyId: string | null;
  name: string;
}

export type AuthedRequest = NextRequest & { user: JwtPayload };

type Handler = (req: NextRequest, ctx: { params: Promise<any> }) => Promise<NextResponse> | NextResponse;
type AuthedHandler = (req: NextRequest & { user: JwtPayload }, ctx: { params: Promise<any> }) => Promise<NextResponse> | NextResponse;

/**
 * Higher-order function that wraps an API route handler with NextAuth session authentication.
 * If `allowedRoles` is provided, also enforces role-based access control.
 */
export function withAuth(handler: AuthedHandler, allowedRoles?: string[]): Handler {
  return async (req: NextRequest, ctx) => {
    try {
      const session = await auth();

      if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const user = session.user;
      let role = user.role;
      let companyId = user.companyId;

      // Handle SUPER_ADMIN impersonation override
      const impersonateId = req.cookies.get("impersonate_company_id")?.value;
      if (user.role === "SUPER_ADMIN" && impersonateId) {
        role = "ADMIN";
        companyId = impersonateId;
      }

      if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role) && user.role !== "SUPER_ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      // Attach user payload to request (mapping fields for backward compatibility)
      const authedReq = req as AuthedRequest;
      authedReq.user = {
        id: user.id,
        sub: user.id,
        email: user.email ?? "",
        role: role,
        companyId: companyId,
        name: user.name ?? "",
      };

      return handler(authedReq, ctx);
    } catch (err) {
      console.error("[withAuth]", err);
      return NextResponse.json({ error: "Authentication failed" }, { status: 401 });
    }
  };
}

/**
 * Parse and validate that the requesting user belongs to the company they're acting on.
 * SUPER_ADMIN bypasses this check.
 */
export function assertCompanyScope(user: JwtPayload, companyId: string): boolean {
  if (user.role === "SUPER_ADMIN") return true;
  return user.companyId === companyId;
}

/** Standard error response */
export function apiError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/** Standard success response */
export function apiOk<T>(data: T, meta?: Record<string, unknown>): NextResponse {
  return NextResponse.json({ data, ...(meta ? { meta } : {}) });
}
