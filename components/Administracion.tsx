import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { supabase } from './supabase'; 
import { Database, Users, DollarSign, Loader2 } from 'lucide-react';

const Administracion: React.FC = () => {
  const [loadingClientes, setLoadingClientes] = useState(false);
  const [loadingTarifas, setLoadingTarifas] = useState(false);
  const [counts, setCounts] = useState({ clientes: 0, destinos: 0 });

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    const { count: cCount } = await supabase.from('cliente').select('*', { count: 'exact', head: true });
    const { count: dCount } = await supabase.from('destinos').select('*', { count: 'exact', head: true });
    setCounts({ clientes: cCount || 0, destinos: dCount || 0 });
  };

  // CARGA INDEPENDIENTE DE CLIENTES
  const handleClientesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoadingClientes(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const workbook = XLSX.read(evt.target?.result, { type: 'binary' });
        const jsonData: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
        const mapeado = jsonData.map(item => ({
          serie: String(item['SERIE (o S/N)'] || '').trim(),
          nombre_cliente: String(item['CLIENTE (o NOMBRE)'] || '').trim(),
          modelo_equipo: String(item['MODELO'] || '').trim()
        })).filter(c => c.serie !== '');
        
        const { error } = await supabase.from('cliente').upsert(mapeado, { onConflict: 'serie' });
        if (error) throw error;
        alert("¡Base de Equipos sincronizada con éxito!");
        fetchStats();
      } catch (err: any) { alert("Error en Equipos: " + err.message); }
      finally { 
        setLoadingClientes(false); 
        e.target.value = ''; // Limpia el selector de archivos
      }
    };
    reader.readAsBinaryString(file);
  };

  // CARGA INDEPENDIENTE DE TARIFAS
  const handleTarifasUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoadingTarifas(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const workbook = XLSX.read(evt.target?.result, { type: 'binary' });
        const jsonData: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
        const mapeado = jsonData.map(item => ({
          destino: String(item['DESTINO'] || '').trim(),
          precio: parseFloat(item['PRECIO'] || '0')
        })).filter(t => t.destino !== '');

        const { error } = await supabase.from('destinos').upsert(mapeado, { onConflict: 'destino' });
        if (error) throw error;
        alert("¡Tarifario actualizado correctamente!");
        fetchStats();
      } catch (err: any) { alert("Error en Tarifas: " + err.message); }
      finally { 
        setLoadingTarifas(false); 
        e.target.value = ''; // Limpia el selector de archivos
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="p-8 space-y-8 max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <Database className="text-red-600" size={32} />
        <h2 className="text-3xl font-black uppercase italic tracking-tighter text-gray-800">
          Configuración de Base de Datos
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* PANEL DE EQUIPOS */}
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 relative overflow-hidden">
          <div className="flex justify-between items-start mb-6">
            <Users className="text-blue-600" size={40} />
            <div className="text-right">
              <p className="text-xs font-black text-gray-400 uppercase">Registrados</p>
              <p className="text-4xl font-black text-gray-900">{counts.clientes}</p>
            </div>
          </div>
          <h3 className="text-xl font-bold text-gray-800">Base de Equipos</h3>
          <p className="text-gray-500 text-sm mb-6">Sincroniza series, modelos y clientes.</p>
          <input type="file" id="fileClientes" className="hidden" onChange={handleClientesUpload} accept=".xlsx,.xls" disabled={loadingClientes} />
          <label htmlFor="fileClientes" className={`block w-full py-4 rounded-xl font-bold text-center cursor-pointer transition-all ${loadingClientes ? 'bg-gray-400' : 'bg-black text-white hover:bg-gray-800'}`}>
            {loadingClientes ? 'PROCESANDO...' : 'CARGAR EXCEL EQUIPOS'}
          </label>
        </div>

        {/* PANEL DE TARIFAS */}
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 relative overflow-hidden">
          <div className="flex justify-between items-start mb-6">
            <DollarSign className="text-green-600" size={40} />
            <div className="text-right">
              <p className="text-xs font-black text-gray-400 uppercase">Destinos</p>
              <p className="text-4xl font-black text-gray-900">{counts.destinos}</p>
            </div>
          </div>
          <h3 className="text-xl font-bold text-gray-800">Tarifario Destinos</h3>
          <p className="text-gray-500 text-sm mb-6">Sube los precios de fletes y servicios.</p>
          <input type="file" id="fileTarifas" className="hidden" onChange={handleTarifasUpload} accept=".xlsx,.xls" disabled={loadingTarifas} />
          <label htmlFor="fileTarifas" className={`block w-full py-4 rounded-xl font-bold text-center cursor-pointer transition-all ${loadingTarifas ? 'bg-gray-400' : 'bg-green-600 text-white hover:bg-green-700'}`}>
            {loadingTarifas ? 'PROCESANDO...' : 'CARGAR EXCEL TARIFAS'}
          </label>
        </div>
      </div>
    </div>
  );
};

export default Administracion;