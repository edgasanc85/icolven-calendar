import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import * as jose from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'secret-for-dev-only-change-in-prod';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip auth for login and magic link auth
  if (pathname.startsWith('/admin/login') || pathname.startsWith('/teacher/auth')) {
    return NextResponse.next();
  }

  const token = request.cookies.get('session')?.value;
  
  if (!token) {
    if (pathname.startsWith('/admin')) return NextResponse.redirect(new URL('/admin/login', request.url));
    if (pathname.startsWith('/teacher') || pathname.startsWith('/parent') || pathname.startsWith('/shared')) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }
  
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    
    // Role based protection
    if (pathname.startsWith('/admin') && payload.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }
    
    if (pathname.startsWith('/teacher') && payload.role !== 'TEACHER') {
      return NextResponse.redirect(new URL('/', request.url));
    }
    
    if (pathname.startsWith('/parent') && payload.role !== 'PARENT') {
      return NextResponse.redirect(new URL('/', request.url));
    }

    // /shared is accessible to any valid token (Admin, Teacher, Parent)

    return NextResponse.next();
  } catch (err) {
    if (pathname.startsWith('/admin')) return NextResponse.redirect(new URL('/admin/login', request.url));
    if (pathname.startsWith('/teacher') || pathname.startsWith('/parent') || pathname.startsWith('/shared')) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }
}

export const config = {
  matcher: ['/admin/:path*', '/teacher/:path*', '/parent/:path*', '/shared/:path*'],
};
