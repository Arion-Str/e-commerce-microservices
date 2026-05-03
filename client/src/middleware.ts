import { NextRequest, NextResponse } from "next/server";

export const config = {
    matcher: [
        /*
        * March all paths except for:
        * 1. API routes (starting with /api/)
        * 2. /_next/ (Next.js internals)
        * 3. /_static ( inside /public)
        * 4. all root files inside /public (e.g. /favicon.ico)
        */
        "/((?!api/|_next/|_static/|_vercel|media/|[\\w-]+\\.\\w+).*)",
    ],
};

export default async function middleware(req: NextRequest) {
    const url = req.nextUrl;
    // Extract the hostname
    const hostname = req.headers.get("host") || "";
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "";
    
    if (hostname.endsWith(`.${rootDomain}`)) {
        const user = hostname.replace(`.${rootDomain}`, "");
        return NextResponse.rewrite(new URL(`/users/${user}${url.pathname}`, req.url));
    }

    return NextResponse.next();
}