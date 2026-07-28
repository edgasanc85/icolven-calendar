import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'TEACHER') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { appointmentId, attended, commitments, observations } = await request.json();
    
    // Verify the appointment belongs to this teacher
    const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId }});
    if (!appointment || appointment.teacherId !== session.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    await prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        status: 'FINALIZED',
        attended,
        commitments,
        observations
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error saving bitacora' }, { status: 500 });
  }
}
