"use client";

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CalendarDays, Clock, Loader2, CheckCircle2 } from 'lucide-react';

type Slot = {
  startTime: string;
  endTime: string;
};

export default function BookAppointment({ params }: { params: Promise<{ studentId: string; teacherId: string }> }) {
  const unwrappedParams = use(params);
  const [date, setDate] = useState<string>('');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingSlot, setBookingSlot] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (date) {
      setLoadingSlots(true);
      setError('');
      fetch(`/api/parent/slots?teacherId=${unwrappedParams.teacherId}&date=${date}`)
        .then(res => res.json())
        .then(data => {
          if (data.error) setError(data.error);
          else setSlots(data.slots || []);
        })
        .catch(() => setError('Error cargando horarios'))
        .finally(() => setLoadingSlots(false));
    }
  }, [date, unwrappedParams.teacherId]);

  const handleBook = async (slot: Slot) => {
    if (!confirm(`¿Confirmas la cita para el ${date} a las ${slot.startTime}?`)) return;
    
    setBookingSlot(slot.startTime);
    setError('');

    try {
      const res = await fetch('/api/parent/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId: unwrappedParams.teacherId,
          studentId: unwrappedParams.studentId,
          date,
          startTime: slot.startTime,
          endTime: slot.endTime
        })
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/parent');
          router.refresh();
        }, 3000);
      } else {
        const err = await res.json();
        setError(err.error || 'Error al agendar');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setBookingSlot(null);
    }
  };

  if (success) {
    return (
      <div className="glass-panel animate-fade-in" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px', margin: '2rem auto' }}>
        <CheckCircle2 size={64} color="#10b981" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1rem' }}>¡Cita Reservada con Éxito!</h2>
        <p style={{ color: 'rgba(150,150,150,0.8)' }}>Serás redirigido al inicio en unos segundos...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem' }}>
        <button 
          onClick={() => router.push('/parent')}
          style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontWeight: 500 }}
        >
          <ArrowLeft size={18} /> Volver
        </button>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Agendar Cita</h1>
        <p style={{ color: 'rgba(150,150,150,0.8)' }}>Selecciona una fecha para ver los espacios disponibles del docente.</p>
      </header>

      {error && <div style={{ padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', maxWidth: '800px' }}>
        
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: 500, marginBottom: '1rem' }}>
            <CalendarDays size={20} color="#10b981" /> Selecciona una fecha
          </label>
          <input 
            type="date" 
            className="input-field" 
            min={today}
            value={date}
            onChange={e => setDate(e.target.value)}
            style={{ maxWidth: '300px', fontSize: '1rem' }}
          />
        </div>

        {date && (
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 500, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} color="#10b981" /> Horarios Disponibles
            </h3>

            {loadingSlots ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <Loader2 className="animate-spin" size={24} style={{ margin: '0 auto' }} />
              </div>
            ) : slots.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', opacity: 0.7, border: '1px dashed var(--glass-border)', borderRadius: '0.5rem' }}>
                No hay horarios disponibles para esta fecha.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '1rem' }}>
                {slots.map((slot, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleBook(slot)}
                    disabled={bookingSlot === slot.startTime}
                    style={{
                      padding: '1rem', borderRadius: '0.75rem', background: 'rgba(16,185,129,0.05)', 
                      border: '1px solid rgba(16,185,129,0.3)', color: 'var(--foreground)',
                      cursor: 'pointer', fontWeight: 500, transition: 'all 0.2s',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem',
                      opacity: bookingSlot === slot.startTime ? 0.7 : 1
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(16,185,129,0.15)' }}
                    onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(16,185,129,0.05)' }}
                  >
                    {bookingSlot === slot.startTime ? <Loader2 className="animate-spin" size={20} /> : (
                      <>
                        <span style={{ fontSize: '1.125rem' }}>{slot.startTime}</span>
                        <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>a {slot.endTime}</span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
