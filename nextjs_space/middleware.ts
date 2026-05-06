import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        
        // Allow public routes
        if (
          pathname === "/login" ||
          pathname.startsWith("/api/auth") ||
          pathname === "/api/signup" ||
          pathname.startsWith("/_next") ||
          pathname.startsWith("/favicon") ||
          pathname === "/og-image.png" ||
          pathname === "/robots.txt" ||
          pathname === "/logo.jpg"
        ) {
          return true;
        }

        // Require auth for all other routes
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.svg|og-image.png|robots.txt|logo.jpg).*)",
  ],
};
