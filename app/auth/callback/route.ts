import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const next = request.nextUrl.searchParams.get("next");
      const redirectUrl = next?.startsWith("/") && !next.startsWith("//")
        ? new URL(next, request.url)
        : new URL("/", request.url);
      if (redirectUrl.origin !== request.nextUrl.origin) {
        return NextResponse.redirect(new URL("/", request.url));
      }
      return NextResponse.redirect(redirectUrl);
    }
  }
  return NextResponse.redirect(new URL("/login?error=confirmation", request.url));
}
