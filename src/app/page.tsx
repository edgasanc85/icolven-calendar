"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarDays, Loader2, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const [parentDoc, setParentDoc] = useState('');
  const [studentDoc, setStudentDoc] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/parent/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parentDocument: parentDoc, studentDocument: studentDoc })
      });

      if (res.ok) {
        router.push('/parent');
      } else {
        const data = await res.json();
        setError(data.error || 'Credenciales incorrectas');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '3rem', animation: 'fadeIn 0.6s ease-out' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'rgba(59,130,246,0.1)', color: 'var(--primary)', marginBottom: '1.5rem' }}>
          <CalendarDays size={40} />
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem', background: 'linear-gradient(to right, var(--primary), #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Agendamiento ICOLVEN
        </h1>
        <p style={{ fontSize: '1.125rem', color: 'rgba(150,150,150,0.9)', maxWidth: '500px', margin: '0 auto' }}>
          Programa fácilmente citas de atención con los docentes de tus hijos.
        </p>
      </div>

      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', textAlign: 'center' }}>Ingreso de Acudientes</h2>
        
        {error && (
          <div style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Documento del Acudiente</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Ej. 10203040" 
              value={parentDoc}
              onChange={e => setParentDoc(e.target.value)}
              required
            />
          </div>
          
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Documento del Estudiante</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Ej. 10506070" 
              value={studentDoc}
              onChange={e => setStudentDoc(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '1rem' }} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={20} /> : (
              <>
                Ingresar al Sistema <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>
      </div>
      
      <div style={{ marginTop: '3rem', fontSize: '0.875rem', color: 'rgba(150,150,150,0.6)' }}>
        <a href="/admin/login" style={{ color: 'inherit', textDecoration: 'underline' }}>Acceso Administrativo</a>
      </div>
    </div>
  );
}
