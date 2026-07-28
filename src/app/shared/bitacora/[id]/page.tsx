import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ArrowLeft, CheckCircle2, FileText, User, CalendarDays } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function SharedBitacoraPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  const unwrappedParams = await params; // Since it's a Server Component we await it

  if (!session) {
    redirect('/');
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: unwrappedParams.id },
    include: {
      teacher: true,
      parent: true,
      student: true
    }
  });

  if (!appointment) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Cita no encontrada</div>;
  }

  // Permissions check
  if (session.role === 'TEACHER' && appointment.teacherId !== session.id) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>No tienes acceso a esta bitácora</div>;
  }
  
  if (session.role === 'PARENT' && appointment.parentId !== session.id) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>No tienes acceso a esta bitácora</div>;
  }

  // Determine back link based on role
  const backLink = session.role === 'ADMIN' ? '/admin' : session.role === 'TEACHER' ? '/teacher' : '/parent';

  return (
    <div style={{ minHeight: '100vh', padding: '2rem', display: 'flex', justifyContent: 'center', backgroundColor: '#fafafa' }}>
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '800px', padding: '2.5rem', backgroundColor: '#fff' }}>
        <header style={{ marginBottom: '2rem', borderBottom: '1px solid rgba(150,150,150,0.2)', paddingBottom: '1.5rem' }}>
          <Link href={backLink} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 500, marginBottom: '1.5rem' }}>
            <ArrowLeft size={18} /> Volver al panel
          </Link>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText color="var(--primary)" /> Bitácora de Atención
              </h1>
              <p style={{ color: 'rgba(150,150,150,0.8)', margin: 0, fontSize: '0.875rem' }}>
                Registro oficial del encuentro entre docente y acudiente.
              </p>
            </div>
            <div style={{ padding: '0.5rem 1rem', borderRadius: '2rem', backgroundColor: appointment.status === 'FINALIZED' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', color: appointment.status === 'FINALIZED' ? '#10b981' : '#f59e0b', fontWeight: 600, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {appointment.status === 'FINALIZED' ? <><CheckCircle2 size={16} /> Finalizada</> : 'Pendiente'}
            </div>
          </div>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
          <div>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'rgba(150,150,150,0.8)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Información General</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CalendarDays size={16} opacity={0.6} /> <strong>Fecha:</strong> {appointment.date}</p>
              <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><User size={16} opacity={0.6} /> <strong>Docente:</strong> {appointment.teacher.name}</p>
              <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><User size={16} opacity={0.6} /> <strong>Acudiente:</strong> {appointment.parent.name}</p>
              <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><User size={16} opacity={0.6} /> <strong>Estudiante:</strong> {appointment.student.name}</p>
            </div>
          </div>
          <div>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'rgba(150,150,150,0.8)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Asistencia</h3>
            {appointment.status === 'FINALIZED' ? (
              <p style={{ margin: 0, fontWeight: 500, color: appointment.attended ? '#10b981' : '#ef4444' }}>
                {appointment.attended ? 'El acudiente SÍ asistió al encuentro.' : 'El acudiente NO asistió al encuentro.'}
              </p>
            ) : (
              <p style={{ margin: 0, opacity: 0.6 }}>Aún no se ha registrado la asistencia.</p>
            )}
          </div>
        </div>

        {appointment.status === 'FINALIZED' && appointment.attended && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ padding: '1.5rem', backgroundColor: 'rgba(59,130,246,0.05)', borderRadius: '0.5rem', border: '1px solid rgba(59,130,246,0.1)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#3b82f6', marginBottom: '0.5rem', marginTop: 0 }}>Compromisos Adquiridos</h3>
              <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{appointment.commitments || 'Ninguno registrado.'}</p>
            </div>

            <div style={{ padding: '1.5rem', backgroundColor: 'rgba(139,92,246,0.05)', borderRadius: '0.5rem', border: '1px solid rgba(139,92,246,0.1)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#8b5cf6', marginBottom: '0.5rem', marginTop: 0 }}>Observaciones Pedagógicas / Convivenciales</h3>
              <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{appointment.observations || 'Ninguna registrada.'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
