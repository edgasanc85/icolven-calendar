import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { data } = await request.json();
    if (!data || !Array.isArray(data)) {
      return NextResponse.json({ error: 'Formato de datos inválido' }, { status: 400 });
    }

    let count = 0;

    for (const row of data) {
      const tipo = row.tipo?.toUpperCase().trim();
      const document = row.documento?.trim();
      const name = row.nombre?.trim();
      const email = row.email?.trim() || null;
      const doc_relacion = row.doc_relacion?.trim();

      if (!tipo || !document || !name) continue;

      if (tipo === 'DOCENTE') {
        await prisma.teacher.upsert({
          where: { document },
          update: { name, email },
          create: { document, name, email }
        });
        count++;
      } else if (tipo === 'ACUDIENTE') {
        await prisma.parent.upsert({
          where: { document },
          update: { name, email },
          create: { document, name, email }
        });
        count++;
      } else if (tipo === 'ESTUDIANTE') {
        const student = await prisma.student.upsert({
          where: { document },
          update: { name },
          create: { document, name }
        });
        count++;

        // Relación con acudiente si viene especificada
        if (doc_relacion) {
          const parent = await prisma.parent.findUnique({ where: { document: doc_relacion }});
          if (parent) {
            await prisma.studentParent.upsert({
              where: { studentId_parentId: { studentId: student.id, parentId: parent.id } },
              update: {},
              create: { studentId: student.id, parentId: parent.id }
            });
          } else {
            // Relacion es un docente (ASIGNACION SIMPLIFICADA)
            const teacher = await prisma.teacher.findUnique({ where: { document: doc_relacion }});
            if (teacher) {
              await prisma.studentTeacher.upsert({
                where: { studentId_teacherId: { studentId: student.id, teacherId: teacher.id } },
                update: {},
                create: { studentId: student.id, teacherId: teacher.id }
              });
            }
          }
        }
      }
    }

    return NextResponse.json({ success: true, count });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Error procesando datos' }, { status: 500 });
  }
}
