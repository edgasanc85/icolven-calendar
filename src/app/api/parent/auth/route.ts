import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { createSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { parentDocument, studentDocument } = await request.json();

    // Find parent and verify relation to student
    const parent = await prisma.parent.findUnique({
      where: { document: parentDocument }
    });

    const student = await prisma.student.findUnique({
      where: { document: studentDocument }
    });

    if (!parent || !student) {
      return NextResponse.json({ error: 'Documentos no encontrados en el sistema.' }, { status: 401 });
    }

    // Verify relation
    const relation = await prisma.studentParent.findUnique({
      where: { studentId_parentId: { studentId: student.id, parentId: parent.id } }
    });

    if (!relation) {
      return NextResponse.json({ error: 'No se encontró relación entre el acudiente y el estudiante indicados.' }, { status: 401 });
    }

    await createSession({
      id: parent.id,
      role: 'PARENT',
      name: parent.name,
      document: parent.document,
      studentId: student.id, // Store which student they logged in for
      studentName: student.name
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error de conexión' }, { status: 500 });
  }
}
