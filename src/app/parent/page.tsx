import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { CalendarClock, GraduationCap, ChevronRight, FileText, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default async function ParentDashboard() {
  const session = await getSession();
  
  if (!session || session.role !== 'PARENT') {
    return <div>Acceso no autorizado</div>;
  }

  // Fetch the teachers for this student
  const studentInfo = await prisma.student.findUnique({
    where: { id: session.studentId },
    include: {
      teachers: {
        include: { teacher: true }
      },
      appointments: {
        where: { parentId: session.id },
        include: { teacher: true },
        orderBy: [{ date: 'asc' }, { startTime: 'asc' }]
      }
    }
  });

  if (!studentInfo) return <div>Estudiante no encontrado</div>;

  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingAppointments = studentInfo.appointments.filter(a => a.status === 'RESERVED' && a.date >= todayStr);
  const pastAppointments = studentInfo.appointments.filter(a => a.status === 'FINALIZED' || (a.status === 'RESERVED' && a.date < todayStr));

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 600, marginBottom: '0.5rem' }}>Hola, {session.name}</h1>
        <p style={{ color: 'rgba(150,150,150,0.8)' }}>
          Gestionando citas para: <strong style={{ color: 'var(--foreground)' }}>{session.studentName}</strong>
        </p>
      </header>

      {upcomingAppointments.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CalendarClock size={20} color="#f59e0b" /> Tus Próximas Citas
          </h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {upcomingAppointments.map(app => (
              <div key={app.id} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid #f59e0b' }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 500, margin: '0 0 0.25rem 0' }}>{app.teacher.name}</h3>
                  <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.8 }}>
                    {app.date} | {app.startTime} - {app.endTime}
                  </p>
                </div>
                <div style={{ backgroundColor: 'rgba(245,158,11,0.1)', color: '#f59e0b', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
                  Reservada
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {pastAppointments.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={20} color="#10b981" /> Historial de Citas
          </h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {pastAppointments.map(app => (
              <div key={app.id} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid #10b981' }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 500, margin: '0 0 0.25rem 0' }}>{app.teacher.name}</h3>
                  <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.8 }}>
                    {app.date} | {app.startTime} - {app.endTime}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: '#10b981', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
                    {app.status === 'FINALIZED' ? 'Completada' : 'Pasada'}
                  </div>
                  <Link href={`/shared/bitacora/${app.id}`} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                    <FileText size={16} /> Ver Bitácora
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <GraduationCap size={20} color="#10b981" /> Docentes Asignados
        </h2>
        
        {studentInfo.teachers.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '1rem', border: '1px dashed var(--glass-border)' }}>
            El estudiante no tiene docentes asignados.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {studentInfo.teachers.map(({ teacher }) => (
              <Link href={`/parent/book/${studentInfo.id}/${teacher.id}`} key={teacher.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="glass-panel hover-lift" style={{ 
                  padding: '1.5rem', transition: 'all 0.2s ease', cursor: 'pointer',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <div>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 500, margin: '0 0 0.25rem 0' }}>{teacher.name}</h3>
                    <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.6 }}>Haga clic para agendar</p>
                  </div>
                  <ChevronRight color="#10b981" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
