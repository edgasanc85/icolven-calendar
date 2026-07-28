import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const config = await prisma.globalConfig.findUnique({ where: { id: 'default' } });
  return NextResponse.json({ config: config || { sessionDuration: 20 } });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { sessionDuration } = await request.json();
  
  if (!sessionDuration || isNaN(sessionDuration) || sessionDuration < 5) {
    return NextResponse.json({ error: 'Duración inválida' }, { status: 400 });
  }

  const config = await prisma.globalConfig.upsert({
    where: { id: 'default' },
    update: { sessionDuration: Number(sessionDuration) },
    create: { id: 'default', sessionDuration: Number(sessionDuration) }
  });

  return NextResponse.json({ success: true, config });
}
