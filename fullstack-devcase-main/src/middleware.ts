import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const accessToken = request.cookies.get('accessToken')?.value;
  const isLoginPage = request.nextUrl.pathname === '/login';
  const isDashboard = request.nextUrl.pathname.startsWith('/dashboard');

  // If user is on login page and has token, redirect to dashboard
  if (isLoginPage && accessToken) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // If user tries to access dashboard without token, redirect to login
  if (isDashboard && !accessToken) {
    // Check localStorage on client side instead
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
};

