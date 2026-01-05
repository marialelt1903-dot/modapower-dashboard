import React, { useState } from 'react';
import { Lock, User, ShieldAlert } from 'lucide-react';

interface LoginProps {
  onLogin?: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // VALIDACIÓN LOCAL DIRECTA
    if (username === "admin" && password === "moda2026") {
      // Guardamos el estado de autenticación en el navegador
      localStorage.setItem('modapower_auth', 'true');
      localStorage.setItem('access_token', 'local_auth_success');
      
      // Notificamos al sistema el éxito del ingreso
      if (onLogin) {
        onLogin();
      } else {
        window.location.href = '/';
      }
    } else {
      setError('Credenciales inválidas');
      // Limpiar el mensaje de error tras 3 segundos
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
        <div className="p-8 bg-[#e21b22] text-center">
          <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">Modapower</h1>
          <p className="text-red-100 text-sm font-bold uppercase tracking-widest mt-2">Sistema de Gestión</p>
        </div>

        <form onSubmit={handleLogin} className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Usuario"
                className="w-full pl-10 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-red-500 font-medium uppercase"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                type="password"
                placeholder="Contraseña"
                className="w-full pl-10 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-red-500 font-medium"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center justify-center gap-2 text-red-600 bg-red-50 p-3 rounded-xl animate-pulse">
              <ShieldAlert size={18} />
              <p className="text-sm font-bold">{error}</p>
            </div>
          )}

          <button 
            type="submit" 
            className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-black transition-colors shadow-lg"
          >
            Iniciar Sesión
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;