
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        // Role based protection
        const path = req.nextUrl.pathname;
        const token = req.nextauth.token;

        if (path.startsWith("/admin") && token?.role !== "Admin") {
            return NextResponse.redirect(new URL("/login?error=Unauthorized", req.url));
        }

        if (path.startsWith("/employee") && token?.role !== "Employee" && token?.role !== "Admin") {
            // Admin might want to see employee view, but usually we restrict
            // For now, allow strict access
            return NextResponse.redirect(new URL("/login?error=Unauthorized", req.url));
        }
    },
    {
        callbacks: {
            authorized: ({ token }) => !!token,
        },
    }
);

export const config = {
    matcher: ["/admin/:path*", "/employee/:path*"],
};
