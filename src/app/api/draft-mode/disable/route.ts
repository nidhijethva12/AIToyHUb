import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

// Turns preview off and returns to the page the editor was on. Only addresses
// on this site are accepted, so the link cannot send anyone elsewhere.
export async function GET(req: NextRequest) {
  (await draftMode()).disable();
  const site = req.nextUrl.origin;
  const back = new URL(req.nextUrl.searchParams.get("redirect") || "/", site);
  const target = back.origin === site ? back : new URL("/", site);
  return NextResponse.redirect(target);
}
