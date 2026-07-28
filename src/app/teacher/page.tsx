import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { CalendarCheck, Clock, FileText } from 'lucide-react';

export default async function TeacherDashboard() {
  const session = await getSession();
  
  if (!session || session.role !== 'TEACHER') {
    return <div>Acceso no autorizado</div>;
  }

  const appointments = await prisma.appointment.findMany({
    where: { teacherId: session.id },
    include: { parent: true, student: true },
    orderBy: [
      { date: 'asc' },
      { startTime: 'asc' }
    ]
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const upcoming = appointments.filter(a => a.status === 'RESERVED' && a.date >= todayStr);
  const past = appointments.filter(a => a.status === 'FINALIZED' || (a.status === 'RESERVED' && a.date < todayStr));

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Bienvenido, {session.name}</h1>
        <p style={{ color: 'rgba(150,150,150,0.8)' }}>Aquí puedes gestionar tus citas y registrar las bitácoras.</p>
      </header>

      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <CalendarCheck size={20} color="#8b5cf6" /> Próximas Citas
      </h2>
      
      {upcoming.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '1rem', border: '1px dashed var(--glass-border)', marginBottom: '2rem' }}>
          No tienes citas próximas agendadas.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
          {upcoming.map(app => (
            <div key={app.id} style={{ 
              padding: '1.5rem', borderRadius: '1rem', backgroundColor: 'rgba(255,255,255,0.03)', 
              border: '1px solid rgba(150,150,150,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 500, margin: '0 0 0.25rem 0' }}>{app.student.name}</h3>
                <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.8 }}>Acudiente: {app.parent.name}</p>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', fontSize: '0.875rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#8b5cf6' }}>
                    <CalendarCheck size={14} /> {app.date}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#f59e0b' }}>
                    <Clock size={14} /> {app.startTime} - {app.endTime}
                  </span>
                </div>
              </div>
              <a href={`/teacher/bitacora/${app.id}`} className="btn-primary" style={{ backgroundColor: '#8b5cf6' }}>
                <FileText size={18} />
                Llenar Bitácora
              </a>
            </div>
          ))}
        </div>
      )}

      {past.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={20} color="#10b981" /> Historial de Citas
          </h2>
          <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
            {past.map(app => (
              <div key={app.id} style={{ 
                padding: '1.5rem', borderRadius: '1rem', backgroundColor: 'rgba(255,255,255,0.02)', 
                border: '1px solid rgba(150,150,150,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 500, margin: '0 0 0.25rem 0' }}>{app.student.name}</h3>
                  <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.8 }}>Acudiente: {app.parent.name}</p>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', fontSize: '0.875rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#10b981' }}>
                      <CalendarCheck size={14} /> {app.date}
                    </span>
                  </div>
                </div>
                <a href={`/shared/bitacora/${app.id}`} className="btn-primary" style={{ backgroundColor: '#10b981', padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                  <FileText size={16} />
                  Ver Bitácora
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
