"use client";

import { useState } from 'react';
import { Upload, FileUp, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import Papa from 'papaparse';

export default function AdminUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setStatus(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const res = await fetch('/api/admin/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data: results.data })
          });

          if (res.ok) {
            const data = await res.json();
            setStatus({ type: 'success', message: `Se cargaron exitosamente ${data.count} registros.` });
            setFile(null);
          } else {
            const err = await res.json();
            setStatus({ type: 'error', message: err.error || 'Error procesando archivo' });
          }
        } catch (error) {
          setStatus({ type: 'error', message: 'Error de conexión con el servidor' });
        } finally {
          setLoading(false);
        }
      },
      error: (error) => {
        setStatus({ type: 'error', message: 'Error al leer el archivo CSV' });
        setLoading(false);
      }
    });
  };

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Carga Masiva de Datos</h1>
        <p style={{ color: 'rgba(150,150,150,0.8)' }}>Sube un archivo CSV con la información de docentes, acudientes y estudiantes.</p>
      </header>

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '1rem' }}>Formato Esperado (CSV)</h3>
          <p style={{ fontSize: '0.875rem', opacity: 0.8, marginBottom: '1rem' }}>
            El archivo debe contener las siguientes columnas (encabezados exactos):
            <br />
            <code>tipo, documento, nombre, email, doc_relacion</code>
          </p>
          <ul style={{ fontSize: '0.875rem', opacity: 0.8, paddingLeft: '1.5rem', margin: 0 }}>
            <li><strong>tipo:</strong> DOCENTE, ACUDIENTE, ESTUDIANTE</li>
            <li><strong>doc_relacion:</strong> Si es ESTUDIANTE, pon aquí el documento del ACUDIENTE. Si es DOCENTE, este campo se ignora. Las materias/asignaciones se pueden manejar con un tipo ASIGNACION. (Simplificado para este prototipo)</li>
          </ul>
        </div>

        <div style={{ 
          border: '2px dashed var(--glass-border)', 
          borderRadius: '1rem', 
          padding: '3rem 2rem', 
          textAlign: 'center',
          backgroundColor: 'rgba(255,255,255,0.02)',
          cursor: 'pointer',
          position: 'relative'
        }}>
          <input 
            type="file" 
            accept=".csv" 
            onChange={handleFileChange}
            style={{ 
              position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
              opacity: 0, cursor: 'pointer' 
            }}
          />
          <FileUp size={48} style={{ margin: '0 auto 1rem', color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 500, marginBottom: '0.5rem' }}>
            {file ? file.name : 'Haz clic o arrastra un archivo CSV aquí'}
          </h3>
          <p style={{ fontSize: '0.875rem', opacity: 0.7, margin: 0 }}>
            {file ? `${(file.size / 1024).toFixed(2)} KB` : 'Archivos soportados: .csv'}
          </p>
        </div>

        {status && (
          <div style={{ 
            marginTop: '1.5rem', padding: '1rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem',
            backgroundColor: status.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
            color: status.type === 'success' ? '#10b981' : '#ef4444'
          }}>
            {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{status.message}</span>
          </div>
        )}

        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button 
            className="btn-primary" 
            onClick={handleUpload}
            disabled={!file || loading}
            style={{ opacity: (!file || loading) ? 0.7 : 1 }}
          >
            {loading ? <Loader2 className="animate-spin" size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Upload size={18} />}
            {loading ? 'Procesando...' : 'Subir y Procesar Archivo'}
          </button>
        </div>
      </div>
    </div>
  );
}
