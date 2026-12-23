import type { NextRequest } from "next/server";
import { checkSignIn, handlers } from "@/lib/auth";

async function limited(
  request: NextRequest,
  handle: (request: NextRequest) => Promise<Response>,
) {
  const verdict = await checkSignIn(request.headers);
  if (!verdict.ok) {
    return new Response("Too many tries. Come back later.", { status: 429 });
  }
  return handle(request);
}

export async function GET(request: NextRequest) {
  // Coming back from GitHub is part of signing in; the rest only reads
  return request.nextUrl.pathname.includes("/callback/")
    ? limited(request, handlers.GET)
    : handlers.GET(request);
}

export async function POST(request: NextRequest) {
  return limited(request, handlers.POST);
}
