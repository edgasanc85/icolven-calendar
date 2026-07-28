import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import crypto from 'crypto';

export async function GET() {
  try {
    const teachers = await prisma.teacher.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, document: true, magicLinkToken: true }
    });
    return NextResponse.json({ teachers });
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching teachers' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { teacherId } = await request.json();
    if (!teacherId) return NextResponse.json({ error: 'teacherId is required' }, { status: 400 });

    const token = crypto.randomBytes(32).toString('hex');
    
    await prisma.teacher.update({
      where: { id: teacherId },
      data: { magicLinkToken: token }
    });

    return NextResponse.json({ success: true, token });
  } catch (error) {
    return NextResponse.json({ error: 'Error generating link' }, { status: 500 });
  }
}
