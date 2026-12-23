import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Guards the writing portal at the door, so strangers get a real 404 status.
 * The pages and routes check again themselves.
 */
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/write/sign-in") return NextResponse.next();
  if ((await auth())?.owner === true) return NextResponse.next();
  // No such page, so this is the same 404 as for any wrong address
  return NextResponse.rewrite(new URL("/not-here", request.url));
}

export const config = { matcher: ["/write/:path*", "/api/write/:path*"] };
