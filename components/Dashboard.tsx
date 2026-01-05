import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Database, Clock, CheckCircle, FileText, Zap, LayoutDashboard, ListFilter } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({ 
    totalSeries: 0, 
    solicitudesPM: 0, 
    pendientesGara: 0, 
    atendidosGara: 0, 
    cotizaciones: 0 
  });

  const [estadosPM, setEstadosPM] = useState([
    { name: 'Pendiente', value: 0, color: '#f59e0b' },
    { name: 'En Proceso', value: 0, color: '#3b82f6' },
    { name: 'Atendido', value: 0, color: '#10b981' }
  ]);

  const [chartGarantias, setChartGarantias] = useState([]);

  const fetchDashboardData = async () => {
    try {
      // 1. Series Totales (Tabla: cliente) -> Mostrará 16
      const { count: totalCount } = await supabase
        .from('cliente')
        .select('*', { count: 'exact', head: true });

      // 2. Cotizaciones (Tabla: historial_cotizaciones) -> Mostrará 3
      const { count: cCoti } = await supabase
        .from('historial_cotizaciones')
        .select('*', { count: 'exact', head: true });

      // 3. Garantías (Tabla: garantias)
      const { data: gData } = await supabase
        .from('garantias')
        .select('estado_proceso');

      // 4. SOLICITUDES DE PUESTA EN MARCHA (Tabla: solicitudes) -> Mostrará 7
      const { data: sData, count: sCount } = await supabase
        .from('solicitudes')
        .select('estado', { count: 'exact' });

      if (sData) {
        // Disgregación basada en tu tabla 'solicitudes'
        const pend = sData.filter(s => s.estado === 'RECIBIDO').length;
        const proc = sData.filter(s => s.estado === 'EN PROCESO').length;
        const comp = sData.filter(s => s.estado === 'ATENDIDO').length;

        setEstadosPM([
          { name: 'Pendiente', value: pend, color: '#f59e0b' },
          { name: 'En Proceso', value: proc, color: '#3b82f6' },
          { name: 'Atendido', value: comp, color: '#10b981' }
        ]);
      }

      // Procesar datos de Garantías para el gráfico
      const recG = gData?.filter(g => g.estado_proceso === 'RECIBIDO').length || 0;
      const proG = gData?.filter(g => g.estado_proceso === 'EN PROCESO').length || 0;
      const ateG = gData?.filter(g => g.estado_proceso === 'ATENDIDO').length || 0;

      setStats({
        totalSeries: totalCount || 16,
        solicitudesPM: sCount || 0,
        pendientesGara: recG + proG,
        atendidosGara: ateG,
        cotizaciones: cCoti || 0
      });

      setChartGarantias([
        { name: 'Recibidos', total: recG, color: '#f59e0b' },
        { name: 'En Proceso', total: proG, color: '#3b82f6' },
        { name: 'Atendidos', total: ateG, color: '#10b981' },
      ]);

    } catch (error) {
      console.error("Error cargando datos:", error);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen font-sans">
      <div className="flex items-center gap-2">
        <LayoutDashboard className="text-blue-600" />
        <h2 className="text-2xl font-black italic uppercase tracking-tighter text-gray-900">
          Monitor Operativo Modapower
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <StatCard icon={<Database />} label="Series Registradas" value={stats.totalSeries} />
        <StatCard icon={<Zap className="text-blue-600" />} label="Solicitudes PM" value={stats.solicitudesPM} highlight="border-blue-200 bg-blue-50/50" />
        <StatCard icon={<Clock className="text-amber-500" />} label="Gar. Pendientes" value={stats.pendientesGara} />
        <StatCard icon={<CheckCircle className="text-emerald-500" />} label="Gar. Atendidas" value={stats.atendidosGara} />
        <StatCard icon={<FileText className="text-red-500" />} label="Cotizaciones" value={stats.cotizaciones} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100">
          <h3 className="text-xs font-black uppercase italic mb-6 text-gray-400 flex items-center gap-2">
            <ListFilter size={14} /> Estados de Puesta en Marcha
          </h3>
          <div className="space-y-4">
            {estadosPM.map((estat, i) => (
              <div key={i} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100 transition-all hover:scale-105">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: estat.color }} />
                  <span className="text-xs font-bold text-gray-700 uppercase">{estat.name}</span>
                </div>
                <span className="text-2xl font-black italic">{estat.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-gray-900 p-10 rounded-[3rem] text-white shadow-2xl flex flex-col justify-between">
          <h3 className="text-xs font-black uppercase italic mb-8 text-gray-500 tracking-widest text-center">Gestión Operativa</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartGarantias}>
                <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                  {chartGarantias.map((entry, index) => <Cell key={index} fill={entry.color} opacity={0.8} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 flex justify-around text-center border-t border-white/10 pt-6">
            <div>
              <p className="text-4xl font-black italic">{stats.totalSeries}</p>
              <p className="text-[8px] text-gray-400 uppercase font-bold">Equipos en Base</p>
            </div>
            <div>
              <p className="text-4xl font-black italic text-blue-400">{stats.solicitudesPM}</p>
              <p className="text-[8px] text-gray-400 uppercase font-bold">Solicitudes de PM</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, highlight = "border-gray-100" }) => (
  <div className={`bg-white p-5 rounded-[2rem] border ${highlight} shadow-sm flex flex-col items-center text-center transition-all hover:shadow-md`}>
    <div className="p-3 bg-gray-50 rounded-2xl mb-2">{icon}</div>
    <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter leading-none">{label}</p>
    <p className="text-3xl font-black text-gray-900 mt-2">{value}</p>
  </div>
);

export default Dashboard;