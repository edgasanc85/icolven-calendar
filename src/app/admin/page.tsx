import prisma from '@/lib/prisma';
import { Users, UserSquare2, GraduationCap, CalendarCheck, FileText, ArrowRight } from 'lucide-react';

export default async function AdminDashboard() {
  const [teachersCount, parentsCount, studentsCount, appointmentsCount] = await Promise.all([
    prisma.teacher.count(),
    prisma.parent.count(),
    prisma.student.count(),
    prisma.appointment.count()
  ]);

  const recentBitacoras = await prisma.appointment.findMany({
    where: { status: 'FINALIZED' },
    include: { teacher: true, parent: true, student: true },
    orderBy: { date: 'desc' },
    take: 5
  });

  const stats = [
    { title: 'Docentes', count: teachersCount, icon: UserSquare2, color: '#3b82f6' },
    { title: 'Acudientes', count: parentsCount, icon: Users, color: '#10b981' },
    { title: 'Estudiantes', count: studentsCount, icon: GraduationCap, color: '#8b5cf6' },
    { title: 'Citas Totales', count: appointmentsCount, icon: CalendarCheck, color: '#f59e0b' }
  ];

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Resumen del Sistema</h1>
        <p style={{ color: 'rgba(150,150,150,0.8)' }}>Monitorea el estado general de los registros y las citas agendadas.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
        {stats.map(stat => (
          <div key={stat.title} style={{ 
            backgroundColor: 'rgba(255, 255, 255, 0.03)', 
            border: '1px solid rgba(150, 150, 150, 0.1)', 
            borderRadius: '1rem', 
            padding: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}>
            <div style={{ 
              width: '48px', height: '48px', borderRadius: '50%', 
              backgroundColor: `${stat.color}15`, color: stat.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <stat.icon size={24} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'rgba(150,150,150,0.8)' }}>{stat.title}</p>
              <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>{stat.count}</h3>
            </div>
          </div>
        ))}
      </div>
      
      <div style={{ marginTop: '3rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>Siguientes Pasos</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div style={{ padding: '1.5rem', borderRadius: '1rem', backgroundColor: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.1)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '0.5rem', color: 'var(--primary)' }}>Carga Inicial de Datos</h3>
            <p style={{ fontSize: '0.875rem', opacity: 0.8, marginBottom: '1rem' }}>Si no has subido a tus docentes y estudiantes, ve al módulo de carga masiva.</p>
            <a href="/admin/upload" className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>Ir a Cargar Datos</a>
          </div>
          <div style={{ padding: '1.5rem', borderRadius: '1rem', backgroundColor: 'rgba(139,92,246,0.05)', border: '1px solid rgba(139,92,246,0.1)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '0.5rem', color: '#8b5cf6' }}>Generar Enlaces de Docentes</h3>
            <p style={{ fontSize: '0.875rem', opacity: 0.8, marginBottom: '1rem' }}>Genera y comparte los enlaces mágicos para que los docentes configuren sus horarios.</p>
            <a href="/admin/links" className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', backgroundColor: '#8b5cf6' }}>Generar Enlaces</a>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '3rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={20} color="#10b981" /> Bitácoras Recientes
        </h2>
        {recentBitacoras.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '1rem', border: '1px dashed var(--glass-border)' }}>
            No hay bitácoras finalizadas aún.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {recentBitacoras.map(app => (
              <div key={app.id} style={{ 
                padding: '1.5rem', borderRadius: '1rem', backgroundColor: 'rgba(255,255,255,0.02)', 
                border: '1px solid rgba(150,150,150,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '0 0 0.25rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {app.student.name} <ArrowRight size={14} opacity={0.5} /> {app.teacher.name}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.8 }}>
                    Fecha: {app.date} | Acudiente: {app.parent.name}
                  </p>
                </div>
                <a href={`/shared/bitacora/${app.id}`} className="btn-primary" style={{ backgroundColor: '#10b981', padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                  <FileText size={16} /> Ver Bitácora
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
