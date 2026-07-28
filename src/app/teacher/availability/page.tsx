"use client";

import { useState, useEffect } from 'react';
import { Save, Loader2, Plus, Trash2 } from 'lucide-react';

type Availability = {
  id?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

const DAYS = [
  { name: 'Lunes', value: 1 },
  { name: 'Martes', value: 2 },
  { name: 'Miércoles', value: 3 },
  { name: 'Jueves', value: 4 },
  { name: 'Viernes', value: 5 }
];

export default function AvailabilityPage() {
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/teacher/availability')
      .then(res => res.json())
      .then(data => {
        setAvailabilities(data.availabilities || []);
        setLoading(false);
      });
  }, []);

  const addSlot = () => {
    setAvailabilities([...availabilities, { dayOfWeek: 1, startTime: '08:00', endTime: '10:00' }]);
  };

  const removeSlot = (index: number) => {
    const newAvail = [...availabilities];
    newAvail.splice(index, 1);
    setAvailabilities(newAvail);
  };

  const updateSlot = (index: number, field: keyof Availability, value: any) => {
    const newAvail = [...availabilities];
    newAvail[index] = { ...newAvail[index], [field]: value };
    setAvailabilities(newAvail);
  };

  const save = async () => {
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/teacher/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availabilities })
      });
      if (res.ok) {
        setMessage('Horarios guardados correctamente');
      } else {
        setMessage('Error al guardar horarios');
      }
    } catch (e) {
      setMessage('Error de conexión');
    }
    setSaving(false);
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}><Loader2 className="animate-spin" size={24} style={{ margin: '0 auto', animation: 'spin 1s linear infinite' }} /></div>;

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Disponibilidad Semanal</h1>
          <p style={{ color: 'rgba(150,150,150,0.8)' }}>Configura los horarios en los que estás disponible para citas con padres.</p>
        </div>
        <button className="btn-primary" onClick={save} disabled={saving} style={{ backgroundColor: '#8b5cf6' }}>
          {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          Guardar Cambios
        </button>
      </header>

      {message && (
        <div style={{ padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', backgroundColor: message.includes('Error') ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', color: message.includes('Error') ? '#ef4444' : '#10b981' }}>
          {message}
        </div>
      )}

      <div className="glass-panel" style={{ padding: '2rem' }}>
        {availabilities.length === 0 ? (
          <div style={{ textAlign: 'center', opacity: 0.7, marginBottom: '2rem' }}>No tienes franjas configuradas.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            {availabilities.map((av, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '0.5rem', border: '1px solid var(--glass-border)' }}>
                <select 
                  className="input-field" 
                  style={{ width: '150px' }} 
                  value={av.dayOfWeek} 
                  onChange={e => updateSlot(idx, 'dayOfWeek', parseInt(e.target.value))}
                >
                  {DAYS.map((d) => <option key={d.value} value={d.value} style={{ color: '#000' }}>{d.name}</option>)}
                </select>
                
                <input 
                  type="time" 
                  className="input-field" 
                  value={av.startTime}
                  onChange={e => updateSlot(idx, 'startTime', e.target.value)}
                />
                
                <span style={{ opacity: 0.5 }}>a</span>
                
                <input 
                  type="time" 
                  className="input-field" 
                  value={av.endTime}
                  onChange={e => updateSlot(idx, 'endTime', e.target.value)}
                />
                
                <button 
                  onClick={() => removeSlot(idx)}
                  style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem' }}
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>
        )}

        <button 
          onClick={addSlot}
          style={{ 
            display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', 
            borderRadius: '0.5rem', background: 'transparent', border: '1px dashed #8b5cf6', 
            color: '#8b5cf6', cursor: 'pointer', width: '100%', justifyContent: 'center', fontWeight: 500 
          }}
        >
          <Plus size={18} /> Añadir Franja
        </button>
      </div>
    </div>
  );
}
