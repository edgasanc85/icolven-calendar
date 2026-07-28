import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

function timeToMinutes(timeStr: string) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'PARENT') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const teacherId = searchParams.get('teacherId');
  const dateStr = searchParams.get('date'); // YYYY-MM-DD

  if (!teacherId || !dateStr) {
    return NextResponse.json({ error: 'Faltan parámetros' }, { status: 400 });
  }

  // Determine day of week
  const dateObj = new Date(dateStr);
  const dayOfWeek = dateObj.getUTCDay(); // 0 is Sunday

  // Get teacher's availability for this day
  const availabilities = await prisma.teacherAvailability.findMany({
    where: { teacherId, dayOfWeek }
  });

  if (availabilities.length === 0) {
    return NextResponse.json({ slots: [] });
  }

  // Get session duration
  const config = await prisma.globalConfig.findUnique({ where: { id: 'default' }});
  const duration = config?.sessionDuration || 20;

  // Generate potential slots
  const potentialSlots: { startTime: string; endTime: string }[] = [];
  
  for (const av of availabilities) {
    let currentMins = timeToMinutes(av.startTime);
    const endMins = timeToMinutes(av.endTime);

    while (currentMins + duration <= endMins) {
      potentialSlots.push({
        startTime: minutesToTime(currentMins),
        endTime: minutesToTime(currentMins + duration)
      });
      currentMins += duration;
    }
  }

  // Fetch existing appointments for this teacher and date
  const existingAppointments = await prisma.appointment.findMany({
    where: { teacherId, date: dateStr }
  });

  const bookedStarts = new Set(existingAppointments.map(a => a.startTime));

  // Filter out booked slots
  const availableSlots = potentialSlots.filter(s => !bookedStarts.has(s.startTime));

  return NextResponse.json({ slots: availableSlots });
}
