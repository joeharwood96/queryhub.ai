import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Define protected routes
const isProtectedRoute = createRouteMatcher([
  '/chat(.*)',
  '/integrations(.*)',
  '/api/stripe(.*)',
  '/api/ai(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  // Protect chat, integrations, and API routes
  if (isProtectedRoute(req)) {
    await auth.protect();
  }

  // Add pathname to headers for layout detection
  const response = NextResponse.next();
  response.headers.set('x-pathname', req.nextUrl.pathname);
  return response;
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
