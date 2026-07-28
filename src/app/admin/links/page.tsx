"use client";

import { useState, useEffect } from 'react';
import { Link as LinkIcon, RefreshCw, Copy, CheckCircle } from 'lucide-react';

type Teacher = {
  id: string;
  name: string;
  document: string;
  magicLinkToken: string | null;
};

export default function AdminLinks() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchTeachers = async () => {
    setLoading(true);
    const res = await fetch('/api/admin/links');
    if (res.ok) {
      const data = await res.json();
      setTeachers(data.teachers);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const generateLink = async (teacherId: string) => {
    const res = await fetch('/api/admin/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherId })
    });
    
    if (res.ok) {
      fetchTeachers();
    }
  };

  const generateAll = async () => {
    const unlinked = teachers.filter(t => !t.magicLinkToken);
    for (const t of unlinked) {
      await generateLink(t.id);
    }
  };

  const copyLink = (token: string, id: string) => {
    const url = `${window.location.origin}/teacher/auth?token=${token}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Enlaces de Acceso para Docentes</h1>
          <p style={{ color: 'rgba(150,150,150,0.8)' }}>Genera y comparte URLs únicas para que los docentes accedan sin contraseña.</p>
        </div>
        <button className="btn-primary" onClick={generateAll}>
          <RefreshCw size={18} />
          Generar Faltantes
        </button>
      </header>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--glass-border)' }}>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 500, opacity: 0.8 }}>Docente</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 500, opacity: 0.8 }}>Documento</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 500, opacity: 0.8 }}>Enlace Mágico</th>
              <th style={{ padding: '1rem', textAlign: 'right', fontWeight: 500, opacity: 0.8 }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} style={{ padding: '2rem', textAlign: 'center' }}>Cargando docentes...</td></tr>
            ) : teachers.length === 0 ? (
              <tr><td colSpan={4} style={{ padding: '2rem', textAlign: 'center' }}>No hay docentes registrados.</td></tr>
            ) : (
              teachers.map(teacher => (
                <tr key={teacher.id} style={{ borderBottom: '1px solid rgba(150,150,150,0.1)' }}>
                  <td style={{ padding: '1rem' }}>{teacher.name}</td>
                  <td style={{ padding: '1rem', opacity: 0.8 }}>{teacher.document}</td>
                  <td style={{ padding: '1rem' }}>
                    {teacher.magicLinkToken ? (
                      <span style={{ 
                        backgroundColor: 'rgba(16,185,129,0.1)', color: '#10b981', 
                        padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 500 
                      }}>
                        Generado
                      </span>
                    ) : (
                      <span style={{ 
                        backgroundColor: 'rgba(150,150,150,0.1)', color: 'rgba(150,150,150,0.8)', 
                        padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 500 
                      }}>
                        Pendiente
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    {teacher.magicLinkToken ? (
                      <button 
                        onClick={() => copyLink(teacher.magicLinkToken!, teacher.id)}
                        style={{ 
                          background: 'transparent', border: '1px solid rgba(150,150,150,0.3)', color: 'inherit',
                          padding: '0.5rem', borderRadius: '0.5rem', cursor: 'pointer', display: 'inline-flex',
                          alignItems: 'center', justifyContent: 'center'
                        }}
                        title="Copiar Enlace"
                      >
                        {copiedId === teacher.id ? <CheckCircle size={16} color="#10b981" /> : <Copy size={16} />}
                      </button>
                    ) : (
                      <button 
                        onClick={() => generateLink(teacher.id)}
                        style={{ 
                          background: 'transparent', border: '1px solid var(--primary)', color: 'var(--primary)',
                          padding: '0.5rem', borderRadius: '0.5rem', cursor: 'pointer', display: 'inline-flex',
                          alignItems: 'center', justifyContent: 'center'
                        }}
                        title="Generar Enlace"
                      >
                        <LinkIcon size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
