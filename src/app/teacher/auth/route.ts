import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { createSession } from '@/lib/auth';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.redirect(new URL('/?error=invalid_token', request.url));
  }

  const teacher = await prisma.teacher.findUnique({
    where: { magicLinkToken: token }
  });

  if (!teacher) {
    return NextResponse.redirect(new URL('/?error=invalid_token', request.url));
  }

  // Create session for teacher
  await createSession({
    id: teacher.id,
    role: 'TEACHER',
    name: teacher.name,
    document: teacher.document
  });

  return NextResponse.redirect(new URL('/teacher', request.url));
}
