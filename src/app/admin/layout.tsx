"use client";

import { useRouter } from 'next/navigation';
import { LogOut, LayoutDashboard, Users, Calendar, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Carga de Datos', path: '/admin/upload', icon: Users },
    { name: 'Generar Enlaces', path: '/admin/links', icon: Calendar },
    { name: 'Configuración', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside className="glass-panel" style={{ width: '260px', margin: '1rem', display: 'flex', flexDirection: 'column', borderRadius: '1rem', padding: '1.5rem', border: '1px solid var(--glass-border)' }}>
        <div style={{ marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '0.5rem', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.25rem' }}>
            S
          </div>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>ICOLVEN Admin</h2>
            <p style={{ fontSize: '0.75rem', color: 'rgba(150,150,150,0.8)', margin: 0 }}>Portal Escolar</p>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          {navItems.map(item => {
            const isActive = pathname === item.path;
            const Icon = item.icon;
            return (
              <Link key={item.path} href={item.path} style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', 
                borderRadius: '0.5rem', textDecoration: 'none',
                backgroundColor: isActive ? 'rgba(59,130,246,0.1)' : 'transparent',
                color: isActive ? 'var(--primary)' : 'inherit',
                fontWeight: isActive ? 500 : 400,
                transition: 'all 0.2s ease'
              }}>
                <Icon size={18} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <button onClick={handleLogout} style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
          borderRadius: '0.5rem', background: 'transparent', border: 'none', color: '#ef4444',
          cursor: 'pointer', textAlign: 'left', fontWeight: 500, transition: 'all 0.2s ease',
          marginTop: 'auto'
        }}>
          <LogOut size={18} />
          Cerrar Sesión
        </button>
      </aside>

      <main style={{ flex: 1, padding: '1rem', paddingLeft: 0 }}>
        <div className="glass-panel" style={{ minHeight: '100%', borderRadius: '1rem', padding: '2rem' }}>
          {children}
        </div>
      </main>
    </div>
  );
}
