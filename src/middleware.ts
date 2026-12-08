import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthorization } from "@/lib/admin-auth";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n";
import { fromInternet, maintenanceOn, maintenanceResponse } from "@/lib/maintenance";

/** Same name as STAFF_COOKIE in src/lib/analytics.ts (that module is server-only, the middleware runs on the edge). */
const STAFF_COOKIE = "tb_staff";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin")) {
    if (!isAdminAuthorization(req.headers.get("authorization"))) {
      return new NextResponse("Authentication required", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Tex Banner admin", charset="UTF-8"' },
      });
    }
    // Marks this browser as the shop's own, so its visits to the public site are not counted.
    const res = NextResponse.next();
    if (!req.cookies.has(STAFF_COOKIE)) {
      res.cookies.set(STAFF_COOKIE, "1", { path: "/", maxAge: 60 * 60 * 24 * 365, httpOnly: true, sameSite: "lax", secure: req.nextUrl.protocol === "https:" || fromInternet(req) });
    }
    return res;
  }

  // Maintenance mode holds back visitors from the internet only: the local network,
  // /admin (above) and the API routes (excluded by the matcher) are never affected.
  if (maintenanceOn() && fromInternet(req)) {
    return maintenanceResponse();
  }

  const first = pathname.split("/")[1] ?? "";
  if (!isLocale(first)) {
    const preferred = req.headers.get("accept-language")?.toLowerCase().startsWith("ar") ? "ar" : DEFAULT_LOCALE;
    const url = req.nextUrl.clone();
    url.pathname = `/${preferred}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // Skip API routes, Next internals and static files.
  matcher: ["/((?!api|_next|flags|images|media|favicon.ico|icon.png|apple-icon.png|opengraph-image|robots.txt|sitemap.xml).*)"],
};
