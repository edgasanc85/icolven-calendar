"use client";

import { useRouter } from 'next/navigation';
import { LogOut, Home, CalendarCheck } from 'lucide-react';
import Link from 'next/link';

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header className="glass-panel" style={{ 
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
        padding: '1rem 2rem', margin: '1rem', borderRadius: '1rem' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '0.5rem', backgroundColor: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.25rem' }}>
            A
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>Portal Acudientes</h2>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/parent" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'inherit', textDecoration: 'none', fontWeight: 500 }}>
            <Home size={18} /> Inicio
          </Link>
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'transparent', border: 'none', color: '#ef4444',
            cursor: 'pointer', fontWeight: 500
          }}>
            <LogOut size={18} /> Salir
          </button>
        </div>
      </header>

      <main style={{ flex: 1, padding: '0 1rem 1rem 1rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        {children}
      </main>
    </div>
  );
}
