import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'TEACHER') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const availabilities = await prisma.teacherAvailability.findMany({
    where: { teacherId: session.id },
    orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }]
  });

  return NextResponse.json({ availabilities });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'TEACHER') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { availabilities } = await request.json();
    
    // Replace all availabilities for this teacher
    await prisma.$transaction([
      prisma.teacherAvailability.deleteMany({ where: { teacherId: session.id } }),
      prisma.teacherAvailability.createMany({
        data: availabilities.map((av: any) => ({
          teacherId: session.id,
          dayOfWeek: av.dayOfWeek,
          startTime: av.startTime,
          endTime: av.endTime
        }))
      })
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error saving availability' }, { status: 500 });
  }
}
