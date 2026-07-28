import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'PARENT') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { teacherId, studentId, date, startTime, endTime } = await request.json();

    if (!teacherId || !studentId || !date || !startTime || !endTime) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 });
    }

    // Attempt to create the appointment
    // Thanks to the @@unique([teacherId, date, startTime]) constraint in Prisma,
    // if another parent books this exact slot at the exact same millisecond,
    // the database will throw a unique constraint violation error.
    
    const appointment = await prisma.appointment.create({
      data: {
        teacherId,
        parentId: session.id,
        studentId,
        date,
        startTime,
        endTime,
        status: 'RESERVED'
      }
    });

    return NextResponse.json({ success: true, appointment });
  } catch (error: any) {
    // Check for Prisma unique constraint violation (P2002)
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'El espacio ya no se encuentra disponible. Por favor, selecciona otro horario.' }, { status: 409 });
    }
    
    console.error('Booking error:', error);
    return NextResponse.json({ error: 'Error interno al procesar la reserva' }, { status: 500 });
  }
}
