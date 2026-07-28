"use client";

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Loader2 } from 'lucide-react';

export default function BitacoraPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const [attended, setAttended] = useState<boolean>(true);
  const [commitments, setCommitments] = useState('');
  const [observations, setObservations] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/teacher/bitacora', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appointmentId: unwrappedParams.id, attended, commitments, observations })
      });

      if (res.ok) {
        router.push('/teacher');
        router.refresh();
      } else {
        setError('Error al guardar la bitácora.');
      }
    } catch (err) {
      setError('Error de conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem' }}>
        <button 
          onClick={() => router.push('/teacher')}
          style={{ background: 'none', border: 'none', color: '#8b5cf6', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontWeight: 500 }}
        >
          <ArrowLeft size={18} /> Volver
        </button>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Registro de Bitácora</h1>
        <p style={{ color: 'rgba(150,150,150,0.8)' }}>Completa la información del encuentro una vez finalizado.</p>
      </header>

      {error && <div style={{ padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{error}</div>}

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px' }}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.75rem' }}>Asistencia</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="radio" name="attended" checked={attended === true} onChange={() => setAttended(true)} />
                Sí asistió
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="radio" name="attended" checked={attended === false} onChange={() => setAttended(false)} />
                No asistió
              </label>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Compromisos Adquiridos</label>
            <textarea 
              className="input-field" 
              rows={4}
              placeholder="Ej. Revisar el cuaderno de matemáticas todos los días."
              value={commitments}
              onChange={e => setCommitments(e.target.value)}
              required={attended}
            ></textarea>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Observaciones Detalladas (Pedagógicas/Convivenciales)</label>
            <textarea 
              className="input-field" 
              rows={5}
              placeholder="Desarrollo de la sesión..."
              value={observations}
              onChange={e => setObservations(e.target.value)}
              required={attended}
            ></textarea>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn-primary" style={{ backgroundColor: '#8b5cf6' }} disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
              Guardar y Finalizar Cita
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
