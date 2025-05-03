import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// This middleware runs on every request to check authentication
export async function middleware(req: NextRequest) {
  // Get the pathname from the URL
  const { pathname } = req.nextUrl;

  // Define protected routes that require authentication
  const protectedRoutes = [
    '/dashboard',
    '/dashboard/messages',
    '/dashboard/chat',
    '/dashboard/users',
    '/dashboard/analytics',
    '/dashboard/settings',
    '/dashboard/knowledge',
    '/dashboard/help',
  ];

  // Define auth routes (login, signup, etc.)
  const authRoutes = [
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
  ];

  // Check if the current route is protected
  const isProtectedRoute = protectedRoutes.some(route =>
    pathname.startsWith(route)
  );

  // Check if the current route is an auth route
  const isAuthRoute = authRoutes.some(route =>
    pathname === route || pathname.startsWith(route)
  );

  // Check for authentication in various ways
  // 1. Check for Supabase session cookie
  const supabaseSession = req.cookies.get('sb-yigionumirvitsjhcqof-auth-token')?.value;

  // 2. Check for custom auth cookie
  const authCookie = req.cookies.get('auth-token')?.value;

  // 3. Check for Authorization header (for API routes)
  const authHeader = req.headers.get('Authorization')?.startsWith('Bearer ');

  const isLoggedIn = !!supabaseSession || !!authCookie || !!authHeader;

  // For debugging
  console.log('Path:', pathname);
  console.log('Is protected:', isProtectedRoute);
  console.log('Is logged in:', isLoggedIn);
  console.log('Supabase session:', !!supabaseSession);

  // If the route is protected and there's no auth, redirect to login
  if (isProtectedRoute && !isLoggedIn) {
    // Just redirect to login without query parameters
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // If the user is logged in and tries to access an auth route, redirect to dashboard
  if (isAuthRoute && isLoggedIn) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  // Continue with the request
  return NextResponse.next();
}

// Configure which paths this middleware will run on
export const config = {
  matcher: [
    // Apply to all routes except static files, api routes, and _next
    '/((?!_next/static|_next/image|favicon.ico|api/).*)',
  ],
};
