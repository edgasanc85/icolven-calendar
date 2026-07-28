"use client";

import { useState, useEffect } from 'react';
import { Save, Loader2, Settings } from 'lucide-react';

export default function AdminSettings() {
  const [duration, setDuration] = useState(20);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(res => res.json())
      .then(data => {
        if (data.config) setDuration(data.config.sessionDuration);
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionDuration: duration })
      });
      
      if (res.ok) {
        setMessage('Configuración guardada exitosamente.');
      } else {
        setMessage('Error al guardar la configuración.');
      }
    } catch (error) {
      setMessage('Error de conexión.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}><Loader2 className="animate-spin" size={24} style={{ margin: '0 auto', animation: 'spin 1s linear infinite' }} /></div>;

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Settings size={24} /> Configuración Global
        </h1>
        <p style={{ color: 'rgba(150,150,150,0.8)' }}>Ajusta los parámetros generales del sistema de agendamiento.</p>
      </header>

      {message && (
        <div style={{ padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', backgroundColor: message.includes('Error') ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', color: message.includes('Error') ? '#ef4444' : '#10b981' }}>
          {message}
        </div>
      )}

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px' }}>
        <form onSubmit={handleSave}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>
              Duración de las Citas (minutos)
            </label>
            <p style={{ fontSize: '0.875rem', opacity: 0.7, marginBottom: '1rem' }}>
              Este valor define de cuánto tiempo serán los bloques que los padres podrán reservar con los docentes (Ej: 15, 20 o 30 minutos).
            </p>
            <input 
              type="number" 
              className="input-field" 
              value={duration}
              onChange={e => setDuration(parseInt(e.target.value))}
              min={5}
              max={120}
              required
              style={{ maxWidth: '200px' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={18} />}
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
