import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { LogOut, Menu } from 'lucide-react';
import { useState } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 text-white transition-all duration-300 flex flex-col`}>
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          {sidebarOpen && <h1 className="text-lg font-bold">CajaDirecto</h1>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hover:bg-slate-800 p-2 rounded">
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <NavLink href="/" icon="📊" label="Dashboard" sidebarOpen={sidebarOpen} />
          <NavLink href="/pos" icon="💳" label="POS" sidebarOpen={sidebarOpen} />
          <NavLink href="/productos" icon="📦" label="Productos" sidebarOpen={sidebarOpen} />
          <NavLink href="/clientes" icon="👥" label="Clientes" sidebarOpen={sidebarOpen} />
          <NavLink href="/facturas" icon="📄" label="Facturas" sidebarOpen={sidebarOpen} />
          <NavLink href="/reportes" icon="📈" label="Reportes" sidebarOpen={sidebarOpen} />
        </nav>

        <div className="p-4 border-t border-slate-700">
          {sidebarOpen && <div className="mb-4 text-sm"><p className="font-semibold">{user?.nombre}</p><p className="text-slate-400 text-xs">{user?.rol}</p></div>}
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 rounded hover:bg-slate-800 transition text-sm">
            <LogOut size={18} />
            {sidebarOpen && 'Salir'}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800">CajaDirecto</h2>
          <div className="text-sm text-slate-600">{new Date().toLocaleDateString('es-CR')}</div>
        </header>

        <div className="flex-1 overflow-auto p-6">{children}</div>
      </main>
    </div>
  );
}

interface NavLinkProps {
  href: string;
  icon: string;
  label: string;
  sidebarOpen: boolean;
}

function NavLink({ href, icon, label, sidebarOpen }: NavLinkProps) {
  const navigate = useNavigate();
  const isActive = window.location.pathname === href;

  return (
    <button
      onClick={() => navigate(href)}
      className={`w-full flex items-center gap-3 px-4 py-2 rounded transition ${
        isActive
          ? 'bg-blue-600 text-white'
          : 'hover:bg-slate-700 text-slate-300'
      }`}
    >
      <span>{icon}</span>
      {sidebarOpen && <span>{label}</span>}
    </button>
  );
}
