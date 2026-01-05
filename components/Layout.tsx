
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Zap,
  FileText,
  ShieldAlert,
  Settings,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { COLORS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const navigate = useNavigate();

  const navItems = [
    { name: 'DASHBOARD', icon: <LayoutDashboard size={20} />, path: '/' },
    { name: 'PUESTA EN MARCHA', icon: <Zap size={20} />, path: '/puesta-en-marcha' },
    { name: 'COTIZACIONES', icon: <FileText size={20} />, path: '/cotizaciones' },
    { name: 'GARANTÍAS', icon: <ShieldAlert size={20} />, path: '/garantias' },
    { name: 'ADMINISTRACIÓN', icon: <Settings size={20} />, path: '/administracion' },
  ];

  return (
    <div className="min-h-screen flex bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 bg-[#e21b22] flex items-center justify-center rounded text-white font-bold text-xl">M</div>
            <div>
              <h1 className="font-bold text-gray-900 tracking-tight leading-none">MODAPOWER</h1>
              <span className="text-[10px] text-gray-500 font-semibold tracking-widest">SISTEMA DE GESTIÓN</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden ml-auto">
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
                    ? 'bg-[#e21b22] text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
                  }`
                }
              >
                {item.icon}
                {item.name}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-100">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-4">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">A</div>
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-bold truncate">Administrador</p>
                <p className="text-[10px] text-gray-500 uppercase">Admin</p>
              </div>
              <button onClick={() => {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                window.location.href = '/login';
              }} className="text-gray-400 hover:text-red-500">
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 no-print">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg lg:hidden"
          >
            <Menu size={24} />
          </button>
          <div className="flex-1"></div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-400">Versión 1.0.2</span>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
